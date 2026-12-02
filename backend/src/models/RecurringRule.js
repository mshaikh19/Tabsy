const mongoose = require("mongoose");

const recurringRuleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "userId is required"],
      index: true,
    },
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      default: null,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    merchant: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    amount: {
      type: Number,
      min: 1,
      default: null,
    },
    currency: {
      type: String,
      uppercase: true,
      trim: true,
      default: "INR",
    },
    category: {
      type: String,
      trim: true,
      maxlength: 60,
      default: "Other",
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    splitMode: {
      type: String,
      enum: ["equal", "weighted", "itemized", "percentage"],
      default: "equal",
    },
    participants: {
      type: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        weight: { type: Number, default: 1, min: 0 },
        amount: { type: Number, default: 0, min: 0 },
        percent: { type: Number, default: 0, min: 0, max: 100 },
      }],
      default: [],
    },
    guardrails: {
      surgePercent: { type: Number, min: 0, max: 100, default: 15 },
      freezeAmount: { type: Number, min: 0, default: 2077000 },
    },
    templateTransaction: {
      type: {
        type: String,
        enum: ["expense", "income"],
        required: true,
      },
      amount: {
        type: Number,
        required: true,
        validate: {
          validator: Number.isInteger,
          message: "Amount must be an integer representing the smallest currency unit",
        },
        min: 1,
      },
      categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: true,
      },
      paymentMethod: {
        type: String,
        enum: ["cash", "card", "upi", "bank", "other"],
        default: "cash",
      },
      note: {
        type: String,
        trim: true,
        default: "",
      },
    },
    frequency: {
      type: String,
      enum: ["weekly", "monthly", "yearly"],
      required: [true, "Frequency is required"],
    },
    nextRunDate: {
      type: Date,
      required: [true, "Next run date is required"],
      index: true,
    },
    endDate: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("RecurringRule", recurringRuleSchema);
