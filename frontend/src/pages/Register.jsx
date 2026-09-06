import { useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
export default function Register() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const nav = useNavigate();
  const apiUrl = "http://localhost:5000";
  async function handleSignup() {
    try {
      const res = await fetch(`${apiUrl}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password, email }),
        credentials: "include",
      });

      if (res.ok) {
        alert("registration successfull");
      }
      nav("/login");
    } catch (error) {
      alert("registration failed");
      console.log("registration fialed", error);
    }
  }

  return (
    <div className="registration-page">
      <input
        value={name}
        placeholder="enter name"
        onChange={(e) => setName(e.target.value)}
      />
      <input
        value={email}
        type="email"
        placeholder="enter email"
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        value={password}
        type="password"
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={handleSignup}>Register</button>
    </div>
  );
}
