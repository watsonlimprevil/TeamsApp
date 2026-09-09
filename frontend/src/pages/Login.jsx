import { useState, useContext } from "react";
import api from "../api/axios.js";
import { useNavigate } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";

export default function Login() {
  const { setUser } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nav = useNavigate();

  const handlelogin = async () => {
    await api.post("/auth/login", { email, password });
    const me = await api.get("/auth/me");
    setUser(me.data);
    nav("/dashboard");
  };

  return (
    <div className="login-page">
      <h1>Login</h1>
      <input placeholder="email" onChange={(e) => setEmail(e.target.value)} />
      <input
        placeholder="password"
        type="password"
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={handlelogin}>Login</button>

      <span onClick={() => nav("/register")}>Dont have a account</span>
    </div>
  );
}
