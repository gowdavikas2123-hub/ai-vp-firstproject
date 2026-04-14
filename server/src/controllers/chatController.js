import ChatMessage from "../models/ChatMessage.js";
import ChatUnread from "../models/ChatUnread.js";
import Interest from "../models/Interest.js";
import { getIO } from "../socket/io.js";

const areMutualMatches = async (userA, userB) => {
  const relation = await Interest.findOne({
    $or: [
      { senderId: userA, receiverId: userB },
      { senderId: userB, receiverId: userA },
    ],
    status: "mutual",
  });
  return !!relation;
};

export const getConversations = async (req, res) => {
  try {
    const userId = req.user.userId;
    const messages = await ChatMessage.find({ participants: userId })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("senderId receiverId", "name email");

    const unreadRows = await ChatUnread.find({ userId });
    const unreadMap = new Map(unreadRows.map((r) => [r.partnerId.toString(), r.unreadCount]));
    const byPartner = new Map();
    for (const m of messages) {
      const sender = m.senderId?._id?.toString() || m.senderId?.toString();
      const receiver = m.receiverId?._id?.toString() || m.receiverId?.toString();
      const partnerId = sender === userId ? receiver : sender;
      if (!partnerId || byPartner.has(partnerId)) continue;
      byPartner.set(partnerId, {
        partnerId,
        partnerName: sender === userId ? m.receiverId?.name : m.senderId?.name,
        lastMessage: m.content,
        updatedAt: m.createdAt,
        unreadCount: unreadMap.get(partnerId) || 0,
      });
    }

    return res.json([...byPartner.values()]);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch conversations", error: error.message });
  }
};

export const getMessagesWithUser = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { otherUserId } = req.params;
    const allowed = await areMutualMatches(userId, otherUserId);
    if (!allowed) return res.status(403).json({ message: "Chat allowed only for mutual matches" });

    const messages = await ChatMessage.find({
      participants: { $all: [userId, otherUserId] },
    })
      .sort({ createdAt: 1 })
      .limit(200)
      .populate("senderId receiverId", "name email");

    return res.json(messages);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch messages", error: error.message });
  }
};

export const markConversationRead = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { otherUserId } = req.params;
    const seenAt = new Date();
    const result = await ChatMessage.updateMany(
      {
        senderId: otherUserId,
        receiverId: userId,
        deliveryStatus: { $in: ["sent", "delivered"] },
      },
      {
        $set: {
          deliveryStatus: "seen",
          seenAt,
          deliveredAt: seenAt,
        },
      }
    );
    await ChatUnread.findOneAndUpdate(
      { userId, partnerId: otherUserId },
      { $set: { unreadCount: 0 } },
      { upsert: true, new: true }
    );
    const io = getIO();
    if (io && result.modifiedCount > 0) {
      io.to(`user:${otherUserId}`).emit("chat_receipt_update", {
        fromUserId: userId,
        status: "seen",
      });
    }
    return res.json({ ok: true });
  } catch (error) {
    return res.status(500).json({ message: "Failed to mark conversation read", error: error.message });
  }
};

export const markConversationDelivered = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { otherUserId } = req.params;
    const deliveredAt = new Date();
    const result = await ChatMessage.updateMany(
      {
        senderId: otherUserId,
        receiverId: userId,
        deliveryStatus: "sent",
      },
      { $set: { deliveryStatus: "delivered", deliveredAt } }
    );
    const io = getIO();
    if (io && result.modifiedCount > 0) {
      io.to(`user:${otherUserId}`).emit("chat_receipt_update", {
        fromUserId: userId,
        status: "delivered",
      });
    }
    return res.json({ ok: true });
  } catch (error) {
    return res.status(500).json({ message: "Failed to mark delivered", error: error.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const senderId = req.user.userId;
    const { receiverId, content } = req.body;
    const allowed = await areMutualMatches(senderId, receiverId);
    if (!allowed) return res.status(403).json({ message: "Chat allowed only for mutual matches" });

    const message = await ChatMessage.create({
      participants: [senderId, receiverId],
      senderId,
      receiverId,
      content: String(content).trim(),
      deliveryStatus: "sent",
    });

    const fullMessage = await ChatMessage.findById(message._id).populate("senderId receiverId", "name email");
    const unreadRow = await ChatUnread.findOneAndUpdate(
      { userId: receiverId, partnerId: senderId },
      { $inc: { unreadCount: 1 } },
      { upsert: true, new: true }
    );
    const io = getIO();
    if (io) {
      io.to(`user:${senderId}`).emit("chat_message", fullMessage);
      io.to(`user:${receiverId}`).emit("chat_message", fullMessage);
      io.to(`user:${receiverId}`).emit("chat_unread_update", {
        partnerId: senderId,
        unreadCount: unreadRow?.unreadCount || 1,
      });
    }
    return res.status(201).json(fullMessage);
  } catch (error) {
    return res.status(500).json({ message: "Failed to send message", error: error.message });
  }
};
