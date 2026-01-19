import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import {
  createCar,
  getAllCars,
  getCar,
  deleteCar,
  updateCar,
  markCarAsSold,
} from "../controllers/carController.js";
import { uploadMultipleImages } from "../controllers/mediaController.js";

const router = express.Router();

// Upload car images first
router.post("/upload-images", protect, adminOnly, upload.array("images", 6), uploadMultipleImages);

// CRUD
router.post("/", protect, adminOnly, createCar);
router.get("/", getAllCars);
router.get("/:id", getCar);
router.put("/:id", protect, adminOnly, updateCar);
router.delete("/:id", protect, adminOnly, deleteCar);
router.put("/:id/sold", protect, adminOnly, markCarAsSold);

export default router;
