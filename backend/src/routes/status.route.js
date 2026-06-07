import express from "express";
import {
  createStatus,
  getContactStatuses,
  viewStatus,
  deleteStatus,
} from "../controllers/status.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { arcjetProtection } from "../middleware/arcjet.middleware.js";

const router = express.Router();
router.use(arcjetProtection, protectRoute);

router.get("/", getContactStatuses);
router.post("/", createStatus);
router.patch("/:statusId/view", viewStatus);
router.delete("/:statusId", deleteStatus);

export default router;
