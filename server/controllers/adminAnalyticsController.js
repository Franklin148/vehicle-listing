import Car  from "../models/Car.js";
import Feedback from "../models/Feedback.js";
import User from "../models/User.js"

export const getAdminStats = async (req, res) => {
    try{
        const totalCars = await Car.countDocuments();
        const carsSold = await Car.countDocuments({ status: "sold" });
        const activeListings = await Car.countDocuments({ status: "available" });

        const totalFeedback = await Feedback.countDocuments();
        const approvedFeedback = await Feedback.countDocuments({ status: "approved" });
        const pendingFeedback = await Feedback.countDocuments({ status: "pending" });

        const totalUsers = await User.countDocuments();
        const admins = await User.countDocuments({ role: "admin" });
        const customers = await User.countDocuments({ role: "user" });

        res.json({
            cars: {
                total: totalCars,
                sold: carsSold,
                active: activeListings,
            },
            Feedback: {
                total: totalFeedback,
                approved: approvedFeedback,
                pending: pendingFeedback
            },
            Users: {
                total: totalUsers,
                admins,
                customers,
            },
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
