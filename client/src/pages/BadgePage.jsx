import { useAuth } from "../context/AuthContext";

export default function BadgePage() {
  const { user } = useAuth();
  const url = `${import.meta.env.VITE_API_URL}/api/badge/${user._id}`;
  return (
    <div className="p-6 bg-slate-950 min-h-screen space-y-4">
      <h1 className="text-3xl font-bold">Badge Generator</h1>
      <p>Download your event participation badge and share it on LinkedIn/Instagram.</p>
      <a href={url} className="px-4 py-2 rounded bg-cyan-500 text-slate-900 font-semibold inline-block">Download Badge</a>
      <div className="bg-slate-900 p-4 rounded">
        <h2 className="font-semibold mb-2">Share text</h2>
        <p>{`Excited to attend ${user.eventId?.name || "NetConnect AI Event"} and connect with amazing builders! #NetConnectAI #Networking`}</p>
      </div>
    </div>
  );
}
