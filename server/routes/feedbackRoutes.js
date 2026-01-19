import express from "express";
import {
  createFeedback,
  getFeedback,
  getFeedbackByCar,
  updateFeedbackStatus,
  deleteFeedback
} from "../controllers/feedbackController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

/* ---------- GET ALL FEEDBACK / CREATE FEEDBACK ---------- */
// GET: all feedback (approved for public, all for admin)
// POST: create new feedback (logged-in user)
router.route("/")
  .get(protect, getFeedback) // optional: make public by removing `protect`
  .post(protect, createFeedback);

/* ---------- GET FEEDBACK BY CAR ---------- */
// GET: all feedback for a specific car
router.get("/car/:carId", getFeedbackByCar);

/* ---------- UPDATE FEEDBACK STATUS ---------- */
// PUT: change feedback status (pending / approved / rejected) - Admin only
router.put("/:id/status", protect, adminOnly, updateFeedbackStatus);

/* ---------- DELETE FEEDBACK ---------- */
// DELETE: remove feedback - Admin only
router.delete("/:id", protect, adminOnly, deleteFeedback);

export default router;
