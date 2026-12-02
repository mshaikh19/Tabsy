const analyticsService = require("../services/analytics.service");

const getOverview = async (req, res, next) => {
  try {
    const overview = await analyticsService.getOverview(req.user._id, req.query);
    res.status(200).json({ status: "success", data: overview });
  } catch (error) {
    next(error);
  }
};

module.exports = { getOverview };
