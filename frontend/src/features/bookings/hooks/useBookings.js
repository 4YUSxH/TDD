import { createContext, useContext } from "react";

export const BookingsContext = createContext(null);

export function useBookings() {
  const ctx = useContext(BookingsContext);
  if (!ctx) {
    throw new Error("useBookings must be used inside a BookingsProvider");
  }
  return ctx;
}
