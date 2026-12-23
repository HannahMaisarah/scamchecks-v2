
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthCard, Input, SubmitButton } from "./Login";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    setError("");

    // Validate name
    if (!form.name.trim()) {
      return setError("Please enter your name.");
    }

    // Validate password length
    if (form.password.length < 6) {
      return setError("Use a password with at least 6 characters.");
    }

    // Confirm password
    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match.");
    }

    setLoading(true);

    try {
      // Register using Firebase Authentication
      await register(
        form.name.trim(),
        form.email.trim().toLowerCase(),
        form.password
      );

      // Successful registration
      navigate("/check", { replace: true });

    } catch (err) {
      console.error("Registration error:", err);

      switch (err.code) {
        case "auth/email-already-in-use":
          setError(
            "This email already has an account. Log in instead."
          );
          break;

        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;

        case "auth/weak-password":
          setError("Please choose a stronger password.");
          break;

        case "auth/network-request-failed":
          setError("Network error. Please check your internet connection.");
          break;

        default:
          setError(
            err.message || "The account couldn't be created. Please try again."
          );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create an account"
      sub="Save your checks and track your quiz and game scores."
    >

      <form onSubmit={submit} className="space-y-4">

        {/* Name */}
        <Input
          label="Name"
          value={form.name}
          onChange={(v) =>
            setForm({ ...form, name: v })
          }
        />

        {/* Email */}
        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={(v) =>
            setForm({ ...form, email: v })
          }
        />

        {/* Password */}
        <Input
          label="Password"
          type="password"
          value={form.password}
          onChange={(v) =>
            setForm({ ...form, password: v })
          }
        />

        {/* Confirm Password */}
        <Input
          label="Confirm Password"
          type="password"
          value={form.confirmPassword}
          onChange={(v) =>
            setForm({ ...form, confirmPassword: v })
          }
        />

        {/* Error Message */}
        {error && (
          <p
            role="alert"
            className="text-sm text-danger"
          >
            {error}
          </p>
        )}

        {/* Submit */}
        <SubmitButton loading={loading}>
          {loading ? "Creating account..." : "Create account"}
        </SubmitButton>

      </form>

      {/* Login Link */}
      <p className="mt-5 text-center text-sm">
        Already have one?{" "}
        <Link
          to="/login"
          className="font-bold text-blue underline"
        >
          Log in
        </Link>
      </p>

    </AuthCard>
  );
}
