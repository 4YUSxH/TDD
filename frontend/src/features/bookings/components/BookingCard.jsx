import {
  canCancelBooking,
  formatEventDate,
  formatEventTime,
  formatPrice,
  formatShortTimestamp,
  hasEventStarted,
} from "../../../shared/utils/format";

export function BookingCard({
  booking,
  isConfirming,
  isCancelling,
  onStartConfirm,
  onAbortConfirm,
  onConfirmCancel,
}) {
  const event = booking.event;
  const cancellable = canCancelBooking(booking);
  const isCancelled = booking.status === "cancelled";
  const eventStarted = event?.date ? hasEventStarted(event.date) : false;

  return (
    <article className="flex flex-col justify-between gap-5 rounded-lg border border-hairline bg-surface p-6 sm:flex-row sm:items-center">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider ${
              isCancelled
                ? "border-hairline bg-subtle text-ink-muted"
                : "border-pine/30 bg-pine/5 text-pine"
            }`}
          >
            {booking.status}
          </span>

          {event?.eventCode && (
            <span className="font-mono text-xs text-ink-muted">
              {event.eventCode}
            </span>
          )}

          {event?.category && (
            <>
              <span className="text-hairline" aria-hidden="true">
                /
              </span>
              <span className="text-xs capitalize text-ink-secondary">
                {event.category}
              </span>
            </>
          )}
        </div>

        <h2
          className={`font-serif text-2xl font-normal ${
            isCancelled ? "text-ink-secondary" : "text-ink"
          }`}
        >
          {event?.name ?? "Event no longer listed"}
        </h2>

        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-secondary">
          {event ? (
            <>
              <span>{event.venue}</span>
              <span className="tabular-nums">
                {formatEventDate(event.date)} · {formatEventTime(event.date)}
              </span>
            </>
          ) : (
            <span>This event has been removed by an administrator.</span>
          )}
        </div>

        <p className="font-mono text-xs text-ink-muted">
          Booked {formatShortTimestamp(booking.createdAt)}
        </p>
      </div>

      <div className="flex flex-col items-start gap-3 border-t border-hairline pt-4 sm:items-end sm:border-t-0 sm:pt-0">
        <div className="sm:text-right">
          <p className="font-mono text-lg font-medium tabular-nums text-ink">
            {formatPrice(booking.totalPrice)}
          </p>
          <p className="font-mono text-xs text-ink-muted">
            {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"}
          </p>
        </div>

        {cancellable ? (
          isConfirming ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => onConfirmCancel(booking._id)}
                className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {isCancelling ? "Cancelling..." : "Confirm cancel"}
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={onAbortConfirm}
                className="rounded-md border border-hairline bg-paper px-3 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                Keep
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onStartConfirm(booking._id)}
              className="rounded-md border border-hairline bg-paper px-3.5 py-1.5 text-xs font-medium text-accent transition-colors hover:border-accent/40 hover:bg-accent/5"
            >
              Cancel
            </button>
          )
        ) : (
          <span className="font-mono text-[11px] text-ink-muted">
            {isCancelled
              ? "Cancelled"
              : eventStarted
                ? "Event started"
                : "Cannot cancel"}
          </span>
        )}
      </div>
    </article>
  );
}
