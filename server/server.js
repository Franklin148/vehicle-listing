import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import carRoutes from "./routes/carRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import mediaRoutes from "./routes/mediaRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import adminAuditRoutes from "./routes/adminAuditRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import cron from "node-cron";
import { clearExpiredReservations } from "./utils/reservationCleaner.js";
import reservationRoutes from "./routes/reservationRoutes.js";
import cors from "cors";
import path from "path";

dotenv.config();
connectDB();

const __dirname = path.resolve();
const app = express();

/* ---------------- PAYSTACK WEBHOOK RAW BODY (MUST COME FIRST) ---------------- */
app.use(
  "/api/payments/webhook",
  express.raw({ type: "*/*" })
);

/* ---------------- GENERAL MIDDLEWARES ---------------- */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ---------------- CRON ---------------- */
cron.schedule("* * * * *", async () => {
  try {
    await clearExpiredReservations();
  } catch (err) {
    console.error("Error clearing reservations:", err);
  }
});

/* ---------------- STATIC ---------------- */
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => res.send("API is running..."));

/* ---------------- ROUTES ---------------- */
app.use("/api/cars", carRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin-audit", adminAuditRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reservations", reservationRoutes);

/* ---------------- START SERVER ---------------- */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
