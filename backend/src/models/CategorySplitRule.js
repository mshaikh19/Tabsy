const mongoose = require("mongoose");

const categorySplitRuleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    splitMode: {
      type: String,
      enum: ["equal", "weighted", "itemized", "percentage"],
      required: true,
    },
    allowOptOut: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

categorySplitRuleSchema.index({ userId: 1, categoryId: 1 }, { unique: true });

module.exports = mongoose.model("CategorySplitRule", categorySplitRuleSchema);
