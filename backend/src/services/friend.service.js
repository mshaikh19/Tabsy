const mongoose = require("mongoose");
const User = require("../models/User");
const Friend = require("../models/Friend");
const FriendRule = require("../models/FriendRule");
const FriendDispute = require("../models/FriendDispute");
const Settlement = require("../models/Settlement");
const Expense = require("../models/Expense");
const Transaction = require("../models/Transaction");
const Group = require("../models/Group");
const GroupMember = require("../models/GroupMember");
const Notification = require("../models/Notification");
const { buildFriendBalance } = require("../utils/friendBalance");
const { AppError } = require("../middleware/error.middleware");

const toId = (v) => (v && v._id ? v._id : v);

const formatMemberSince = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString(undefined, { year: "numeric", month: "short" });
};

const calcResponseTime = (settlements) => {
  if (!settlements || settlements.length === 0) return "—";
  const paid = settlements.filter((s) => {
    if (s.status !== "paid" || !s.settledAt || !s.createdAt) return false;
    const elapsed = new Date(s.settledAt).getTime() - new Date(s.createdAt).getTime();
    return Number.isFinite(elapsed) && elapsed >= 0;
  });
  if (paid.length === 0) return "—";
  const totalMs = paid.reduce(
    (acc, s) => acc + new Date(s.settledAt).getTime() - new Date(s.createdAt).getTime(),
    0,
  );
  const avgDays = (totalMs / paid.length) / (1000 * 60 * 60 * 24);
  if (avgDays < 1) return "< 24h";
  if (avgDays < 7) return `${Math.round(avgDays)} days`;
  return `${Math.round(avgDays / 7)} wk`;
};

const calcPreferredPay = (settlements, transactions) => {
  const counts = {};
  settlements.forEach((s) => {
    if (s.method) counts[s.method] = (counts[s.method] || 0) + 1;
  });
  transactions.forEach((t) => {
    if (t.paymentMethod) counts[t.paymentMethod] = (counts[t.paymentMethod] || 0) + 1;
  });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (!top) return "—";
  const label = top[0]
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return label;
};

const calcTrust = (settlements) => {
  const total = settlements.length;
  const timedSettlements = settlements.filter((s) => {
    if (s.status !== "paid" || !s.settledAt || !s.createdAt) return false;
    const elapsed = new Date(s.settledAt).getTime() - new Date(s.createdAt).getTime();
    return Number.isFinite(elapsed) && elapsed >= 0;
  });
  const paidOnTime = timedSettlements.filter(
    (s) =>
      new Date(s.settledAt).getTime() - new Date(s.createdAt).getTime() <=
      3 * 24 * 60 * 60 * 1000,
  ).length;
  const settleRate = timedSettlements.length
    ? Math.round((paidOnTime / timedSettlements.length) * 100)
    : null;
  let trustTier = "N/A";
  let trustLabel = total === 0 ? "No settlement history" : "Timing unavailable";
  if (settleRate === null) {
    trustTier = "N/A";
  } else if (settleRate >= 95) {
    trustTier = "Tier 1";
    trustLabel = "Spotless Record";
  } else if (settleRate >= 80) {
    trustTier = "Tier 2";
    trustLabel = "Reliable";
  } else {
    trustTier = "Tier 3";
    trustLabel = "Needs attention";
  }
  return {
    total,
    settleRate,
    trustTier,
    trustLabel,
    paidOnTime,
    lateCount: timedSettlements.length - paidOnTime,
    timedCount: timedSettlements.length,
  };
};

const sendRequest = async (requesterId, { recipientId, email } = {}) => {
  let recipient;
  if (recipientId) {
    recipient = await User.findById(recipientId);
  } else if (email) {
    recipient = await User.findOne({ email: String(email).toLowerCase().trim() });
  }
  if (!recipient) throw new AppError("Recipient user not found", 404, "USER_NOT_FOUND");
  if (recipient._id.toString() === requesterId.toString()) {
    throw new AppError("Cannot send friend request to yourself", 400, "INVALID_REQUEST");
  }

  // Check existing in either direction
  const existing = await Friend.findOne({
    $or: [
      { requester: requesterId, recipient: recipient._id },
      { requester: recipient._id, recipient: requesterId },
    ],
  });
  if (existing) {
    if (existing.status === "accepted") {
      throw new AppError("You are already friends", 409, "ALREADY_FRIENDS");
    }
    if (existing.status === "pending") {
      throw new AppError("Friend request already pending", 409, "REQUEST_PENDING");
    }
    // Re-open declined/blocked
    existing.requester = requesterId;
    existing.recipient = recipient._id;
    existing.status = "pending";
    existing.acceptedAt = null;
    await existing.save();
    await Notification.create({
      userId: recipient._id,
      type: "invite",
      title: "New friend request",
      message: "You have a new friend request",
      actionUrl: "/friend-requests",
    });
    return existing;
  }

  const friendship = await Friend.create({
    requester: requesterId,
    recipient: recipient._id,
    status: "pending",
  });
  await Notification.create({
    userId: recipient._id,
    type: "invite",
    title: "New friend request",
    message: "You have a new friend request",
    actionUrl: "/friend-requests",
  });
  return friendship;
};

