import { useEffect, useState } from "react";
import {
  toLocalDateInputValue,
  toLocalTimeInputValue,
} from "../../../shared/utils/format";

export function EventFormModal({ mode, event, onClose, onCreate, onUpdate }) {
  const isEdit = mode === "edit";

  const [eventCode, setEventCode] = useState(event?.eventCode ?? "");
  const [name, setName] = useState(event?.name ?? "");
  const [venue, setVenue] = useState(event?.venue ?? "");
  const [category, setCategory] = useState(event?.category ?? "");
  const [eventDate, setEventDate] = useState(
    event?.date ? toLocalDateInputValue(event.date) : "",
  );
  const [eventTime, setEventTime] = useState(
    event?.date ? toLocalTimeInputValue(event.date) : "19:00",
  );
  const [price, setPrice] = useState(
    event?.price !== undefined ? String(event.price) : "",
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    event?.seatsAvailable !== undefined ? String(event.seatsAvailable) : "",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedVenue = venue.trim();
    const trimmedCategory = category.trim();
    const trimmedCode = eventCode.trim().toUpperCase();
    const parsedPrice = Number(price);

    if (!trimmedName || !trimmedVenue || !trimmedCategory) {
      setError("Name, venue, and category are required.");
      return;
    }

    if (!eventDate) {
      setError("Please select an event date.");
      return;
    }

    if (!eventTime) {
      setError("Please select an event start time.");
      return;
    }

    const parsedDate = new Date(`${eventDate}T${eventTime}`);
    if (Number.isNaN(parsedDate.getTime())) {
      setError("Please enter a valid date and time.");
      return;
    }

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError("Price must be 0 or greater.");
      return;
    }

    if (!isEdit) {
      const parsedSeats = Number(seatsAvailable);
      if (!Number.isSafeInteger(parsedSeats) || parsedSeats < 0) {
        setError("Available seats must be a non-negative whole number.");
        return;
      }
      if (parsedDate <= new Date()) {
        setError("Event date and time must be in the future.");
        return;
      }

      const payload = {
        ...(trimmedCode ? { eventCode: trimmedCode } : {}),
        name: trimmedName,
        venue: trimmedVenue,
        category: trimmedCategory,
        date: parsedDate.toISOString(),
        price: parsedPrice,
        seatsAvailable: parsedSeats,
      };

      setSubmitting(true);
      try {
        await onCreate(payload);
      } catch (err) {
        setError(err.message || "Unable to create event.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const payload = {};
    if (trimmedCode && trimmedCode !== event.eventCode) {
      payload.eventCode = trimmedCode;
    }
    if (trimmedName !== event.name) {
      payload.name = trimmedName;
    }
    if (trimmedVenue !== event.venue) {
      payload.venue = trimmedVenue;
    }
    if (trimmedCategory !== event.category) {
      payload.category = trimmedCategory;
    }
    const originalDate = toLocalDateInputValue(event.date);
    const originalTime = toLocalTimeInputValue(event.date);
    if (eventDate !== originalDate || eventTime !== originalTime) {
      if (parsedDate <= new Date()) {
        setError("Updated event date and time must be in the future.");
        return;
      }
      payload.date = parsedDate.toISOString();
    }
    if (parsedPrice !== Number(event.price)) {
      payload.price = parsedPrice;
    }

    if (Object.keys(payload).length === 0) {
      setError("No fields were changed.");
      return;
    }

    setSubmitting(true);
    try {
      await onUpdate(event._id, payload);
    } catch (err) {
      setError(err.message || "Unable to update event.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-form-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-hairline bg-surface p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              {isEdit ? event.eventCode : "New listing"}
            </p>
            <h2
              id="event-form-title"
              className="mt-1 font-serif text-2xl font-normal text-ink"
            >
              {isEdit ? "Update Event" : "Create Event"}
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

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-md border border-accent/25 bg-accent/5 px-3.5 py-2.5 text-sm text-accent"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="admin-event-code"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
              >
                Event code {!isEdit && "(optional)"}
              </label>
              <input
                id="admin-event-code"
                type="text"
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                placeholder="SUMMER-2027"
                className="w-full rounded-md border border-hairline bg-paper px-3 py-2 font-mono text-sm uppercase text-ink placeholder:normal-case placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-event-category"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
              >
                Category
              </label>
              <input
                id="admin-event-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="concert"
                className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-event-name"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
            >
              Event title
            </label>
            <input
              id="admin-event-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Summer Concert"
              className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-event-venue"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
            >
              Venue
            </label>
            <input
              id="admin-event-venue"
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Central Hall"
              className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="admin-event-date"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
              >
                Date
              </label>
              <input
                id="admin-event-date"
                type="date"
                min={
                  !isEdit
                    ? toLocalDateInputValue(new Date().toISOString())
                    : undefined
                }
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-md border border-hairline bg-paper px-3 py-2 font-mono text-sm text-ink focus:border-ink focus:bg-surface focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-event-time"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
              >
                Time
              </label>
              <input
                id="admin-event-time"
                type="time"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                className="w-full rounded-md border border-hairline bg-paper px-3 py-2 font-mono text-sm text-ink focus:border-ink focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          <div
            className={`grid grid-cols-1 gap-4 ${isEdit ? "sm:grid-cols-1" : "sm:grid-cols-2"}`}
          >
            <div>
              <label
                htmlFor="admin-event-price"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
              >
                Price ($)
              </label>
              <input
                id="admin-event-price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="45"
                className="w-full rounded-md border border-hairline bg-paper px-3 py-2 font-mono text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
              />
            </div>

            {!isEdit && (
              <div>
                <label
                  htmlFor="admin-event-seats"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
                >
                  Initial seats
                </label>
                <input
                  id="admin-event-seats"
                  type="number"
                  min="0"
                  step="1"
                  value={seatsAvailable}
                  onChange={(e) => setSeatsAvailable(e.target.value)}
                  placeholder="300"
                  className="w-full rounded-md border border-hairline bg-paper px-3 py-2 font-mono text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
                />
              </div>
            )}
          </div>

          {isEdit && (
            <p className="text-xs text-ink-muted">
              To increase seat inventory, use the Add Seats action from the
              events list.
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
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
              {submitting
                ? "Saving..."
                : isEdit
                  ? "Save changes"
                  : "Create event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
