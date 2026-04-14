import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, default: "" },
    date: { type: Date, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);
