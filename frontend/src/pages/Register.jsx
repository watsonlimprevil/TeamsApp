import { useState } from "react";
import api from "../api/axios.js";
import { useNavigate } from "react-router-dom";
export default function Register() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [showVerify, setShowVerify] = useState(false);
  const [code, setCode] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [confrimPassword, setConfirmPassword] = useState("");
  const [showSignUpButton, setShowSignUpButton] = useState(false);
  const nav = useNavigate();
  async function handleSignup() {
    if (password !== confrimPassword) {
      alert("passwords do not match");
      return;
    }
    try {
      const res = await api.post("/auth/register", {
        name,
        email,
        password,
      });
      if (res.data.message === "Email already in use") {
        alert("email provided is already in use");
        return;
      }
      if (res.data.message === "Email verified and user created") {
        alert("Successfull registration");
        nav("/");
      }
    } catch (error) {
      alert("Registration failed");
      console.log("registration failed", error);
    } finally {
      setShowSignUpButton(false);
    }
  }
  async function handleVerify() {
    try {
      const res = await api.post("/auth/verify-email", {
        email,
        code,
      });
      if (res.data.message === "Email is already in use") {
        alert("email provided is already in use please provide a new one");
        setShowVerify(false);
        return;
      }
      if (res.data.message === "Email verified") {
        alert("email successfully verified");
        setShowSignUpButton(true);
      } else {
        setError(res.data.message || "Verification failed");
      }
    } catch (err) {
      setError("Verification failed");
    }
  }

  async function handleResend() {
    try {
      setSending(true);
      await api.post("/auth/send-verification", { email });
      setShowVerify(true);
    } catch {
      setError("Failed to resend code");
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundImage: "url('/login-wallpaper.jpg')", // ⭐ your wallpaper
        backgroundSize: "cover",
        backgroundPosition: "center",
        position: "relative",
        padding: "20px",
        filter: showVerify ? "blur(0px)" : "none",
        transition: "filter 0.3s ease",
      }}
    >
      {showVerify && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 10,
            animation: "fadeIn 0.3s ease",
          }}
        >
          <div
            style={{
              background: "rgba(255,255,255,0.1)",
              backdropFilter: "blur(10px)",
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
                setShowVerify(false);
                setCode("");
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
            <h2 style={{ marginBottom: "15px" }}>Verify Your Email</h2>
            <p style={{ marginBottom: "20px", color: "#ccc" }}>
              We've sent a 6-digit code to <strong>{email}</strong>
            </p>
            <input
              placeholder="Enter verification code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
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
              onClick={handleVerify}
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
                marginBottom: "10px",
              }}
            >
              Verify
            </button>
            <button
              onClick={handleSignup}
              disabled={sending}
              style={{
                background: "transparent",
                border: "none",
                color: sending ? "#999" : "6a11cb",
                fontSize: "14px",
                cursor: sending ? "not-allowed" : "pointer",
                transition: "color 0.3s ease",
              }}
            >
              {sending ? "sending..." : "Send code again"}
            </button>
            {error && (
              <div style={{ color: "#ff6b6b", marginTop: "10px" }}>{error}</div>
            )}
          </div>
          {showSignUpButton && (
            <div>
              <button
                onClick={handleSignup}
                style={{
                  background: "#4caf50",
                  padding: "10px 16px",
                  borderRadius: "8px",
                  border: "none",
                  color: "#fff",
                  cursor: "pointer",
                  marginBottom: "20px",
                }}
              >
                Sign UP !
              </button>
            </div>
          )}
        </div>
      )}
      {/* ⭐ Dark overlay for readability */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.55)",
          backdropFilter: "blur(2px)",
        }}
      />

      {/* ⭐ Registration Card */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "420px",
          background: "rgba(0,0,0,0.65)",
          backdropFilter: "blur(12px)",
          padding: "40px",
          borderRadius: "16px",
          boxShadow: "0px 8px 25px rgba(0,0,0,0.45)",
          color: "white",
        }}
      >
        <h1
          style={{
            marginBottom: "25px",
            textAlign: "center",
            fontSize: "32px",
            fontWeight: "700",
            letterSpacing: "1px",
          }}
        >
          Create Account
        </h1>

        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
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
          placeholder="Email"
          type="email"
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
            marginBottom: "20px",
            borderRadius: "10px",
            border: "none",
            background: "#1e1e1e",
            color: "white",
            fontSize: "16px",
          }}
        />
        <input
          placeholder="conrim Password ..."
          type="password"
          value={confrimPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "14px",
            marginBottom: "20px",
            borderRadius: "10px",
            border: "none",
            background: "#1e1e1e",
            color: "white",
            fontSize: "16px",
          }}
        />

        <button
          onClick={handleResend}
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
          Register
        </button>

        <span
          onClick={() => {
            nav("/");
          }}
          style={{
            display: "block",
            marginTop: "20px",
            textAlign: "center",
            cursor: "pointer",
            color: "#cfcfcf",
            fontSize: "15px",
          }}
        >
          Already have an account? Login
        </span>
      </div>
    </div>
  );
}
