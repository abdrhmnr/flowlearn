import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

import aiRoutes from "./routes/ai.js";
import authRoutes from "./routes/auth.js";
import { plansRouter as plansRoutes } from "./routes/plans.js";
import flashcardRoutes from "./routes/flashcards.js";
import friendsRoutes from "./routes/friends.js";
import goalsRoutes from "./routes/goals.js";
import habitsRoutes from "./routes/habits.js";
import integrationsRoutes from "./routes/integrations.js";
import journalRoutes from "./routes/journal.js";
import kanbanRoutes from "./routes/kanban.js";
import messagesRoutes from "./routes/messages.js";

import { pomodoroRouter as pomodoroRoutes } from "./routes/pomodoro.js";
import projectsRoutes from "./routes/projects.js";
import roadmapRoutes from "./routes/roadmap.js";
import statsRoutes from "./routes/stats.js";
import studyRoomsRoutes from "./routes/study-rooms.js";
import tasksRoutes from "./routes/tasks.js";
import xpRoutes from "./routes/xp.js";
import youtubeRoutes from "./routes/youtube.js";
import { setupSocket } from "./socket/index.js";

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3001;

/* ── Socket.io ──────────────────────────────────────── */
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  },
});
setupSocket(io);

/* ── Middleware ─────────────────────────────────────── */
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== "production") {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

/* ── Routes ─────────────────────────────────────────── */
app.use("/api/auth", authRoutes);
app.use("/api/plans", plansRoutes);
app.use("/api/tasks", tasksRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/pomodoro", pomodoroRoutes);
app.use("/api/journal", journalRoutes);
app.use("/api/flashcards", flashcardRoutes);
app.use("/api/habits", habitsRoutes);
app.use("/api/youtube", youtubeRoutes);
app.use("/api/kanban", kanbanRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/xp", xpRoutes);
app.use("/api/roadmap", roadmapRoutes);
app.use("/api/study-rooms", studyRoomsRoutes);
app.use("/api/friends", friendsRoutes);
app.use("/api/messages", messagesRoutes);
app.use("/api/goals", goalsRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/integrations", integrationsRoutes);

/* ── Health ─────────────────────────────────────────── */
app.get("/api/health", (_req, res) =>
  res.json({
    status: "ok",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  }),
);

/* ── 404 ────────────────────────────────────────────── */
app.use((_req, res) => res.status(404).json({ error: "Route not found" }));

/* ── Error handler ──────────────────────────────────── */
app.use((err, _req, res, _next) => {
  console.error("[ERROR]", err.message);
  res
    .status(err.status || 500)
    .json({ error: err.message || "Internal server error" });
});

/* ── Start ──────────────────────────────────────────── */
httpServer.listen(PORT, () => {
  console.log(`\n🚀 FlowLearn API  → http://localhost:${PORT}`);
  console.log(
    `🌐 Frontend       → ${process.env.CLIENT_URL || "http://localhost:5173"}`,
  );
  console.log(`📊 Prisma Studio  → npx prisma studio\n`);
});
