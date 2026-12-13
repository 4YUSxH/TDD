import { AdminProvider } from "../features/admin/admin.context";
import { AuthProvider } from "../features/auth/auth.context";
import { BookingsProvider } from "../features/bookings/bookings.context";
import { EventsProvider } from "../features/events/events.context";

export function AppProviders({ children }) {
  return (
    <AuthProvider>
      <EventsProvider>
        <BookingsProvider>
          <AdminProvider>{children}</AdminProvider>
        </BookingsProvider>
      </EventsProvider>
    </AuthProvider>
  );
}
