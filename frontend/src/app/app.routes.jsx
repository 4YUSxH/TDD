import { useState } from "react";
import { AdminPage } from "../features/admin/pages/AdminPage";
import { Protected } from "../features/auth/components/Protected";
import { useAuth } from "../features/auth/hooks/useAuth";
import { Login } from "../features/auth/pages/Login";
import { Register } from "../features/auth/pages/Register";
import { BookingsPage } from "../features/bookings/pages/BookingsPage";
import { EventsPage } from "../features/events/pages/EventsPage";
import { Navbar } from "../shared/components/Navbar";

function UnauthenticatedRoutes() {
  const [authMode, setAuthMode] = useState("login");

  if (authMode === "register") {
    return <Register onSwitchToLogin={() => setAuthMode("login")} />;
  }

  return <Login onSwitchToRegister={() => setAuthMode("register")} />;
}

export function AppRoutes() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("events");

  const currentTab =
    activeTab === "admin" && user?.role !== "admin" ? "events" : activeTab;

  return (
    <Protected fallback={<UnauthenticatedRoutes />}>
      <div className="flex min-h-screen flex-col bg-paper text-ink">
        <Navbar activeTab={currentTab} onNavigate={setActiveTab} />

        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10 sm:py-12">
          {currentTab === "events" && (
            <EventsPage onGoToBookings={() => setActiveTab("bookings")} />
          )}
          {currentTab === "bookings" && (
            <BookingsPage onBrowseEvents={() => setActiveTab("events")} />
          )}
          {currentTab === "admin" && (
            <Protected
              requireAdmin
              unauthorizedFallback={
                <EventsPage onGoToBookings={() => setActiveTab("bookings")} />
              }
            >
              <AdminPage />
            </Protected>
          )}
        </main>

        <footer className="border-t border-hairline">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-xs text-ink-muted sm:px-10">
            <span>GATHER</span>
            <span className="font-mono">Event Booking Platform</span>
          </div>
        </footer>
      </div>
    </Protected>
  );
}
