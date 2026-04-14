import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    bio: { type: String, default: "" },
    skills: [{ type: String }],
    interests: [{ type: String }],
    goals: [{ type: String }],
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
  },
  { timestamps: true }
);

userSchema.index({
  name: "text",
  skills: "text",
  interests: "text",
  goals: "text",
  bio: "text",
});

export default mongoose.model("User", userSchema);
