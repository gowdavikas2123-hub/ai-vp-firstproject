import Interest from "../models/Interest.js";
import { getIO } from "../socket/io.js";

export const sendInterest = async (req, res) => {
  try {
    const senderId = req.user.userId;
    const { receiverId } = req.body;
    if (senderId === receiverId) {
      return res.status(400).json({ message: "Cannot express interest in yourself" });
    }

    const existing = await Interest.findOne({ senderId, receiverId });
    if (existing) return res.status(409).json({ message: "Interest already sent" });

    const reverse = await Interest.findOne({ senderId: receiverId, receiverId: senderId });
    const interest = await Interest.create({
      senderId,
      receiverId,
      status: reverse ? "mutual" : "pending",
    });

    if (reverse) {
      reverse.status = "mutual";
      await reverse.save();
      const io = getIO();
      if (io) {
        io.to(`user:${senderId}`).emit("mutual_match", { withUserId: receiverId });
        io.to(`user:${receiverId}`).emit("mutual_match", { withUserId: senderId });
      }
    }

    return res.status(201).json({ interest, mutual: !!reverse });
  } catch (error) {
    return res.status(500).json({ message: "Failed to send interest", error: error.message });
  }
};

export const getReceivedInterests = async (req, res) => {
  try {
    const { userId } = req.query;
    if (userId !== req.user.userId) return res.status(403).json({ message: "Forbidden" });
    const interests = await Interest.find({ receiverId: userId }).populate("senderId receiverId", "-passwordHash");
    res.json(interests);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch received interests", error: error.message });
  }
};

export const getSentInterests = async (req, res) => {
  try {
    const { userId } = req.query;
    if (userId !== req.user.userId) return res.status(403).json({ message: "Forbidden" });
    const interests = await Interest.find({ senderId: userId }).populate("senderId receiverId", "-passwordHash");
    res.json(interests);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch sent interests", error: error.message });
  }
};
