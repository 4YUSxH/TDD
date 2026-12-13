import { useState } from "react";
import { AuthShell } from "../components/AuthShell";
import { useAuth } from "../hooks/useAuth";

export function Register({ onSwitchToLogin }) {
  const { register, clearSessionNotice } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    clearSessionNotice();

    const trimmedName = name.trim();
    if (trimmedName.length < 3 || trimmedName.length > 30) {
      setError("Username must be between 3 and 30 characters.");
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(trimmedName)) {
      setError("Username can only contain letters, numbers, and underscores.");
      return;
    }
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: trimmedName,
        email: email.trim(),
        password,
      });
    } catch (err) {
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      mode="register"
      onSwitchMode={(next) => {
        if (next === "login") onSwitchToLogin();
      }}
      error={error}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="auth-name"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
          >
            Username
          </label>
          <input
            id="auth-name"
            type="text"
            autoComplete="username"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="sam_user"
            className="w-full rounded-md border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
          />
          <p className="mt-1.5 text-xs text-ink-muted">
            3–30 characters: letters, numbers, and underscores only.
          </p>
        </div>

        <div>
          <label
            htmlFor="auth-email"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
          >
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="sam@example.com"
            className="w-full rounded-md border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
          >
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-md border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
          />
          <p className="mt-1.5 text-xs text-ink-muted">Minimum 8 characters.</p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 w-full rounded-md bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}
