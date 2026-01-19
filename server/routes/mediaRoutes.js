import express from "express";
import upload from "../middleware/uploadMiddleware.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  uploadImage,
  uploadMultipleImages,
  replaceImage,
  deleteImage,
} from "../controllers/mediaController.js";

const router = express.Router();

router.post("/upload", protect, adminOnly, upload.single("image"), uploadImage);

router.post(
  "/upload-multiple",
  protect,
  adminOnly,
  upload.array("images", 6),
  uploadMultipleImages
);

router.put(
  "/replace",
  protect,
  adminOnly,
  upload.single("image"),
  replaceImage
);

router.delete("/delete", protect, adminOnly, deleteImage);

export default router;
