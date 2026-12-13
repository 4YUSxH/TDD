import { http } from "../../../shared/services/http";

export const adminApi = {
  listEvents: () => http.get("/api/events"),
  createEvent: (payload) => http.post("/api/events", payload),
  updateEvent: (eventId, payload) => http.put(`/api/events/${eventId}`, payload),
  deleteEvent: (eventId) => http.delete(`/api/events/${eventId}`),
  addSeats: (eventId, seats) =>
    http.post(`/api/events/${eventId}/add-seats`, { seats }),
};
