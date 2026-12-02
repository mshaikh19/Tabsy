const Expense = require("../models/Expense");
const Group = require("../models/Group");
const GroupMember = require("../models/GroupMember");
const Settlement = require("../models/Settlement");
const { AppError } = require("../middleware/error.middleware");

const DAY_MS = 24 * 60 * 60 * 1000;
const ALLOWED_DAYS = new Set([7, 30, 90, 365]);
const getId = (value) => String(value && value._id ? value._id : value);
const getCurrency = (value) => String(value || "INR").toUpperCase();
const getNumber = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);

const resolvePeriod = (query = {}) => {
  const now = new Date();
  if (query.year !== undefined) {
    const year = Number(query.year);
    const month = query.month === undefined ? null : Number(query.month);
    if (!Number.isInteger(year) || year < 2000 || year > now.getUTCFullYear() + 1) {
      throw new AppError("Year must be between 2000 and next year", 400, "INVALID_ANALYTICS_PERIOD");
    }
    if (month !== null && (!Number.isInteger(month) || month < 1 || month > 12)) {
      throw new AppError("Month must be between 1 and 12", 400, "INVALID_ANALYTICS_PERIOD");
    }
    const start = new Date(Date.UTC(year, month === null ? 0 : month - 1, 1));
    const end = new Date(Date.UTC(year, month === null ? 12 : month, 1));
    return { start, end, days: Math.ceil((end - start) / DAY_MS) };
  }

  const days = Number(query.days || 30);
  if (!ALLOWED_DAYS.has(days)) {
    throw new AppError("Days must be 7, 30, 90, or 365", 400, "INVALID_ANALYTICS_PERIOD");
  }
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  const start = new Date(end.getTime() - days * DAY_MS);
  return { start, end, days };
};

const getCurrencyTotal = (map, currency) => {
  const code = getCurrency(currency);
  if (!map.has(code)) {
    map.set(code, {
      currency: code,
      grossOutflow: 0,
      personalShare: 0,
      frontedByYou: 0,
      reimbursedBack: 0,
      pendingReceived: 0,
      pendingSent: 0,
      expenseCount: 0,
      settlementCount: 0,
      paidSettlementCount: 0,
      pendingSettlementCount: 0,
    });
  }
  return map.get(code);
};

