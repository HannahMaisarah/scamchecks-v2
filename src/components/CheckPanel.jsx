import { useState } from "react";
import { Link } from "react-router-dom";
import { assessRisk } from "../lib/api";
import { saveAssessment } from "../services/firestore";
import { useAuth } from "../context/AuthContext";
import QrUpload from "./QrUpload";
import RiskResult from "./RiskResult";
import Icon from "./Icon";
import { demoChecks } from "../data/demoChecks";

const TABS = [
  { id: "account", label: "Bank account", short: "Account", icon: "bank", placeholder: "Enter an account number", hint: "Type the account number you were asked to pay into." },
  { id: "phone", label: "Phone / DuitNow", short: "Phone", icon: "phone", placeholder: "e.g. 012 345 6789", hint: "Enter the phone number you were given. Do not enter an IC number." },
  { id: "qr", label: "QR code", short: "QR code", icon: "qr", hint: "Upload a photo or screenshot of the QR code." },
];

// The whole check flow. Used on the home page and on /check.
export default function CheckPanel() {
  const { user } = useAuth();
  const [tab, setTab] = useState("account");
  const [value, setValue] = useState("");
  const [qrData, setQrData] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const current = TABS.find((t) => t.id === tab);

  const switchTab = (id) => { setTab(id); setValue(""); setQrData(null); setResult(null); setError(""); };

  const validate = () => {
    if (tab === "qr") return qrData ? "" : "Upload a QR code image that can be read clearly.";
    const digits = value.replace(/\D/g, "");
    if (tab === "account" && (!/^\d{6,20}$/.test(value.trim()) || digits.length > 20)) return "Enter the account number using digits only, between 6 and 20 digits.";
    if (tab === "phone" && !/^\+?[\d\s()-]+$/.test(value.trim())) return "Enter a phone number using digits and standard separators only.";
    if (tab === "phone" && (digits.length < 9 || digits.length > 15)) return "Enter a phone number with 9 to 15 digits.";
    return "";
  };

  const submit = async (e) => {
    e.preventDefault();
    const msg = validate();
    if (msg) return setError(msg);
    setError(""); setLoading(true); setResult(null);
    try {
      const demoQr = tab === "qr" ? demoChecks.qr.find((sample) => sample.qrData.raw === qrData?.raw) : null;
      const checkValue = tab === "qr" ? (demoQr?.value || qrData.merchantName || "Uploaded QR code") : value;
      const res = await assessRisk({ inputType: tab, value: checkValue, qrData });
      setResult({ ...res, checked: checkValue, inputType: tab });
      if (user && !res.demo) {
        try { await saveAssessment(user.uid, { inputType: tab, value: checkValue, result: res }); }
        catch { setError("The check finished, but it could not be saved to your history."); }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="rounded-[2rem] border border-line bg-white p-2 shadow-[var(--shadow-lift)]">
        <div role="tablist" aria-label="What were you given?" className="grid grid-cols-3 gap-1 rounded-[1.5rem] bg-sky p-1">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => switchTab(t.id)}
              className={`flex items-center justify-center gap-2 rounded-[1.25rem] px-2 py-3 text-sm font-bold transition sm:text-[15px] ${
                tab === t.id ? "bg-white text-blue shadow-[0_4px_12px_-6px_rgba(46,98,240,.45)]" : "text-ink/60 hover:text-ink"}`}>
              <Icon name={t.icon} className="hidden h-5 w-5 sm:block" /><span className="sm:hidden">{t.short}</span><span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="p-4 sm:p-6">
          <p className="text-[15px] text-ink/70">{current.hint}</p>
          <div className="mt-3 rounded-2xl border border-line bg-sky/50 p-3 text-sm">
            <p className="font-bold">Try fictional demo data</p>
            <p className="text-ink/65">Select a sample, then check it to see a risk level. These are not real reports.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {demoChecks[tab].map((sample) => (
                <button key={sample.status} type="button" onClick={() => { setValue(sample.value); setQrData(sample.qrData || null); setResult(null); setError(""); }} className="rounded-full border border-blue/20 bg-white px-3 py-1.5 font-semibold text-blue hover:border-blue">
                  {sample.label}{tab === "qr" ? " QR data" : ` · ${sample.value}`}
                </button>
              ))}
            </div>
          </div>
          {tab === "qr" ? (
            <div className="mt-3">
              <QrUpload onDecoded={(data) => { setQrData(data); setResult(null); }} />
              {qrData && (
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-2xl bg-mist p-4 text-sm">
                  <dt className="text-ink/60">Pays to</dt><dd className="font-bold">{qrData.merchantName || "No name shown"}</dd>
                  <dt className="text-ink/60">City</dt><dd>{qrData.merchantCity || "Not shown"}</dd>
                  <dt className="text-ink/60">Amount</dt><dd>{qrData.amount ? `RM${qrData.amount}` : "You choose"}</dd>
                  <dt className="text-ink/60">EMV payment format</dt><dd>{qrData.isEmvFormat ? "Yes" : "No"}</dd>
                  <dt className="text-ink/60">Checksum</dt><dd>{qrData.checksumValid ? "Valid" : "Missing or invalid"}</dd>
                </dl>
              )}
            </div>
          ) : (
            <input id="check-input" aria-label={current.label} value={value} onChange={(e) => { setValue(e.target.value); setResult(null); }} inputMode="numeric"
              placeholder={current.placeholder} autoComplete="off"
              className="mt-3 w-full rounded-2xl border-2 border-line bg-mist px-5 py-4 text-2xl font-bold tracking-[0.08em] text-ink tabular-nums transition placeholder:font-normal placeholder:tracking-normal placeholder:text-ink/30 focus:border-blue focus:bg-white focus:outline-none sm:text-3xl" />
          )}
          {error && <p role="alert" className="mt-3 flex items-start gap-2 rounded-xl bg-danger/[.07] px-3 py-2 text-sm text-danger"><Icon name="bulb" className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button disabled={loading} className="btn btn-primary w-full py-4 text-lg sm:w-auto sm:px-9">
              {loading ? "Checking…" : <>Check this payment <Icon name="arrow" /></>}
            </button>
            <p className="flex items-center justify-center gap-1.5 text-sm text-ink/55"><Icon name="lock" className="h-4 w-4" />We never ask for your PIN or password.</p>
          </div>
        </form>
      </div>

      {result && <RiskResult result={result} />}
      {!user && result && <p className="mt-4 text-center text-sm text-ink/60"><Link to="/login" className="font-bold text-blue underline">Log in</Link> to keep a history of your checks.</p>}
    </div>
  );
}
