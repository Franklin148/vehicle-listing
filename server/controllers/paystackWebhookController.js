import Order from "../models/Order.js";
import Car from "../models/Car.js";
import Payment from "../models/Payment.js";
import crypto from "crypto";
import { logAdminAction } from "../utils/adminAuditLogger.js";

export const paystackWebhook = async (req, res) => {
  try {
    if (!Buffer.isBuffer(req.body)) {
      throw new Error("Webhook body is not raw Buffer");
    }

    const rawBody = req.body;

    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
      throw new Error("PAYSTACK_SECRET_KEY not defined");
    }

    /* ---------------- VERIFY SIGNATURE ---------------- */
    const hash = crypto
      .createHmac("sha512", secret)
      .update(rawBody)
      .digest("hex");

    if (hash !== req.headers["x-paystack-signature"]) {
      return res.status(400).json({ message: "Invalid signature" });
    }

    /* ---------------- PARSE EVENT ---------------- */
    const event = JSON.parse(rawBody.toString());

    if (event.event !== "charge.success") {
      return res.status(200).json({ message: "Event ignored" });
    }

    const data = event.data;
    const reference = data.reference;

    /* ---------------- DUPLICATE CHECK ---------------- */
    const existingPayment = await Payment.findOne({ reference });
    if (existingPayment) {
      return res.status(200).json({ message: "Payment already processed" });
    }

    const orderId = data.metadata?.orderId;
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status === "paid") {
      return res.status(200).json({ message: "Order already paid" });
    }

    /* ---------------- CREATE PAYMENT ---------------- */
    await Payment.create({
      user: order.user,
      order: order._id,
      reference,
      amount: data.amount / 100,
      status: "success",
    });

    /* ---------------- UPDATE ORDER & CAR ---------------- */
    order.status = "paid";
    await order.save();

    const car = await Car.findById(order.car);
    if (car) {
      car.status = "sold";
      car.reservedBy = null;
      car.reservationExpiresAt = null;
      await car.save();
    }

    /* ---------------- AUDIT LOG ---------------- */
    await logAdminAction({
      admin: null,
      action: "PAYMENT_SUCCESS_AUTO_SELL_WEBHOOK",
      targetType: "Order",
      targetId: order._id,
      req,
      meta: { reference },
    });

    return res.status(200).json({ message: "Payment processed successfully" });
  } catch (err) {
    console.error("Webhook error:", err.message);
    return res.status(500).json({ message: "Webhook processing failed" });
  }
};
