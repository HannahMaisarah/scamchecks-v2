"""Train an FYP1 demonstration model on a reproducible IBM AML sample."""
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, average_precision_score, confusion_matrix, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

ROOT = Path(__file__).parent
DATA = ROOT / "data" / "HI-Small_Trans.csv"
OUT = ROOT / "models"
SEED = 42


def load_transactions():
    if not DATA.exists():
        raise FileNotFoundError(f"Download the IBM HI-Small_Trans.csv dataset to {DATA}")
    parts = []
    for number, chunk in enumerate(pd.read_csv(DATA, usecols=["Timestamp", "Account", "Account.1", "Amount Paid", "Is Laundering"], chunksize=250_000)):
        parts.append(chunk.sample(frac=0.20, random_state=SEED + number))
    tx = pd.concat(parts, ignore_index=True)
    tx.columns = ["timestamp", "sender", "receiver", "amount", "fraud"]
    tx["minute"] = (pd.to_datetime(tx["timestamp"], format="%Y/%m/%d %H:%M") - pd.Timestamp("1900-01-01")).dt.total_seconds() / 60
    return tx.dropna().query("amount > 0 and sender != receiver").drop_duplicates()


def one_side(tx, account_col, other_col, suffix):
    group = tx.groupby(account_col)
    summary = group.agg(**{f"n_{suffix}": ("amount", "size"), f"total_{suffix}": ("amount", "sum"), f"min_{suffix}": ("amount", "min"), f"max_{suffix}": ("amount", "max"), f"first_{suffix}": ("minute", "min"), f"last_{suffix}": ("minute", "max"), f"fraud_{suffix}": ("fraud", "max")})
    summary[f"uniq_{suffix}"] = tx[[account_col, other_col]].drop_duplicates().groupby(account_col).size()
    summary[f"gap_{suffix}"] = (summary[f"last_{suffix}"] - summary[f"first_{suffix}"]) / (summary[f"n_{suffix}"] - 1).clip(lower=1)
    return summary


def account_records(tx):
    records = one_side(tx, "receiver", "sender", "in").join(one_side(tx, "sender", "receiver", "out"), how="outer")
    records["active_min"] = records[["last_in", "last_out"]].max(axis=1) - records[["first_in", "first_out"]].min(axis=1)
    records["is_fraud"] = records[["fraud_in", "fraud_out"]].max(axis=1).astype(int)
    records = records.fillna(0)
    return records[records["n_in"] + records["n_out"] >= 3]


def make_features(a):
    n = a["n_in"] + a["n_out"]
    big = np.maximum(a["total_in"], a["total_out"])
    avg_in = a["total_in"] / a["n_in"].clip(lower=1)
    avg_out = a["total_out"] / a["n_out"].clip(lower=1)
    days = a["active_min"] / 1440
    def ratio(x, y):
        return (x / y.where(y > 0)).fillna(0)
    return pd.DataFrame({
        "transactions_in": a["n_in"], "transactions_out": a["n_out"],
        "different_senders": a["uniq_in"], "different_receivers": a["uniq_out"],
        "share_incoming": a["n_in"] / n.clip(lower=1),
        "new_sender_rate": ratio(a["uniq_in"], a["n_in"]),
        "new_receiver_rate": ratio(a["uniq_out"], a["n_out"]),
        "pass_through": ratio(np.minimum(a["total_in"], a["total_out"]), big),
        "money_kept": ratio(a["total_in"] - a["total_out"], big),
        "biggest_vs_avg_in": ratio(a["max_in"], avg_in),
        "biggest_vs_avg_out": ratio(a["max_out"], avg_out),
        "smallest_vs_avg_in": ratio(a["min_in"], avg_in),
        "smallest_vs_avg_out": ratio(a["min_out"], avg_out),
        "avg_in_vs_avg_out": np.log1p(avg_in) - np.log1p(avg_out),
        "hours_between_in": a["gap_in"] / 60, "hours_between_out": a["gap_out"] / 60,
        "active_days": days, "transactions_per_day": n / days.clip(lower=1),
    }).replace([np.inf, -np.inf], 0).fillna(0)


