import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function extractErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data.message === "string" && data.message.trim()) {
    return data.message;
  }
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    const first = data.errors[0];
    if (typeof first?.msg === "string" && first.msg.trim()) {
      return first.msg;
    }
  }
  return fallback;
}

export const http = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (!error?.response) {
      return Promise.reject(
        new ApiError(
          "Unable to reach the server. Please verify the backend is running on port 3000.",
          0,
        ),
      );
    }

    const { status, data } = error.response;
    const fallback = `Request failed (${status})`;
    return Promise.reject(
      new ApiError(extractErrorMessage(data, fallback), status, data ?? null),
    );
  },
);
