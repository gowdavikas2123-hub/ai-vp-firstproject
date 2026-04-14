import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Event from "../models/Event.js";

const tokenFor = (user) =>
  jwt.sign({ userId: user._id, eventId: user.eventId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

export const register = async (req, res) => {
  try {
    const { name, email, password, bio, skills = [], interests = [], goals = [], eventId } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already exists" });

    const passwordHash = await bcrypt.hash(password, 10);
    let selectedEventId = eventId;
    if (!selectedEventId) {
      const defaultEvent = await Event.findOne().sort({ createdAt: 1 });
      if (!defaultEvent) return res.status(400).json({ message: "No event available. Seed or create event first." });
      selectedEventId = defaultEvent._id;
    }

    const user = await User.create({
      name,
      email,
      passwordHash,
      bio,
      skills,
      interests,
      goals,
      eventId: selectedEventId,
    });
    return res.status(201).json({ token: tokenFor(user), user });
  } catch (error) {
    return res.status(500).json({ message: "Registration failed", error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    return res.json({ token: tokenFor(user), user });
  } catch (error) {
    return res.status(500).json({ message: "Login failed", error: error.message });
  }
};
