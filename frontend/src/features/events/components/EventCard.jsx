import {
  canBookEvent,
  formatEventDate,
  formatEventTime,
  formatPrice,
  hasEventStarted,
  isEventSoldOut,
} from "../../../shared/utils/format";

export function EventCard({ event, onBook }) {
  const started = hasEventStarted(event.date);
  const soldOut = isEventSoldOut(event);
  const bookable = canBookEvent(event);

  let statusLabel = null;
  let statusTone = "";
  if (started) {
    statusLabel = "Started";
    statusTone = "border-hairline bg-subtle text-ink-secondary";
  } else if (soldOut) {
    statusLabel = "Sold out";
    statusTone = "border-accent/30 bg-accent/5 text-accent";
  }

  return (
    <article className="flex flex-col justify-between rounded-lg border border-hairline bg-surface p-6 transition-colors hover:border-ink/25">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              {event.eventCode}
            </span>
            <span className="text-hairline" aria-hidden="true">
              /
            </span>
            <span className="text-xs capitalize text-ink-secondary">
              {event.category}
            </span>
          </div>

          {statusLabel && (
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider ${statusTone}`}
            >
              {statusLabel}
            </span>
          )}
        </div>

        <h2 className="mt-3 font-serif text-2xl font-normal leading-snug text-ink">
          {event.name}
        </h2>

        <dl className="mt-4 space-y-1.5 text-sm text-ink-secondary">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-xs text-ink-muted">Venue</dt>
            <dd className="text-right font-medium text-ink">{event.venue}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-xs text-ink-muted">Date</dt>
            <dd className="text-right tabular-nums">
              {formatEventDate(event.date)}
              <span className="ml-2 font-mono text-xs text-ink-muted">
                {formatEventTime(event.date)}
              </span>
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex items-end justify-between gap-4 border-t border-hairline pt-5">
        <div>
          <p className="font-mono text-lg font-medium tabular-nums text-ink">
            {formatPrice(event.price)}
          </p>
          <p className="mt-0.5 font-mono text-xs tabular-nums text-ink-muted">
            {soldOut
              ? "0 seats remaining"
              : `${event.seatsAvailable} ${event.seatsAvailable === 1 ? "seat" : "seats"} left`}
          </p>
        </div>

        <button
          type="button"
          disabled={!bookable}
          onClick={() => onBook(event)}
          title={
            started
              ? "This event has already started"
              : soldOut
                ? "No seats available"
                : `Book tickets for ${event.name}`
          }
          className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            bookable
              ? "bg-ink text-paper hover:opacity-90"
              : "cursor-not-allowed border border-hairline bg-subtle text-ink-muted"
          }`}
        >
          {started ? "Started" : soldOut ? "Sold out" : "Book"}
        </button>
      </div>
    </article>
  );
}
