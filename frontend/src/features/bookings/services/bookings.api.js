import { http } from "../../../shared/services/http";

export const bookingsApi = {
  mine: () => http.get("/api/bookings/me"),
  cancel: (bookingId) => http.post(`/api/bookings/${bookingId}/cancel`),
};
