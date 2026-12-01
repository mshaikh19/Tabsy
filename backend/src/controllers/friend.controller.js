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
  listAffinity,
};

