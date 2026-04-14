import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import interestRoutes from "./routes/interestRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import badgeRoutes from "./routes/badgeRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { errorHandler, notFound } from "./middlewares/errorMiddleware.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/interests", interestRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/badge", badgeRoutes);
app.use("/api/chat", chatRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
