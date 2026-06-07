import { Server } from "socket.io";
import http from "http";
import express from "express";
import { ENV } from "./env.js";
import { socketAuthMiddleware } from "../middleware/socket.auth.middleware.js";
import User from "../models/User.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: [ENV.CLIENT_URL], credentials: true },
  maxHttpBufferSize: 1e7, // 10 MB for larger payloads
});

io.use(socketAuthMiddleware);

const userSocketMap = {}; // { userId: socketId }

export function getReceiverSocketId(userId) {
  return userSocketMap[userId?.toString()];
}

io.on("connection", async (socket) => {
  const userId = socket.userId;
  userSocketMap[userId] = socket.id;

  await User.findByIdAndUpdate(userId, { lastSeen: null }).catch(() => {});
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  // Mark pending messages as delivered
  import("../controllers/message.controller.js")
    .then(({ markMessagesDelivered }) => markMessagesDelivered(userId))
    .catch(() => {});

  // ── 1-on-1 typing ─────────────────────────────────────────────────────────
  socket.on("typing", ({ to }) => {
    const sid = getReceiverSocketId(to);
    if (sid) io.to(sid).emit("typing", { from: userId });
  });

  socket.on("stopTyping", ({ to }) => {
    const sid = getReceiverSocketId(to);
    if (sid) io.to(sid).emit("stopTyping", { from: userId });
  });

  // ── Group typing ───────────────────────────────────────────────────────────
  socket.on("groupTyping", async ({ to: groupId }) => {
    try {
      const { default: Group } = await import("../models/Group.js");
      const group = await Group.findById(groupId);
      if (!group) return;
      group.members.forEach(({ userId: memberId }) => {
        if (memberId.toString() === userId) return;
        const sid = getReceiverSocketId(memberId.toString());
        if (sid) io.to(sid).emit("groupTyping", { from: userId, groupId });
      });
    } catch (_) {}
  });

  socket.on("groupStopTyping", async ({ to: groupId }) => {
    try {
      const { default: Group } = await import("../models/Group.js");
      const group = await Group.findById(groupId);
      if (!group) return;
      group.members.forEach(({ userId: memberId }) => {
        if (memberId.toString() === userId) return;
        const sid = getReceiverSocketId(memberId.toString());
        if (sid) io.to(sid).emit("groupStopTyping", { from: userId, groupId });
      });
    } catch (_) {}
  });

  // ── Disconnect ─────────────────────────────────────────────────────────────
  socket.on("disconnect", async () => {
    delete userSocketMap[userId];
    await User.findByIdAndUpdate(userId, { lastSeen: new Date() }).catch(() => {});
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { io, app, server };
