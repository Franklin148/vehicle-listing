import AdminAuditLog from "../models/AdminAuditLog.js";

export const getAuditLogs = async (req, res) => {
  try {
    const logs = await AdminAuditLog.find()
      .populate("admin", "name email") // attach admin info
      .sort({ createdAt: -1 });

    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
