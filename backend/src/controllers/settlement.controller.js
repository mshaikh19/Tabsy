const settlementService = require("../services/settlement.service");
const { recordUserAudit } = require("../services/audit.service");

const listSettlements = async (req, res, next) => {
  try {
    const settlements = await settlementService.listSettlements(req.user._id, req.params.id);
    res.status(200).json({ status: "success", results: settlements.length, data: { settlements } });
  } catch (error) {
    next(error);
  }
};

const createSettlement = async (req, res, next) => {
  try {
    const settlement = await settlementService.createSettlement(req.user._id, req.params.id, req.body);
    await recordUserAudit(req, "SETTLEMENT_REQUESTED", { category: "Rail Dispatches", targetType: "Settlement", targetId: settlement?._id, targetName: req.params.id, rationale: "User requested a settlement." });
    res.status(201).json({ status: "success", data: { settlement } });
  } catch (error) {
    next(error);
  }
};

const updateSettlement = async (req, res, next) => {
  try {
    const settlement = await settlementService.updateSettlement(
      req.user._id,
      req.params.settlementId,
      req.body,
    );
    await recordUserAudit(req, "SETTLEMENT_UPDATED", { category: "Rail Dispatches", targetType: "Settlement", targetId: req.params.settlementId, rationale: "User updated a settlement." });
    res.status(200).json({ status: "success", data: { settlement } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listSettlements,
  createSettlement,
  updateSettlement,
};