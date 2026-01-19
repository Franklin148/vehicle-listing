import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
    reserveCar,
    cancelReservation,
} from "../controllers/reservationController.js";

const router = express.Router();

router.post("/:carId", protect, reserveCar);
router.delete("/:carId", protect , cancelReservation);

export default router;
