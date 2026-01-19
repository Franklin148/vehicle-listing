import Order from "../models/Order.js";
import Car from "../models/Car.js";
import { logAdminAction } from "../utils/adminAuditLogger.js";

/* ---------- CREATE ORDER ---------- */
// @route POST /api/orders/my
// @access Private

export const createOrder = async (req, res) => {
    try{
        const { carId } = req.body;

        const car = await Car.findById(carId);
        if (!car) return res.status(404).json({ message: "Car not found" });

        if (car.status === "sold")
            return res.status(400).json({ message: "Car already sold" });

            // RESERVATION CHECK 
        if (
            car.status !== "reserved" ||
            !car.reservedBy ||
            car.reservedBy.toString() !== req.user._id.toString() ||
            car.reservationExpiresAt < new Date()
        ) {
            return res.status(403).json({
                message: "Reservation invalid or expired",
            });
        }

        const order = await Order.create({
            user: req.user._id,
            car: car._id,
            priceAtPurchase: car.price,
            status: "created",
        });

        res.status(201).json(order);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


/* ---------- GET USER ORDERS ---------- */
// @route GET /api/orders/my
// @access Private

export const getMyOrders = async (req, res) => {
    try{
        const orders = await Order.find({ user: req.user._id })
            .populate("car", "make model price images")
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


/* ---------- GET ALL ORDERs ---------- */
// @route GET /api/orders
// @access Admin

export const getAllOrders = async (req, res) => {
    try{
        const orders = await Order.find()
            .populate("user", "name email")
            .populate("car", "make model price")
            .sort({ createdAt: -1});

        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message});
    }
};



/* ---------- CANCEL ORDER ---------- */
// @route PUT /api/orders/:id/cancel
// @access Private/Admin

export const cancelOrder = async (req, res) => {
    try{
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found"});

        if (
            order.user.toString() !== req.user._id.toString() &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({ message: "Not authorized" });
        }

        order.status = "cancelled";
        await order.save();

        if (req.user.role === "admin") {
            await logAdminAction({
                admin: req.user._id,
                action: "CANCEL_ORDER",
                targetType: "Order",
                targetId: order._id,
                req,
            });
        }

        res.json({ message: "Order cancelled", order });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
