const Activity = require("../models/Activity");
const Expense = require("../models/Expense");
const Friend = require("../models/Friend");
const FriendDispute = require("../models/FriendDispute");
const Group = require("../models/Group");
const GroupMember = require("../models/GroupMember");
const Settlement = require("../models/Settlement");
const balanceService = require("./balance.service");
const { AppError } = require("../middleware/error.middleware");

const DAY_MS = 24 * 60 * 60 * 1000;
const getId = (value) => String(value && value._id ? value._id : value);
const getAmount = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
};
const getCurrency = (value, fallback = "INR") => String(value || fallback).toUpperCase();

const groupTotalsByCurrency = (entries) => {
  const totals = new Map();
  entries.forEach(({ amount, currency }) => {
    const code = getCurrency(currency);
    totals.set(code, (totals.get(code) || 0) + getAmount(amount));
  });
  return [...totals.entries()]
    .map(([currency, amount]) => ({ currency, amount }))
    .sort((a, b) => a.currency.localeCompare(b.currency));
};

const listUserActivity = async (userId) => {
  const memberships = await GroupMember.find({ userId, status: "active" })
    .select("groupId")
    .lean();
  const groupIds = [...new Set(memberships.map((membership) => getId(membership.groupId)))];
  const groupFilterIds = memberships.map((membership) => membership.groupId);
  const now = new Date();
  const todayStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const currentWeekStart = todayStart - 6 * DAY_MS;
  const previousWeekStart = currentWeekStart - 7 * DAY_MS;
  const monthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const nextMonthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);

  const [
    items,
    expenses,
    settlements,
    groups,
    members,
    friendships,
  ] = await Promise.all([
    Activity.find({
      $or: [{ userId }, { groupId: { $in: groupFilterIds } }],
    })
      .sort({ createdAt: -1 })
      .populate("userId", "name avatarEmoji avatarUrl")
      .populate("groupId", "name icon currency")
      .lean(),
    groupFilterIds.length
      ? Expense.find({ groupId: { $in: groupFilterIds }, status: "active" })
          .select("groupId amount currency category paidBy participants createdAt")
          .lean()
      : [],
    groupFilterIds.length
      ? Settlement.find({ groupId: { $in: groupFilterIds } })
          .select("groupId fromUser toUser amount currency status settledAt createdAt")
          .populate("fromUser", "name avatarEmoji")
          .populate("toUser", "name avatarEmoji")
          .populate("groupId", "name currency")
          .lean()
      : [],
    groupFilterIds.length
      ? Group.find({ _id: { $in: groupFilterIds } }).select("name currency").lean()
      : [],
    groupFilterIds.length
      ? GroupMember.find({ groupId: { $in: groupFilterIds }, status: "active" })
          .select("groupId userId")
          .populate("userId", "name avatarEmoji")
          .lean()
      : [],
    Friend.find({
      status: "accepted",
      $or: [{ requester: userId }, { recipient: userId }],
    })
      .select("_id")
      .lean(),
  ]);

  const dailyCounts = Array.from({ length: 7 }, (_, index) => {
    const start = currentWeekStart + index * DAY_MS;
    return { date: new Date(start).toISOString(), count: 0 };
  });
  let currentWeekCount = 0;
  let previousWeekCount = 0;
  const transactionDates = [
    ...expenses.map((expense) => expense.createdAt),
    ...settlements.map((settlement) => settlement.createdAt),
  ];
  transactionDates.forEach((date) => {
    const timestamp = new Date(date).getTime();
    if (!Number.isFinite(timestamp)) return;
    if (timestamp >= currentWeekStart && timestamp < todayStart + DAY_MS) {
      currentWeekCount += 1;
      const dayIndex = Math.floor((timestamp - currentWeekStart) / DAY_MS);
      if (dailyCounts[dayIndex]) dailyCounts[dayIndex].count += 1;
    } else if (timestamp >= previousWeekStart && timestamp < currentWeekStart) {
      previousWeekCount += 1;
    }
  });

  const paidSettlements = settlements.filter((settlement) => settlement.status === "paid");
  const settledThisMonth = paidSettlements.filter((settlement) => {
    const timestamp = new Date(
      settlement.settledAt || settlement.createdAt,
    ).getTime();
    return Number.isFinite(timestamp) && timestamp >= monthStart && timestamp < nextMonthStart;
  });
  const pendingSettlements = settlements
    .filter((settlement) => settlement.status === "pending" || settlement.status === "requested")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const weekSettlements = paidSettlements.filter((settlement) => {
    const settledAt = new Date(settlement.settledAt || settlement.createdAt).getTime();
    return Number.isFinite(settledAt) && settledAt >= currentWeekStart && settledAt < todayStart + DAY_MS;
  });
  const turnaroundDurations = weekSettlements
    .map((settlement) => {
      if (!settlement.settledAt || !settlement.createdAt) return null;
      const createdAt = new Date(settlement.createdAt).getTime();
      const settledAt = new Date(settlement.settledAt).getTime();
      return settledAt - createdAt;
    })
    .filter((duration) => Number.isFinite(duration) && duration >= 0);

  const categoryTotals = new Map();
  expenses.forEach((expense) => {
    const currency = getCurrency(expense.currency);
    const category = String(expense.category || "Other").trim() || "Other";
    const key = `${currency}:${category}`;
    const current = categoryTotals.get(key) || { category, currency, amount: 0, count: 0 };
    current.amount += getAmount(expense.amount);
    current.count += 1;
    categoryTotals.set(key, current);
  });

  const openDisputes = friendships.length
    ? await FriendDispute.countDocuments({
        friendshipId: { $in: friendships.map((friendship) => friendship._id) },
        status: "open",
      })
    : 0;

  const groupMap = new Map(groups.map((group) => [getId(group._id), group]));
  const memberNames = new Map();
  const balancesByGroupCurrency = new Map();
  const ensureBalanceMap = (groupId, currency) => {
    const groupKey = getId(groupId);
    const code = getCurrency(currency, groupMap.get(groupKey)?.currency);
    const key = `${groupKey}:${code}`;
    if (!balancesByGroupCurrency.has(key)) balancesByGroupCurrency.set(key, new Map());
    return balancesByGroupCurrency.get(key);
  };
  members.forEach((member) => {
    if (!member.userId) return;
    const memberId = getId(member.userId);
    memberNames.set(memberId, member.userId);
    const group = groupMap.get(getId(member.groupId));
    ensureBalanceMap(member.groupId, group?.currency).set(memberId, 0);
  });

  expenses.forEach((expense) => {
    const balances = ensureBalanceMap(expense.groupId, expense.currency);
    const payerId = getId(expense.paidBy);
    balances.set(payerId, (balances.get(payerId) || 0) + getAmount(expense.amount));
    (expense.participants || []).forEach((participant) => {
      const participantId = getId(participant.userId);
      balances.set(
        participantId,
        (balances.get(participantId) || 0) - getAmount(participant.amount),
      );
    });
  });
  paidSettlements.forEach((settlement) => {
    const balances = ensureBalanceMap(
      settlement.groupId?._id || settlement.groupId,
      settlement.currency || settlement.groupId?.currency,
    );
    const fromId = getId(settlement.fromUser);
    const toId = getId(settlement.toUser);
    const amount = getAmount(settlement.amount);
    balances.set(fromId, (balances.get(fromId) || 0) + amount);
    balances.set(toId, (balances.get(toId) || 0) - amount);
  });

  const userKey = getId(userId);
  const contactBalances = new Map();
  balancesByGroupCurrency.forEach((balances, ledgerKey) => {
    const [groupId, currency] = ledgerKey.split(":");
    const transfers = balanceService.simplifyDebts(Object.fromEntries(balances));
    transfers.forEach((transfer) => {
      if (transfer.from !== userKey && transfer.to !== userKey) return;
      const peerId = transfer.from === userKey ? transfer.to : transfer.from;
      const key = `${peerId}:${currency}`;
      const current = contactBalances.get(key) || {
        id: peerId,
        currency,
        net: 0,
        groupIds: new Set(),
      };
      current.net += transfer.to === userKey ? transfer.amount : -transfer.amount;
      current.groupIds.add(groupId);
      contactBalances.set(key, current);
    });
  });

  const unsettledContacts = [...contactBalances.values()].filter((contact) => contact.net !== 0);
  const contactNudges = unsettledContacts
    .map((contact) => {
      const peer = memberNames.get(contact.id);
      const groupIdsForContact = [...contact.groupIds];
      return {
        id: `${contact.id}:${contact.currency}`,
        name: peer?.name || "Group member",
        avatarEmoji: peer?.avatarEmoji || null,
        amount: Math.abs(contact.net),
        currency: contact.currency,
        direction: contact.net > 0 ? "owes_you" : "you_owe",
        groupCount: groupIdsForContact.length,
        groupName: groupMap.get(groupIdsForContact[0])?.name || "Shared group",
      };
    })
    .sort((a, b) => a.currency.localeCompare(b.currency) || b.amount - a.amount)
    .slice(0, 5);

  return {
    items,
    overview: {
      generatedAt: now.toISOString(),
      activeGroupCount: groupIds.length,
      weeklyActivity: { currentCount: currentWeekCount, previousCount: previousWeekCount, daily: dailyCounts },
      settledThisMonth: {
        count: settledThisMonth.length,
        totalsByCurrency: groupTotalsByCurrency(settledThisMonth),
      },
      pendingSettlements: {
        count: pendingSettlements.length,
        totalsByCurrency: groupTotalsByCurrency(pendingSettlements),
        preview: pendingSettlements.slice(0, 2).map((settlement) => ({
          id: getId(settlement._id),
          fromName: settlement.fromUser?.name || "Group member",
          toName: settlement.toUser?.name || "Group member",
          groupName: settlement.groupId?.name || "Shared group",
          amount: getAmount(settlement.amount),
          currency: getCurrency(settlement.currency || settlement.groupId?.currency),
          status: settlement.status,
        })),
      },
      openDisputes,
      averageTurnaroundMinutes: turnaroundDurations.length
        ? turnaroundDurations.reduce((total, duration) => total + duration, 0) /
          turnaroundDurations.length /
          60000
        : null,
      turnaroundCount: turnaroundDurations.length,
      categories: [...categoryTotals.values()].sort((a, b) => b.amount - a.amount),
      contactNudgeCount: new Set(unsettledContacts.map((contact) => contact.id)).size,
      contactNudges,
    },
  };
};

const listGroupActivity = async (userId, groupId) => {
  const membership = await GroupMember.findOne({ groupId, userId, status: "active" }).lean();
  if (!membership) {
    throw new AppError("Group not found or you are not a member", 404, "GROUP_NOT_FOUND");
  }

  const [items, expenseAgg] = await Promise.all([
    Activity.find({ groupId })
      .sort({ createdAt: -1 })
      .populate("userId", "name avatarEmoji")
      .lean(),
    Expense.aggregate([
      { $match: { groupId: new (require("mongoose").Types.ObjectId)(groupId), status: "active" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  return {
    items,
    totalVolume: expenseAgg.length ? expenseAgg[0].total : 0,
  };
};

module.exports = {
  listUserActivity,
  listGroupActivity,
};
