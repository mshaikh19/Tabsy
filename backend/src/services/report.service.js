const Report = require("../models/Report");

const createReport = async (userId, data) => {
  return Report.create({
    reporter: userId,
    accused: data.accused || null,
    groupId: data.groupId || null,
    title: data.title,
    description: data.description,
    category: data.category || "other",
    status: "open",
  });
};

const listMyReports = async (userId) => {
  return Report.find({ reporter: userId })
    .sort({ createdAt: -1 })
    .populate("accused", "name handle")
    .populate("groupId", "name")
    .lean();
};

module.exports = { createReport, listMyReports };