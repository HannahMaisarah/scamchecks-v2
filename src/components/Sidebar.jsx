
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Icon from "./Icon";

// ==========================================
// MAIN NAVIGATION LINKS
// ==========================================

export const mainLinks = [
  {
    to: "/check",
    label: "Check a payment",
    short: "Check",
    icon: "search",
  },
  {
    to: "/message",
    label: "Check a message",
    short: "Message",
    icon: "message",
  },
  {
    to: "/learn",
    label: "Learn",
    short: "Learn",
    icon: "book",
  },
  {
    to: "/report",
    label: "Report a scam",
    short: "Report",
    icon: "message",
  },
  {
    to: "/help",
    label: "Already paid? Get help",
    short: "Help",
    icon: "call",
  },
];

// Normal user navigation
const userLinks = [
  {
    to: "/history",
    label: "My checks",
    icon: "clock",
  },
  {
    to: "/dashboard",
    label: "My dashboard",
    icon: "chart",
  },
];

// Navigation styling
const itemClass = ({ isActive }) =>
  `group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] transition-colors ${
    isActive
      ? "bg-sky font-bold text-blue-dark"
      : "text-ink/70 hover:bg-sky/60 hover:text-ink"
  }`;

// ==========================================
// LOGO
// ==========================================

export function Logo({ small = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        className={`grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-azure to-blue text-white shadow-[0_8px_18px_-8px_rgba(46,98,240,.8)] ${
          small ? "h-8 w-8" : "h-10 w-10"
        }`}
      >
        <Icon
          name="shieldCheck"
          className={small ? "h-4 w-4" : "h-5 w-5"}
          strokeWidth={2}
        />
      </span>

      <span
        className={`font-display font-semibold tracking-tight text-ink ${
          small ? "text-lg" : "text-[1.35rem]"
        }`}
      >
        ScamCheck
      </span>
    </span>
  );
}

// ==========================================
// EMERGENCY CONTACT CARD
// ==========================================

function EmergencyContactCard() {
  return (
    <div className="relative mt-auto shrink-0 overflow-hidden rounded-3xl bg-gradient-to-br from-blue to-blue-dark p-4 text-white">

      {/* Decorative circle */}
      <span
        aria-hidden="true"
        className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/10"
      />

      {/* Phone icon */}
      <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-white/15">
        <Icon name="call" className="h-5 w-5" />
      </span>

      {/* Description */}
      <p className="relative mt-3 text-sm leading-relaxed text-white/90">
        Already paid a scammer? You're not alone.
      </p>

      {/* Call button */}
      <a
        href="tel:997"
        aria-label="Call National Scam Response Centre at 997"
        className="relative mt-3 flex w-full items-center justify-between gap-2 rounded-2xl bg-white/15 px-3 py-2.5 transition hover:bg-white/25 active:scale-[0.98]"
      >
        <span className="font-display text-2xl font-bold">
          Call 997
        </span>

        <Icon name="call" className="h-5 w-5" />
      </a>

      {/* Organisation */}
      <p className="relative mt-2 text-xs text-white/75">
        National Scam Response Centre
      </p>

      {/* Help page */}
      <Link
        to="/help"
        className="relative mt-3 block text-sm font-semibold text-white underline underline-offset-4 hover:text-white/80"
      >
        See what to do next
      </Link>

    </div>
  );
}

// ==========================================
// DESKTOP SIDEBAR
// ==========================================

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const firstName =
    user?.displayName?.split(" ")[0] || "Signed in";

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col overflow-y-auto border-r border-line bg-white/80 px-4 py-6 backdrop-blur lg:flex">

      {/* Logo */}
      <Link to="/" className="shrink-0 px-2">
        <Logo />
      </Link>

      {/* Main Navigation */}
      <nav
        className="mt-10 shrink-0 space-y-1"
        aria-label="Main"
      >
        <p className="px-3 pb-2 text-xs font-bold uppercase tracking-wider text-ink/40">
          Stay safe
        </p>

        {mainLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={itemClass}
          >
            <Icon name={link.icon} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* Account Navigation */}
      {user && (
        <nav
          className="mt-8 shrink-0 space-y-1"
          aria-label="Account"
        >
          <p className="px-3 pb-2 text-xs font-bold uppercase tracking-wider text-ink/40">
            You
          </p>

          {userLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={itemClass}
            >
              <Icon name={link.icon} />
              {link.label}
            </NavLink>
          ))}

          {/* Admin Dashboard - Admin Only */}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={itemClass}
            >
              <Icon name="shieldCheck" />
              Admin Dashboard
            </NavLink>
          )}
        </nav>
      )}

      {/* Emergency Contact Card */}
      <EmergencyContactCard />

      {/* User Profile and Logout */}
      <div className="mt-4 shrink-0 px-2 text-sm">

        {user ? (
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-1 py-1 text-left text-ink/70 hover:text-ink"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sky font-bold text-blue-dark">
              {(firstName || "U")[0].toUpperCase()}
            </span>

            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold text-ink">
                {firstName}
              </span>

              <span className="block text-xs">
                Log out
              </span>
            </span>

            <Icon
              name="logout"
              className="h-4 w-4"
            />
          </button>
        ) : (
          <Link
            to="/login"
            className="flex items-center gap-3 rounded-2xl px-1 py-1 text-ink/70 hover:text-ink"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sky text-blue-dark">
              <Icon name="user" className="h-4 w-4" />
            </span>

            Log in or register
          </Link>
        )}

      </div>

    </aside>
  );
}

// ==========================================
// MOBILE NAVIGATION
// ==========================================

export function MobileBars() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-white/85 px-4 py-3 backdrop-blur lg:hidden">

        <Link to="/">
          <Logo small />
        </Link>

        <div className="flex items-center gap-2">

          {/* Admin shortcut */}
          {user && isAdmin && (
            <Link
              to="/admin"
              className="btn btn-soft px-3 py-2 text-sm"
            >
              <Icon
                name="shieldCheck"
                className="mr-1 inline h-4 w-4"
              />
              Admin
            </Link>
          )}

          {/* Dashboard shortcut */}
          <Link
            to={user ? "/dashboard" : "/login"}
            className="btn btn-soft px-3 py-2 text-sm"
          >
            {user ? "Dashboard" : "Log in"}
          </Link>

          {/* Logout */}
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm font-bold text-blue hover:underline"
            >
              Log out
            </button>
          )}

        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Main"
        className="fixed inset-x-3 bottom-3 z-20 grid grid-cols-5 gap-1 rounded-3xl border border-line bg-white/95 p-1.5 shadow-[var(--shadow-lift)] backdrop-blur lg:hidden"
      >
        {mainLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-2xl py-2 text-xs transition-colors ${
                isActive
                  ? "bg-sky font-bold text-blue-dark"
                  : "text-ink/60"
              }`
            }
          >
            <Icon
              name={link.icon}
              className="h-6 w-6"
            />

            {link.short}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
