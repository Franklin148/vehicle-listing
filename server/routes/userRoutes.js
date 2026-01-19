import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  getProfile,
  updateProfile,
  getAllUsers,
  deleteUser,
  updatedUserRole,
} from "../controllers/userController.js";

const router = express.Router();

// Logged-in user routes
router.route("/profile")
  .get(protect, getProfile)
  .put(protect, updateProfile);

// Admin routes
router.route("/")
  .get(protect, adminOnly, getAllUsers);

router.route("/:id")
  .delete(protect, adminOnly, deleteUser);

// promote or demote users
router.put("/:id/role", protect, adminOnly, updatedUserRole);


export default router;
