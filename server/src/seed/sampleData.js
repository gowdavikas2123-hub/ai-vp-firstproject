import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Event from "../models/Event.js";
import User from "../models/User.js";
import Interest from "../models/Interest.js";

dotenv.config();

const run = async () => {
  await connectDB();
  await Promise.all([Event.deleteMany({}), User.deleteMany({}), Interest.deleteMany({})]);

  const event = await Event.create({
    name: "NetConnect Summit 2026",
    location: "Bangalore",
    date: new Date("2026-08-20"),
  });

  const passwordHash = await bcrypt.hash("Password123!", 10);
  const users = await User.insertMany([
    {
      name: "Aarav Sharma",
      email: "aarav@example.com",
      passwordHash,
      bio: "Full-stack engineer building AI-driven products.",
      skills: ["React", "Node.js", "MongoDB"],
      interests: ["AI", "Developer Tools", "Startups"],
      goals: ["Find co-founders", "Product partnerships"],
      eventId: event._id,
    },
    {
      name: "Maya Iyer",
      email: "maya@example.com",
      passwordHash,
      bio: "Product manager focused on B2B SaaS growth.",
      skills: ["Product Strategy", "Analytics", "SQL"],
      interests: ["SaaS", "AI", "Growth"],
      goals: ["Meet engineers", "Explore integrations"],
      eventId: event._id,
    },
    {
      name: "Rohan Mehta",
      email: "rohan@example.com",
      passwordHash,
      bio: "ML engineer working on recommender systems.",
      skills: ["Python", "scikit-learn", "FastAPI"],
      interests: ["MLOps", "NLP", "Graph ML"],
      goals: ["Find investors", "Meet founders"],
      eventId: event._id,
    },
  ]);

  await Interest.create({
    senderId: users[0]._id,
    receiverId: users[1]._id,
    status: "pending",
  });

  console.log("Seed data created");
  await mongoose.connection.close();
};

run().catch(async (err) => {
  console.error(err);
  await mongoose.connection.close();
});
