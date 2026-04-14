import mongoose from "mongoose";

const chatUnreadSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    partnerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    unreadCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

chatUnreadSchema.index({ userId: 1, partnerId: 1 }, { unique: true });

export default mongoose.model("ChatUnread", chatUnreadSchema);
