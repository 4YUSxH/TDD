import { http } from "../../../shared/services/http";

export const authApi = {
  health: () => http.get("/api/health"),
  register: (payload) => http.post("/api/auth/register", payload),
  login: (payload) => http.post("/api/auth/login", payload),
  me: () => http.get("/api/auth/me"),
};
