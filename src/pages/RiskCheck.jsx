import CheckPanel from "../components/CheckPanel";
import Icon from "../components/Icon";
import { Link } from "react-router-dom";

export default function RiskCheck() {
  return (
    <div>
      <span className="eyebrow"><Icon name="search" className="h-4 w-4" />Check a payment</span>
      <h1 className="mt-3 text-4xl sm:text-5xl">Not sure about a payment?</h1>
      <p className="mt-3 max-w-xl text-lg text-ink/70">Check an account, phone number or QR code. We'll show what we could inspect, what remains unverified and what to do next.</p>
      <p className="mt-3 text-sm text-ink/65">Have a suspicious text instead? <Link to="/message" className="font-bold text-blue underline">Check the message</Link>.</p>
      <p className="mt-2 text-sm text-ink/65">See the FYP1 research model separately in the <Link to="/ml-demo" className="font-bold text-blue underline">machine learning demo</Link>.</p>
      <div className="mt-8"><CheckPanel /></div>
    </div>
  );
}
