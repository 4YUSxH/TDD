import { useCallback, useState } from "react";
import { ApiError } from "../../shared/services/http";
import { useAuth } from "../auth/hooks/useAuth";
import { AdminContext } from "./hooks/useAdminEvents";
import { adminApi } from "./services/admin.api";

export function AdminProvider({ children }) {
  const { expireSession } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formModal, setFormModal] = useState(null);
  const [seatsModalEvent, setSeatsModalEvent] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.listEvents();
      setEvents(data.events ?? []);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        expireSession();
        return;
      }
      setError(err.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  }, [expireSession]);

  const createEvent = useCallback(
    async (payload) => {
      try {
        const data = await adminApi.createEvent(payload);
        const created = data.event;
        setFormModal(null);
        setEvents((prev) =>
          [...prev, created].sort(
            (a, b) => new Date(a.date) - new Date(b.date),
          ),
        );
        setNotice(`Created "${created.name}".`);
        return created;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          expireSession();
        }
        throw err;
      }
    },
    [expireSession],
  );

  const updateEvent = useCallback(
    async (eventId, payload) => {
      try {
        const data = await adminApi.updateEvent(eventId, payload);
        const updated = data.event;
        setFormModal(null);
        setEvents((prev) =>
          prev
            .map((item) => (item._id === updated._id ? updated : item))
            .sort((a, b) => new Date(a.date) - new Date(b.date)),
        );
        setNotice(`Updated "${updated.name}".`);
        return updated;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          expireSession();
        }
        throw err;
      }
    },
    [expireSession],
  );

  const addSeats = useCallback(
    async (eventId, addedCount) => {
      try {
        const data = await adminApi.addSeats(eventId, addedCount);
        const updated = data.event;
        setSeatsModalEvent(null);
        setEvents((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item)),
        );
        setNotice(
          `Added ${addedCount} ${addedCount === 1 ? "seat" : "seats"} to "${updated.name}".`,
        );
        return updated;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          expireSession();
        }
        throw err;
      }
    },
    [expireSession],
  );

  const deleteEvent = useCallback(
    async (event) => {
      setDeletingId(event._id);
      setError("");
      setNotice("");
      try {
        await adminApi.deleteEvent(event._id);
        setEvents((prev) => prev.filter((item) => item._id !== event._id));
        setConfirmDeleteId(null);
        setNotice(`Deleted "${event.name}".`);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          expireSession();
          return;
        }
        setError(err.message || "Unable to delete event.");
      } finally {
        setDeletingId(null);
      }
    },
    [expireSession],
  );

  return (
    <AdminContext.Provider
      value={{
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
        dismissNotice: () => setNotice(""),
        loadEvents,
        createEvent,
        updateEvent,
        addSeats,
        deleteEvent,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}
