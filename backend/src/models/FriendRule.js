const mongoose = require("mongoose");

const friendRuleSchema = new mongoose.Schema(
  {
    friendshipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Friend",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    protocol: {
      type: String,
      enum: ["remove", "block", "mute"],
      default: "remove",
    },
    preservePastNames: { type: Boolean, default: true },
    notifyGroupAdmin: { type: Boolean, default: false },
    autoDeclineInvitations: { type: Boolean, default: true },
    reason: {
      type: String,
      trim: true,
      default: "No longer sharing expenses or plans",
    },
  },
  { timestamps: true },
);

friendRuleSchema.index({ friendshipId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("FriendRule", friendRuleSchema);
