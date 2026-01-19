import AdminAuditLog from "../models/AdminAuditLog.js";

export const logAdminAction = async ({ admin, action, targetType, targetId, req, meta }) => {
  try {
    if (!admin || !action || !targetType || !targetId) {
      console.warn("⚠️ Audit log missing required fields", { admin, action, targetType, targetId });
      return;
    }

    const log = await AdminAuditLog.create({
      admin,
      action,
      targetType,
      targetId,
      meta: meta || {},
      ipAddress: req?.ip || "unknown",
      userAgent: req?.headers?.["user-agent"] || "unknown",
    });

    console.log("✅ Audit log created:", log);
  } catch (err) {
    console.error("❌ AUDIT LOG ERROR:", err.message);
  }
};
