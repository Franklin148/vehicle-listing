import express from "express"
import {
    createOrder,
    getMyOrders,
    getAllOrders,
    cancelOrder,
} from "../controllers/orderController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createOrder);
router.get("/my", protect, getMyOrders);
router.get("/", protect, adminOnly, getAllOrders);
router.put("/:id/cancel", protect, cancelOrder);

export default router;
