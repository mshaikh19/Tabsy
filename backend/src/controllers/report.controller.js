const reportService = require("../services/report.service");

const createReport = async (req, res, next) => {
  try {
    const report = await reportService.createReport(req.user._id, req.body);
    res.status(201).json({ status: "success", data: { report } });
  } catch (error) { next(error); }
};

const listMyReports = async (req, res, next) => {
  try {
    const reports = await reportService.listMyReports(req.user._id);
    res.status(200).json({ status: "success", data: { reports } });
  } catch (error) { next(error); }
};

module.exports = { createReport, listMyReports };