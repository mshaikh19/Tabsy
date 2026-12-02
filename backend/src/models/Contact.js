const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    source: {
      type: String,
      enum: ["icloud", "google", "manual", "csv"],
      default: "manual",
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
    initials: {
      type: String,
      trim: true,
      maxlength: 2,
    },
    avatarColor: {
      type: String,
      trim: true,
    },
    isActiveOnTabsy: {
      type: Boolean,
      default: false,
    },
    tabsyUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    lastSyncedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

contactSchema.index({ userId: 1, email: 1 });
contactSchema.index({ userId: 1, phone: 1 });
contactSchema.index({ userId: 1, isActiveOnTabsy: 1 });

module.exports = mongoose.model("Contact", contactSchema);