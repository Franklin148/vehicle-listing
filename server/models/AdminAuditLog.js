import mongoose from "mongoose";

const adminAuditLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, // the admin performing the action
    },
    action: {
      type: String,
      required: true, // e.g., "CREATE_CAR", "DELETE_FEEDBACK", "MARK_CAR_SOLD"
    },
    targetType: {
      type: String, // e.g., "Car", "Feedback", "User", "Order"
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId, // ID of the target object
      required: true,
    },
    meta: {
      type: Object, // optional extra info
      default: {},
    },
    ipAddress: {
      type: String,
    },
    userAgent: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model("AdminAuditLog", adminAuditLogSchema);
