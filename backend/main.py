"""ScamCheck assessment API. No report source is connected yet."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pathlib import Path
import json
import joblib
import pandas as pd

app = FastAPI(title="ScamCheck Assessment API")
MODEL_DIR = Path(__file__).parent / "models"


def load_ml_demo():
    model_path = MODEL_DIR / "account_model.joblib"
    samples_path = MODEL_DIR / "demo_accounts.json"
    if not model_path.exists() or not samples_path.exists():
        return None, {}
    bundle = joblib.load(model_path)
    samples = {entry["account"].upper(): entry for entry in json.loads(samples_path.read_text())}
    return bundle, samples


ml_bundle, ml_samples = load_ml_demo()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class AssessRequest(BaseModel):
    input_type: str
    value: str
    qr_data: dict | None = None


class MlAssessRequest(BaseModel):
    account: str


@app.get("/ml/demo")
def ml_demo():
    evaluation_path = MODEL_DIR / "evaluation.json"
    evaluation = json.loads(evaluation_path.read_text()) if evaluation_path.exists() else None
    return {"ready": ml_bundle is not None, "samples": [{"account": item["account"], "risk": item["risk"]} for item in ml_samples.values()], "evaluation": evaluation}


@app.post("/ml/assess")
def ml_assess(req: MlAssessRequest):
    if ml_bundle is None:
        return {"status": "unavailable", "reason": "The trained model is not installed on the backend."}
    account = req.account.strip().upper()
    sample = ml_samples.get(account)
    if sample is None:
        return {"status": "unidentified", "account": account, "reason": "No transaction record is available for this account. This does not mean it is safe.", "source": "IBM AML synthetic demo"}
    features = pd.DataFrame([sample["features"]], columns=ml_bundle["features"])
    score = float(ml_bundle["model"].predict_proba(features)[0, 1])
    level = "high" if score >= ml_bundle["high"] else "medium" if score >= ml_bundle["low"] else "low"
    return {"status": level, "account": account, "score": round(score, 3), "reason": f"The model used transaction patterns from {int(features.iloc[0]['transactions_in'])} incoming and {int(features.iloc[0]['transactions_out'])} outgoing payments.", "source": "IBM AML synthetic demo", "limitations": "A research prototype trained on synthetic money laundering transactions. This is not a real bank or police check."}


@app.post("/assess")
def assess(req: AssessRequest):
    reasons = []
    sources = []
    warning = False
    qr = req.qr_data

    if req.input_type == "qr" and qr:
        sources.append("QR image decoded on your device")
        if not qr.get("isEmvFormat"):
            reasons.append("This QR code does not have the expected EMV payment format.")
            warning = True
        if qr.get("isEmvFormat") and not qr.get("checksumValid"):
            reasons.append("The QR payment checksum is missing or invalid.")
            warning = True
        if qr.get("isEmvFormat") and not qr.get("merchantName"):
            reasons.append("No recipient name was found in the QR payment data.")
            warning = True
        if qr.get("currency") and qr["currency"] != "458":
            reasons.append("The QR currency is not MYR.")
            warning = True
        if qr.get("countryCode") and qr["countryCode"] != "MY":
            reasons.append("The QR country code is not Malaysia.")
            warning = True
        if qr.get("amount"):
            unit = "MYR" if qr.get("currency") == "458" else "in its stated currency"
            reasons.append(f"The QR code specifies {qr['amount']} {unit}. Check the amount in your banking app.")
        if not reasons:
            reasons.append("The QR payment structure passed the checks available here. The recipient has not been verified.")
    else:
        reasons.append("No official scam-report database is connected to this check.")

    return {
        "status": "caution" if warning else "unverified",
        "reasons": reasons,
        "sources": sources,
        "limitations": "No official police database is connected. A clean-looking number or QR code does not prove the recipient is safe.",
        "recommendations": [
            "If the QR payment shows an account or phone number, check it on the official PDRM Semak Mule portal." if req.input_type == "qr" else "Check the account or phone number on the official PDRM Semak Mule portal.",
            "Confirm the recipient name and amount in your banking app before paying.",
            "If the request feels suspicious, contact the person through a channel you already trust.",
        ],
    }
