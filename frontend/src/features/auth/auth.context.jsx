import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./hooks/useAuth";
import { authApi } from "./services/auth.api";

const SIGNED_OUT_FLAG = "gather_signed_out";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(
    () => sessionStorage.getItem(SIGNED_OUT_FLAG) !== "1",
  );
  const [sessionNotice, setSessionNotice] = useState("");

  useEffect(() => {
    if (sessionStorage.getItem(SIGNED_OUT_FLAG) === "1") {
      return;
    }

    let active = true;
    authApi
      .me()
      .then((data) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    sessionStorage.removeItem(SIGNED_OUT_FLAG);
    const data = await authApi.login(credentials);
    setSessionNotice("");
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    sessionStorage.removeItem(SIGNED_OUT_FLAG);
    const data = await authApi.register(payload);
    setSessionNotice("");
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.setItem(SIGNED_OUT_FLAG, "1");
    setSessionNotice("");
    setUser(null);
  }, []);

  const expireSession = useCallback(
    (message = "Your session expired. Please sign in again.") => {
      sessionStorage.setItem(SIGNED_OUT_FLAG, "1");
      setSessionNotice(message);
      setUser(null);
    },
    [],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionNotice,
        clearSessionNotice: () => setSessionNotice(""),
        login,
        register,
        logout,
        expireSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
