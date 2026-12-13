import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { authApi } from "../services/auth.api";

export function AuthShell({ mode, onSwitchMode, error, children }) {
  const { sessionNotice, clearSessionNotice } = useAuth();
  const [apiStatus, setApiStatus] = useState("checking");

  useEffect(() => {
    let active = true;
    authApi
      .health()
      .then(() => {
        if (active) setApiStatus("online");
      })
      .catch(() => {
        if (active) setApiStatus("offline");
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSwitch = (nextMode) => {
    clearSessionNotice();
    onSwitchMode(nextMode);
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-paper px-6 py-10 sm:px-10">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="GATHER logo"
            className="h-8 w-8 rounded-lg object-cover"
          />
          <span className="font-serif text-2xl tracking-tight text-ink">
            GATHER
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full ${
              apiStatus === "online"
                ? "bg-pine"
                : apiStatus === "offline"
                  ? "bg-accent"
                  : "bg-ink-muted"
            }`}
          />
          <span>
            {apiStatus === "online"
              ? "Service ready"
              : apiStatus === "offline"
                ? "Backend unreachable"
                : "Checking service"}
          </span>
        </div>
      </header>

      <main className="mx-auto my-12 w-full max-w-md">
        <div className="mb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            {mode === "login" ? "Member access" : "New account"}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight text-ink">
            {mode === "login"
              ? "Sign in to your account."
              : "Create an account."}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            {mode === "login"
              ? "Browse upcoming events, book tickets, and manage your bookings."
              : "Register with a username and email to browse upcoming events and book tickets."}
          </p>
        </div>

        <div className="rounded-lg border border-hairline bg-surface p-7 sm:p-8">
          <div className="mb-6 grid grid-cols-2 rounded-md bg-subtle p-1">
            <button
              type="button"
              onClick={() => handleSwitch("login")}
              className={`rounded py-2 text-sm transition-colors ${
                mode === "login"
                  ? "bg-surface font-medium text-ink"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => handleSwitch("register")}
              className={`rounded py-2 text-sm transition-colors ${
                mode === "register"
                  ? "bg-surface font-medium text-ink"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              Register
            </button>
          </div>

          {(sessionNotice || error) && (
            <div
              role="alert"
              className="mb-5 rounded-md border border-accent/25 bg-accent/5 px-3.5 py-2.5 text-sm text-accent"
            >
              {error || sessionNotice}
            </div>
          )}

          {children}
        </div>
      </main>

      <footer className="mx-auto w-full max-w-5xl text-xs text-ink-muted">
        <span>GATHER — Event Booking</span>
      </footer>
    </div>
  );
}
