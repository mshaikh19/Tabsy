const idOf = (value) => String(value && value._id ? value._id : value);
const amountOf = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
};
const currencyOf = (value) => String(value || "INR").toUpperCase();

const buildFriendBalance = ({ userId, friend, groups, expenses, settlements, settlementGroupIds = [] }) => {
  const userKey = idOf(userId);
  const friendKey = idOf(friend._id || friend.id);
  const groupMap = new Map(groups.map((group) => [idOf(group._id), group]));
  const settlementGroupSet = new Set(settlementGroupIds.map(idOf));
  const ledgers = new Map();

  const ensureLedger = (groupId, currency) => {
    const groupKey = idOf(groupId);
    const normalizedCurrency = currencyOf(currency || groupMap.get(groupKey)?.currency);
    const key = `${groupKey}:${normalizedCurrency}`;
    if (!ledgers.has(key)) {
      const group = groupMap.get(groupKey);
      ledgers.set(key, {
        key,
        id: groupKey,
        name: group?.name || "Shared group",
        icon: group?.icon || "🧾",
        description: group?.description || "",
        currency: normalizedCurrency,
        canCreateSettlement: settlementGroupSet.has(groupKey),
        grossYouOwe: 0,
        grossFriendOwes: 0,
        paidYouOweFriend: 0,
        paidFriendOwesYou: 0,
        expenseCount: 0,
        settlementCount: 0,
        paidCount: 0,
        pendingCount: 0,
        lastActivity: null,
      });
    }
    return ledgers.get(key);
  };

  const recordActivity = (ledger, title, date, type) => {
    if (!date) return;
    const timestamp = new Date(date).getTime();
    if (!Number.isFinite(timestamp)) return;
    if (!ledger.lastActivity || timestamp > new Date(ledger.lastActivity.date).getTime()) {
      ledger.lastActivity = { title, date: new Date(timestamp).toISOString(), type };
    }
  };

  groups.forEach((group) => ensureLedger(group._id, group.currency));

  expenses.forEach((expense) => {
    const payerKey = idOf(expense.paidBy);
    const participants = expense.participants || [];
    const userShare = participants.reduce(
      (total, participant) =>
        idOf(participant.userId) === userKey ? total + amountOf(participant.amount) : total,
      0,
    );
    const friendShare = participants.reduce(
      (total, participant) =>
        idOf(participant.userId) === friendKey ? total + amountOf(participant.amount) : total,
      0,
    );
    const ledger = ensureLedger(expense.groupId, expense.currency);
    recordActivity(
      ledger,
      expense.title || "Shared expense",
      expense.expenseDate || expense.createdAt,
      "expense",
    );

    if (payerKey === userKey && friendShare > 0) {
      ledger.grossFriendOwes += friendShare;
      ledger.expenseCount += 1;
    } else if (payerKey === friendKey && userShare > 0) {
      ledger.grossYouOwe += userShare;
      ledger.expenseCount += 1;
    } else if (userShare > 0 && friendShare > 0) {
      ledger.expenseCount += 1;
    }
  });

  const history = settlements.map((settlement) => {
    const fromKey = idOf(settlement.fromUser);
    const outgoing = fromKey === userKey;
    const ledger = ensureLedger(settlement.groupId, settlement.currency);
    const amount = amountOf(settlement.amount);
    const activityDate =
      settlement.status === "paid"
        ? settlement.settledAt || settlement.createdAt
        : settlement.createdAt || settlement.settledAt;
    ledger.settlementCount += 1;

    if (settlement.status === "paid") {
      ledger.paidCount += 1;
      if (outgoing) ledger.paidYouOweFriend += amount;
      else ledger.paidFriendOwesYou += amount;
    } else {
      ledger.pendingCount += 1;
    }

    recordActivity(
      ledger,
      settlement.note || (settlement.status === "paid" ? "Settlement recorded" : "Settlement pending"),
      activityDate,
      "settlement",
    );

    return {
      id: idOf(settlement._id),
      groupId: idOf(settlement.groupId),
      groupName: ledger.name,
      fromName: outgoing ? "You" : friend.name,
      toName: outgoing ? friend.name : "You",
      direction: outgoing ? "outgoing" : "incoming",
      amount,
      currency: ledger.currency,
      method: settlement.method || "manual",
      status: settlement.status,
      note: settlement.note || "",
      date: activityDate || null,
      settledAt: settlement.settledAt || null,
    };
  });

  const expenseTransactions = expenses.map((expense) => {
    const payerKey = idOf(expense.paidBy);
    const participants = expense.participants || [];
    const yourShare = participants.reduce(
      (total, participant) =>
        idOf(participant.userId) === userKey ? total + amountOf(participant.amount) : total,
      0,
    );
    const friendShare = participants.reduce(
      (total, participant) =>
        idOf(participant.userId) === friendKey ? total + amountOf(participant.amount) : total,
      0,
    );
    const ledger = ensureLedger(expense.groupId, expense.currency);
    const paidBy =
      payerKey === userKey
        ? "You"
        : payerKey === friendKey
          ? friend.name
          : expense.paidBy?.name || "Group member";

    return {
      id: `expense:${idOf(expense._id)}`,
      type: "expense",
      title: expense.title || "Shared expense",
      date: expense.expenseDate || expense.createdAt || null,
      groupId: idOf(expense.groupId),
      groupName: ledger.name,
      amount: amountOf(expense.amount),
      currency: ledger.currency,
      paidBy,
      paidById: payerKey,
      yourShare,
      friendShare,
      category: expense.category || "",
      splitMode: expense.splitMode || "equal",
      note: expense.notes || "",
      receiptUrl: expense.receipt?.url || null,
      status: "recorded",
    };
  });
  const transactions = [
    ...expenseTransactions,
    ...history.map((record) => ({
      ...record,
      id: `settlement:${record.id}`,
      type: "settlement",
      title: record.note || "Settlement record",
      paidBy: record.fromName,
    })),
  ].sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());

  const groupBreakdown = [...ledgers.values()].map((ledger) => {
    const net =
      ledger.grossFriendOwes -
      ledger.grossYouOwe +
      ledger.paidYouOweFriend -
      ledger.paidFriendOwesYou;
    return {
      ...ledger,
      net,
      youOweFriend: Math.max(-net, 0),
      friendOwesYou: Math.max(net, 0),
    };
  });

  const currencyMap = new Map();
  groupBreakdown.forEach((ledger) => {
    if (!currencyMap.has(ledger.currency)) {
      currencyMap.set(ledger.currency, {
        currency: ledger.currency,
        grossYouOwe: 0,
        grossFriendOwes: 0,
        paidYouOweFriend: 0,
        paidFriendOwesYou: 0,
        expenseCount: 0,
        settlementCount: 0,
        groupIds: new Set(),
      });
    }
    const summary = currencyMap.get(ledger.currency);
    summary.grossYouOwe += ledger.grossYouOwe;
    summary.grossFriendOwes += ledger.grossFriendOwes;
    summary.paidYouOweFriend += ledger.paidYouOweFriend;
    summary.paidFriendOwesYou += ledger.paidFriendOwesYou;
    summary.expenseCount += ledger.expenseCount;
    summary.settlementCount += ledger.settlementCount;
    summary.groupIds.add(ledger.id);
  });

  const balancesByCurrency = [...currencyMap.values()].map((summary) => {
    const net =
      summary.grossFriendOwes -
      summary.grossYouOwe +
      summary.paidYouOweFriend -
      summary.paidFriendOwesYou;
    return {
      currency: summary.currency,
      grossYouOwe: summary.grossYouOwe,
      grossFriendOwes: summary.grossFriendOwes,
      paidYouOweFriend: summary.paidYouOweFriend,
      paidFriendOwesYou: summary.paidFriendOwesYou,
      expenseCount: summary.expenseCount,
      settlementCount: summary.settlementCount,
      net,
      youOweFriend: Math.max(-net, 0),
      friendOwesYou: Math.max(net, 0),
      groupCount: summary.groupIds.size,
    };
  });

  const sortedHistory = history.sort(
    (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime(),
  );
  const paidCount = groupBreakdown.reduce((total, ledger) => total + ledger.paidCount, 0);
  const pendingCount = groupBreakdown.reduce((total, ledger) => total + ledger.pendingCount, 0);

  return {
    friend: {
      id: friendKey,
      name: friend.name || "Friend",
      handle: friend.handle || "",
      avatarEmoji: friend.avatarEmoji || null,
      avatarUrl: friend.avatarUrl || null,
      memberSince: friend.memberSince || "",
    },
    balancesByCurrency,
    groupBreakdown: groupBreakdown.sort((a, b) => a.name.localeCompare(b.name) || a.currency.localeCompare(b.currency)),
    groupCount: new Set(groupBreakdown.map((ledger) => ledger.id)).size,
    paidCount,
    pendingCount,
    history: sortedHistory.slice(0, 50),
    transactions,
    updatedAt: new Date().toISOString(),
  };
};

module.exports = { buildFriendBalance };
