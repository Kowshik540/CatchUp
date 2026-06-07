import express from "express";
import { aiChat, summarize, translate, improveText, smartReplies } from "../controllers/ai.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { arcjetProtection } from "../middleware/arcjet.middleware.js";

const router = express.Router();
router.use(arcjetProtection, protectRoute);

router.post("/chat", aiChat);
router.post("/summarize", summarize);
router.post("/translate", translate);
router.post("/improve", improveText);
router.post("/smart-replies", smartReplies);

export default router;
