const mongoose = require("mongoose");
const User = require("../models/User");
const Friend = require("../models/Friend");
const { AppError } = require("../middleware/error.middleware");

const toId = (v) => (v && v._id ? v._id : v);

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
    return existing;
  }

  const friendship = await Friend.create({
    requester: requesterId,
    recipient: recipient._id,
    status: "pending",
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

  for (const friendId of myFriendIds) {
    const fofs = await Friend.find({
      status: "accepted",
      $or: [{ requester: friendId }, { recipient: friendId }],
    })
      .populate("requester", "name email avatarEmoji handle")
      .populate("recipient", "name email avatarEmoji handle")
      .lean();

    fofs.forEach((f) => {
      const other =
        f.requester._id.toString() === friendId.toString() ? f.recipient : f.requester;
      const oid = other._id.toString();
      if (oid === userId.toString()) return;
      if (myFriendIds.has(oid)) return;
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
  }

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
};

