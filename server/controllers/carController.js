import Car from "../models/Car.js";
import { logAdminAction } from "../utils/adminAuditLogger.js";
import cloudinary from "../config/cloudinary.js";

/* ---------- CREATE CAR ---------- */
// @route POST /api/cars
// @access Admin
export const createCar = async (req, res) => {
  try {
    const { make, model, year, mileage, price, description, fuelType, transmission, doors, color } = req.body;
    const { thumbnail, images } = req.body;

    if (!thumbnail || !images) return res.status(400).json({ message: "Images are required" });

    const car = await Car.create({
      owner: req.user._id,
      make,
      model,
      year,
      mileage,
      price,
      description,
      fuelType,
      transmission,
      doors,
      color,
      thumbnail,
      images,
    });

    await logAdminAction({
      admin: req.user._id,
      action: "CREATE_CAR",
      targetType: "Car",
      targetId: car._id,
      req,
    });

    res.status(201).json(car);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- GET ALL CARS ---------- */
// @route GET /api/cars
// @access Public/Admin
export const getAllCars = async (req, res) => {
  try {
    const cars = await Car.find().populate("owner", "name email");
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- GET SINGLE CAR ---------- */
// @route GET /api/cars/:id
// @access Public/Admin
export const getCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).populate("owner", "name email");
    if (!car) return res.status(404).json({ message: "Car not found" });
    res.json(car);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- UPDATE CAR ---------- */
// @route PUT /api/cars/:id
// @access Admin
export const updateCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: "Car not found" });

    Object.assign(car, req.body);
    await car.save();

    await logAdminAction({
      admin: req.user._id,
      action: "UPDATE_CAR",
      targetType: "Car",
      targetId: car._id,
      req,
    });

    res.json(car);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- DELETE CAR ---------- */
// @route DELETE /api/cars/:id
// @access Admin
export const deleteCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: "Car not found" });

    // Delete images from Cloudinary if needed
    if (car.thumbnail?.public_id) await cloudinary.uploader.destroy(car.thumbnail.public_id);
    if (car.images?.length > 0) {
      for (const img of car.images) {
        if (img.public_id) await cloudinary.uploader.destroy(img.public_id);
      }
    }

    await car.deleteOne();

    await logAdminAction({
      admin: req.user._id,
      action: "DELETE_CAR",
      targetType: "Car",
      targetId: car._id,
      req,
    });

    res.json({ message: "Car deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ---------- MARK CAR AS SOLD ---------- */
// @route PUT /api/cars/:id/sold
// @access Admin
export const markCarAsSold = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: "Car not found" });

    car.status = "sold";
    await car.save();

    await logAdminAction({
      admin: req.user._id,
      action: "MARK_CAR_SOLD",
      targetType: "Car",
      targetId: car._id,
      req,
    });

    res.json({ message: "Car marked as sold", car });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
