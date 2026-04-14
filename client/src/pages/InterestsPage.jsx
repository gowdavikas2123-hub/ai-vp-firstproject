import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function InterestsPage() {
  const { user } = useAuth();
  const [sent, setSent] = useState([]);
  const [received, setReceived] = useState([]);

  useEffect(() => {
    api.get("/interests/sent", { params: { userId: user._id } }).then((r) => setSent(r.data));
    api.get("/interests/received", { params: { userId: user._id } }).then((r) => setReceived(r.data));
  }, [user._id]);

  return (
    <div className="p-6 bg-slate-950 min-h-screen grid md:grid-cols-2 gap-5">
      <section>
        <h2 className="text-2xl font-bold mb-2">Sent</h2>
        {sent.map((i) => (
          <div key={i._id} className="mb-2 p-3 bg-slate-900 rounded">
            <p>{i.receiverId?.name} - {i.status}</p>
            {i.status === "mutual" && <Link to={`/chat/${i.receiverId?._id}`} className="text-cyan-400">Open Chat</Link>}
          </div>
        ))}
      </section>
      <section>
        <h2 className="text-2xl font-bold mb-2">Received</h2>
        {received.map((i) => (
          <div key={i._id} className="mb-2 p-3 bg-slate-900 rounded">
            <p>{i.senderId?.name} - {i.status}</p>
            {i.status === "mutual" && <Link to={`/chat/${i.senderId?._id}`} className="text-cyan-400">Open Chat</Link>}
          </div>
        ))}
      </section>
    </div>
  );
}
