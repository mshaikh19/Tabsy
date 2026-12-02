const mongoose = require("mongoose");

const merchantCategoryRuleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    keyword: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    normalizedKeyword: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
  },
  { timestamps: true },
);

merchantCategoryRuleSchema.index(
  { userId: 1, normalizedKeyword: 1 },
  { unique: true },
);

module.exports = mongoose.model("MerchantCategoryRule", merchantCategoryRuleSchema);
