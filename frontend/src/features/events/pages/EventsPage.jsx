import { useEffect } from "react";
import { formatPrice } from "../../../shared/utils/format";
import { BookTicketsModal } from "../components/BookTicketsModal";
import { EventCard } from "../components/EventCard";
import { EventFilters } from "../components/EventFilters";
import { useEvents } from "../hooks/useEvents";

export function EventsPage({ onGoToBookings }) {
  const {
    events,
    loading,
    error,
    filters,
    selectedEvent,
    bookingBanner,
    setSelectedEvent,
    dismissBanner,
    loadEvents,
    updateFilter,
    applyFilters,
    resetFilters,
    bookEventTickets,
  } = useEvents();

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            Upcoming schedule
          </p>
          <h1 className="mt-1 font-serif text-4xl font-normal tracking-tight text-ink">
            Upcoming Events
          </h1>
        </div>
        {!loading && (
          <p className="font-mono text-xs text-ink-muted">
            {events.length} {events.length === 1 ? "event" : "events"} listed
          </p>
        )}
      </div>

      <EventFilters
        filters={filters}
        onChange={updateFilter}
        onApply={applyFilters}
        onReset={resetFilters}
        loading={loading}
      />

      {bookingBanner && (
        <div
          role="status"
          className="flex flex-col justify-between gap-3 rounded-lg border border-pine/30 bg-pine/5 px-5 py-4 text-sm text-pine sm:flex-row sm:items-center"
        >
          <p>
            Confirmed {bookingBanner.tickets}{" "}
            {bookingBanner.tickets === 1 ? "ticket" : "tickets"} for{" "}
            <span className="font-medium">{bookingBanner.eventName}</span> (
            {formatPrice(bookingBanner.totalPrice)}).
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onGoToBookings}
              className="font-medium underline underline-offset-4 hover:opacity-80"
            >
              View in My Bookings
            </button>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Dismiss confirmation"
              className="text-xs opacity-75 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-accent/25 bg-accent/5 px-5 py-4 text-sm text-accent"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-lg border border-hairline bg-surface/60 p-6"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-lg border border-hairline bg-surface px-6 py-16 text-center">
          <p className="font-serif text-2xl text-ink">No matching events</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            There are no upcoming events matching your current criteria. Try
            widening your dates or clearing the filters.
          </p>
          {Object.values(filters).some((v) => String(v).trim() !== "") && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-md border border-hairline bg-paper px-4 py-2 text-sm font-medium text-ink hover:bg-subtle"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              onBook={(item) => setSelectedEvent(item)}
            />
          ))}
        </div>
      )}

      {selectedEvent && (
        <BookTicketsModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={bookEventTickets}
        />
      )}
    </section>
  );
}
