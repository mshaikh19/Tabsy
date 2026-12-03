const PaymentMethod = require("../models/PaymentMethod");
const { AppError } = require("../middleware/error.middleware");

const list = async (userId) =>
  PaymentMethod.find({ userId }).sort({ isDefault: -1, createdAt: 1 }).lean();

const create = async (userId, data) => {
  if (data.isDefault) {
    await PaymentMethod.updateMany({ userId, isDefault: true }, { $set: { isDefault: false } });
  }
  return PaymentMethod.create({
    userId,
    type: data.type,
    label: data.label,
    detail: data.detail || "",
    isDefault: !!data.isDefault,
    meta: data.meta || "",
  });
};

const update = async (userId, id, data) => {
  const method = await PaymentMethod.findOne({ _id: id, userId });
  if (!method) throw new AppError("Payment method not found", 404, "NOT_FOUND");

  if (data.isDefault) {
    await PaymentMethod.updateMany({ userId, isDefault: true }, { $set: { isDefault: false } });
  }
  if (data.type !== undefined) method.type = data.type;
  if (data.label !== undefined) method.label = data.label;
  if (data.detail !== undefined) method.detail = data.detail;
  if (data.meta !== undefined) method.meta = data.meta;
  if (data.isDefault !== undefined) method.isDefault = !!data.isDefault;
  await method.save();
  return method;
};

const remove = async (userId, id) => {
  const method = await PaymentMethod.findOneAndDelete({ _id: id, userId });
  if (!method) throw new AppError("Payment method not found", 404, "NOT_FOUND");
  return { id };
};

module.exports = { list, create, update, remove };