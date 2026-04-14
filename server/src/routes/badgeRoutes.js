import { Router } from "express";
import { generateBadge } from "../controllers/badgeController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();
router.get("/:userId", authMiddleware, generateBadge);

export default router;
