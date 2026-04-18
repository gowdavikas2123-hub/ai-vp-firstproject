import QRCode from "qrcode";
import User from "../models/User.js";

export const generateBadge = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate("eventId");
    if (!user) return res.status(404).json({ message: "User not found" });

    const profileUrl = `${process.env.CLIENT_URL}/profile/${user._id}`;
    const qrSvg = await QRCode.toString(profileUrl, { type: "svg", margin: 1, width: 220 });
    const safeName = String(user.name).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const safeEvent = String(user.eventId?.name || "Networking Event").replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const safeSkills = String(user.skills.slice(0, 4).join(", ")).replace(/&/g, "&amp;").replace(/</g, "&lt;");

    const badgeSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="600" viewBox="0 0 1000 600">
  <rect width="1000" height="600" fill="#0f172a"/>
  <text x="50" y="90" fill="#22d3ee" font-size="56" font-family="Arial" font-weight="700">NetConnect AI</text>
  <text x="50" y="180" fill="#e2e8f0" font-size="44" font-family="Arial" font-weight="700">${safeName}</text>
  <text x="50" y="240" fill="#e2e8f0" font-size="28" font-family="Arial">Event: ${safeEvent}</text>
  <text x="50" y="290" fill="#e2e8f0" font-size="28" font-family="Arial">Skills: ${safeSkills}</text>
  <g transform="translate(740,140)">${qrSvg.replace(/<\?xml[^>]*>/, "").replace(/<\/?svg[^>]*>/g, "")}</g>
</svg>`;

    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Content-Disposition", `attachment; filename=badge-${user._id}.svg`);
    return res.send(badgeSvg);
  } catch (error) {
    return res.status(500).json({ message: "Badge generation failed", error: error.message });
  }
};
