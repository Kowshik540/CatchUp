import express from "express";
import {
  searchUsers,
  sendContactRequest,
  acceptContactRequest,
  rejectContactRequest,
  getAcceptedContacts,
  getPendingRequests,
} from "../controllers/contact.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { arcjetProtection } from "../middleware/arcjet.middleware.js";

const router = express.Router();

router.use(arcjetProtection, protectRoute);

router.get("/search", searchUsers);
router.get("/", getAcceptedContacts);
router.get("/requests", getPendingRequests);
router.post("/request/:userId", sendContactRequest);
router.patch("/accept/:userId", acceptContactRequest);
router.patch("/reject/:userId", rejectContactRequest);

export default router;
