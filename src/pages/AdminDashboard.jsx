
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getAdminOverview,
  reviewReport,
} from "../services/reports";
import Icon from "../components/Icon";

export default function AdminDashboard() {
  const { user, profile, loading } = useAuth();

  // Get role from the Firestore user profile
  const role = profile?.role;

  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(null);
  const [fetching, setFetching] = useState(false);

  // Load admin report overview
  const refresh = async () => {
    setFetching(true);
    setError("");

    try {
      const data = await getAdminOverview();
      setOverview(data);
    } catch (err) {
      console.error("Admin overview error:", err);

      if (err.code === "permission-denied") {
        setError(
          "Firestore denied access to reports. Check your Firestore Security Rules."
        );
      } else if (err.code === "failed-precondition") {
        setError(
          "The Firestore index is not ready. Deploy the required indexes and wait for them to finish building."
        );
      } else {
        setError(
          "The reports could not be loaded. Check your Firebase configuration and connection."
        );
      }
    } finally {
      setFetching(false);
    }
  };

  // Load reports after authentication and admin role are confirmed
  useEffect(() => {
    if (!loading && role === "admin") {
      refresh();
    }
  }, [loading, role]);

  // Wait for authentication
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Checking admin access...
      </div>
    );
  }

  // Check admin role
  if (!user || role !== "admin") {
    return (
      <div className="card p-6">
        <h2 className="text-xl font-bold">
          Admin access required
        </h2>
        <p className="mt-2 text-ink/70">
          Your account does not have administrator permissions.
        </p>
        <p className="mt-2 text-sm text-ink/50">
          Current role: {role || "No role found"}
        </p>
      </div>
    );
  }

  // Approve or reject a report
  const decide = async (id, decision) => {
    setBusy(id);
    setError("");

    try {
      await reviewReport(id, user.uid, decision);
      await refresh();
    } catch (err) {
      console.error("Report review error:", err);
      setError(
        err.message || "The review could not be saved."
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <span className="eyebrow">
        <Icon
          name="shieldCheck"
          className="h-4 w-4"
        />
        Admin
      </span>

      <h1 className="mt-3 text-4xl sm:text-5xl">
        Admin Dashboard
      </h1>

      <p className="mt-3 text-ink/70">
        Welcome, {profile?.name || user.displayName || "Admin"}.
        Review community scam reports and manage submissions.
      </p>

      {/* Admin information */}
      <div className="card mt-6 p-5">
        <p className="text-sm text-ink/60">
          Logged in as
        </p>
        <p className="mt-1 font-bold">
          {user.email}
        </p>
        <p className="mt-1 text-sm text-blue">
          Administrator
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl bg-danger/10 p-4 text-danger"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={refresh}
            disabled={fetching}
            className="mt-2 font-bold underline"
          >
            Retry loading reports
          </button>
        </div>
      )}

      {/* Loading */}
      {fetching && !overview && (
        <p className="mt-8 text-ink/60">
          Loading reports...
        </p>
      )}

      {/* Report overview */}
      {overview && (
        <>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {Object.entries(overview.counts || {}).map(
              ([status, count]) => (
                <div
                  key={status}
                  className="card p-5"
                >
                  <p className="text-sm capitalize text-ink/60">
                    {status}
                  </p>

                  <p className="mt-2 font-display text-4xl font-semibold text-blue">
                    {count}
                  </p>
                </div>
              )
            )}
          </div>

          <div className="mt-10 flex items-center justify-between">
            <h2 className="text-2xl">
              Pending reports
            </h2>

            <button
              type="button"
              onClick={refresh}
              disabled={fetching}
              className="font-bold text-blue underline"
            >
              Refresh
            </button>
          </div>

          <p className="mt-1 text-sm text-ink/60">
            Showing up to 50 reports. Review the oldest first.
          </p>

          {overview.queue?.length === 0 ? (
            <p className="card mt-4 p-6">
              No reports are waiting for review.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {overview.queue?.map((report) => (
                <li
                  key={report.id}
                  className="card p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm text-ink/60">
                        {report.type === "account"
                          ? "Bank account"
                          : "Phone number"}
                      </p>

                      <p className="break-all text-xl font-bold">
                        {report.value}
                      </p>
                    </div>

                    <span className="rounded-full bg-warn/10 px-3 py-1 text-sm text-warn">
                      Pending
                    </span>
                  </div>

                  <p className="mt-4 whitespace-pre-wrap break-words rounded-xl bg-mist p-4">
                    {report.description}
                  </p>

                  <p className="mt-3 text-xs text-ink/55">
                    Submitted{" "}
                    {report.createdAt?.toDate?.().toLocaleString() || "recently"}
                    {" "}· User {report.uid}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={busy === report.id}
                      onClick={() =>
                        decide(report.id, "approved")
                      }
                      className="btn btn-primary"
                    >
                      {busy === report.id
                        ? "Processing..."
                        : "Approve report"}
                    </button>

                    <button
                      type="button"
                      disabled={busy === report.id}
                      onClick={() =>
                        decide(report.id, "rejected")
                      }
                      className="btn btn-soft"
                    >
                      Reject report
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
