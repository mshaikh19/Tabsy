const friendService = require("../services/friend.service");

const listFriends = async (req, res, next) => {
  try {
    const friends = await friendService.listFriends(req.user._id);
    res.status(200).json({ status: "success", results: friends.length, data: { friends } });
  } catch (error) {
    next(error);
  }
};

const listRequests = async (req, res, next) => {
  try {
    const requests = await friendService.listRequests(req.user._id);
    res.status(200).json({ status: "success", data: requests });
  } catch (error) {
    next(error);
  }
};

const sendRequest = async (req, res, next) => {
  try {
    const friendship = await friendService.sendRequest(req.user._id, req.body);
    res.status(201).json({ status: "success", data: { friendship } });
  } catch (error) {
    next(error);
  }
};

const acceptRequest = async (req, res, next) => {
  try {
    const friendship = await friendService.acceptRequest(req.user._id, req.params.id);
    res.status(200).json({ status: "success", data: { friendship } });
  } catch (error) {
    next(error);
  }
};

const rejectRequest = async (req, res, next) => {
  try {
    const friendship = await friendService.rejectRequest(req.user._id, req.params.id);
    res.status(200).json({ status: "success", data: { friendship } });
  } catch (error) {
    next(error);
  }
};

const removeFriend = async (req, res, next) => {
  try {
    const result = await friendService.removeFriend(req.user._id, req.params.id);
    res.status(200).json({ status: "success", data: result });
  } catch (error) {
    next(error);
  }
};

const getFriend = async (req, res, next) => {
  try {
    const friend = await friendService.getFriend(req.user._id, req.params.id);
    res.status(200).json({ status: "success", data: { friend } });
  } catch (error) {
    next(error);
  }
};

const getFriendBalance = async (req, res, next) => {
  try {
    const balance = await friendService.getFriendBalance(req.user._id, req.params.id);
    res.status(200).json({ status: "success", data: balance });
  } catch (error) {
    next(error);
  }
};

const getFriendRules = async (req, res, next) => {
  try {
    const rules = await friendService.getFriendRules(req.user._id, req.params.id);
    res.status(200).json({ status: "success", data: { rules } });
  } catch (error) {
    next(error);
  }
};

const saveFriendRules = async (req, res, next) => {
  try {
    const rules = await friendService.saveFriendRules(req.user._id, req.params.id, req.body);
    res.status(200).json({ status: "success", data: { rules } });
  } catch (error) {
    next(error);
  }
};

const listFriendDisputes = async (req, res, next) => {
  try {
    const disputes = await friendService.listFriendDisputes(req.user._id, req.params.id);
    res.status(200).json({ status: "success", results: disputes.length, data: { disputes } });
  } catch (error) {
    next(error);
  }
};

const createFriendDispute = async (req, res, next) => {
  try {
    const dispute = await friendService.createFriendDispute(req.user._id, req.params.id, req.body);
    res.status(201).json({ status: "success", data: { dispute } });
  } catch (error) {
    next(error);
  }
};

const resolveFriendDispute = async (req, res, next) => {
  try {
    const dispute = await friendService.resolveFriendDispute(
      req.user._id,
      req.params.id,
      req.params.disputeId,
    );
    res.status(200).json({ status: "success", data: { dispute } });
  } catch (error) {
    next(error);
  }
};

const listAffinity = async (req, res, next) => {
  try {
    const affinity = await friendService.listAffinity(req.user._id);
    res.status(200).json({ status: "success", results: affinity.length, data: { affinity } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listFriends,
  listRequests,
  sendRequest,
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
  listAffinity,
};

