import { Link } from "react-router-dom";
import { isFirebaseConfigured } from "../lib/firebase";
import CheckPanel from "../components/CheckPanel";
import ArticleCard from "../components/ArticleCard";
import Icon from "../components/Icon";
import { articles } from "../data/articles";

const steps = [
  { icon: "message", title: "Tell us what you got", text: "An account number, phone number or photo of a QR code." },
  { icon: "search", title: "See what we can check", text: "We inspect QR payment data and show which report sources are available." },
  { icon: "shieldCheck", title: "Know the next step", text: "See any warning signs, the limits of the check and where to verify further." },
];

export default function Home() {
  return (
    <div>
      {!isFirebaseConfigured && (
        <p className="mb-6 flex items-start gap-3 rounded-2xl border border-warn/25 bg-warn/[.07] px-4 py-3 text-sm">
          <Icon name="bulb" className="mt-0.5 h-5 w-5 shrink-0 text-warn" />
          <span>Login, reporting and saved checks are off until Firebase is set up in <code>.env</code>. Official police records are not connected.</span>
        </p>
      )}

      {/* Hero: the check itself, so people can use it straight away */}
      <section className="relative -mx-4 overflow-hidden border-y border-line bg-gradient-to-br from-white via-white to-sky px-4 pb-6 pt-8 sm:mx-0 sm:rounded-[2.5rem] sm:border sm:px-10 sm:pb-10 sm:pt-12">
        <span aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-periwinkle/40 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-[1.25fr_1fr]">
          <div>
            <span className="eyebrow"><Icon name="heart" className="h-4 w-4" />Here to help, free to use</span>
            <h1 className="mt-4 text-[2.6rem] leading-[1.05] sm:text-6xl md:text-[3.25rem] xl:text-6xl">
              Check before{" "}
              <span className="relative inline-block italic text-blue">
                you pay.
                <Squiggle />
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink/70">
              Got an account number, phone number or QR code from someone you don't know? Check what the app can inspect, see its limits and verify before you pay.
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/70">
              {["No sign-up needed", "Takes seconds", "Clear next steps"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-safe/10 text-safe"><Icon name="tick" className="h-3.5 w-3.5" strokeWidth={2.4} /></span>{t}
                </li>
              ))}
            </ul>
          </div>
          <HeroArt />
        </div>
        <div className="relative mt-8"><CheckPanel /></div>
        <div className="relative mt-6 flex flex-wrap justify-center gap-4 text-sm">
          <Link to="/message" className="font-bold text-blue underline">Check a suspicious message</Link>
          <Link to="/help" className="font-bold text-blue underline">Already paid? Get help</Link>
        </div>
      </section>

      {/* How it works */}
      <section className="mt-16">
        <h2 className="text-3xl">How it works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="card relative p-5">
              <span className="absolute right-5 top-4 font-display text-4xl font-semibold text-periwinkle">{i + 1}</span>
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sky text-blue"><Icon name={s.icon} /></span>
              <h3 className="mt-4 text-lg">{s.title}</h3>
              <p className="mt-1 text-ink/65">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Learn */}
      <section className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl">Learn the tricks scammers use</h2>
            <p className="mt-2 max-w-lg text-ink/70">Short reads, a quiz and a game about the scams Malaysians run into most.</p>
          </div>
          <Link to="/learn" className="flex items-center gap-1.5 font-bold text-blue hover:underline">All articles <Icon name="arrow" className="h-4 w-4" /></Link>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => <li key={a.id}><ArticleCard article={a} showSummary={false} /></li>)}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/game" className="btn btn-primary"><Icon name="game" />Play Risky or safer?</Link>
          <Link to="/quiz" className="btn btn-soft"><Icon name="check" />Take the quiz</Link>
        </div>
      </section>

      {/* A calm, human reminder */}
      <section className="mt-16 flex flex-col gap-4 rounded-[2rem] bg-ink p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/10 text-azure"><Icon name="clock" className="h-7 w-7" /></span>
        <div>
          <h2 className="text-2xl">Feeling rushed to pay right now?</h2>
          <p className="mt-1 text-white/75">That pressure is often the scam itself. It's okay to pause, hang up and check with someone you trust. A real bank or officer will wait.</p>
        </div>
      </section>
    </div>
  );
}

function Squiggle() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 16" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full text-azure/70">
      <path d="M2 10 C 30 2, 50 14, 80 8 S 140 3, 198 9" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

// A friendly phone-and-shield illustration, drawn with simple shapes
function HeroArt() {
  return (
    <svg viewBox="0 0 280 230" className="mx-auto hidden w-full max-w-[300px] md:block" aria-hidden="true">
      <ellipse cx="140" cy="212" rx="96" ry="10" fill="#C7D6FF" opacity=".55" />
      {/* phone */}
      <rect x="78" y="16" width="124" height="190" rx="22" fill="#16264A" />
      <rect x="86" y="26" width="108" height="170" rx="15" fill="#fff" />
      <rect x="122" y="32" width="36" height="5" rx="2.5" fill="#DFE6F5" />
      {/* payment slip on screen */}
      <rect x="98" y="50" width="84" height="12" rx="6" fill="#EAF0FF" />
      <rect x="98" y="72" width="60" height="8" rx="4" fill="#DFE6F5" />
      <rect x="98" y="88" width="84" height="18" rx="6" fill="#EAF0FF" />
      <rect x="104" y="94" width="50" height="6" rx="3" fill="#6E95FF" />
      <rect x="98" y="116" width="44" height="8" rx="4" fill="#DFE6F5" />
      <rect x="98" y="160" width="84" height="22" rx="11" fill="#2E62F0" />
      <rect x="120" y="168" width="40" height="6" rx="3" fill="#fff" opacity=".9" />
      {/* shield badge */}
      <g transform="translate(176 92)">
        <circle cx="30" cy="30" r="34" fill="#fff" />
        <path d="M30 6l20 7.5v15C50 41 41.5 50.5 30 53 18.5 50.5 10 41 10 28.5v-15L30 6z" fill="#2E62F0" />
        <path d="M21 30l6.5 6.5L40 24" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* chat bubble */}
      <g transform="translate(18 40)">
        <rect width="74" height="40" rx="14" fill="#fff" stroke="#DFE6F5" strokeWidth="1.5" />
        <path d="M54 39l8 10 2-10" fill="#fff" stroke="#DFE6F5" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="54" y="37" width="10" height="4" fill="#fff" />
        <circle cx="22" cy="20" r="4" fill="#6E95FF" />
        <circle cx="37" cy="20" r="4" fill="#6E95FF" opacity=".7" />
        <circle cx="52" cy="20" r="4" fill="#6E95FF" opacity=".4" />
      </g>
      {/* sparkles */}
      <path d="M232 30v14M225 37h14" stroke="#6E95FF" strokeWidth="3" strokeLinecap="round" />
      <path d="M40 150v10M35 155h10" stroke="#C7D6FF" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
