const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      type: String,
      required: [true, "Actor is required"],
      trim: true,
    },
    actorRole: {
      type: String,
      default: "Admin",
      trim: true,
    },
    action: {
      type: String,
      required: [true, "Action is required"],
      trim: true,
    },
    severity: {
      type: String,
      enum: ["info", "warning", "critical"],
      default: "info",
      index: true,
    },
    category: {
      type: String,
      default: "Administrative Overrides",
      index: true,
    },
    targetType: {
      type: String,
      default: "",
      trim: true,
    },
    targetId: {
      type: String,
      default: "",
      trim: true,
    },
    targetName: {
      type: String,
      default: "",
      trim: true,
    },
    rationale: {
      type: String,
      default: "",
      trim: true,
    },
    hash: {
      type: String,
      default: "",
      trim: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  },
);

auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);