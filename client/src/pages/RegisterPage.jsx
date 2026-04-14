import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", bio: "", skills: "", interests: "", goals: "", eventId: "" });
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      skills: form.skills.split(",").map((v) => v.trim()).filter(Boolean),
      interests: form.interests.split(",").map((v) => v.trim()).filter(Boolean),
      goals: form.goals.split(",").map((v) => v.trim()).filter(Boolean),
    };
    const { data } = await api.post("/auth/register", payload);
    login(data);
    navigate("/");
  };

  return <div className="min-h-screen p-6 bg-slate-950"><form onSubmit={submit} className="max-w-xl mx-auto bg-slate-900 p-6 rounded-xl grid gap-2">{Object.keys(form).map((k) => <input key={k} placeholder={k} value={form[k]} onChange={(e) => setForm((p) => ({ ...p, [k]: e.target.value }))} className="p-2 bg-slate-800 rounded" />)}<button className="p-2 rounded bg-cyan-500 text-slate-900 font-semibold">Create account</button><p className="text-sm">Already have account? <Link to="/login" className="text-cyan-400">Login</Link></p></form></div>;
}
