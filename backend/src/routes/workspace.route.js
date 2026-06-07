import express from "express";
import {
  createWorkspace, getMyWorkspaces, getWorkspace, updateWorkspace,
  joinByInviteCode, regenerateInviteCode, updateMemberRole, removeMember,
  getChannels, createChannel, updateChannel, deleteChannel,
  getChannelMessages, sendChannelMessage, reactToChannelMessage,
  deleteChannelMessage, getThreadMessages, getWorkspaceAnalytics,
} from "../controllers/workspace.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { arcjetProtection } from "../middleware/arcjet.middleware.js";

const router = express.Router();
router.use(arcjetProtection, protectRoute);

// Workspaces
router.get("/", getMyWorkspaces);
router.post("/", createWorkspace);
router.get("/:workspaceId", getWorkspace);
router.patch("/:workspaceId", updateWorkspace);
router.post("/join/:inviteCode", joinByInviteCode);
router.post("/:workspaceId/regenerate-invite", regenerateInviteCode);
router.patch("/:workspaceId/members/:userId/role", updateMemberRole);
router.delete("/:workspaceId/members/:userId", removeMember);
router.get("/:workspaceId/analytics", getWorkspaceAnalytics);

// Channels
router.get("/:workspaceId/channels", getChannels);
router.post("/:workspaceId/channels", createChannel);
router.patch("/:workspaceId/channels/:channelId", updateChannel);
router.delete("/:workspaceId/channels/:channelId", deleteChannel);

// Channel messages
router.get("/:workspaceId/channels/:channelId/messages", getChannelMessages);
router.post("/:workspaceId/channels/:channelId/messages", sendChannelMessage);
router.patch("/:workspaceId/channels/:channelId/messages/:messageId/react", reactToChannelMessage);
router.delete("/:workspaceId/channels/:channelId/messages/:messageId", deleteChannelMessage);
router.get("/:workspaceId/channels/:channelId/messages/:messageId/thread", getThreadMessages);

export default router;
