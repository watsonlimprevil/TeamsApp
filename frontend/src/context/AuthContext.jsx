import { createContext, useState, useEffect } from "react";
import api from "../api/axios.js";
import { useLocation, useNavigate } from "react-router-dom";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const location = useLocation();
  const nav = useNavigate();

  useEffect(() => {
    const publicRoutes = ["/login", "/register"];

    // Skip /auth/me on public pages
    if (publicRoutes.includes(location.pathname)) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then((res) => {
        setUser(res.data);
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [location.pathname]);

  const login = async (email, password) => {
    await api.post("/auth/login", { email, password });
    const me = await api.get("/auth/me");
    setUser(me.data);
    nav("/dashboard");
  };

  const logout = async () => {
    await api.post("/auth/logout");
    setUser(null);
    nav("/login");
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
