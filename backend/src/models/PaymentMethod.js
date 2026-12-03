const mongoose = require("mongoose");

const paymentMethodSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["upi", "bank", "card", "wallet"],
      required: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: [80, "Label cannot exceed 80 characters"],
    },
    detail: {
      type: String,
      trim: true,
      default: "",
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    meta: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true },
);

paymentMethodSchema.index({ userId: 1, type: 1 });

module.exports = mongoose.model("PaymentMethod", paymentMethodSchema);