const listFriends = async (userId) => {
  const friendships = await Friend.find({
    status: "accepted",
    $or: [{ requester: userId }, { recipient: userId }],
  })
    .populate("requester", "name email avatarEmoji handle")
    .populate("recipient", "name email avatarEmoji handle")
    .lean();

  return friendships.map((f) => {
    const other = f.requester._id.toString() === userId.toString() ? f.recipient : f.requester;
    return {
      id: f._id.toString(),
      friend: {
        id: other._id.toString(),
        name: other.name,
        email: other.email,
        avatarEmoji: other.avatarEmoji,
        handle: other.handle,
      },
      acceptedAt: f.acceptedAt,
      createdAt: f.createdAt,
    };
  });
};

const listRequests = async (userId) => {
  const incoming = await Friend.find({ recipient: userId, status: "pending" })
    .populate("requester", "name email avatarEmoji handle")
    .lean();
  const outgoing = await Friend.find({ requester: userId, status: "pending" })
    .populate("recipient", "name email avatarEmoji handle")
    .lean();

  return {
    incoming: incoming.map((f) => ({
      id: f._id.toString(),
      from: {
        id: f.requester._id.toString(),
        name: f.requester.name,
        email: f.requester.email,
        avatarEmoji: f.requester.avatarEmoji,
        handle: f.requester.handle,
      },
      createdAt: f.createdAt,
    })),
    outgoing: outgoing.map((f) => ({
      id: f._id.toString(),
      to: {
        id: f.recipient._id.toString(),
        name: f.recipient.name,
        email: f.recipient.email,
        avatarEmoji: f.recipient.avatarEmoji,
        handle: f.recipient.handle,
      },
      createdAt: f.createdAt,
    })),
  };
};

const acceptRequest = async (userId, requestId) => {
  const friendship = await Friend.findById(requestId);
  if (!friendship) throw new AppError("Friend request not found", 404, "REQUEST_NOT_FOUND");
  if (friendship.recipient.toString() !== userId.toString()) {
    throw new AppError("Not authorized to accept this request", 403, "FORBIDDEN");
  }
  if (friendship.status !== "pending") {
    throw new AppError("Request is not pending", 400, "INVALID_STATUS");
  }
  friendship.status = "accepted";
  friendship.acceptedAt = new Date();
  await friendship.save();
  await Notification.create({
    userId: friendship.requester,
    type: "invite",
    title: "Friend request accepted",
    message: "Your friend request was accepted",
    actionUrl: "/friends",
  });
  return friendship;
};

const rejectRequest = async (userId, requestId) => {
  const friendship = await Friend.findById(requestId);
  if (!friendship) throw new AppError("Friend request not found", 404, "REQUEST_NOT_FOUND");
  if (friendship.recipient.toString() !== userId.toString()) {
    throw new AppError("Not authorized to reject this request", 403, "FORBIDDEN");
  }
  if (friendship.status !== "pending") {
    throw new AppError("Request is not pending", 400, "INVALID_STATUS");
  }
  friendship.status = "declined";
  await friendship.save();
  return friendship;
};

const removeFriend = async (userId, friendshipId) => {
  const friendship = await Friend.findById(friendshipId);
  if (!friendship) throw new AppError("Friendship not found", 404, "NOT_FOUND");
  if (
    friendship.requester.toString() !== userId.toString() &&
    friendship.recipient.toString() !== userId.toString()
  ) {
    throw new AppError("Not authorized", 403, "FORBIDDEN");
  }
  await friendship.deleteOne();
  return { success: true };
};

