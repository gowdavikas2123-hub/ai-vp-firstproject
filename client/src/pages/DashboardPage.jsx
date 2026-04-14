import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import AttendeeCard from "../components/AttendeeCard";
import { getSocket } from "../services/socket";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [attendees, setAttendees] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [filters, setFilters] = useState({ skills: "", interests: "", goals: "" });
  const [notice, setNotice] = useState("");

  const fetchData = async () => {
    const eventId = typeof user.eventId === "string" ? user.eventId : user.eventId?._id;
    const { data } = await api.get("/users", { params: { eventId, ...filters, page: 1, limit: 30 } });
    setAttendees((data.data || []).filter((u) => u._id !== user._id));
    const rec = await api.get(`/recommendations/${user._id}`);
    setRecommendations(rec.data.recommendations || []);
  };

  useEffect(() => { fetchData(); }, []);
  useEffect(() => {
    const socket = getSocket();
    socket.emit("join_user_room", user._id);
    socket.on("mutual_match", () => {
      setNotice("You have a new mutual match!");
      fetchData();
    });
    return () => socket.off("mutual_match");
  }, [user._id]);

  const interested = async (receiverId) => {
    await api.post("/interests/send", { receiverId });
    alert("Interest sent");
  };

  return (
    <div className="min-h-screen p-6 bg-slate-950 space-y-6">
      <div className="flex gap-3"><Link to="/interests">Interests</Link><Link to="/badge">Badge</Link><button onClick={logout}>Logout</button></div>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      {notice && <div className="p-3 bg-emerald-700 rounded">{notice}</div>}
      <div className="grid md:grid-cols-3 gap-2">{Object.keys(filters).map((k) => <input key={k} placeholder={`filter by ${k}`} value={filters[k]} onChange={(e) => setFilters((p) => ({ ...p, [k]: e.target.value }))} className="p-2 bg-slate-800 rounded" />)}</div>
      <button className="px-3 py-2 bg-cyan-500 text-slate-900 rounded" onClick={fetchData}>Apply Filters</button>
      <h2 className="text-2xl font-semibold">Recommended for you</h2>
      <div className="grid md:grid-cols-2 gap-4">{recommendations.map((r) => <div key={r.userId} className="bg-slate-900 p-4 rounded">{r.name} ({Math.round(r.score * 100)}%)</div>)}</div>
      <h2 className="text-2xl font-semibold">Attendees</h2>
      <div className="grid md:grid-cols-2 gap-4">{attendees.map((a) => <AttendeeCard key={a._id} attendee={a} onInterested={interested} />)}</div>
    </div>
  );
}
