import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { quizzes } from "../data/quizzes";
import { useAuth } from "../context/AuthContext";
import { saveActivityResult } from "../services/firestore";
import Icon from "../components/Icon";

export default function Quiz() {
  const [params] = useSearchParams();
  const quiz = quizzes.find((item) => item.id === params.get("level"));
  if (!quiz) return <QuizLevels />;
  return <QuizSession key={quiz.id} quiz={quiz} />;
}

function QuizLevels() {
  return (
    <div className="max-w-3xl">
      <span className="eyebrow"><Icon name="check" className="h-4 w-4" />Practice</span>
      <h1 className="mt-3 text-4xl sm:text-5xl">Choose a quiz level</h1>
      <p className="mt-3 text-lg text-ink/70">Each level has four questions. You can try any level and use the explanations to learn from mistakes.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {quizzes.map((quiz) => <Link key={quiz.id} to={`/quiz?level=${quiz.id}`} className="card flex flex-col p-6 hover:shadow-[var(--shadow-lift)]">
          <span className="eyebrow">Level {quiz.level}</span>
          <h2 className="mt-4 text-xl">{quiz.title}</h2>
          <p className="mt-2 flex-1 text-sm text-ink/65">{quiz.summary}</p>
          <span className="mt-5 flex items-center gap-1 font-bold text-blue">Start level <Icon name="arrow" className="h-4 w-4" /></span>
        </Link>)}
      </div>
      <Link to="/dashboard" className="mt-6 inline-block font-bold text-blue underline">See my scoreboard</Link>
    </div>
  );
}

function QuizSession({ quiz }) {
  const { user } = useAuth();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [missedTopics, setMissedTopics] = useState([]);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const q = quiz.questions[i];
  const total = quiz.questions.length;
  const nextQuiz = quizzes.find((item) => item.level === quiz.level + 1);

  const choose = (idx) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === q.answer) setScore((value) => value + 1);
    else setMissedTopics((topics) => [...topics, q.topic]);
  };

  const next = async () => {
    if (saving) return;
    if (i + 1 < total) { setI(i + 1); setPicked(null); return; }
    setDone(true);
    if (user) {
      setSaving(true);
      try { await saveActivityResult(user.uid, { type: "quiz", activityId: quiz.id, score, total, missedTopics }); }
      catch { setSaveError("Your score could not be saved. You can still try again."); }
      finally { setSaving(false); }
    }
  };

  const restart = () => {
    setI(0); setPicked(null); setScore(0); setMissedTopics([]);
    setDone(false); setSaveError("");
  };

  if (done) return (
    <div className="card mx-auto max-w-xl p-8 text-center sm:p-10">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-sky text-blue"><Icon name="sparkle" className="h-8 w-8" /></span>
      <p className="mt-5 text-ink/65">Level {quiz.level} · {quiz.title}</p>
      <h1 className="mt-1 text-7xl text-blue">{score}/{total}</h1>
      <p className="mt-3 text-lg">{score >= Math.ceil(total * 0.75) ? "Level passed. Keep practising what you learned." : "Review the explanations and try this level again."}</p>
      {saving && <p className="mt-3 text-sm text-ink/60">Saving your score…</p>}
      {saveError && <p role="alert" className="mt-3 text-sm text-danger">{saveError}</p>}
      {!user && <p className="mt-3 text-sm text-ink/60">Log in to save your score on your dashboard.</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" disabled={saving} onClick={restart} className="btn btn-primary">Try this level again</button>
        <Link to="/quiz" className="btn btn-soft">All levels</Link>
        {nextQuiz && <Link to={`/quiz?level=${nextQuiz.id}`} className="btn btn-soft">Try level {nextQuiz.level}</Link>}
        <Link to="/dashboard" className="btn btn-soft">My scoreboard</Link>
      </div>
    </div>
  );

  const correct = picked === q.answer;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between gap-4">
        <Link to="/quiz" className="eyebrow"><Icon name="back" className="h-4 w-4" />Level {quiz.level}: {quiz.title}</Link>
        <p className="text-sm text-ink/60">Question {i + 1} of {total}</p>
      </div>
      <div className="mt-4 flex gap-1.5" aria-label={`Question ${i + 1} of ${total}`}>
        {quiz.questions.map((_, index) => <span key={index} className={`h-2 flex-1 rounded-full ${index < i || (index === i && picked !== null) ? "bg-blue" : index === i ? "bg-azure/50" : "bg-line"}`} />)}
      </div>
      <h1 key={i} className="rise mt-8 text-2xl leading-snug sm:text-3xl">{q.q}</h1>
      <div className="mt-6 space-y-3">
        {q.options.map((option, index) => {
          let cls = "border-line bg-white hover:border-azure hover:bg-sky/40";
          let badge = "bg-sky text-blue";
          if (picked !== null && index === q.answer) { cls = "border-safe bg-safe/[.07]"; badge = "bg-safe text-white"; }
          else if (picked === index) { cls = "border-danger bg-danger/[.07]"; badge = "bg-danger text-white"; }
          else if (picked !== null) cls = "border-line bg-white opacity-55";
          return <button key={index} type="button" onClick={() => choose(index)} disabled={picked !== null}
            className={`flex w-full items-center gap-4 rounded-3xl border-2 px-4 py-4 text-left text-lg transition ${cls}`}>
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-bold ${badge}`}>
              {picked !== null && index === q.answer ? <Icon name="tick" className="h-5 w-5" strokeWidth={2.4} /> : String.fromCharCode(65 + index)}
            </span>
            {option}
          </button>;
        })}
      </div>
      {picked !== null && <div className={`rise mt-6 rounded-3xl p-5 sm:p-6 ${correct ? "bg-safe/[.08]" : "bg-sky"}`}>
        <p className={`flex items-center gap-2 font-bold ${correct ? "text-safe" : "text-blue-dark"}`}>
          <Icon name={correct ? "sparkle" : "bulb"} />{correct ? "Correct, well spotted." : "Not this one. Here's why:"}
        </p>
        <p className="mt-2">{q.explain}</p>
        <button type="button" disabled={saving} onClick={next} className="btn btn-primary mt-5">
          {i + 1 < total ? "Next question" : "See my score"} <Icon name="arrow" className="h-4 w-4" />
        </button>
      </div>}
    </div>
  );
}
