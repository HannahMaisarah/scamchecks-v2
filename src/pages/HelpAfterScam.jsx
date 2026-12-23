import { Link } from "react-router-dom";
import Icon from "../components/Icon";

const steps = [
  {
    title: "Contact your bank or call 997 now",
    text: "Use your bank's official 24-hour hotline, or call the National Scam Response Centre (NSRC) at 997. Tell them about the transaction as soon as you notice the scam. If more than 24 hours have passed, still report it to your bank.",
  },
  {
    title: "Keep the details",
    text: "Save transaction receipts, account or phone numbers, dates, messages and screenshots. These details help your bank, NSRC and police understand what happened.",
  },
  {
    title: "Make a police report",
    text: "After contacting the bank or NSRC, report the incident at your nearest police station as soon as possible. Keep your report number for follow-up.",
  },
  {
    title: "Protect your account",
    text: "If you shared a password, PIN or OTP, tell your bank immediately. Change passwords through your bank's official app or a website you enter yourself. Do not follow links sent by the person who contacted you.",
  },
];

export default function HelpAfterScam() {
  return (
    <div className="max-w-3xl">
      <span className="eyebrow"><Icon name="call" className="h-4 w-4" />After a scam</span>
      <h1 className="mt-3 text-4xl sm:text-5xl">Already sent money?</h1>
      <p className="mt-3 text-lg text-ink/70">Act as soon as you realise what happened. Fast reporting may help reduce further losses, though recovery is not guaranteed.</p>

      <div className="mt-7 flex flex-wrap gap-3">
        <a href="tel:997" className="btn btn-primary"><Icon name="call" />Call NSRC 997</a>
        <a href="https://www.abm.org.my/eabmconnect/" target="_blank" rel="noopener noreferrer" className="btn btn-soft">Find your bank's official hotline <Icon name="arrow" className="h-4 w-4" /></a>
      </div>

      <ol className="mt-8 space-y-4">
        {steps.map((step, index) => <li key={step.title} className="card flex gap-4 p-5 sm:p-6">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue font-bold text-white">{index + 1}</span>
          <div><h2 className="text-xl">{step.title}</h2><p className="mt-2 text-ink/70">{step.text}</p></div>
        </li>)}
      </ol>

      <div className="mt-7 rounded-2xl bg-sky p-5 text-sm text-ink/75">
        <p>NSRC and bank staff will not ask for your password, PIN, TAC or OTP. A community report in ScamCheck does not replace contacting your bank or filing a police report.</p>
      </div>
      <p className="mt-6 text-sm text-ink/60">Guidance: <a className="font-bold text-blue underline" href="https://nfcc.jpm.gov.my/index.php/en/about-nsrc" target="_blank" rel="noopener noreferrer">National Scam Response Centre FAQ</a> and <a className="font-bold text-blue underline" href="https://www.bnm.gov.my/contact-us/enquiries-or-complaints/enquiries-or-requests/frequently-asked-questions/?categoryId=8f6b1f72-03be-4542-9867-2d023137b044" target="_blank" rel="noopener noreferrer">Bank Negara Malaysia</a>.</p>
      <div className="mt-6 flex flex-wrap gap-4">
        <Link to="/check" className="font-bold text-blue underline">Check another payment</Link>
        <Link to="/report" className="font-bold text-blue underline">Submit a community report</Link>
      </div>
    </div>
  );
}