def metrics(y, p):
    pred = p >= 0.5
    return {"accuracy": accuracy_score(y, pred), "precision": precision_score(y, pred, zero_division=0), "recall": recall_score(y, pred), "f1": f1_score(y, pred), "roc_auc": roc_auc_score(y, p), "pr_auc": average_precision_score(y, p), "confusion_matrix": confusion_matrix(y, pred).tolist()}


def main():
    OUT.mkdir(exist_ok=True)
    tx = load_transactions()
    records = account_records(tx)
    flagged = records[records["is_fraud"] == 1]
    unflagged = records[records["is_fraud"] == 0].sample(n=min(len(records[records["is_fraud"] == 0]), 4 * len(flagged)), random_state=SEED)
    records = pd.concat([flagged, unflagged]).sort_index()
    X, y = make_features(records), records["is_fraud"]
    train_val, test = train_test_split(np.arange(len(X)), test_size=0.15, stratify=y, random_state=SEED)
    train, val = train_test_split(train_val, test_size=0.15 / 0.85, stratify=y.iloc[train_val], random_state=SEED)
    candidates = {
        "Logistic Regression": make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000, class_weight="balanced")),
        "Random Forest": RandomForestClassifier(n_estimators=150, min_samples_leaf=3, class_weight="balanced_subsample", n_jobs=-1, random_state=SEED),
        "Gradient Boosting": HistGradientBoostingClassifier(max_iter=200, learning_rate=0.06, class_weight="balanced", random_state=SEED),
    }
    validation = {}
    for name, candidate in candidates.items():
        candidate.fit(X.iloc[train], y.iloc[train])
        validation[name] = metrics(y.iloc[val], candidate.predict_proba(X.iloc[val])[:, 1])
    best = max(validation, key=lambda name: validation[name]["f1"])
    model = candidates[best]
    p_val = model.predict_proba(X.iloc[val])[:, 1]
    fraud_prob = p_val[y.iloc[val].to_numpy() == 1]
    low = float(np.quantile(fraud_prob, 0.05))
    high = next((float(c) for c in np.arange(0.30, 1, 0.01) if (p_val >= c).sum() >= 30 and y.iloc[val].to_numpy()[p_val >= c].mean() >= 0.90), 0.95)
    high = max(high, low + 0.01)
    p_test = model.predict_proba(X.iloc[test])[:, 1]
    level = lambda p: "high" if p >= high else "medium" if p >= low else "low"
    levels = {risk: {"count": int(sum(level(p) == risk for p in p_test)), "flagged": int(sum(level(p) == risk and flag == 1 for p, flag in zip(p_test, y.iloc[test])))} for risk in ("low", "medium", "high")}
    report = {"dataset": "IBM AML HI-Small synthetic transactions", "sample_fraction": 0.20, "class_balance": "Four unflagged accounts per flagged account, sampled before splitting", "transactions_sampled": len(tx), "accounts": len(X), "train_accounts": len(train), "validation_accounts": len(val), "test_accounts": len(test), "fraud_prevalence_test": float(y.iloc[test].mean()), "selected_model": best, "validation": validation, "test": metrics(y.iloc[test], p_test), "thresholds": {"low": low, "high": high}, "test_levels": levels, "versions": {"scikit_learn": sklearn.__version__, "pandas": pd.__version__}}
    joblib.dump({"model": model, "features": list(X.columns), "low": low, "high": high}, OUT / "account_model.joblib")
    samples = []
    for risk in ("low", "medium", "high"):
        choices = [i for i, p in enumerate(p_test) if level(p) == risk]
        for position in choices[:4]:
            ix = test[position]
            samples.append({"account": str(records.index[ix]), "features": X.iloc[ix].to_dict(), "risk": risk, "score": float(p_test[position]), "actual_label": int(y.iloc[ix])})
    (OUT / "demo_accounts.json").write_text(json.dumps(samples, indent=2))
    (OUT / "evaluation.json").write_text(json.dumps(report, indent=2))
    print(json.dumps({"model": best, "test": report["test"], "levels": levels, "samples": len(samples)}, indent=2))


if __name__ == "__main__":
    main()
