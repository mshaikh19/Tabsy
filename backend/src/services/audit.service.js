const AuditLog = require("../models/AuditLog");
const crypto = require("crypto");

const recordAudit = async ({
  actor = "System",
  actorRole = "Admin",
  action = "ACTION",
  severity = "info",
  category = "Administrative Overrides",
  targetType = "",
  targetId = "",
  targetName = "",
  rationale = "",
  metadata = {},
} = {}) => {
  try {
    const hash = `0x${crypto.createHash("sha256").update(`${actor}|${action}|${targetId}|${Date.now()}`).digest("hex").slice(0, 12)}`;
    const doc = await AuditLog.create({
      actor,
      actorRole,
      action,
      severity,
      category,
      targetType,
      targetId: String(targetId || ""),
      targetName,
      rationale,
      hash,
      metadata,
    });
    return { id: String(doc._id), hash };
  } catch (error) {
    return null;
  }
};

const recordUserAudit = (req, action, extra = {}) => recordAudit({
  actor: req.user?.name || req.user?.email || "User",
  actorRole: "User",
  action,
  category: extra.category || "User Activity",
  severity: extra.severity || "info",
  targetType: extra.targetType || "",
  targetId: extra.targetId || "",
  targetName: extra.targetName || "",
  rationale: extra.rationale || "",
  metadata: extra.metadata || {},
});

module.exports = { recordAudit, recordUserAudit };