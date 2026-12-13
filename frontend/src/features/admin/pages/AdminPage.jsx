import { useEffect } from "react";
import { AddSeatsModal } from "../components/AddSeatsModal";
import { AdminEventRow } from "../components/AdminEventRow";
import { EventFormModal } from "../components/EventFormModal";
import { useAdminEvents } from "../hooks/useAdminEvents";

export function AdminPage() {
  const {
    events,
    loading,
    error,
    notice,
    formModal,
    seatsModalEvent,
    deletingId,
    confirmDeleteId,
    setFormModal,
    setSeatsModalEvent,
    setConfirmDeleteId,
    dismissNotice,
    loadEvents,
    createEvent,
    updateEvent,
    addSeats,
    deleteEvent,
  } = useAdminEvents();

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            Administration
          </p>
          <h1 className="mt-1 font-serif text-4xl font-normal tracking-tight text-ink">
            Manage Events
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setFormModal({ mode: "create" })}
          className="self-start rounded-md bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 sm:self-auto"
        >
          New event
        </button>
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
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-24 animate-pulse rounded-lg border border-hairline bg-surface/60"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-lg border border-hairline bg-surface px-6 py-16 text-center">
          <p className="font-serif text-2xl text-ink">No upcoming events</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            Create your first event to make it available for booking.
          </p>
          <button
            type="button"
            onClick={() => setFormModal({ mode: "create" })}
            className="mt-5 rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper hover:opacity-90"
          >
            Create event
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-hairline bg-surface">
          <div className="divide-y divide-hairline">
            {events.map((event) => (
              <AdminEventRow
                key={event._id}
                event={event}
                isConfirmingDelete={confirmDeleteId === event._id}
                isDeleting={deletingId === event._id}
                onAddSeats={setSeatsModalEvent}
                onEdit={(item) => setFormModal({ mode: "edit", event: item })}
                onStartDelete={setConfirmDeleteId}
                onAbortDelete={() => setConfirmDeleteId(null)}
                onConfirmDelete={deleteEvent}
              />
            ))}
          </div>
        </div>
      )}

      {formModal && (
        <EventFormModal
          mode={formModal.mode}
          event={formModal.event}
          onClose={() => setFormModal(null)}
          onCreate={createEvent}
          onUpdate={updateEvent}
        />
      )}

      {seatsModalEvent && (
        <AddSeatsModal
          event={seatsModalEvent}
          onClose={() => setSeatsModalEvent(null)}
          onAddSeats={addSeats}
        />
      )}
    </section>
  );
}
