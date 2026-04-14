import { Router } from "express";
import { getReceivedInterests, getSentInterests, sendInterest } from "../controllers/interestController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { validateSendInterest } from "../utils/validators.js";

const router = Router();
router.post("/send", authMiddleware, validateSendInterest, sendInterest);
router.get("/received", authMiddleware, getReceivedInterests);
router.get("/sent", authMiddleware, getSentInterests);

export default router;
