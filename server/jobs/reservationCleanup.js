import Car from "../models/Car.js";
import Order from "../models/Order.js";

export const expireReservations = async () => {
    const now = new Date();

    const expiredCars = await Car.find({
        status: "reserved",
        reservationExpiresAt: { $lt: now },
    });

    for (const car of expiredCars) {
        // Expire related order
        const order = await Order.findOne({
            car: car._id,
            status: "created",
        });

        if (order) {
            order.status = "expired";
            await order.save();
        }

        // Release car
        car.status = "available";
        car.reservedBy = null;
        car.reservationExpiresAt = null;

        await car.save();
    }
};
