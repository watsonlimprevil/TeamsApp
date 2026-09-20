import { useState, useContext } from "react";
import api from "../api/axios.js";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Login() {
  const { setUser } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nav = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlelogin = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.post("/auth/login", { email, password });

      if (res.data?.message === "Please verify your email first") {
        setError("Please verify your email before logging in");
        setLoading(false);
        return;
      }
      const me = await api.get("/auth/me");
      setUser(me.data);
      nav("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundImage: "url('/login-wallpaper.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "rgba(0,0,0,0.65)",
          backdropFilter: "blur(10px)",
          padding: "40px",
          borderRadius: "16px",
          boxShadow: "0px 8px 25px rgba(0,0,0,0.4)",
          color: "white",
        }}
      >
        <h1
          style={{
            marginBottom: "25px",
            textAlign: "center",
            fontSize: "32px",
            fontWeight: "700",
          }}
        >
          Login
        </h1>

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "14px",
            marginBottom: "15px",
            borderRadius: "10px",
            border: "none",
            background: "#1e1e1e",
            color: "white",
            fontSize: "16px",
          }}
        />

        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "14px",
            marginBottom: "10px",
            borderRadius: "10px",
            border: "none",
            background: "#1e1e1e",
            color: "white",
            fontSize: "16px",
          }}
        />

        <span
          onClick={() => nav("/forgot-password")}
          style={{
            display: "block",
            marginBottom: "20px",
            textAlign: "right",
            cursor: "pointer",
            color: "#9f9f9f",
            fontSize: "14px",
          }}
        >
          Forgot password?
        </span>

        <button
          onClick={handlelogin}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "10px",
            border: "none",
            background: "linear-gradient(135deg, #6a11cb, #2575fc)",
            color: "white",
            fontSize: "18px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "0.2s",
          }}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {error && (
          <div
            style={{
              marginTop: "15px",
              color: "#ff6b6b",
              textAlign: "center",
              fontSize: "14px",
            }}
          >
            {error}
          </div>
        )}

        <span
          onClick={() => nav("/register")}
          style={{
            display: "block",
            marginTop: "20px",
            textAlign: "center",
            cursor: "pointer",
            color: "#cfcfcf",
            fontSize: "15px",
          }}
        >
          Don’t have an account? Register
        </span>

        <div
          style={{
            marginTop: "40px",
            textAlign: "center",
            color: "#cfcfcf",
            fontSize: "14px",
          }}
        >
          Built by{" "}
          <span style={{ color: "white", fontWeight: "600" }}>Watson</span>
          <div
            style={{
              marginTop: "8px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <img
              src="/instagram-icon.png"
              style={{ width: "18px", height: "18px" }}
            />
            <a
              href="https://instagram.com/watson_649"
              style={{ color: "#6a11cb", textDecoration: "none" }}
            >
              Follow me
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
