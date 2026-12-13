import { createContext, useContext } from "react";

export const AdminContext = createContext(null);

export function useAdminEvents() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdminEvents must be used inside an AdminProvider");
  }
  return ctx;
}
