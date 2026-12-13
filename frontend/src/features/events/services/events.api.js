import { http } from "../../../shared/services/http";

export const eventsApi = {
  list: () => http.get("/api/events"),
  search: (params = {}) => {
    const cleanParams = {};
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && String(value).trim() !== "") {
        cleanParams[key] = String(value).trim();
      }
    }
    if (Object.keys(cleanParams).length === 0) {
      return http.get("/api/events");
    }
    return http.get("/api/events/search", { params: cleanParams });
  },
  book: (eventId, tickets) =>
    http.post(`/api/events/${eventId}/book`, { tickets }),
};
