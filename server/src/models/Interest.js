import mongoose from "mongoose";

const interestSchema = new mongoose.Schema(
  {
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["pending", "mutual"], default: "pending" },
  },
  { timestamps: true }
);

interestSchema.index({ senderId: 1, receiverId: 1 }, { unique: true });

export default mongoose.model("Interest", interestSchema);
