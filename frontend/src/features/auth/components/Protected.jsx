import { useAuth } from "../hooks/useAuth";

export function Protected({
  children,
  requireAdmin = false,
  fallback = null,
  unauthorizedFallback = null,
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-6">
        <div className="flex flex-col items-center text-center">
          <img
            src="/logo.png"
            alt="GATHER logo"
            className="mb-3 h-10 w-10 rounded-lg object-cover"
          />
          <p className="font-serif text-2xl text-ink">GATHER</p>
          <p className="mt-2 font-mono text-xs uppercase tracking-widest text-ink-muted">
            Loading session...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return fallback;
  }

  if (requireAdmin && user.role !== "admin") {
    return unauthorizedFallback;
  }

  return children;
}
