import { Link } from "react-router-dom";
import Icon from "./Icon";

const iconFor = { "mule-accounts": "users", "qr-scams": "qr", impersonation: "call" };

export default function ArticleCard({ article, showSummary = true }) {
  return (
    <Link to={`/learn/${article.id}`}
      className="card group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sky text-blue transition-colors group-hover:bg-blue group-hover:text-white">
        <Icon name={iconFor[article.id] || "bulb"} />
      </span>
      <span className="mt-4 text-sm font-bold text-blue">{article.category}</span>
      <span className="mt-1 font-display text-xl font-semibold leading-snug">{article.title}</span>
      {showSummary && <span className="mt-2 text-ink/65">{article.summary}</span>}
      <span className="mt-auto flex items-center gap-1.5 pt-4 text-sm font-bold text-blue">
        Read in 2 min <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
