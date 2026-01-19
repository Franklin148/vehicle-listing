import express from "express";
import { getAuditLogs } from "../controllers/adminAuditLogController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/audit-logs", protect, adminOnly, getAuditLogs);

export default router;
