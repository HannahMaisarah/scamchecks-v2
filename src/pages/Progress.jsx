import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAssessments, getProgress } from "../services/firestore";
import { getMyReports } from "../services/reports";
import { useAuth } from "../context/AuthContext";
import { summarizeLearning, topicRoutes } from "../lib/learning";
import { maskIndicator } from "../lib/reportKeys";
import { articles } from "../data/articles";
import Icon from "../components/Icon";

const checkLabel = { caution: "Check further", unverified: "Unverified", unidentified: "Unidentified", low: "Low", medium: "Medium", high: "High" };

export default function Progress() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([getAssessments(user.uid), getProgress(user.uid), getMyReports(user.uid)])
      .then(([checks, progress, reports]) => {
        if (active) setData({
          checks: checks.status === "fulfilled" ? checks.value : null,
          progress: progress.status === "fulfilled" ? progress.value : null,
          reports: reports.status === "fulfilled" ? reports.value : null,
        });
      });
    return () => { active = false; };
  }, [user.uid]);

  if (!data) return <p className="text-ink/60">Loading your dashboard…</p>;
  const learning = summarizeLearning(data.progress || []);
  const pendingReports = data.reports?.filter((item) => item.status === "pending").length;
  const nextTopic = learning.suggestedTopic;
  const suggestedArticle = articles.find((article) => topicRoutes[nextTopic] === `/learn/${article.id}`);

  return (
    <div>
      <span className="eyebrow"><Icon name="chart" className="h-4 w-4" />Your dashboard</span>
      <h1 className="mt-3 text-4xl sm:text-5xl">{user.displayName ? `Welcome back, ${user.displayName.split(" ")[0]}` : "My dashboard"}</h1>
      <p className="mt-3 text-ink/70">Your checks, reports and learning in one place. Scores here are yours only.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <SummaryCard label="Saved checks" value={data.checks?.length ?? "—"} icon="search" to="/history" />
        <SummaryCard label="Reports pending" value={pendingReports ?? "—"} icon="message" to="/report" />
        <SummaryCard label="Quiz levels passed" value={data.progress ? `${learning.completedLevels}/3` : "—"} icon="check" to="/quiz" />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <div className="flex items-center justify-between gap-3"><h2 className="text-2xl">Recent checks</h2><Link to="/history" className="text-sm font-bold text-blue underline">See all</Link></div>
          {data.checks === null ? <Unavailable name="Check history" /> : data.checks.length === 0 ? <p className="mt-4 text-ink/60">No checks saved yet. <Link to="/check" className="font-bold text-blue underline">Check a payment</Link>.</p> : (
            <ul className="mt-4 divide-y divide-line">
              {data.checks.slice(0, 3).map((item) => <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0"><p className="truncate font-bold">{item.value}</p><p className="text-xs text-ink/60">{item.inputType === "qr" ? "QR code" : item.inputType === "phone" ? "Phone" : "Bank account"}</p></div>
                <span className="shrink-0 text-sm text-ink/70">{checkLabel[item.status] || "Older result"}</span>
              </li>)}
            </ul>
          )}
        </section>

        <section className="card p-6">
          <div className="flex items-center justify-between gap-3"><h2 className="text-2xl">My reports</h2><Link to="/report" className="text-sm font-bold text-blue underline">See all</Link></div>
          {data.reports === null ? <Unavailable name="Report status" detail="The new Firestore rules and indexes may still need deployment." /> : data.reports.length === 0 ? <p className="mt-4 text-ink/60">No community reports submitted.</p> : (
            <ul className="mt-4 divide-y divide-line">
              {data.reports.slice(0, 3).map((item) => <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <div><p className="font-bold">{item.type === "account" ? "Bank account" : "Phone"} · {maskIndicator(item.value)}</p><p className="text-xs text-ink/60">Community report</p></div>
                <span className="shrink-0 rounded-full bg-sky px-3 py-1 text-sm capitalize">{item.status}</span>
              </li>)}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-10">
        <h2 className="text-3xl">Your scoreboard</h2>
        <p className="mt-2 text-ink/65">Your best result for each activity. Levels count in order from Level 1; score at least 75% to pass each one.</p>
        {data.progress === null ? <Unavailable name="Learning progress" /> : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {learning.results.map((result) => <ScoreCard key={result.id} label={`Level ${result.level}: ${result.title}`} best={result.best} attempts={result.attempts} passed={result.passed} to={`/quiz?level=${result.id}`} />)}
            <ScoreCard label="Risky or safer? game" best={learning.game.best} attempts={learning.game.attempts} to="/game" />
          </div>
        )}
      </section>

      <section className="card mt-8 p-6">
        <h2 className="text-2xl">What to practise next</h2>
        {nextTopic ? (
          <p className="mt-2 text-ink/70">A recent answer suggests revisiting {suggestedArticle?.title || "what to do after a scam"}.</p>
        ) : <p className="mt-2 text-ink/70">{learning.nextQuiz ? `Try Level ${learning.nextQuiz.level}: ${learning.nextQuiz.title}.` : "You have passed all three quiz levels. Keep practising with the game."}</p>}
        <Link to={nextTopic ? topicRoutes[nextTopic] : learning.nextQuiz ? `/quiz?level=${learning.nextQuiz.id}` : "/game"} className="btn btn-primary mt-5">
          {nextTopic ? "Review this topic" : learning.nextQuiz ? "Start the next level" : "Play the game"} <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}

function SummaryCard({ label, value, icon, to }) {
  return <Link to={to} className="card flex items-center gap-4 p-5 hover:shadow-[var(--shadow-lift)]">
    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sky text-blue"><Icon name={icon} /></span>
    <span><span className="block text-sm text-ink/60">{label}</span><span className="font-display text-3xl font-semibold text-blue">{value}</span></span>
  </Link>;
}

function ScoreCard({ label, best, attempts, passed, to }) {
  return <Link to={to} className="card flex items-center justify-between gap-3 p-5 hover:shadow-[var(--shadow-lift)]">
    <span><span className="block font-bold">{label}</span><span className="text-sm text-ink/60">{attempts} {attempts === 1 ? "attempt" : "attempts"}{passed ? " · passed" : ""}</span></span>
    <span className="font-display text-3xl font-semibold text-blue">{best === null ? "—" : `${best}%`}</span>
  </Link>;
}

function Unavailable({ name, detail }) {
  return <p className="mt-4 rounded-xl bg-warn/10 p-3 text-sm text-ink/70">{name} is unavailable right now. {detail || "Please try again later."}</p>;
}
