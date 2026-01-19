import Order from "../models/Order.js";
import Car from "../models/Car.js";
import Payment from "../models/Payment.js";
import paystack from "../config/paystack.js";
import { logAdminAction } from "../utils/adminAuditLogger.js";

/* ---------------- INIT PAYMENT ---------------- */
export const initializePayment = async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId).populate("car");
  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.status !== "created")
    return res.status(400).json({ message: "Order not payable" });

  // Reservation guard 
  if (
    order.car.status !== "reserved" ||
    order.car.reservedBy?.toString() !== req.user._id.toString() ||
    order.car.reservationExpiresAt < new Date()
  ) {
    return res.status(403).json({ message: "Reservation expired" });
  }

  const response = await paystack.post("/transaction/initialize", {
    email: req.user.email,
    amount: order.priceAtPurchase * 100,
    metadata: { orderId },
  });

  res.json(response.data.data);
};

/* ---------------- VERIFY PAYMENT ---------------- */
export const verifyPayment = async (req, res) => {
  const { reference } = req.params;

  const response = await paystack.get(`/transaction/verify/${reference}`);
  const data = response.data.data;

  if (data.status !== "success")
    return res.status(400).json({ message: "Payment failed" });

  // Duplicate Payment Protection 
  const existingPayment = await Payment.findOne({ reference });
  if (existingPayment) {
    return res.json({ message: "Payment already processed" });
  }

  const orderId = data.metadata.orderId;
  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.status === "paid")
    return res.json({ message: "Already processed" });

  // CREATE PAYMENT RECORD
  await Payment.create({
    user: order.user,
    order: order._id,
    reference,
    amount: data.amount / 100,
    status: "success",
  });

  // AUTO-SELL
  order.status = "paid";
  await order.save();

  const car = await Car.findById(order.car);
  car.status = "sold";
  car.reservedBy = null;
  car.reservationExpiresAt = null;
  await car.save();

  await logAdminAction({
    admin: null,
    action: "PAYMENT_SUCCESS_AUTO_SELL",
    targetType: "Order",
    targetId: order._id,
    req,
    meta: { reference },
  });

  res.json({ message: "Payment verified, car sold", order });
};
