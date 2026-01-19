import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    car: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Car",
        required: true,
    },

    priceAtPurchase: {
        type: Number,
        required: true,
    },

    status: {
        type: String,
        enum: ["created", "reserved", "paid", "completed", "cancelled"],
        default: "created",
    },

    paymentIntentId: {
        type: String, 
    },

    paidAt: {
        type: Date,
    },

    CompletedAt: {
        type: Date,
    },
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);