const getFriend = async (userId, friendshipId) => {
  const friendship = await Friend.findOne({
    _id: friendshipId,
    status: "accepted",
    $or: [{ requester: userId }, { recipient: userId }],
  })
    .populate("requester", "name email avatarEmoji handle avatarUrl languages createdAt")
    .populate("recipient", "name email avatarEmoji handle avatarUrl languages createdAt")
    .lean();
  if (!friendship) throw new AppError("Friend not found", 404, "FRIEND_NOT_FOUND");
  if (!friendship.requester || !friendship.recipient) {
    throw new AppError("Friend profile not found", 404, "FRIEND_NOT_FOUND");
  }
  const other =
    friendship.requester._id.toString() === userId.toString()
      ? friendship.recipient
      : friendship.requester;

  const [ledger, transactions, disputes] = await Promise.all([
    buildFriendBalanceForFriendship(userId, friendship),
    Transaction.find({
      userId: other._id,
      paymentMethod: { $exists: true, $ne: null },
    })
      .sort({ date: -1 })
      .limit(50)
      .lean(),
    FriendDispute.countDocuments({ friendshipId: friendship._id }),
  ]);
  const settlements = ledger.transactions
    .filter((record) => record.type === "settlement" && record.status === "paid")
    .map((record) => ({
      status: record.status,
      settledAt: record.settledAt,
      createdAt: record.date,
      method: record.method,
    }));
  const trust = calcTrust(settlements);
  const splitTotals = new Map();
  ledger.transactions
    .filter((record) => record.type === "expense")
    .forEach((record) => {
      const amount = Number(record.yourShare || 0) + Number(record.friendShare || 0);
      if (amount <= 0) return;
      splitTotals.set(record.currency, (splitTotals.get(record.currency) || 0) + amount);
    });
  const totalSplitByCurrency = [...splitTotals.entries()]
    .map(([currency, amount]) => ({ currency, amount }))
    .sort((a, b) => a.currency.localeCompare(b.currency));
  const balance = ledger.balancesByCurrency.length === 1 ? ledger.balancesByCurrency[0] : null;
  const totalSplit = totalSplitByCurrency.length === 1
    ? totalSplitByCurrency[0].amount
    : totalSplitByCurrency.length === 0
      ? 0
      : null;

  return {
    id: friendship._id.toString(),
    name: other.name,
    email: other.email,
    handle: other.handle,
    avatarEmoji: other.avatarEmoji,
    avatarUrl: other.avatarUrl,
    languages: other.languages && other.languages.length ? other.languages.join(" · ") : "EN",
    memberSince: formatMemberSince(friendship.acceptedAt || other.createdAt),
    preferredPay: calcPreferredPay(settlements, transactions),
    responseTime: trust.timedCount ? calcResponseTime(settlements) : "N/A",
    trustTier: trust.trustTier,
    settleRate: trust.settleRate,
    trustLabel: trust.trustLabel,
    disputeInfo: trust.timedCount
      ? `${trust.total} tabs settled • ${trust.lateCount} late`
      : trust.total
        ? `${trust.total} tabs settled • timing unavailable`
        : "No settlement history",
    avgSettle: trust.timedCount ? calcResponseTime(settlements) : "N/A",
    tabsSettled: trust.total,
    onTimePct: trust.settleRate,
    disputes,
    totalSplit,
    totalSplitByCurrency,
    balancesByCurrency: ledger.balancesByCurrency,
    balanceSign: balance ? (balance.net >= 0 ? "+" : "-") : null,
    balanceAmount: balance ? Math.abs(balance.net) : null,
    balanceNote: balance
      ? balance.net > 0
        ? "Friend owes you"
        : balance.net < 0
          ? "You owe friend"
          : "All settled"
      : null,
    acceptedAt: friendship.acceptedAt,
    createdAt: friendship.createdAt,
  };
};

