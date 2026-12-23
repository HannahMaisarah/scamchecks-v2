import { Link } from "react-router-dom";
import Icon from "../components/Icon";
export default function NotFound() {
  return (
    <div className="card mx-auto max-w-lg p-8 text-center sm:p-10">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-sky text-blue"><Icon name="search" className="h-8 w-8" /></span>
      <h1 className="mt-5 text-4xl">We couldn't find that page</h1>
      <p className="mt-2 text-ink/65">The link may be old or mistyped. Let's get you back on track.</p>
      <Link to="/" className="btn btn-primary mt-6">Go to the home page</Link>
    </div>
  );
}
