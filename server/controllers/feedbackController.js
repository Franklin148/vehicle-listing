import Feedback from "../models/Feedback.js";
import Car from "../models/Car.js";
import cloudinary from "../config/cloudinary.js";
import { logAdminAction } from "../utils/adminAuditLogger.js";

/* ---------- CREATE FEEDBACK ---------- */
// @route POST /api/feedback
// @access Private (customer or admin)
export const createFeedback = async (req, res) => {
  try {
    const { carId, message, rating, photos } = req.body;
    if (!carId || !message || !rating)
      return res.status(400).json({ message: "Missing required fields" });

    const car = await Car.findById(carId);
    if (!car) return res.status(404).json({ message: "Car not found" });

    const feedback = await Feedback.create({
      user: req.user._id,
      car: carId,
      message,
      rating,
      photos,
    });

    await logAdminAction({
      admin: req.user.role === "admin" ? req.user._id : null,
      action: "CREATE_FEEDBACK",
      targetType: "Feedback",
      targetId: feedback._id,
      req,
    });

    res.status(201).json(feedback);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- GET ALL FEEDBACK ---------- */
// @route GET /api/feedback
// @access Public/Admin
export const getFeedback = async (req, res) => {
  try {
    const filter = req.user?.role === "admin" ? {} : { status: "approved" };
    const feedbacks = await Feedback.find(filter)
      .populate("user", "name email")
      .populate("car", "make model price");

    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- GET FEEDBACK BY CAR ---------- */
// @route GET /api/feedback/car/:carId
// @access Public
export const getFeedbackByCar = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ car: req.params.carId })
      .populate("user", "name email")
      .populate("car", "make model price");
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- UPDATE FEEDBACK STATUS ---------- */
// @route PUT /api/feedback/:id/status
// @access Admin
export const updateFeedbackStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "approved", "rejected"].includes(status))
      return res.status(400).json({ message: "Invalid status" });

    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) return res.status(404).json({ message: "Feedback not found" });

    feedback.status = status;
    await feedback.save();

    await logAdminAction({
      admin: req.user._id,
      action:
        status === "approved"
          ? "APPROVE_FEEDBACK"
          : status === "rejected"
          ? "REJECT_FEEDBACK"
          : "SET_FEEDBACK_PENDING",
      targetType: "Feedback",
      targetId: feedback._id,
      req,
    });

    res.json({ message: `Feedback ${status}`, feedback });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- DELETE FEEDBACK ---------- */
// @route DELETE /api/feedback/:id
// @access Admin
export const deleteFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) return res.status(404).json({ message: "Feedback not found" });

    // Delete associated Cloudinary images
    if (feedback.photos?.length > 0) {
      for (const photo of feedback.photos) {
        if (photo.public_id) await cloudinary.uploader.destroy(photo.public_id);
      }
    }

    await feedback.deleteOne();

    await logAdminAction({
      admin: req.user._id,
      action: "DELETE_FEEDBACK",
      targetType: "Feedback",
      targetId: feedback._id,
      req,
    });

    res.json({ message: "Feedback deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