const buildFriendBalanceForFriendship = async (userId, friendship) => {
  if (!friendship.requester || !friendship.recipient) {
    throw new AppError("Friend profile not found", 404, "FRIEND_NOT_FOUND");
  }

  const friendProfile =
    friendship.requester._id.toString() === userId.toString()
      ? friendship.recipient
      : friendship.requester;
  const friend = {
    ...friendProfile,
    memberSince: formatMemberSince(friendship.acceptedAt || friendProfile.createdAt),
  };
  const friendId = friend._id;
  const [memberships, settlements] = await Promise.all([
    GroupMember.find({
      userId: { $in: [userId, friendId] },
      status: { $in: ["active", "removed"] },
    })
      .select("groupId userId status")
      .lean(),
    Settlement.find({
      $or: [
        { fromUser: friendId, toUser: userId },
        { fromUser: userId, toUser: friendId },
      ],
    })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const membershipsByGroup = new Map();
  memberships.forEach((membership) => {
    const groupId = membership.groupId.toString();
    if (!membershipsByGroup.has(groupId)) membershipsByGroup.set(groupId, new Set());
    membershipsByGroup.get(groupId).add(membership.userId.toString());
  });

  const sharedGroupIds = [...membershipsByGroup.entries()]
    .filter(([, memberIds]) => memberIds.has(userId.toString()) && memberIds.has(friendId.toString()))
    .map(([groupId]) => groupId);
  const activeMembershipsByGroup = new Map();
  memberships
    .filter((membership) => membership.status === "active")
    .forEach((membership) => {
      const groupId = membership.groupId.toString();
      if (!activeMembershipsByGroup.has(groupId)) activeMembershipsByGroup.set(groupId, new Set());
      activeMembershipsByGroup.get(groupId).add(membership.userId.toString());
    });
  const settlementGroupIds = [...activeMembershipsByGroup.entries()]
    .filter(([, memberIds]) => memberIds.has(userId.toString()) && memberIds.has(friendId.toString()))
    .map(([groupId]) => groupId);
  const groupIds = [...new Set([
    ...sharedGroupIds,
    ...settlements.map((settlement) => settlement.groupId.toString()),
  ])];

  const [groups, expenses] = await Promise.all([
    groupIds.length
      ? Group.find({ _id: { $in: groupIds } }).select("name description currency icon").lean()
      : [],
    groupIds.length
      ? Expense.find({
          groupId: { $in: groupIds },
          status: "active",
          $and: [
            { "participants.userId": userId },
            { "participants.userId": friendId },
          ],
        })
          .populate("paidBy", "name")
          .sort({ expenseDate: -1, createdAt: -1 })
          .lean()
      : [],
  ]);

  return buildFriendBalance({ userId, friend, groups, expenses, settlements, settlementGroupIds });
};

const getFriendBalance = async (userId, friendshipId) => {
  const friendship = await Friend.findOne({
    _id: friendshipId,
    status: "accepted",
    $or: [{ requester: userId }, { recipient: userId }],
  })
    .populate("requester", "name handle avatarEmoji avatarUrl createdAt")
    .populate("recipient", "name handle avatarEmoji avatarUrl createdAt")
    .lean();

  if (!friendship) throw new AppError("Friend not found", 404, "FRIEND_NOT_FOUND");
  return buildFriendBalanceForFriendship(userId, friendship);
};

const DEFAULT_FRIEND_RULES = {
  protocol: "remove",
  switches: { preserve: true, notifyAdmin: false, autoDecline: true },
  reason: "No longer sharing expenses or plans",
};

const serializeFriendRules = (rules) => ({
  protocol: rules.protocol,
  switches: {
    preserve: rules.preservePastNames,
    notifyAdmin: rules.notifyGroupAdmin,
    autoDecline: rules.autoDeclineInvitations,
  },
  reason: rules.reason,
  savedAt: rules.updatedAt || null,
});

const findAcceptedFriendship = async (userId, friendshipId) => {
  const friendship = await Friend.findOne({
    _id: friendshipId,
    status: "accepted",
    $or: [{ requester: userId }, { recipient: userId }],
  })
    .select("_id")
    .lean();
  if (!friendship) throw new AppError("Friend not found", 404, "FRIEND_NOT_FOUND");
  return friendship;
};

const getFriendRules = async (userId, friendshipId) => {
  const friendship = await findAcceptedFriendship(userId, friendshipId);
  const rules = await FriendRule.findOne({ friendshipId: friendship._id, userId }).lean();
  return rules ? serializeFriendRules(rules) : { ...DEFAULT_FRIEND_RULES, savedAt: null };
};

const saveFriendRules = async (userId, friendshipId, { protocol, switches, reason }) => {
  const friendship = await findAcceptedFriendship(userId, friendshipId);
  const rules = await FriendRule.findOneAndUpdate(
    { friendshipId: friendship._id, userId },
    {
      $set: {
        protocol,
        preservePastNames: switches.preserve,
        notifyGroupAdmin: switches.notifyAdmin,
        autoDeclineInvitations: switches.autoDecline,
        reason,
      },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).lean();
  return serializeFriendRules(rules);
};

const serializeFriendDispute = (dispute) => {
  const serializePerson = (person) =>
    person ? { id: person._id.toString(), name: person.name, handle: person.handle } : null;
  return {
    id: dispute._id.toString(),
    title: dispute.title,
    description: dispute.description,
    status: dispute.status,
    createdAt: dispute.createdAt,
    resolvedAt: dispute.resolvedAt || null,
    createdBy: serializePerson(dispute.createdBy),
    resolvedBy: serializePerson(dispute.resolvedBy),
  };
};

const listFriendDisputes = async (userId, friendshipId) => {
  const friendship = await findAcceptedFriendship(userId, friendshipId);
  const disputes = await FriendDispute.find({ friendshipId: friendship._id })
    .sort({ createdAt: -1 })
    .populate("createdBy", "name handle")
    .populate("resolvedBy", "name handle")
    .lean();
  return disputes.map(serializeFriendDispute);
};

const createFriendDispute = async (userId, friendshipId, { title, description }) => {
  const friendship = await findAcceptedFriendship(userId, friendshipId);
  const created = await FriendDispute.create({
    friendshipId: friendship._id,
    createdBy: userId,
    title,
    description,
  });
  const dispute = await FriendDispute.findById(created._id)
    .populate("createdBy", "name handle")
    .populate("resolvedBy", "name handle")
    .lean();
  return serializeFriendDispute(dispute);
};

const resolveFriendDispute = async (userId, friendshipId, disputeId) => {
  const friendship = await findAcceptedFriendship(userId, friendshipId);
  const dispute = await FriendDispute.findOneAndUpdate(
    { _id: disputeId, friendshipId: friendship._id, status: "open" },
    { $set: { status: "resolved", resolvedBy: userId, resolvedAt: new Date() } },
    { new: true, runValidators: true },
  )
    .populate("createdBy", "name handle")
    .populate("resolvedBy", "name handle")
    .lean();
  if (dispute) return serializeFriendDispute(dispute);

  const exists = await FriendDispute.exists({ _id: disputeId, friendshipId: friendship._id });
  if (!exists) throw new AppError("Dispute not found", 404, "DISPUTE_NOT_FOUND");
  throw new AppError("Dispute is already resolved", 409, "DISPUTE_ALREADY_RESOLVED");
};

const listAffinity = async (userId) => {
  const myFriendships = await Friend.find({
    status: "accepted",
    $or: [{ requester: userId }, { recipient: userId }],
  }).lean();

  const myFriendIds = new Set();
  myFriendships.forEach((f) => {
    const other =
      f.requester.toString() === userId.toString() ? f.recipient : f.requester;
    myFriendIds.add(other.toString());
  });

  const mutualCount = {};
  const candidateInfo = {};
  const friendIds = [...myFriendIds];
  if (!friendIds.length) return [];

  const fofs = await Friend.find({
      status: "accepted",
      $or: [{ requester: { $in: friendIds } }, { recipient: { $in: friendIds } }],
    })
      .populate("requester", "name email avatarEmoji handle")
      .populate("recipient", "name email avatarEmoji handle")
      .lean();

  fofs.forEach((f) => {
    const requesterId = f.requester._id.toString();
    const recipientId = f.recipient._id.toString();
    const friendId = myFriendIds.has(requesterId)
      ? requesterId
      : myFriendIds.has(recipientId)
        ? recipientId
        : null;
    if (!friendId) return;
    const other = requesterId === friendId ? f.recipient : f.requester;
    const oid = other._id.toString();
    if (oid === userId.toString() || myFriendIds.has(oid)) return;
    mutualCount[oid] = (mutualCount[oid] || 0) + 1;
    if (!candidateInfo[oid]) {
      candidateInfo[oid] = {
        id: oid,
        name: other.name,
        email: other.email,
        avatarEmoji: other.avatarEmoji,
        handle: other.handle,
      };
    }
  });

  return Object.entries(mutualCount)
    .map(([id, count]) => ({
      id,
      mutuals: count,
      friend: candidateInfo[id],
    }))
    .sort(
      (a, b) =>
        b.mutuals - a.mutuals || a.friend.name.localeCompare(b.friend.name),
    );
};

module.exports = {
  sendRequest,
  listFriends,
  listRequests,
  listAffinity,
  acceptRequest,
  rejectRequest,
  removeFriend,
  getFriend,
  getFriendBalance,
  getFriendRules,
  saveFriendRules,
  listFriendDisputes,
  createFriendDispute,
  resolveFriendDispute,
};

