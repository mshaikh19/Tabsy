const RecurringRule = require("../models/RecurringRule");
const GroupMember = require("../models/GroupMember");
const Group = require("../models/Group");
const expenseService = require("./expense.service");
const { AppError } = require("../middleware/error.middleware");

const assertOwnerOrMember = async (userId, rule) => {
  if (rule.userId.toString() === userId.toString()) return;
  if (rule.groupId) {
    const membership = await GroupMember.findOne({
      groupId: rule.groupId,
      userId,
      status: "active",
    }).lean();
    if (membership) return;
  }
  throw new AppError("You cannot manage this recurring rule", 403, "FORBIDDEN");
};

const advanceDate = (date, frequency) => {
  const next = new Date(date);
  if (frequency === "weekly") next.setDate(next.getDate() + 7);
  else if (frequency === "yearly") next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next;
};

const listRecurring = async (userId) => {
  const memberships = await GroupMember.find({ userId, status: "active" }).select("groupId").lean();
  const groupIds = memberships.map((membership) => membership.groupId);
  const rules = await RecurringRule.find({
    $or: [{ userId }, { groupId: { $in: groupIds } }],
  })
    .populate("groupId", "name icon currency")
    .sort({ nextRunDate: 1 })
    .lean();

  return rules.map((rule) => ({
    id: rule._id.toString(),
    groupId: rule.groupId?._id?.toString() || rule.groupId?.toString() || null,
    group: rule.groupId?.name || "",
    groupIcon: rule.groupId?.icon || "",
    title: rule.title || rule.templateTransaction?.note || "Recurring expense",
    merchant: rule.merchant || "",
    amount: rule.amount || rule.templateTransaction?.amount || 0,
    currency: rule.currency || "INR",
    category: rule.category || "Other",
    paidBy: rule.paidBy ? rule.paidBy.toString() : null,
    splitMode: rule.splitMode || "equal",
    participants: rule.participants || [],
    frequency: rule.frequency,
    nextRunDate: rule.nextRunDate,
    endDate: rule.endDate,
    isActive: rule.isActive !== false,
    guardrails: rule.guardrails || { surgePercent: 15, freezeAmount: 2077000 },
  }));
};

const createRecurring = async (userId, data) => {
  const membership = await GroupMember.findOne({
    groupId: data.groupId,
    userId,
    status: "active",
  }).lean();
  if (!membership) throw new AppError("You are not a member of this group", 403, "NOT_A_MEMBER");

  const rule = await RecurringRule.create({
    userId,
    groupId: data.groupId,
    title: data.title,
    merchant: data.merchant || "",
    amount: data.amount,
    currency: (data.currency || "INR").toUpperCase(),
    category: data.category || "Other",
    paidBy: data.paidBy || userId,
    splitMode: data.splitMode || "equal",
    participants: data.participants,
    frequency: data.frequency,
    nextRunDate: data.nextRunDate ? new Date(data.nextRunDate) : advanceDate(new Date(), data.frequency),
    endDate: data.endDate ? new Date(data.endDate) : null,
    isActive: true,
  });
  return listRecurring(userId).then((rules) => rules.find((item) => item.id === rule._id.toString()));
};

const updateRecurring = async (userId, ruleId, data) => {
  const rule = await RecurringRule.findById(ruleId);
  if (!rule) throw new AppError("Recurring rule not found", 404, "RECURRING_NOT_FOUND");
  await assertOwnerOrMember(userId, rule);

  const fields = [
    "title", "merchant", "amount", "category", "paidBy", "splitMode",
    "participants", "frequency", "endDate", "isActive", "guardrails",
  ];
  fields.forEach((field) => {
    if (data[field] !== undefined) rule[field] = data[field];
  });
  if (data.currency) rule.currency = data.currency.toUpperCase();
  if (data.nextRunDate) rule.nextRunDate = new Date(data.nextRunDate);
  if (data.endDate === null) rule.endDate = null;
  await rule.save();
  const rules = await listRecurring(userId);
  return rules.find((item) => item.id === ruleId);
};

const deleteRecurring = async (userId, ruleId) => {
  const rule = await RecurringRule.findById(ruleId);
  if (!rule) throw new AppError("Recurring rule not found", 404, "RECURRING_NOT_FOUND");
  await assertOwnerOrMember(userId, rule);
  await rule.deleteOne();
  return { message: "Recurring rule deleted" };
};

const runRecurring = async (userId, ruleId) => {
  const rule = await RecurringRule.findById(ruleId);
  if (!rule) throw new AppError("Recurring rule not found", 404, "RECURRING_NOT_FOUND");
  await assertOwnerOrMember(userId, rule);
  if (!rule.isActive) throw new AppError("Recurring rule is paused", 400, "RECURRING_PAUSED");
  if (!rule.groupId) throw new AppError("This recurring rule is not a group expense", 400, "INVALID_RECURRING_TYPE");
  if (rule.guardrails?.freezeAmount && rule.amount > rule.guardrails.freezeAmount) {
    throw new AppError("Recurring expense exceeds the configured freeze limit", 400, "RECURRING_FREEZE_LIMIT");
  }

  const expense = await expenseService.createExpense(userId, rule.groupId.toString(), {
    title: rule.title,
    merchant: rule.merchant,
    amount: rule.amount,
    currency: rule.currency,
    category: rule.category,
    paidBy: rule.paidBy ? rule.paidBy.toString() : userId,
    splitMode: rule.splitMode,
    participants: rule.participants,
  });

  rule.nextRunDate = advanceDate(rule.nextRunDate || new Date(), rule.frequency);
  await rule.save();
  return expense;
};

module.exports = {
  listRecurring,
  createRecurring,
  updateRecurring,
  deleteRecurring,
  runRecurring,
};