const getOverview = async (userId, query = {}) => {
  const { start, end, days } = resolvePeriod(query);
  const memberships = await GroupMember.find({ userId, status: "active" })
    .select("groupId")
    .lean();
  const groupObjectIds = [
    ...new Map(memberships.map((member) => [getId(member.groupId), member.groupId])).values(),
  ];
  const userKey = getId(userId);

  const [groups, expenses, settlements, members] = await Promise.all([
    Group.find({ _id: { $in: groupObjectIds } })
      .select("name icon currency category")
      .lean(),
    groupObjectIds.length
      ? Expense.find({
          groupId: { $in: groupObjectIds },
          status: "active",
          expenseDate: { $gte: start, $lt: end },
        })
          .select("groupId title merchant amount currency category paidBy participants expenseDate createdAt")
          .populate("paidBy", "name avatarEmoji")
          .sort({ expenseDate: -1, createdAt: -1 })
          .lean()
      : [],
    groupObjectIds.length
      ? Settlement.find({
          groupId: { $in: groupObjectIds },
          $or: [
            { status: "paid", settledAt: { $gte: start, $lt: end } },
            { status: "paid", settledAt: null, createdAt: { $gte: start, $lt: end } },
            { status: { $in: ["pending", "requested"] }, createdAt: { $gte: start, $lt: end } },
          ],
        })
          .select("groupId fromUser toUser amount currency status settledAt createdAt note")
          .populate("fromUser", "name avatarEmoji")
          .populate("toUser", "name avatarEmoji")
          .sort({ settledAt: -1, createdAt: -1 })
          .lean()
      : [],
    groupObjectIds.length
      ? GroupMember.find({ groupId: { $in: groupObjectIds }, status: "active" })
          .select("groupId userId")
          .populate("userId", "name avatarEmoji")
          .lean()
      : [],
  ]);

  const groupMap = new Map(groups.map((group) => [getId(group._id), group]));
  const memberProfileMap = new Map(
    members.map((member) => [getId(member.userId), member.userId]),
  );
  const totalsByCurrency = new Map();
  const dailyTotals = new Map();
  const categoryTotals = new Map();
  const groupTotals = new Map();
  const memberTotals = new Map();

  const ensureDaily = (date, currency) => {
    const day = new Date(date);
    const key = `${getCurrency(currency)}:${day.toISOString().slice(0, 10)}`;
    if (!dailyTotals.has(key)) {
      dailyTotals.set(key, {
        currency: getCurrency(currency),
        date: day.toISOString().slice(0, 10),
        grossOutflow: 0,
        personalShare: 0,
        frontedByYou: 0,
        expenseCount: 0,
      });
    }
    return dailyTotals.get(key);
  };

  const ensureGroup = (groupId, currency) => {
    const code = getCurrency(currency);
    const key = `${groupId}:${code}`;
    if (!groupTotals.has(key)) {
      const group = groupMap.get(groupId);
      groupTotals.set(key, {
        id: groupId,
        name: group?.name || "Shared group",
        icon: group?.icon || "🧾",
        category: group?.category || "Other",
        currency: code,
        grossOutflow: 0,
        personalShare: 0,
        expenseCount: 0,
        paidSettlementCount: 0,
        pendingSettlementCount: 0,
        memberCount: members.filter((member) => getId(member.groupId) === groupId).length,
      });
    }
    return groupTotals.get(key);
  };

  const ensureMember = (participant, currency) => {
    const id = getId(participant.userId || participant);
    if (id === "null" || id === "undefined") return null;
    const code = getCurrency(currency);
    const key = `${id}:${code}`;
    if (!memberTotals.has(key)) {
      const profile = participant.userId && participant.userId.name
        ? participant.userId
        : participant.name
          ? participant
          : memberProfileMap.get(id);
      memberTotals.set(key, {
        id,
        name: profile?.name || "Group member",
        avatarEmoji: profile?.avatarEmoji || null,
        currency: code,
        paid: 0,
        share: 0,
        expenseCount: 0,
        groupIds: new Set(),
      });
    }
    return memberTotals.get(key);
  };

  expenses.forEach((expense) => {
    const groupId = getId(expense.groupId);
    const currency = getCurrency(expense.currency || groupMap.get(groupId)?.currency);
    const amount = getNumber(expense.amount);
    const personalShare = (expense.participants || [])
      .filter((participant) => getId(participant.userId) === userKey)
      .reduce((sum, participant) => sum + getNumber(participant.amount), 0);
    const paidByYou = getId(expense.paidBy) === userKey;
    const total = getCurrencyTotal(totalsByCurrency, currency);
    const daily = ensureDaily(expense.expenseDate || expense.createdAt, currency);
    const group = ensureGroup(groupId, currency);
    const category = String(expense.category || "Other").trim() || "Other";
    const categoryKey = `${currency}:${category}`;
    const categoryTotal = categoryTotals.get(categoryKey) || {
      currency,
      category,
      amount: 0,
      grossAmount: 0,
      count: 0,
    };

    total.grossOutflow += amount;
    total.personalShare += personalShare;
    total.frontedByYou += paidByYou ? amount : 0;
    total.expenseCount += 1;
    daily.grossOutflow += amount;
    daily.personalShare += personalShare;
    daily.frontedByYou += paidByYou ? amount : 0;
    daily.expenseCount += 1;
    group.grossOutflow += amount;
    group.personalShare += personalShare;
    group.expenseCount += 1;
    categoryTotal.amount += personalShare;
    categoryTotal.grossAmount += amount;
    categoryTotal.count += 1;
    categoryTotals.set(categoryKey, categoryTotal);

    const payer = ensureMember(expense.paidBy, currency);
    if (payer) {
      payer.paid += amount;
      payer.expenseCount += 1;
      payer.groupIds.add(groupId);
    }
    (expense.participants || []).forEach((participant) => {
      const member = ensureMember(participant, currency);
      if (member) {
        member.share += getNumber(participant.amount);
        member.groupIds.add(groupId);
      }
    });
  });

  settlements.forEach((settlement) => {
    const groupId = getId(settlement.groupId);
    const currency = getCurrency(
      settlement.currency || groupMap.get(groupId)?.currency,
    );
    const amount = getNumber(settlement.amount);
    const total = getCurrencyTotal(totalsByCurrency, currency);
    const group = ensureGroup(groupId, currency);
    total.settlementCount += 1;
    group.settlementCount = (group.settlementCount || 0) + 1;
    if (settlement.status === "paid") {
      total.paidSettlementCount += 1;
      group.paidSettlementCount += 1;
      if (getId(settlement.toUser) === userKey) total.reimbursedBack += amount;
    } else {
      total.pendingSettlementCount += 1;
      group.pendingSettlementCount += 1;
      if (getId(settlement.toUser) === userKey) total.pendingReceived += amount;
      if (getId(settlement.fromUser) === userKey) total.pendingSent += amount;
    }
    const from = ensureMember(settlement.fromUser, currency);
    const to = ensureMember(settlement.toUser, currency);
    if (from) from.groupIds.add(groupId);
    if (to) to.groupIds.add(groupId);
  });

  const memberCountByGroup = new Map();
  members.forEach((member) => {
    const id = getId(member.groupId);
    memberCountByGroup.set(id, (memberCountByGroup.get(id) || 0) + 1);
  });
  groupTotals.forEach((group) => {
    group.memberCount = memberCountByGroup.get(group.id) || 0;
  });

  const startDay = new Date(start);
  const endDay = new Date(end);
  for (let day = startDay.getTime(); day < endDay.getTime(); day += DAY_MS) {
    const date = new Date(day).toISOString().slice(0, 10);
    totalsByCurrency.forEach((total, currency) => {
      ensureDaily(date, currency);
      const point = dailyTotals.get(`${currency}:${date}`);
      if (point) point.grossOutflow += 0;
    });
  }

  const settlementsForClient = settlements.map((settlement) => {
    const groupId = getId(settlement.groupId);
    const group = groupMap.get(groupId);
    return {
      id: getId(settlement._id),
      groupId,
      groupName: group?.name || "Shared group",
      currency: getCurrency(settlement.currency || group?.currency),
      amount: getNumber(settlement.amount),
      status: settlement.status,
      from: {
        id: getId(settlement.fromUser),
        name: settlement.fromUser?.name || "Group member",
        avatarEmoji: settlement.fromUser?.avatarEmoji || null,
      },
      to: {
        id: getId(settlement.toUser),
        name: settlement.toUser?.name || "Group member",
        avatarEmoji: settlement.toUser?.avatarEmoji || null,
      },
      note: settlement.note || "",
      date: settlement.status === "paid"
        ? settlement.settledAt || settlement.createdAt
        : settlement.createdAt,
    };
  });

  return {
    generatedAt: new Date().toISOString(),
    period: { start: start.toISOString(), end: end.toISOString(), days },
    totalsByCurrency: [...totalsByCurrency.values()].sort((a, b) => a.currency.localeCompare(b.currency)),
    timelineByCurrency: [...dailyTotals.values()].sort(
      (a, b) => a.currency.localeCompare(b.currency) || a.date.localeCompare(b.date),
    ),
    categoriesByCurrency: [...categoryTotals.values()].sort(
      (a, b) => a.currency.localeCompare(b.currency) || b.amount - a.amount,
    ),
    groups: [...groupTotals.values()].sort(
      (a, b) => b.expenseCount - a.expenseCount || a.name.localeCompare(b.name),
    ),
    settlements: settlementsForClient,
    members: [...memberTotals.values()]
      .map((member) => ({ ...member, groupCount: member.groupIds.size, groupIds: undefined }))
      .sort((a, b) => a.currency.localeCompare(b.currency) || b.share - a.share),
  };
};

module.exports = { getOverview };
