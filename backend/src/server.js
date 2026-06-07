import express from "express";
import cookieParser from "cookie-parser";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import morgan from "morgan";

import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import contactRoutes from "./routes/contact.route.js";
import groupRoutes from "./routes/group.route.js";
import statusRoutes from "./routes/status.route.js";
import workspaceRoutes from "./routes/workspace.route.js";
import noteRoutes from "./routes/note.route.js";
import aiRoutes from "./routes/ai.route.js";

import { connectDB } from "./lib/db.js";
import { ENV } from "./lib/env.js";
import { app, server } from "./lib/socket.js";
import logger from "./lib/logger.js";

const __dirname = path.resolve();
const PORT = ENV.PORT || 3000;

// ── Security middleware ───────────────────────────────────────────────────────
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false, // managed by frontend
}));
app.use(mongoSanitize()); // prevent NoSQL injection
app.use(morgan(ENV.NODE_ENV === "production" ? "combined" : "dev", {
  stream: { write: (msg) => logger.http(msg.trim()) },
}));

// ── Core middleware ───────────────────────────────────────────────────────────
app.use(express.json({ limit: "15mb" }));
app.use(cors({ origin: ENV.CLIENT_URL, credentials: true }));
app.use(cookieParser());

// ── API Routes ────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/status", statusRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/ai", aiRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/api/health", (_, res) => {
  res.status(200).json({
    status: "ok",
    version: "2.0.0",
    timestamp: new Date().toISOString(),
  });
});

// ── Production static files ───────────────────────────────────────────────────
if (ENV.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));
  app.get("*", (_, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
  });
}

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  logger.error("Unhandled error", { error: err.message, stack: err.stack, url: req.url });
  res.status(500).json({ error: "Internal server error" });
});

server.listen(PORT, () => {
  logger.info(`🚀 CatchUp server running on port ${PORT} [${ENV.NODE_ENV}]`);
  connectDB();
});
