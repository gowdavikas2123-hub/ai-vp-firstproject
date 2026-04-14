import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

export default function ProfilePage() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  useEffect(() => { api.get(`/users/${id}`).then((r) => setProfile(r.data)); }, [id]);
  if (!profile) return <div className="p-6">Loading...</div>;
  return <div className="p-6 bg-slate-950 min-h-screen"><h1 className="text-3xl font-bold">{profile.name}</h1><p>{profile.bio}</p></div>;
}
