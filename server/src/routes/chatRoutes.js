import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { validateSendMessage } from "../utils/validators.js";
import {
  getConversations,
  getMessagesWithUser,
  markConversationDelivered,
  markConversationRead,
  sendMessage,
} from "../controllers/chatController.js";

const router = Router();
router.get("/conversations", authMiddleware, getConversations);
router.get("/messages/:otherUserId", authMiddleware, getMessagesWithUser);
router.post("/delivered/:otherUserId", authMiddleware, markConversationDelivered);
router.post("/read/:otherUserId", authMiddleware, markConversationRead);
router.post("/send", authMiddleware, validateSendMessage, sendMessage);

export default router;
