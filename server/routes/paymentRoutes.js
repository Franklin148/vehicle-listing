import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  initializePayment,
  verifyPayment,
} from "../controllers/paymentController.js";
import { paystackWebhook } from "../controllers/paystackWebhookController.js";

const router = express.Router();

/* ---------------- INIT PAYMENT ---------------- */
router.post("/init", protect, initializePayment);

/* ---------------- VERIFY PAYMENT ---------------- */
router.get("/verify/:reference", protect, verifyPayment);

/* ---------------- PAYSTACK WEBHOOK ---------------- */
router.post("/webhook", paystackWebhook);

export default router;
