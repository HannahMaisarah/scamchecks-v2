import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

export default function MlDemo() {
  const [samples, setSamples] = useState([]);
  const [evaluation, setEvaluation] = useState(null);
  const [account, setAccount] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!API_URL) return;
    fetch(`${API_URL}/ml/demo`).then((response) => response.json()).then((data) => {
      if (data.ready) { setSamples(data.samples); setEvaluation(data.evaluation); }
      else setError("The backend has no trained model installed.");
    }).catch(() => setError("Could not reach the ML backend."));
  }, []);

  const check = async (event) => {
    event.preventDefault();
    setBusy(true); setError(""); setResult(null);
    try {
      const response = await fetch(`${API_URL}/ml/assess`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ account }),
      });
      if (!response.ok) throw new Error("The ML check failed.");
      setResult(await response.json());
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="max-w-2xl">
      <span className="eyebrow">FYP1 research prototype</span>
      <h1 className="mt-3 text-4xl">Machine learning demo</h1>
      <p className="mt-3 text-ink/70">This model uses transaction patterns from the synthetic IBM AML dataset. It predicts laundering risk for the sample accounts below. It does not check real Malaysian bank accounts.</p>
      {!API_URL && <p className="mt-4 rounded-xl bg-sky p-4">Set VITE_API_URL to your running Python backend URL to use this demo.</p>}
      <div className="mt-6 rounded-2xl border border-line bg-white p-5">
        <p className="font-bold">Held-out sample accounts</p>
        <p className="text-sm text-ink/60">Select an account and press Predict. You can also enter an unknown ID to see Unidentified.</p>
        <div className="mt-3 flex flex-wrap gap-2">{samples.map((sample) => <button key={sample.account} type="button" onClick={() => { setAccount(sample.account); setResult(null); }} className="rounded-full border border-blue/30 px-3 py-1.5 text-sm text-blue">{sample.account}</button>)}</div>
        <form onSubmit={check} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input aria-label="Demo account ID" value={account} onChange={(event) => setAccount(event.target.value)} required placeholder="Demo account ID" className="min-w-0 flex-1 rounded-xl border border-line px-4 py-3" />
          <button className="btn btn-primary" disabled={!API_URL || busy}>{busy ? "Predicting..." : "Predict"}</button>
        </form>
        {error && <p role="alert" className="mt-3 text-danger">{error}</p>}
      </div>
      {result && <div aria-live="polite" className="mt-6 rounded-2xl border border-line bg-white p-6">
        <p className="text-sm text-ink/60">{result.source || "ML prototype"}</p>
        <h2 className="mt-1 text-2xl font-bold capitalize">{result.status}</h2>
        {typeof result.score === "number" && <p className="mt-2">Model score {Math.round(result.score * 100)}%</p>}
        <p className="mt-3">{result.reason}</p>
        <p className="mt-3 text-sm text-ink/60">{result.limitations}</p>
      </div>}
      {evaluation && <section className="mt-6 rounded-2xl border border-line bg-white p-6">
        <h2 className="text-xl font-bold">Held-out test evaluation</h2>
        <p className="mt-2 text-sm text-ink/65">{evaluation.selected_model} on {evaluation.test_accounts} accounts from a balanced synthetic IBM AML sample. These figures do not estimate accuracy on real scam accounts.</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[['Accuracy', 'accuracy'], ['Precision', 'precision'], ['Recall', 'recall'], ['F1', 'f1'], ['ROC-AUC', 'roc_auc'], ['PR-AUC', 'pr_auc']].map(([label, key]) => <div key={key} className="rounded-xl bg-sky p-3"><dt className="text-sm text-ink/60">{label}</dt><dd className="font-bold">{(evaluation.test[key] * 100).toFixed(1)}%</dd></div>)}
        </dl>
        <p className="mt-4 text-sm text-ink/65">Test set flagged prevalence {(evaluation.fraud_prevalence_test * 100).toFixed(1)}%. Labels represent participation in synthetic laundering transactions.</p>
      </section>}
    </div>
  );
}
