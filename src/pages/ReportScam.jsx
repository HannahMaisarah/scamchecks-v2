import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { isFirebaseConfigured } from "../lib/firebase";
import { getMyReports, submitReport } from "../services/reports";
import { maskIndicator } from "../lib/reportKeys";
import Icon from "../components/Icon";

export default function ReportScam() {
  const { user } = useAuth();
  const [form, setForm] = useState({ type: "account", value: "", description: "" });
  const [items, setItems] = useState(undefined);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    getMyReports(user.uid).then(setItems).catch(() => { setItems(null); setError("Your reports could not be loaded. Please reload the page to try again."); });
  }, [user]);

  const submit = async (event) => {
    event.preventDefault();
    setError(""); setNotice(""); setSaving(true);
    try {
      await submitReport(user.uid, form);
      setNotice("Report submitted for admin review. It will not affect checks while pending.");
      setForm({ type: "account", value: "", description: "" });
      try {
        setItems(await getMyReports(user.uid));
      } catch {
        setItems(null);
        setNotice("Report submitted for admin review. Your report list could not refresh yet. Reload the page to try again.");
      }
    } catch (err) {
      setError(err.message || "The report could not be submitted.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <span className="eyebrow"><Icon name="message" className="h-4 w-4" />Community reports</span>
      <h1 className="mt-3 text-4xl sm:text-5xl">Report a suspicious number</h1>
      <p className="mt-3 text-lg text-ink/70">Tell us what happened with a bank account or phone number. An admin reviews each report before it can appear in checks.</p>
      <p className="mt-3 rounded-2xl bg-sky p-4 text-sm text-ink/75">This is a community report, not a police report. Do not include passwords, PINs, IC numbers or other sensitive details.</p>
      <p className="mt-3 text-sm text-ink/70">Already sent money? <Link to="/help" className="font-bold text-blue underline">Contact your bank or NSRC first</Link>.</p>

      {!isFirebaseConfigured ? (
        <p className="card mt-8 p-6">Reporting is unavailable until Firebase is configured.</p>
      ) : !user ? (
        <div className="card mt-8 p-6"><p>Log in to submit and track a report.</p><Link to="/login" className="btn btn-primary mt-4">Log in</Link></div>
      ) : (
        <>
          <form onSubmit={submit} className="card mt-8 space-y-5 p-6">
            <div>
              <label htmlFor="report-type" className="block font-bold">What are you reporting?</label>
              <select id="report-type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, value: "" })} className="mt-2 w-full rounded-xl border border-line bg-white p-3">
                <option value="account">Bank account number</option>
                <option value="phone">Phone number / DuitNow phone ID</option>
              </select>
            </div>
            <div>
              <label htmlFor="report-value" className="block font-bold">{form.type === "account" ? "Account number" : "Phone number"}</label>
              <input id="report-value" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} inputMode="numeric" autoComplete="off" required
                className="mt-2 w-full rounded-xl border border-line bg-white p-3" />
            </div>
            <div>
              <label htmlFor="report-description" className="block font-bold">What happened?</label>
              <textarea id="report-description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} minLength={20} maxLength={1000} required rows={5}
                className="mt-2 w-full rounded-xl border border-line bg-white p-3" placeholder="Describe the request, where you received it and why it seemed suspicious." />
              <p className="mt-1 text-xs text-ink/60">20 to 1000 characters. An admin will read this before making a decision.</p>
            </div>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            {notice && <p role="status" className="text-sm text-safe">{notice}</p>}
            <button disabled={saving} className="btn btn-primary">{saving ? "Submitting…" : "Submit report"}</button>
          </form>
          <section className="mt-10">
            <h2 className="text-2xl">My reports</h2>
            {items === undefined ? <p className="mt-4 text-ink/60">Loading…</p> : items === null ? <p className="mt-4 text-ink/60">Reports unavailable right now.</p> : items.length === 0 ? <p className="mt-4 text-ink/60">You have not submitted a report yet.</p> : (
              <ul className="card mt-4 divide-y divide-line px-5">
                {items.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-4">
                  <span><b>{item.type === "account" ? "Bank account" : "Phone"}</b> · {maskIndicator(item.value)}</span>
                  <span className="rounded-full bg-sky px-3 py-1 text-sm capitalize">{item.status}</span>
                </li>)}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
