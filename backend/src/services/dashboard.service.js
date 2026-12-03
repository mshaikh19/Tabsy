const GroupMember = require("../models/GroupMember");
const Expense = require("../models/Expense");
const Group = require("../models/Group");
const Notification = require("../models/Notification");
const balanceService = require("./balance.service");

const getPositionsByCurrency = (circles) => {
  const positions = new Map();
  circles.forEach((circle) => {
    const currency = String(circle.currency || "INR").toUpperCase();
    const amount = Number(circle.net) || 0;
    const position = positions.get(currency) || {
      currency,
      net: 0,
      owedToYou: 0,
      youOwe: 0,
    };

    position.net += amount;
    if (amount > 0) position.owedToYou += amount;
    else if (amount < 0) position.youOwe += Math.abs(amount);
    positions.set(currency, position);
  });
  return [...positions.values()].sort((a, b) => a.currency.localeCompare(b.currency));
};

const getOverview = async (userId) => {
  const [netPosition, pendingNotifications, groupCount] = await Promise.all([
    balanceService.getUserNetPosition(userId),
    Notification.countDocuments({ userId, read: false }),
    GroupMember.countDocuments({ userId, status: "active" }),
  ]);

  const memberships = await GroupMember.find({ userId, status: "active" }).lean();
  const groupIds = memberships.map((m) => m.groupId);

  const expenseAgg = await Expense.aggregate([
    { $match: { groupId: { $in: groupIds }, status: "active" } },
    {
      $group: {
        _id: { $ifNull: ["$currency", "INR"] },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { _id: 1 } },
  ]);
  const activePoolSpendByCurrency = expenseAgg.map(({ _id, total }) => ({
    currency: _id,
    amount: total,
  }));
  const positionsByCurrency = getPositionsByCurrency(netPosition.circles);

  return {
    positionsByCurrency,
    activePoolSpendByCurrency,
    groupsCount: groupCount,
    pendingNotifications,
    circles: netPosition.circles,
  };
};

const getTabs = async (userId) => {
  const memberships = await GroupMember.find({ userId, status: "active" }).lean();
  const groupIds = memberships.map((m) => m.groupId);
  const groups = await Group.find({ _id: { $in: groupIds } }).sort({ updatedAt: -1 }).lean();

  const result = [];
  for (const g of groups) {
    const groupId = g._id.toString();
    const [members, expenseAgg, myMember] = await Promise.all([
      GroupMember.find({ groupId: g._id, status: "active" })
        .populate("userId", "name avatarEmoji")
        .lean(),
      Expense.aggregate([
        { $match: { groupId: g._id, status: "active" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      GroupMember.findOne({ groupId: g._id, userId, status: "active" }).lean(),
    ]);
    const poolTotal = expenseAgg.length ? expenseAgg[0].total : 0;
    const net = myMember ? myMember.net : 0;
    result.push({
      id: groupId,
      name: g.name,
      icon: g.icon,
      category: g.category,
      currency: g.currency,
      memberCount: members.length,
      startDate: g.startDate,
      endDate: g.endDate,
      poolTotal,
      netPosition: net,
      myShare: myMember ? myMember.totalConsumed : 0,
      myPaid: myMember ? myMember.totalPaid : 0,
      members: members.map((m) => ({
        id: m.userId._id.toString(),
        name: m.userId.name,
        avatarEmoji: m.userId.avatarEmoji,
      })),
    });
  }
  return result;
};

const getGraphPlan = async (userId) => {
  const memberships = await GroupMember.find({ userId, status: "active" }).lean();
  const groupIds = memberships.map((m) => m.groupId);
  const groups = await Group.find({ _id: { $in: groupIds } })
    .select("name icon currency")
    .lean();
  const groupMap = {};
  groups.forEach((g) => {
    groupMap[g._id.toString()] = g;
  });

  const transfers = [];
  const groupPlans = [];
  for (const m of memberships) {
    const gid = m.groupId.toString();
    const plan = await balanceService.getSettlementPlan(gid);
    const meta = groupMap[gid] || {};
    const currency = meta.currency || "INR";

    // Full simplified plan for the group (all members, not just the current user).
    const groupTransfers = plan.map((t) => ({
      fromId: t.from._id.toString(),
      fromName: t.from.name,
      toId: t.to._id.toString(),
      toName: t.to.name,
      amount: t.amount,
    }));

    // All active members with their current net balance (positive = owed, negative = owes).
    const members = await GroupMember.find({ groupId: gid, status: "active" })
      .populate("userId", "name avatarEmoji")
      .lean();
    const memberList = members.map((mm) => ({
      id: mm.userId._id.toString(),
      name: mm.userId.name,
      avatarEmoji: mm.userId.avatarEmoji || "",
      net: Number(mm.net) || 0,
    }));

    const volume = groupTransfers.reduce((sum, t) => sum + t.amount, 0);
    const gross = memberList.reduce(
      (sum, mm) => sum + Math.abs(mm.net || 0),
      0,
    );

    groupPlans.push({
      id: gid,
      name: meta.name || "Group",
      icon: meta.icon || "group",
      currency,
      memberCount: memberList.length,
      volume,
      gross,
      members: memberList,
      transfers: groupTransfers,
    });

    plan.forEach((t) => {
      if (
        t.from._id.toString() === userId.toString() ||
        t.to._id.toString() === userId.toString()
      ) {
        transfers.push({
          groupId: gid,
          groupName: meta.name || "Group",
          currency,
          from: { id: t.from._id.toString(), name: t.from.name, avatarEmoji: t.from.avatarEmoji },
          to: { id: t.to._id.toString(), name: t.to.name, avatarEmoji: t.to.avatarEmoji },
          amount: t.amount,
        });
      }
    });
  }

  return { transfers, totalTransfers: transfers.length, groups: groupPlans };
};

const getLiveFeed = async (userId) => {
  const memberships = await GroupMember.find({ userId, status: "active" }).select("groupId").lean();
  const groupIds = memberships.map((m) => m.groupId);

  const expenses = await Expense.find({ groupId: { $in: groupIds }, status: "active" })
    .sort({ createdAt: -1 })
    .limit(10)
    .populate("paidBy", "name avatarEmoji")
    .populate("groupId", "name icon currency")
    .lean();

  const myId = userId.toString();
  return expenses.map((e) => {
    const myShare = (e.participants || []).find((p) => p.userId.toString() === myId);
    const isPayer = e.paidBy && e.paidBy._id.toString() === myId;
    let impact = 0;
    let label = "";
    if (isPayer) {
      impact = e.amount - (myShare ? myShare.amount : 0);
      label = impact >= 0 ? "Owed to you" : "You owe";
    } else {
      impact = -(myShare ? myShare.amount : 0);
      label = "Your share";
    }
    return {
      id: e._id.toString(),
      title: e.title,
      amount: e.amount,
      yourShare: myShare ? myShare.amount : 0,
      impact,
      impactLabel: label,
      paidBy: e.paidBy ? e.paidBy.name : "Unknown",
      group: e.groupId ? e.groupId.name : "",
      groupIcon: e.groupId ? e.groupId.icon : "",
      currency: e.currency || e.groupId?.currency || "INR",
      category: e.category,
      createdAt: e.createdAt,
    };
  });
};

module.exports = {
  getOverview,
  getTabs,
  getGraphPlan,
  getLiveFeed,
};