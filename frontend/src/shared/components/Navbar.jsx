import { useAuth } from "../../features/auth/hooks/useAuth";

export function Navbar({ activeTab, onNavigate }) {
  const { user, logout } = useAuth();

  const navItems = [
    { id: "events", label: "Events" },
    { id: "bookings", label: "My Bookings" },
    ...(user?.role === "admin"
      ? [{ id: "admin", label: "Manage Events" }]
      : []),
  ];

  return (
    <header className="border-b border-hairline bg-paper/95">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <div className="flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => onNavigate("events")}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <img
              src="/logo.png"
              alt="GATHER logo"
              className="h-8 w-8 rounded-lg object-cover"
            />
            <span className="font-serif text-2xl tracking-tight text-ink">
              GATHER
            </span>
          </button>

          <button
            type="button"
            onClick={logout}
            className="text-xs font-medium text-ink-secondary underline-offset-4 hover:text-ink hover:underline sm:hidden"
          >
            Sign out
          </button>
        </div>

        <nav
          aria-label="Primary navigation"
          className="flex flex-wrap items-center gap-1 sm:gap-2"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`rounded-md px-3.5 py-2 text-sm transition-colors ${
                  isActive
                    ? "bg-ink text-paper font-medium"
                    : "text-ink-secondary hover:bg-subtle hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 sm:flex">
          <div className="text-right">
            <p className="text-sm font-medium leading-tight text-ink">
              {user?.name}
            </p>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              {user?.role === "admin" ? "Administrator" : "Member"}
            </p>
          </div>
          <span className="h-6 w-px bg-hairline" aria-hidden="true" />
          <button
            type="button"
            onClick={logout}
            className="rounded-md border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-ink/30 hover:text-ink"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
