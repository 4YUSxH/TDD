import { useEffect, useState } from "react";

export function AddSeatsModal({ event, onClose, onAddSeats }) {
  const [seats, setSeats] = useState("25");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const parsedSeats = Number(seats);
  const validSeats = Number.isSafeInteger(parsedSeats) && parsedSeats >= 1;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validSeats) {
      setError("Please enter a positive whole number of seats.");
      return;
    }

    setSubmitting(true);
    try {
      await onAddSeats(event._id, parsedSeats);
    } catch (err) {
      setError(err.message || "Unable to add seats.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-seats-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-lg border border-hairline bg-surface p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              {event.eventCode}
            </p>
            <h2
              id="add-seats-title"
              className="mt-1 font-serif text-2xl font-normal text-ink"
            >
              Add Seats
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

        <p className="mt-3 text-sm text-ink-secondary">
          <span className="font-medium text-ink">{event.name}</span> currently
          has{" "}
          <span className="font-mono tabular-nums text-ink">
            {event.seatsAvailable}
          </span>{" "}
          available seats.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-md border border-accent/25 bg-accent/5 px-3.5 py-2.5 text-sm text-accent"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label
              htmlFor="seats-to-add"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
            >
              Additional seats
            </label>
            <input
              id="seats-to-add"
              type="number"
              min="1"
              step="1"
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="w-full rounded-md border border-hairline bg-paper px-3.5 py-2.5 font-mono text-sm tabular-nums text-ink focus:border-ink focus:bg-surface focus:outline-none"
            />
            {validSeats && (
              <p className="mt-1.5 font-mono text-xs text-ink-muted">
                New total: {event.seatsAvailable + parsedSeats} seats
              </p>
            )}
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
              disabled={submitting}
              className="rounded-md bg-ink px-5 py-2 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "Adding..." : "Add seats"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
