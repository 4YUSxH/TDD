import { useEffect, useState } from "react";
import {
  formatEventDate,
  formatEventTime,
  formatPrice,
} from "../../../shared/utils/format";

export function BookTicketsModal({ event, onClose, onConfirm }) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const maxSeats = Math.max(0, Number(event?.seatsAvailable ?? 0));
  const unitPrice = Number(event?.price ?? 0);
  const total = Number((unitPrice * tickets).toFixed(2));

  const updateTickets = (next) => {
    const parsed = Math.floor(Number(next));
    if (Number.isNaN(parsed)) {
      setTickets(1);
      return;
    }
    setTickets(Math.max(1, Math.min(maxSeats || 1, parsed)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!Number.isSafeInteger(tickets) || tickets < 1) {
      setError("Please select at least 1 ticket.");
      return;
    }
    if (tickets > maxSeats) {
      setError(`Only ${maxSeats} seats are currently available.`);
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(event, tickets);
    } catch (err) {
      setError(err.message || "Could not complete booking.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-lg border border-hairline bg-surface p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              {event.eventCode}
            </p>
            <h2
              id="book-modal-title"
              className="mt-1 font-serif text-2xl font-normal text-ink"
            >
              {event.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded px-2 py-1 text-sm text-ink-muted hover:bg-subtle hover:text-ink"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-1 border-y border-hairline py-4 text-sm text-ink-secondary">
          <p>{event.venue}</p>
          <p className="tabular-nums">
            {formatEventDate(event.date)} · {formatEventTime(event.date)}
          </p>
          <p className="font-mono text-xs text-ink-muted">
            {maxSeats} {maxSeats === 1 ? "seat" : "seats"} available at{" "}
            {formatPrice(unitPrice)} each
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-md border border-accent/25 bg-accent/5 px-3.5 py-2.5 text-sm text-accent"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="ticket-count"
              className="mb-2 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
            >
              Number of tickets
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => updateTickets(tickets - 1)}
                disabled={tickets <= 1 || submitting}
                aria-label="Decrease tickets"
                className="h-10 w-10 rounded-md border border-hairline bg-paper text-base font-medium text-ink transition-colors hover:bg-subtle disabled:opacity-40"
              >
                −
              </button>
              <input
                id="ticket-count"
                type="number"
                min={1}
                max={maxSeats}
                step={1}
                value={tickets}
                onChange={(e) => updateTickets(e.target.value)}
                className="h-10 w-24 rounded-md border border-hairline bg-paper text-center font-mono text-base tabular-nums text-ink focus:border-ink focus:bg-surface focus:outline-none"
              />
              <button
                type="button"
                onClick={() => updateTickets(tickets + 1)}
                disabled={tickets >= maxSeats || submitting}
                aria-label="Increase tickets"
                className="h-10 w-10 rounded-md border border-hairline bg-paper text-base font-medium text-ink transition-colors hover:bg-subtle disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-baseline justify-between rounded-md bg-paper px-4 py-3">
            <span className="text-sm text-ink-secondary">Total due</span>
            <span className="font-mono text-xl font-medium tabular-nums text-ink">
              {formatPrice(total)}
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-md border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink-secondary hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || maxSeats < 1}
              className="rounded-md bg-ink px-5 py-2 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "Booking..." : "Confirm booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
