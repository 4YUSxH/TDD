import {
  formatEventDate,
  formatEventTime,
  formatPrice,
} from "../../../shared/utils/format";

export function AdminEventRow({
  event,
  isConfirmingDelete,
  isDeleting,
  onAddSeats,
  onEdit,
  onStartDelete,
  onAbortDelete,
  onConfirmDelete,
}) {
  return (
    <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-6">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-xs text-ink-muted">
            {event.eventCode}
          </span>
          <span className="text-hairline" aria-hidden="true">
            /
          </span>
          <span className="text-xs capitalize text-ink-secondary">
            {event.category}
          </span>
        </div>

        <h2 className="font-serif text-xl font-normal text-ink">
          {event.name}
        </h2>

        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-secondary">
          <span>{event.venue}</span>
          <span className="tabular-nums">
            {formatEventDate(event.date)} · {formatEventTime(event.date)}
          </span>
          <span className="font-mono text-xs tabular-nums text-ink">
            {formatPrice(event.price)}
          </span>
          <span className="font-mono text-xs tabular-nums text-ink-muted">
            {event.seatsAvailable}{" "}
            {event.seatsAvailable === 1 ? "seat" : "seats"} left
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onAddSeats(event)}
          className="rounded-md border border-hairline bg-paper px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-subtle"
        >
          + Add seats
        </button>
        <button
          type="button"
          onClick={() => onEdit(event)}
          className="rounded-md border border-hairline bg-paper px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-subtle"
        >
          Edit
        </button>

        {isConfirmingDelete ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onConfirmDelete(event)}
              className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-paper hover:opacity-90 disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Confirm"}
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={onAbortDelete}
              className="rounded-md border border-hairline bg-surface px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink"
            >
              Keep
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onStartDelete(event._id)}
            className="rounded-md border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-accent transition-colors hover:border-accent/40 hover:bg-accent/5"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
