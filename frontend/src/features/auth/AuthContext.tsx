import { createContext, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthResponse, getMe, User } from "api/authService";

type AuthState = {
  user: User | null; loading: boolean; error: string;
  acceptSession: (data: AuthResponse) => void;
  setUser: (user: User) => void; logout: () => void; retry: () => void;
};
const AuthContext = createContext<AuthState | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const requestVersion = useRef(0);
  const logout = () => {
    requestVersion.current++;
    localStorage.removeItem("token"); setUser(null); setLoading(false); setError("");
  };
  const acceptSession = (data: AuthResponse) => {
    requestVersion.current++;
    const { token, ...profile } = data;
    localStorage.setItem("token", token); setUser(profile); setLoading(false); setError("");
  };
  useEffect(() => {
    let active = true;
    const version = ++requestVersion.current;
    const token = localStorage.getItem("token");
    if (!token) { setUser(null); setLoading(false); setError(""); return; }
    setLoading(true); setError("");
    getMe().then(profile => {
      if (active && version === requestVersion.current) setUser(profile);
    }).catch(err => {
      if (!active || version !== requestVersion.current) return;
      if ([401, 403, 404].includes(err.response?.status)) {
        localStorage.removeItem("token"); setUser(null);
      } else setError("Не удалось проверить сессию. Попробуйте ещё раз.");
    }).finally(() => { if (active && version === requestVersion.current) setLoading(false); });
    return () => { active = false; };
  }, [revision]);
  useEffect(() => {
    const storageChanged = (event: StorageEvent) => { if (event.key === "token" || event.key === null) { setUser(null); setRevision(n => n + 1); } };
    const expired = () => { requestVersion.current++; localStorage.removeItem("token"); setUser(null); setLoading(false); setError(""); };
    window.addEventListener("storage", storageChanged);
    window.addEventListener("auth:expired", expired);
    return () => { window.removeEventListener("storage", storageChanged); window.removeEventListener("auth:expired", expired); };
  }, []);
  return <AuthContext.Provider value={{ user, loading, error, acceptSession, setUser, logout, retry: () => setRevision(n => n + 1) }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("AuthProvider is missing");
  return context;
}
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading, error, retry } = useAuth();
  const location = useLocation();
  if (loading) return <p role="status">Загрузка профиля…</p>;
  if (error) return <p role="alert">{error} <button onClick={retry}>Повторить</button></p>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <>{children}</>;
}
