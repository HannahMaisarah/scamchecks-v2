import { Link, useParams } from "react-router-dom";
import { articles } from "../data/articles";
import Icon from "../components/Icon";

export default function ArticleDetail() {
  const { id } = useParams();
  const a = articles.find((x) => x.id === id);
  if (!a) return <p>This article doesn't exist. <Link to="/learn" className="font-bold text-blue underline">See all articles</Link></p>;

  const [first, ...rest] = a.body.split("\n\n");

  return (
    <article className="mx-auto max-w-2xl">
      <Link to="/learn" className="inline-flex items-center gap-1.5 text-sm font-bold text-blue hover:underline"><Icon name="back" className="h-4 w-4" />All articles</Link>
      <span className="eyebrow mt-8">{a.category}</span>
      <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">{a.title}</h1>
      <p className="mt-3 flex items-center gap-1.5 text-sm text-ink/55"><Icon name="clock" className="h-4 w-4" />About 2 minutes to read</p>
      {a.videoUrl && (
        <div className="mt-6 aspect-video overflow-hidden rounded-3xl border border-line">
          <iframe src={a.videoUrl} title={a.title} className="h-full w-full" allowFullScreen />
        </div>
      )}
      <p className="mt-8 text-xl leading-relaxed text-ink/90">{first}</p>
      {rest.map((p, i) => <p key={i} className="mt-5 text-lg leading-relaxed text-ink/80">{p}</p>)}
      {a.sourceUrl && <p className="mt-6 text-sm text-ink/60">Further reading: <a href={a.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-blue underline">{a.sourceLabel}</a></p>}

      <div className="card mt-12 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-xl font-semibold">Feel ready?</p>
          <p className="text-ink/65">See how much stuck with a short quiz.</p>
        </div>
        <Link to="/quiz" className="btn btn-primary shrink-0">Test yourself <Icon name="arrow" className="h-4 w-4" /></Link>
      </div>
    </article>
  );
}
