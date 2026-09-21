import { useEffect } from "react";
import api from "./api/axios.js";
import { useLocation } from "react-router-dom";
import AppRouter from "./router/AppRouter.jsx";
export default function App() {
  const location = useLocation();

  useEffect(() => {
    const publicRoutes = ["/login", "/register"];

    // ❌ Don't run /auth/me on public pages
    if (publicRoutes.includes(location.pathname)) {
      return;
    }

    // ✔ Safe auth check
    api
      .get("/auth/me")
      .then((res) => {
        console.log("User authenticated:", res.data);
      })
      .catch(() => {
        // user not logged in — ignore
      });
  }, [location.pathname]);

  return <AppRouter />;
}
