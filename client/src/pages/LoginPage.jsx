import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("aarav@example.com");
  const [password, setPassword] = useState("Password123!");
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    const { data } = await api.post("/auth/login", { email, password });
    login(data);
    navigate("/");
  };

  return (
    <div className="min-h-screen grid place-items-center bg-slate-950">
      <form onSubmit={submit} className="w-full max-w-md bg-slate-900 p-6 rounded-xl space-y-3">
        <h1 className="text-2xl font-bold">Login</h1>
        <input className="w-full p-2 bg-slate-800 rounded" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" className="w-full p-2 bg-slate-800 rounded" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="w-full p-2 rounded bg-cyan-500 text-slate-900 font-semibold">Sign In</button>
        <p className="text-sm">New user? <Link to="/register" className="text-cyan-400">Register</Link></p>
      </form>
    </div>
  );
}
