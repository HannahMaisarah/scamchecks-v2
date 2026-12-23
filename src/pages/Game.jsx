import { useState } from "react";
import { Link } from "react-router-dom";
import { scenarios } from "../data/scenarios";
import { useAuth } from "../context/AuthContext";
import { saveActivityResult } from "../services/firestore";
import Icon from "../components/Icon";

// Each scenario asks whether it describes a warning or a safer action.
export default function Game() {
  const { user } = useAuth();
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState(null); // { correct, saysRisky }
  const [score, setScore] = useState(0);
  const [missedTopics, setMissedTopics] = useState([]);
  const [saveError, setSaveError] = useState("");
  const total = scenarios.length;
  const s = scenarios[i];

  const guess = (saysRisky) => {
    if (answer !== null) return;
    const correct = saysRisky === s.isRisky;
    setAnswer({ correct, saysRisky });
    if (correct) setScore((x) => x + 1);
    else setMissedTopics((topics) => [...topics, s.topic]);
  };

  const next = async () => {
    const nextI = i + 1;
    setI(nextI); setAnswer(null);
    if (nextI >= total && user) {
      try { await saveActivityResult(user.uid, { type: "game", activityId: "risk-or-safer", score, total, missedTopics }); }
      catch { setSaveError("Your score could not be saved. You can still play again."); }
    }
  };

  if (i >= total) return (
    <div className="card mx-auto max-w-xl p-8 text-center sm:p-10">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-sky text-blue"><Icon name="sparkle" className="h-8 w-8" /></span>
      <p className="mt-5 text-ink/65">You answered</p>
      <h1 className="text-7xl text-blue">{score} of {total}</h1>
      <p className="mt-3 text-lg">{score === total ? "You identified every warning and safer action in this round." : "Review the explanations and try another round."}</p>
      {saveError && <p role="alert" className="mt-3 text-sm text-danger">{saveError}</p>}
      {!user && <p className="mt-3 text-sm text-ink/60">Log in to save your score on your dashboard.</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button onClick={() => { setI(0); setScore(0); setMissedTopics([]); setSaveError(""); }} className="btn btn-primary">Play again</button>
        <Link to="/dashboard" className="btn btn-soft">My scoreboard</Link>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-xl">
      <span className="eyebrow"><Icon name="game" className="h-4 w-4" />Game</span>
      <div className="mt-3 flex items-end justify-between gap-4">
        <h1 className="text-4xl">Risky or safer?</h1>
        <p className="rounded-full bg-white px-3 py-1 text-sm text-ink/65 ring-1 ring-line">{i + 1} of {total} · score {score}</p>
      </div>

      <div className="mt-6 overflow-hidden rounded-[2rem] border border-line bg-white shadow-[var(--shadow-lift)]">
        <div className="flex items-center gap-3 border-b border-line bg-white px-5 py-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-sky text-blue"><Icon name="message" /></span>
          <div>
            <p className="font-bold leading-tight">New message</p>
            <p className="text-xs text-ink/55">Is this a warning or a safer action?</p>
          </div>
        </div>

        <div className="space-y-3 bg-[linear-gradient(180deg,var(--color-sky),var(--color-mist))] p-4 sm:p-5">
          <div key={i} className="rise max-w-[88%] rounded-3xl rounded-tl-md bg-white px-5 py-4 text-lg leading-relaxed shadow-sm">{s.text}</div>

          {answer === null ? (
            <div className="flex w-16 items-center justify-center gap-1 rounded-full bg-white px-3 py-2.5 shadow-sm" aria-hidden="true">
              <span className="dot h-1.5 w-1.5 rounded-full bg-ink/50" /><span className="dot h-1.5 w-1.5 rounded-full bg-ink/50" /><span className="dot h-1.5 w-1.5 rounded-full bg-ink/50" />
            </div>
          ) : (
            <>
              <div className="rise ml-auto w-fit max-w-[80%] rounded-3xl rounded-tr-md bg-blue px-5 py-3 text-white">
                I think this is {answer.saysRisky ? "risky" : "a safer action"}.
              </div>
              <div className={`rise rise-2 max-w-[88%] rounded-3xl rounded-tl-md border-l-4 bg-white px-5 py-4 shadow-sm ${answer.correct ? "border-safe" : "border-danger"}`}>
                <p className={`font-bold ${answer.correct ? "text-safe" : "text-danger"}`}>
                  {answer.correct ? "You got it." : "Not quite."} This is {s.isRisky ? "risky" : "a safer action"}.
                </p>
                <p className="mt-1 text-ink/80">{s.explain}</p>
              </div>
            </>
          )}
        </div>
      </div>

      {answer === null ? (
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button onClick={() => guess(true)} className="btn border-2 border-danger/30 bg-white py-4 text-lg text-danger hover:bg-danger hover:text-white">
            <Icon name="shield" />Risky
          </button>
          <button onClick={() => guess(false)} className="btn border-2 border-safe/30 bg-white py-4 text-lg text-safe hover:bg-safe hover:text-white">
            <Icon name="tick" />Safer
          </button>
        </div>
      ) : (
        <button onClick={next} className="btn btn-primary mt-5 w-full py-4 text-lg">
          {i + 1 < total ? "Next message" : "See my score"} <Icon name="arrow" />
        </button>
      )}
    </div>
  );
}
