
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { isFirebaseConfigured } from "../lib/firebase";
import Icon from "../components/Icon";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await login(
        form.email,
        form.password
      );

      console.log("Logged in user:", result.user.email);
      console.log("Firestore profile:", result.profile);
      console.log("Account role:", result.profile?.role);
      console.log("Is admin:", result.isAdmin);

      // Redirect based on account role
      if (result.isAdmin) {
        navigate("/admin", { replace: true });
      } else {
        navigate("/check", { replace: true });
      }

    } catch (err) {
      console.error("Login failed:", err);

      if (err.code === "auth/invalid-credential") {
        setError(
          "Incorrect email or password. Please try again."
        );
      } else if (err.code === "auth/user-not-found") {
        setError(
          "No account found with this email."
        );
      } else if (err.code === "auth/wrong-password") {
        setError(
          "Incorrect password. Please try again."
        );
      } else {
        setError(
          err.message || "Unable to log in. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      sub="Log in to see your past checks and learning progress."
    >
      <form onSubmit={submit} className="space-y-4">

        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={(v) =>
            setForm({ ...form, email: v })
          }
        />

        <Input
          label="Password"
          type="password"
          value={form.password}
          onChange={(v) =>
            setForm({ ...form, password: v })
          }
        />

        {error && (
          <p
            role="alert"
            className="text-sm text-danger"
          >
            {error}
          </p>
        )}

        <SubmitButton loading={loading}>
          {loading ? "Logging in..." : "Log in"}
        </SubmitButton>

      </form>

      <p className="mt-5 text-center text-sm">
        New here?{" "}
        <Link
          to="/register"
          className="font-bold text-blue underline"
        >
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
}

// Authentication card
export function AuthCard({
  title,
  sub,
  children,
}) {
  return (
    <div className="mx-auto max-w-md pt-2 sm:pt-6">

      <div className="text-center">

        <span className="mx-auto grid h-14 w-14 place-items-center rounded-3xl bg-gradient-to-br from-azure to-blue text-white shadow-[0_12px_24px_-10px_rgba(46,98,240,.8)]">
          <Icon
            name="shieldCheck"
            className="h-7 w-7"
            strokeWidth={2}
          />
        </span>

        <h1 className="mt-5 text-4xl">
          {title}
        </h1>

        <p className="mt-2 text-ink/70">
          {sub}
        </p>

      </div>

      {!isFirebaseConfigured && (
        <p className="mt-5 rounded-2xl border border-warn/25 bg-warn/[.07] px-4 py-3 text-sm">
          Accounts need Firebase to be set up first.
        </p>
      )}

      <div className="card mt-6 p-6 sm:p-8">
        {children}
      </div>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-sm text-ink/55">
        <Icon
          name="lock"
          className="h-4 w-4"
        />
        Your details stay private to you.
      </p>

    </div>
  );
}

// Input component
export function Input({
  label,
  value,
  onChange,
  type = "text",
}) {
  return (
    <label className="block">

      <span className="text-sm font-bold">
        {label}
      </span>

      <input
        type={type}
        required
        value={value}
        onChange={(e) =>
          onChange(e.target.value)
        }
        className="mt-1.5 w-full rounded-2xl border-2 border-line bg-mist px-4 py-3 transition focus:border-blue focus:bg-white focus:outline-none"
      />

    </label>
  );
}

// Submit button
export function SubmitButton({
  children,
  loading = false,
}) {
  return (
    <button
      type="submit"
      disabled={!isFirebaseConfigured || loading}
      className="btn btn-primary w-full py-3.5 text-lg disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}
