import { useCallback, useState } from "react";
import { ApiError } from "../../shared/services/http";
import { useAuth } from "../auth/hooks/useAuth";
import { BookingsContext } from "./hooks/useBookings";
import { bookingsApi } from "./services/bookings.api";

export function BookingsProvider({ children }) {
  const { expireSession } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await bookingsApi.mine();
      setBookings(data.bookings ?? []);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        expireSession();
        return;
      }
      setError(err.message || "Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  }, [expireSession]);

  const cancelBooking = useCallback(
    async (bookingId) => {
      setCancellingId(bookingId);
      setError("");
      setNotice("");
      try {
        const data = await bookingsApi.cancel(bookingId);
        setBookings((prev) =>
          prev.map((item) =>
            item._id === bookingId
              ? { ...item, status: data.booking?.status ?? "cancelled" }
              : item,
          ),
        );
        setConfirmingId(null);
        setNotice("Booking cancelled and seats returned to the event.");
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          expireSession();
          return;
        }
        setError(err.message || "Could not cancel booking.");
        setConfirmingId(null);
      } finally {
        setCancellingId(null);
      }
    },
    [expireSession],
  );

  return (
    <BookingsContext.Provider
      value={{
        bookings,
        loading,
        error,
        notice,
        statusFilter,
        confirmingId,
        cancellingId,
        setStatusFilter,
        setConfirmingId,
        dismissNotice: () => setNotice(""),
        loadBookings,
        cancelBooking,
      }}
    >
      {children}
    </BookingsContext.Provider>
  );
}
