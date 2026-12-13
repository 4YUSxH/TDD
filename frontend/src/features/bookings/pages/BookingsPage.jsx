import { useEffect } from "react";
import { BookingCard } from "../components/BookingCard";
import { useBookings } from "../hooks/useBookings";

export function BookingsPage({ onBrowseEvents }) {
  const {
    bookings,
    loading,
    error,
    notice,
    statusFilter,
    confirmingId,
    cancellingId,
    setStatusFilter,
    setConfirmingId,
    dismissNotice,
    loadBookings,
    cancelBooking,
  } = useBookings();

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const filteredBookings = bookings.filter((booking) => {
    if (statusFilter === "all") return true;
    return booking.status === statusFilter;
  });

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            Reservations
          </p>
          <h1 className="mt-1 font-serif text-4xl font-normal tracking-tight text-ink">
            My Bookings
          </h1>
        </div>

        <div className="inline-flex rounded-md border border-hairline bg-surface p-1">
          {[
            { id: "all", label: "All" },
            { id: "confirmed", label: "Confirmed" },
            { id: "cancelled", label: "Cancelled" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded px-3 py-1.5 text-xs transition-colors ${
                statusFilter === tab.id
                  ? "bg-ink font-medium text-paper"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-lg border border-pine/30 bg-pine/5 px-5 py-3.5 text-sm text-pine"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={dismissNotice}
            className="text-xs opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-accent/25 bg-accent/5 px-5 py-3.5 text-sm text-accent"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-lg border border-hairline bg-surface/60"
            />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-lg border border-hairline bg-surface px-6 py-16 text-center">
          <p className="font-serif text-2xl text-ink">
            {bookings.length === 0
              ? "No bookings yet"
              : `No ${statusFilter} bookings`}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            {bookings.length === 0
              ? "Once you book tickets for an upcoming event, your bookings will appear here."
              : "Switch the filter above to view your other bookings."}
          </p>
          {bookings.length === 0 && (
            <button
              type="button"
              onClick={onBrowseEvents}
              className="mt-5 rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper hover:opacity-90"
            >
              Browse upcoming events
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              isConfirming={confirmingId === booking._id}
              isCancelling={cancellingId === booking._id}
              onStartConfirm={setConfirmingId}
              onAbortConfirm={() => setConfirmingId(null)}
              onConfirmCancel={cancelBooking}
            />
          ))}
        </div>
      )}
    </section>
  );
}
