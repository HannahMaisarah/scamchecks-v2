import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAssessments } from "../services/firestore";
import { useAuth } from "../context/AuthContext";
import Icon from "../components/Icon";

const pill = { unverified: "bg-sky text-blue", caution: "bg-warn/10 text-warn" };
const typeName = { account: "Bank account", phone: "Phone / DuitNow ID", duitnow: "DuitNow ID", qr: "QR code" };
const typeIcon = { account: "bank", phone: "phone", duitnow: "phone", qr: "qr" };

export default function History() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  useEffect(() => { getAssessments(user.uid).then(setItems).catch(() => setItems([])); }, [user]);

  return (
    <div>
      <span className="eyebrow"><Icon name="clock" className="h-4 w-4" />Your history</span>
      <h1 className="mt-3 text-4xl sm:text-5xl">My checks</h1>
      <p className="mt-2 text-ink/70">Everything you've checked, newest first.</p>
      {!items ? <p className="mt-6 text-ink/60">Loading…</p> : items.length === 0 ? (
        <div className="card mt-8 p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-3xl bg-sky text-blue"><Icon name="search" className="h-7 w-7" /></span>
          <p className="mt-4 text-lg">You haven't checked anything yet.</p>
          <Link to="/check" className="btn btn-primary mt-5">Check a payment</Link>
        </div>
      ) : (
        <ul className="card mt-8 divide-y divide-line px-5 sm:px-6">
          {items.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-4 py-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sky text-blue"><Icon name={typeIcon[a.inputType] || "search"} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-lg font-bold tracking-[0.05em] tabular-nums">{a.value}</p>
                <p className="text-sm text-ink/60">{typeName[a.inputType]}{a.createdAt ? `, ${a.createdAt.toDate().toLocaleDateString()}` : ""}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-bold ${pill[a.status] || "bg-mist text-ink/70"}`}>{a.status === "caution" ? "Check further" : a.status === "unverified" ? "Unverified" : "Older result"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
