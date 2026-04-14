import { Router } from "express";
import { getRecommendations } from "../controllers/recommendationController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();
router.get("/:userId", authMiddleware, getRecommendations);

export default router;
