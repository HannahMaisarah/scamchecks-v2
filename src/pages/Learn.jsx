import { Link } from "react-router-dom";
import { articles } from "../data/articles";
import ArticleCard from "../components/ArticleCard";
import Icon from "../components/Icon";

export default function Learn() {
  return (
    <div>
      <span className="eyebrow"><Icon name="book" className="h-4 w-4" />Learn</span>
      <h1 className="mt-3 text-4xl sm:text-5xl">Learn how scams work</h1>
      <p className="mt-3 max-w-xl text-lg text-ink/70">Each article takes about two minutes. Read one, then test yourself. Knowing the tricks is the best protection.</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => <li key={a.id}><ArticleCard article={a} /></li>)}
      </ul>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link to="/quiz" className="group relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue to-blue-dark p-6 text-white shadow-[var(--shadow-lift)]">
          <span aria-hidden="true" className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15"><Icon name="check" /></span>
          <span className="mt-4 block font-display text-2xl font-semibold">Take the quiz</span>
          <span className="mt-1 block text-white/80">Three levels of short quizzes, from basics to safer decisions.</span>
          <span className="mt-4 flex items-center gap-1.5 font-bold">Start <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
        </Link>
        <Link to="/game" className="group relative overflow-hidden rounded-[2rem] bg-ink p-6 text-white shadow-[var(--shadow-lift)]">
          <span aria-hidden="true" className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-azure/20" />
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-azure"><Icon name="game" /></span>
          <span className="mt-4 block font-display text-2xl font-semibold">Play Risky or safer?</span>
          <span className="mt-1 block text-white/75">Practise spotting warnings and safer actions.</span>
          <span className="mt-4 flex items-center gap-1.5 font-bold">Play <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
        </Link>
      </div>
    </div>
  );
}
