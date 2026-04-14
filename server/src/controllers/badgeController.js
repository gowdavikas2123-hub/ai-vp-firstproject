import { createCanvas, loadImage } from "canvas";
import QRCode from "qrcode";
import User from "../models/User.js";

export const generateBadge = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate("eventId");
    if (!user) return res.status(404).json({ message: "User not found" });

    const canvas = createCanvas(1000, 600);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 1000, 600);
    ctx.fillStyle = "#22d3ee";
    ctx.font = "bold 56px Arial";
    ctx.fillText("NetConnect AI", 50, 90);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 44px Arial";
    ctx.fillText(user.name, 50, 180);
    ctx.font = "28px Arial";
    ctx.fillText(`Event: ${user.eventId?.name || "Networking Event"}`, 50, 240);
    ctx.fillText(`Skills: ${user.skills.slice(0, 4).join(", ")}`, 50, 290);

    const profileUrl = `${process.env.CLIENT_URL}/profile/${user._id}`;
    const qrDataUrl = await QRCode.toDataURL(profileUrl);
    const qrImage = await loadImage(qrDataUrl);
    ctx.drawImage(qrImage, 740, 140, 210, 210);

    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Disposition", `attachment; filename=badge-${user._id}.png`);
    return res.send(canvas.toBuffer("image/png"));
  } catch (error) {
    return res.status(500).json({ message: "Badge generation failed", error: error.message });
  }
};
