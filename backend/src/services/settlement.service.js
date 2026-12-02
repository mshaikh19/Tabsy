const Settlement = require("../models/Settlement");
const GroupMember = require("../models/GroupMember");
const Activity = require("../models/Activity");
const Notification = require("../models/Notification");
const balanceService = require("./balance.service");
const { AppError } = require("../middleware/error.middleware");

const getActivityType = (status) =>
  status === "requested" ? "settlement_requested" : "settlement_made";

const assertMember = async (groupId, userId) => {
  const member = await GroupMember.findOne({ groupId, userId, status: "active" }).lean();
  if (!member) {
    throw new AppError("You are not a member of this group", 403, "NOT_A_MEMBER");
  }
  return member;
};

const listSettlements = async (userId, groupId) => {
  await assertMember(groupId, userId);
  const settlements = await Settlement.find({ groupId })
    .sort({ createdAt: -1 })
    .populate("fromUser", "name avatarEmoji")
    .populate("toUser", "name avatarEmoji")
    .lean();
  return settlements;
};

const createSettlement = async (userId, groupId, data) => {
  await assertMember(groupId, userId);

  const settlement = await Settlement.create({
    groupId,
    fromUser: data.fromUser,
    toUser: data.toUser,
    amount: data.amount,
    currency: data.currency || "INR",
    method: data.method || "manual",
    status: data.status || "pending",
    note: data.note || "",
    createdBy: userId,
  });

  await Activity.create({
    groupId,
    userId,
    type: getActivityType(settlement.status),
    title: settlement.status === "requested" ? "Settlement requested" : "Settlement recorded",
    description: `Status: ${settlement.status}${settlement.note ? ` • ${settlement.note}` : ""}`,
    amount: data.amount,
    currency: settlement.currency,
    meta: { settlementId: settlement._id.toString() },
  });

  if (settlement.status === "requested" && data.toUser.toString() !== userId.toString()) {
    await Notification.create({
      userId: data.toUser,
      groupId,
      type: "settlement_request",
      title: "Settlement request",
      message: "A settlement has been requested",
      amount: data.amount,
      actionUrl: "/pending-settlements",
      meta: { settlementId: settlement._id.toString(), currency: settlement.currency },
    });
  }

  if (settlement.status === "paid") {
    const recipientId =
      data.toUser.toString() === userId.toString()
        ? data.fromUser
        : data.toUser;
    await Notification.create({
      userId: recipientId,
      groupId,
      type: "settlement_received",
      title: "Settlement completed",
      message: "A debt settlement was marked paid",
      amount: data.amount,
      actionUrl: "/settlement-history",
      meta: { settlementId: settlement._id.toString(), currency: settlement.currency },
    });
    await balanceService.recomputeGroupBalances(groupId);
  }

  return settlement;
};

const updateSettlement = async (userId, settlementId, data) => {
  const settlement = await Settlement.findById(settlementId);
  if (!settlement) {
    throw new AppError("Settlement not found", 404, "SETTLEMENT_NOT_FOUND");
  }

  // Only participants in this settlement or an admin can update
  const isParticipant =
    settlement.fromUser.toString() === userId.toString() ||
    settlement.toUser.toString() === userId.toString();
  if (!isParticipant) {
    const membership = await GroupMember.findOne({
      groupId: settlement.groupId,
      userId,
      status: "active",
    }).lean();
    if (!membership || !["organizer", "admin"].includes(membership.role)) {
      throw new AppError("You cannot modify this settlement", 403, "FORBIDDEN");
    }
  }

  if (data.status !== undefined) {
    settlement.status = data.status;
    if (data.status === "paid") settlement.settledAt = new Date();
  }
  if (data.method !== undefined) settlement.method = data.method;
  if (data.note !== undefined) settlement.note = data.note;
  if (data.amount !== undefined) settlement.amount = data.amount;

  await settlement.save();

  if (data.status === "paid") {
    await Notification.create({
      userId:
        settlement.fromUser.toString() === userId.toString()
          ? settlement.toUser
          : settlement.fromUser,
      groupId: settlement.groupId,
      type: "settlement_received",
      title: "Settlement confirmed",
      message: "A pending settlement was confirmed as paid",
      amount: settlement.amount,
      actionUrl: "/settlement-history",
      meta: { settlementId: settlement._id.toString(), currency: settlement.currency },
    });
  }

  await Activity.create({
    groupId: settlement.groupId,
    userId,
    type: getActivityType(settlement.status),
    title:
      settlement.status === "requested"
        ? "Settlement request updated"
        : "Settlement updated",
    description: `Status: ${settlement.status}`,
    amount: settlement.amount,
    currency: settlement.currency,
    meta: { settlementId: settlement._id.toString() },
  });

  if (settlement.status === "paid") {
    const recipientId =
      settlement.toUser.toString() === userId.toString()
        ? settlement.fromUser
        : settlement.toUser;
    await Notification.create({
      userId: recipientId,
      groupId: settlement.groupId,
      type: "settlement_received",
      title: "Settlement completed",
      message: "A debt settlement was marked paid",
      amount: settlement.amount,
      actionUrl: "/settlement-history",
      meta: { settlementId: settlement._id.toString(), currency: settlement.currency },
    });
  }

  await balanceService.recomputeGroupBalances(settlement.groupId);

  return settlement;
};

/**
 * Record a settlement and mark it paid in one call.
 */
const settleDebt = async (userId, groupId, data) => {
  await assertMember(groupId, userId);
  const plan = await balanceService.getSettlementPlan(groupId);
  const transfer = plan.find(
    (item) =>
      item.from._id.toString() === data.fromUser.toString() &&
      item.to._id.toString() === data.toUser.toString(),
  );
  if (!transfer) {
    throw new AppError("There is no outstanding balance for this settlement direction", 400, "NO_OUTSTANDING_BALANCE");
  }
  if (data.amount > transfer.amount) {
    throw new AppError("Settlement amount exceeds the outstanding balance", 400, "SETTLEMENT_AMOUNT_EXCEEDS_BALANCE");
  }

  const settlement = await Settlement.create({
    groupId,
    fromUser: data.fromUser,
    toUser: data.toUser,
    amount: data.amount,
    currency: data.currency || "INR",
    method: data.method || "manual",
    status: "paid",
    note: data.note || "",
    settledAt: new Date(),
    createdBy: userId,
  });
  await Activity.create({
    groupId,
    userId,
    type: "settlement_made",
    title: "Debt settled",
    description: data.note || "",
    amount: data.amount,
    currency: settlement.currency,
    meta: { settlementId: settlement._id.toString() },
  });
  const recipientId =
    data.toUser.toString() === userId.toString()
      ? data.fromUser
      : data.toUser;
  await Notification.create({
    userId: recipientId,
    groupId,
    type: "settlement_received",
    title: "Settlement completed",
    message: "A debt settlement was marked paid",
    amount: data.amount,
    actionUrl: "/settlement-history",
    meta: { settlementId: settlement._id.toString(), currency: settlement.currency },
  });
  await balanceService.recomputeGroupBalances(groupId);

  return settlement;
};

module.exports = {
  listSettlements,
  createSettlement,
  updateSettlement,
  settleDebt,
};