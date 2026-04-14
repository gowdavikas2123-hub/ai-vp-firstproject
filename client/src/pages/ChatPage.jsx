import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { getSocket } from "../services/socket";

export default function ChatPage() {
  const { otherUserId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [typingFrom, setTypingFrom] = useState("");
  const typingTimeoutRef = useRef(null);

  const activeUserId = otherUserId || conversations[0]?.partnerId || "";

  const roomId = useMemo(() => {
    if (!activeUserId) return "";
    const sorted = [user._id, activeUserId].sort();
    return `chat:${sorted[0]}:${sorted[1]}`;
  }, [user._id, activeUserId]);

  const fetchConversations = async () => {
    const { data } = await api.get("/chat/conversations");
    setConversations(data);
  };

  const fetchMessages = async () => {
    if (!activeUserId) return;
    try {
      const { data } = await api.get(`/chat/messages/${activeUserId}`);
      setMessages(data);
      setError("");
      await api.post(`/chat/delivered/${activeUserId}`);
      await api.post(`/chat/read/${activeUserId}`);
      fetchConversations();
    } catch (e) {
      setError(e.response?.data?.message || "Unable to load chat");
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (!otherUserId && conversations[0]?.partnerId) {
      navigate(`/chat/${conversations[0].partnerId}`, { replace: true });
    }
  }, [otherUserId, conversations, navigate]);

  useEffect(() => {
    if (!activeUserId) return;
    fetchMessages();
    const socket = getSocket();
    socket.emit("join_user_room", user._id);
    socket.emit("join_chat_room", roomId);
    const onIncoming = (msg) => {
      const sId = msg.senderId?._id || msg.senderId;
      const rId = msg.receiverId?._id || msg.receiverId;
      if ((sId === user._id && rId === activeUserId) || (sId === activeUserId && rId === user._id)) {
        setMessages((prev) => [...prev, msg]);
        if (sId !== user._id) {
          api.post(`/chat/delivered/${activeUserId}`);
          api.post(`/chat/read/${activeUserId}`);
        }
      } else if (sId !== user._id) {
        fetchConversations();
      }
      fetchConversations();
    };
    const onReceipt = ({ fromUserId, status }) => {
      if (fromUserId !== activeUserId) return;
      setMessages((prev) =>
        prev.map((m) => {
          const mine = (m.senderId?._id || m.senderId) === user._id;
          const toActive = (m.receiverId?._id || m.receiverId) === activeUserId;
          if (!mine || !toActive) return m;
          if (status === "delivered" && m.deliveryStatus === "sent") return { ...m, deliveryStatus: "delivered" };
          if (status === "seen") return { ...m, deliveryStatus: "seen" };
          return m;
        })
      );
    };
    const onUnread = ({ partnerId, unreadCount }) => {
      setConversations((prev) => prev.map((c) => (c.partnerId === partnerId ? { ...c, unreadCount } : c)));
    };
    const onTyping = ({ fromUserId, isTyping }) => {
      if (fromUserId === activeUserId) {
        setTypingFrom(isTyping ? fromUserId : "");
      }
    };
    socket.on("chat_message", onIncoming);
    socket.on("chat_unread_update", onUnread);
    socket.on("chat_receipt_update", onReceipt);
    socket.on("chat_typing", onTyping);
    return () => {
      socket.off("chat_message", onIncoming);
      socket.off("chat_unread_update", onUnread);
      socket.off("chat_receipt_update", onReceipt);
      socket.off("chat_typing", onTyping);
    };
  }, [activeUserId, roomId, user._id]);

  const send = async (e) => {
    e.preventDefault();
    if (!content.trim() || !activeUserId) return;
    await api.post("/chat/send", { receiverId: activeUserId, content });
    setContent("");
    const socket = getSocket();
    socket.emit("chat_typing", { chatRoom: roomId, fromUserId: user._id, isTyping: false });
  };

  const formatDate = (value) =>
    new Date(value).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  const formatTime = (value) =>
    new Date(value).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  const receiptLabel = (status) => {
    if (status === "seen") return "Seen";
    if (status === "delivered") return "Delivered";
    return "Sent";
  };
  const receiptView = (status) => {
    const label = receiptLabel(status);
    if (status === "seen") return <span className="text-sky-300" title={label} aria-label={label}>✓✓</span>;
    if (status === "delivered") return <span title={label} aria-label={label}>✓✓</span>;
    return <span title={label} aria-label={label}>✓</span>;
  };

  const groupedMessages = [];
  let currentLabel = "";
  for (const msg of messages) {
    const label = formatDate(msg.createdAt);
    if (label !== currentLabel) {
      groupedMessages.push({ type: "date", label, key: `date-${msg._id}` });
      currentLabel = label;
    }
    groupedMessages.push({ type: "msg", ...msg });
  }

  const onType = (value) => {
    setContent(value);
    if (!activeUserId || !roomId) return;
    const socket = getSocket();
    socket.emit("chat_typing", { chatRoom: roomId, fromUserId: user._id, isTyping: value.trim().length > 0 });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("chat_typing", { chatRoom: roomId, fromUserId: user._id, isTyping: false });
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 grid md:grid-cols-[280px_1fr] gap-4">
      <aside className="bg-slate-900 rounded p-3">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-bold">Chats</h2>
          <Link to="/" className="text-cyan-400 text-sm">Dashboard</Link>
        </div>
        <div className="space-y-2">
          {conversations.map((c) => (
            <button
              key={c.partnerId}
              onClick={() => navigate(`/chat/${c.partnerId}`)}
              className={`w-full text-left p-2 rounded ${c.partnerId === activeUserId ? "bg-cyan-700" : "bg-slate-800"}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{c.partnerName || "User"}</span>
                {c.unreadCount ? <span className="text-xs bg-rose-600 px-2 rounded-full">{c.unreadCount}</span> : null}
              </div>
              <p className="text-xs text-slate-300 truncate">{c.lastMessage}</p>
            </button>
          ))}
        </div>
      </aside>

      <section>
        <h1 className="text-2xl font-bold mb-4">Chat</h1>
        {error && <div className="p-3 bg-rose-800 rounded mb-4">{error}</div>}
        <div className="bg-slate-900 rounded p-4 h-[60vh] overflow-y-auto space-y-2 mb-2">
          {groupedMessages.map((item) => {
            if (item.type === "date") {
              return <div key={item.key} className="text-center text-xs text-slate-400 py-2">{item.label}</div>;
            }
            const sender = item.senderId?._id || item.senderId;
            const mine = sender === user._id;
            return (
              <div key={item._id} className={`max-w-[70%] p-2 rounded ${mine ? "ml-auto bg-cyan-600" : "bg-slate-700"}`}>
                <div>{item.content}</div>
                <div className="text-[10px] mt-1 opacity-80 flex justify-between gap-3">
                  <span>{formatTime(item.createdAt)}</span>
                  {mine ? receiptView(item.deliveryStatus) : null}
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-xs text-slate-300 h-5 mb-2">{typingFrom ? "Typing..." : ""}</div>
        <form onSubmit={send} className="flex gap-2">
          <input value={content} onChange={(e) => onType(e.target.value)} className="flex-1 p-2 bg-slate-800 rounded" placeholder="Type a message..." />
          <button className="px-4 py-2 bg-cyan-500 text-slate-900 rounded font-semibold">Send</button>
        </form>
      </section>
    </div>
  );
}
