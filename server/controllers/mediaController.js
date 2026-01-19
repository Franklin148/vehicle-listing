import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";

/* ---------- helper ---------- */
const uploadToCloudinary = (buffer, options) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (result) resolve(result);
        else reject(error);
      }
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });

/* ---------- SINGLE IMAGE ---------- */
export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const result = await uploadToCloudinary(req.file.buffer, {
      folder: "vehicle_app",
    });

    res.status(200).json({
      url: result.secure_url,
      public_id: result.public_id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- MULTIPLE IMAGES ---------- */
export const uploadMultipleImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }

    const uploads = await Promise.all(
      req.files.map(file =>
        uploadToCloudinary(file.buffer, { folder: "vehicle_app" })
      )
    );

    res.status(200).json(
      uploads.map(img => ({
        url: img.secure_url,
        public_id: img.public_id,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- REPLACE IMAGE ---------- */
export const replaceImage = async (req, res) => {
  try {
    const { public_id } = req.body;
    if (!public_id || !req.file) {
      return res.status(400).json({ message: "Missing data" });
    }

    const result = await uploadToCloudinary(req.file.buffer, {
      public_id,
      overwrite: true,
    });

    res.json({
      url: result.secure_url,
      public_id: result.public_id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- DELETE IMAGE ---------- */
export const deleteImage = async (req, res) => {
  try {
    const { public_id } = req.body;
    if (!public_id) {
      return res.status(400).json({ message: "Missing public_id" });
    }

    await cloudinary.uploader.destroy(public_id);
    res.json({ message: "Image deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
