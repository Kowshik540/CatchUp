import express from "express";
import {
  getChatPartners,
  getMessagesByUserId,
  sendMessage,
  deleteMessage,
  editMessage,
  reactToMessage,
  starMessage,
  getStarredMessages,
  searchMessages,
  getGroupMessages,
  sendGroupMessage,
} from "../controllers/message.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { arcjetProtection } from "../middleware/arcjet.middleware.js";

const router = express.Router();
router.use(arcjetProtection, protectRoute);

router.get("/chats", getChatPartners);
router.get("/starred", getStarredMessages);
router.get("/search", searchMessages);

// Group messages
router.get("/group/:groupId", getGroupMessages);
router.post("/group/:groupId", sendGroupMessage);

// 1-on-1 messages
router.get("/:id", getMessagesByUserId);
router.post("/:id", sendMessage);

// Message actions
router.delete("/:messageId", deleteMessage);
router.patch("/:messageId/edit", editMessage);
router.patch("/:messageId/react", reactToMessage);
router.patch("/:messageId/star", starMessage);

export default router;
