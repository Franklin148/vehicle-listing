import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    order:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        required: true,
    },

    reference: {
        type: String,
        required: true, 
        unique: true,
    },

    amount: {
        type: Number,
        required: true,
    },

    status: {
        type: String,
        enum: ["pending", "success", "failed"],
        default: "pending",
    },

    gateway: {
        type: String,
        default: "paystack",
    },
},
{ timestamps: true });

export default mongoose.model("payment", paymentSchema);
