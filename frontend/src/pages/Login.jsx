import { useState, useContext, useEffect } from "react";
import api from "../api/axios.js";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import LoginWelcome from "../components/LoginWelcome.jsx";
export default function Login() {
  const { setUser } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showReset, setShowReset] = useState(false);
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [sending, setSending] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [showWelcome, setShowWelcome] = useState(false);
  const [welcomeFullyGone, setWelcomeFullyGone] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem("hasSeenWelcome");

    if (!hasSeenWelcome) {
      // Fade in welcome
      const fadeInTimer = setTimeout(() => setShowWelcome(true), 200);

      // Fade out welcome + mark as seen
      const fadeOutTimer = setTimeout(() => {
        setShowWelcome(false); // hide welcome
        setWelcomeFullyGone(true); // allow slogan
        localStorage.setItem("hasSeenWelcome", "true");
      }, 5000);

      return () => {
        clearTimeout(fadeInTimer);
        clearTimeout(fadeOutTimer);
      };
    } else {
      // Returning users → show slogan immediately
      setWelcomeFullyGone(true);
    }
  }, []);

  // 🔹 Login logic
  const handleLogin = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.post("/auth/login", { email, password });
      const me = await api.get("/auth/me");
      setUser(me.data);

      nav("/dashboard");
      localStorage.setItem("onboardingDone", "true");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  async function loginSedUser() {
    setLoading(true);
    try {
      const res = await api.get("/auth/login-seed");

      if (res.status === 200 && res.data.message === "Seed user logged in") {
        const me = await api.get("/auth/me");
        setUser(me.data);
        nav("/dashboard");
        return;
      }

      alert("error logging in seed user");
    } catch (err) {
      console.log("something went wrong with login seed user", err);
      alert("something went wrong logging in seed user");
    } finally {
      setLoading(false);
    }
  }

  // 🔹 Request reset code
  const handleSendResetCode = async () => {
    try {
      const res = await api.post("/auth/request-reset", { email: resetEmail });
      if (res?.message === "invalid credentials") {
        setError("Invalid email");
        return;
      }
      setShowReset(false);
      setSending(true);
    } catch {
      setError("Failed to send reset code");
    } finally {
      setSending(false);
    }
  };

  // 🔹 Verify code + reset password
  const handleResetPassword = async () => {
    try {
      const res = await api.post("/auth/reset-password", {
        email: resetEmail,
        code: resetCode,
        newPassword,
      });
      if (res.data.message === "Password updated") {
        alert("Password reset successful");
        setShowReset(false);
        setResetCode("");
        setNewPassword("");
        console.log("great");
      } else {
        setError(res.data.message || "Reset failed");
      }
    } catch {
      setError("Reset failed");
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
        filter: showReset ? "blur(0)" : "none",
        transition: "filter 0.3s ease",
        position: "relative",
      }}
    >
      {!showWelcome && (
        <div className="slogan">
          <span className="word word-1">Projects</span>
          <span className="word word-2">Teams</span>
          <span className="word word-3">Tasks</span>
          <span className="word word-4">Perfectly Connected</span>
        </div>
      )}

      <LoginWelcome visible={showWelcome} />

      {sending && (
        <div>
          <h2>Please enter the code sent to {resetEmail}</h2>
          <input
            value={resetCode}
            onChange={(e) => setResetCode(e.target.value)}
            placeholder="Enter code"
          />
          <button onClick={handleResetPassword}>Verify</button>
        </div>
      )}

      {/* 🔹 Popup for password reset */}
      {showReset && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 10,
          }}
        >
          <div
            style={{
              background: "rgba(255,255,255,0.1)",
              backdropFilter: "blur(3px)",
              padding: "30px",
              borderRadius: "12px",
              width: "90%",
              maxWidth: "400px",
              color: "white",
              textAlign: "center",
              position: "relative",
            }}
          >
            <button
              onClick={() => {
                setShowReset(false);
                setResetCode("");
                setNewPassword("");
                setError("");
              }}
              style={{
                position: "absolute",
                top: "10px",
                right: "15px",
                background: "transparent",
                border: "none",
                fontSize: "20px",
                cursor: "pointer",
              }}
            >
              ❌
            </button>
            <h2 style={{ marginBottom: "15px" }}>Reset Password</h2>
            <input
              placeholder="enter email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "8px",
                border: "none",
                background: "#1e1e1e",
                color: "white",
                fontSize: "16px",
                marginBottom: "15px",
              }}
            />
            <input
              placeholder="New password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "8px",
                border: "none",
                background: "#1e1e1e",
                color: "white",
                fontSize: "16px",
                marginBottom: "20px",
              }}
            />
            <button
              onClick={handleSendResetCode}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "8px",
                border: "none",
                background: "linear-gradient(135deg , #6a11cb , #2575fc)",
                color: "white",
                fontSize: "16px",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              Get Reset Code
            </button>
            {error && (
              <div style={{ color: "#ff6b6b", marginTop: "10px" }}>{error}</div>
            )}
          </div>
        </div>
      )}

      {/* 🔹 Login card */}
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

          // ⭐ Smooth slide animation
          opacity: showWelcome ? 0.4 : 1,
          transition: "opacity 0.6s ease",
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
          onClick={() => {
            setShowReset(true);
          }}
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
          onClick={loginSedUser}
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
            marginTop: "25px",
            padding: "10px 18px",
            borderRadius: "25px",
            border: "1px solid #00eaff",
            color: "#00eaff",
            fontSize: "15px",
            fontWeight: "600",
            textAlign: "center",
            cursor: "pointer",
            width: "70%",
            marginLeft: "auto",
            display: "block",
            marginRight: "auto",
            transition: "all 0.25s ease",
          }}
          onMouseEnter={(e) => {
            e.target.background = "transparent";
            e.target.style.transform = "scale(1)";
          }}
        >
          Don’t have an account? Register
        </span>
      </div>
    </div>
  );
}
