
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({
  children,
  requireAdmin = false,
}) {
  const { user, isAdmin, loading } = useAuth();

  // Wait until Firebase finishes checking the session
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Checking authentication...</p>
      </div>
    );
  }

  // User must log in first
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Only admin can access admin pages
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
