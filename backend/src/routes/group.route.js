import express from "express";
import {
  createGroup,
  getMyGroups,
  getGroupById,
  updateGroup,
  addGroupMembers,
  removeGroupMember,
  promoteToAdmin,
} from "../controllers/group.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { arcjetProtection } from "../middleware/arcjet.middleware.js";

const router = express.Router();
router.use(arcjetProtection, protectRoute);

router.get("/", getMyGroups);
router.post("/", createGroup);
router.get("/:groupId", getGroupById);
router.patch("/:groupId", updateGroup);
router.post("/:groupId/members", addGroupMembers);
router.delete("/:groupId/members/:userId", removeGroupMember);
router.patch("/:groupId/members/:userId/promote", promoteToAdmin);

export default router;
