import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../utilities/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // При загрузке проверяем текущую сессию (токен в httpOnly cookie).
  const checkSession = useCallback(async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  // Слушаем событие из axios-интерсептора при 401.
  useEffect(() => {
    function onLogoutEvent() {
      setUser(null);
    }
    window.addEventListener("auth:logout", onLogoutEvent);
    return () => window.removeEventListener("auth:logout", onLogoutEvent);
  }, []);

  const login = useCallback(async (username, password) => {
    setError(null);
    try {
      const res = await api.post("/auth/login", { username, password });
      setUser(res.data.user);
      return { ok: true };
    } catch (err) {
      const msg = err.response?.data?.error?.message || "Ошибка входа";
      setError(msg);
      return { ok: false, message: msg };
    }
  }, []);

  const register = useCallback(async (username, email, password) => {
    setError(null);
    try {
      const res = await api.post("/auth/register", { username, email, password });
      setUser(res.data.user);
      return { ok: true };
    } catch (err) {
      const msg = err.response?.data?.error?.message || "Ошибка регистрации";
      const details = err.response?.data?.error?.details;
      setError(msg);
      return { ok: false, message: msg, details };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // игнорируем
    }
    setUser(null);
  }, []);

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    login,
    register,
    logout,
    setError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
