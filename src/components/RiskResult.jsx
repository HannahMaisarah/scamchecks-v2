import Icon from "./Icon";
import { Link } from "react-router-dom";

const tone = {
  low: { stamp: "border-green-700 text-green-700", soft: "bg-green-50 text-green-700", word: "Low", say: "The demo sample has no recorded warning signs.", icon: "shield" },
  medium: { stamp: "border-warn text-warn", soft: "bg-warn/10 text-warn", word: "Medium", say: "The demo sample has a warning sign.", icon: "shield" },
  high: { stamp: "border-danger text-danger", soft: "bg-danger/10 text-danger", word: "High", say: "The demo sample has strong warning signs.", icon: "shield" },
  unidentified: { stamp: "border-blue text-blue", soft: "bg-sky text-blue", word: "Unidentified", say: "No risk information is available for this sample.", icon: "bulb" },
  unverified: { stamp: "border-blue text-blue", soft: "bg-sky text-blue", word: "Unverified", say: "We cannot verify this recipient.", icon: "bulb" },
  caution: { stamp: "border-warn text-warn", soft: "bg-warn/10 text-warn", word: "Check further", say: "This check found a warning sign.", icon: "shield" },
};
const typeName = { account: "Bank account", phone: "Phone / DuitNow ID", qr: "QR code" };

export default function RiskResult({ result }) {
  const t = tone[result.status] || tone.unverified;
  return (
    <section aria-live="polite" className="rise mx-auto mt-10 max-w-xl drop-shadow-[0_22px_34px_rgba(46,98,240,.16)]">
      <div className="slip-edge rotate-180" />
      <div className="relative bg-white px-6 pb-7 pt-4 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-line pb-5">
          <div className="min-w-0">
            <p className="text-sm text-ink/55">{typeName[result.inputType] || "Checked"}</p>
            <p className="break-all text-2xl font-bold tracking-[0.06em] tabular-nums">{result.checked}</p>
          </div>
          <div className={`stamp rounded-xl border-[3px] px-3 py-1 text-center font-display text-xl font-bold uppercase leading-tight ${t.stamp}`}>{t.word}</div>
        </div>
        {result.demo && <p className="mt-3 rounded-xl bg-sky px-3 py-2 text-sm font-bold text-blue">Fictional demo result. Do not use this rating to judge a real payment.</p>}

        <div className="mt-5 flex items-center gap-3">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${t.soft}`}><Icon name={t.icon} /></span>
          <p className="font-display text-xl font-semibold">{t.say}</p>
        </div>

        <h3 className="mt-7 text-lg">What this check found</h3>
        <ul className="mt-2 space-y-2.5">
          {result.reasons.map((r, i) => <li key={i} className="flex gap-3"><span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-blue" />{r}</li>)}
        </ul>

        <div className="mt-6 rounded-2xl bg-mist p-4 text-sm">
          <h3 className="font-bold">Data used</h3>
          <p className="mt-1">{result.sources?.length ? result.sources.join(", ") : "No scam-report data source connected"}</p>
          <p className="mt-2 text-ink/70">{result.limitations}</p>
        </div>

        <h3 className="mt-7 text-lg">What you can do next</h3>
        <ol className="mt-3 space-y-2">
          {result.recommendations.map((r, i) => (
            <li key={i} className="flex gap-3 rounded-2xl bg-sky/70 px-4 py-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-sm font-bold text-blue">{i + 1}</span>
              <span>{r}</span>
            </li>
          ))}
        </ol>
        <a className="btn btn-soft mt-5" href="https://semakmule.rmp.gov.my/" target="_blank" rel="noopener noreferrer">
          Open official PDRM Semak Mule <Icon name="arrow" className="h-4 w-4" />
        </a>
        <Link className="mt-4 block font-bold text-blue underline" to="/report">Report a suspicious number</Link>
        <Link className="mt-2 block font-bold text-blue underline" to="/help">Already paid? Get help now</Link>
      </div>
      <div className="slip-edge" />
    </section>
  );
}
