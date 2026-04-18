import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer;

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  try {
    if (!uri) throw new Error("No MONGO_URI set");
    await mongoose.connect(uri);
    console.log("MongoDB connected");
  } catch (error) {
    console.warn(`Primary MongoDB unavailable (${error.message}). Falling back to in-memory MongoDB.`);
    memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri());
    console.log("In-memory MongoDB connected");
  }
};
