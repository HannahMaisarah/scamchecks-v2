import { useState } from "react";
import { Link } from "react-router-dom";
import { analyzeMessage } from "../lib/messageChecker";
import Icon from "../components/Icon";

const example = "Hi Mum, I lost my phone. This is my new number. Please transfer RM800 urgently.";

export default function CheckMessage() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const check = (event) => {
    event.preventDefault();
    setError("");
    try { setResult(analyzeMessage(message)); }
    catch (err) { setResult(null); setError(err.message); }
  };

  return (
    <div className="max-w-3xl">
      <span className="eyebrow"><Icon name="message" className="h-4 w-4" />Check a message</span>
      <h1 className="mt-3 text-4xl sm:text-5xl">Received a suspicious message?</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink/70">Paste its text to see common scam warning signs and what to check next. The analysis runs in your browser; the message is not saved or sent to our API.</p>

      <form onSubmit={check} className="card mt-8 p-5 sm:p-7">
        <label htmlFor="message-text" className="font-bold">Message text</label>
        <textarea id="message-text" value={message} onChange={(event) => { setMessage(event.target.value); setResult(null); setError(""); }}
          rows={8} maxLength={3000} placeholder="Paste an SMS, WhatsApp or other message here. Remove private details first."
          className="mt-3 w-full rounded-2xl border-2 border-line bg-mist p-4 text-ink focus:border-blue focus:bg-white focus:outline-none" />
        <p className="mt-1 text-sm text-ink/60">Remove passwords, OTPs, IC numbers and private details before pasting. 15 to 3000 characters.</p>
        {error && <p role="alert" className="mt-3 rounded-xl bg-danger/10 p-3 text-danger">{error}</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn btn-primary" type="submit">Check this message <Icon name="arrow" className="h-4 w-4" /></button>
          <button className="btn btn-soft" type="button" onClick={() => { setMessage(example); setResult(null); setError(""); }}>Try an example</button>
          {message && <button className="text-sm font-bold text-blue underline" type="button" onClick={() => { setMessage(""); setResult(null); setError(""); }}>Clear</button>}
        </div>
      </form>

      {result && <section aria-live="polite" className="card mt-8 p-5 sm:p-7">
        <span className="eyebrow"><Icon name={result.findings.length ? "shield" : "bulb"} className="h-4 w-4" />Message review</span>
        <h2 className="mt-3 text-3xl">{result.findings.length ? `${result.findings.length} warning sign${result.findings.length === 1 ? "" : "s"} found` : "No common warning signs found"}</h2>
        <p className="mt-2 text-ink/70">{result.findings.length ? "Pause and verify the request through a channel you already trust." : "This result cannot confirm who sent the message or whether its claims are true."}</p>
        {result.findings.length > 0 && <ul className="mt-6 space-y-3">
          {result.findings.map((finding) => <li key={finding.id} className="rounded-2xl bg-sky p-4">
            <h3 className="font-bold">{finding.title}</h3>
            <p className="mt-1 text-sm text-ink/75">{finding.explain}</p>
          </li>)}
        </ul>}
        <p className="mt-6 rounded-2xl bg-mist p-4 text-sm text-ink/70">{result.limitations}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/check" className="btn btn-soft">Check payment details</Link>
          <Link to="/help" className="btn btn-soft">Already paid? Get help</Link>
        </div>
      </section>}
    </div>
  );
}
