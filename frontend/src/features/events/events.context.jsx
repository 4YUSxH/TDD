import { useCallback, useState } from "react";
import { ApiError } from "../../shared/services/http";
import { useAuth } from "../auth/hooks/useAuth";
import { INITIAL_FILTERS } from "./events.constants";
import { EventsContext } from "./hooks/useEvents";
import { eventsApi } from "./services/events.api";

export function EventsProvider({ children }) {
  const { expireSession } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingBanner, setBookingBanner] = useState(null);

  const loadEvents = useCallback(
    async (activeFilters = INITIAL_FILTERS) => {
      setLoading(true);
      setError("");
      try {
        const hasFilters = Object.values(activeFilters).some(
          (val) => String(val).trim() !== "",
        );
        const data = hasFilters
          ? await eventsApi.search(activeFilters)
          : await eventsApi.list();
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
    },
    [expireSession],
  );

  const updateFilter = useCallback((field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }, []);

  const applyFilters = useCallback(() => {
    return loadEvents(filters);
  }, [filters, loadEvents]);

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    return loadEvents(INITIAL_FILTERS);
  }, [loadEvents]);

  const bookEventTickets = useCallback(
    async (event, tickets) => {
      try {
        const data = await eventsApi.book(event._id, tickets);
        const total = Number((Number(event.price ?? 0) * tickets).toFixed(2));
        const result = {
          eventId: event._id,
          eventName: event.name,
          tickets,
          totalPrice: data.booking?.totalPrice ?? total,
          seatsAvailable: data.seatsAvailable,
        };
        setSelectedEvent(null);
        setEvents((prev) =>
          prev.map((item) =>
            item._id === result.eventId
              ? { ...item, seatsAvailable: result.seatsAvailable }
              : item,
          ),
        );
        setBookingBanner(result);
        return result;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          expireSession();
        }
        throw err;
      }
    },
    [expireSession],
  );

  return (
    <EventsContext.Provider
      value={{
        events,
        loading,
        error,
        filters,
        selectedEvent,
        bookingBanner,
        setSelectedEvent,
        dismissBanner: () => setBookingBanner(null),
        loadEvents,
        updateFilter,
        applyFilters,
        resetFilters,
        bookEventTickets,
      }}
    >
      {children}
    </EventsContext.Provider>
  );
}
