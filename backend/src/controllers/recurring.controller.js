const recurringService = require("../services/recurring.service");

const list = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: { rules: await recurringService.listRecurring(req.user._id) } });
  } catch (error) { next(error); }
};

const create = async (req, res, next) => {
  try {
    res.status(201).json({ status: "success", data: { rule: await recurringService.createRecurring(req.user._id, req.body) } });
  } catch (error) { next(error); }
};

const update = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: { rule: await recurringService.updateRecurring(req.user._id, req.params.id, req.body) } });
  } catch (error) { next(error); }
};

const remove = async (req, res, next) => {
  try {
    const result = await recurringService.deleteRecurring(req.user._id, req.params.id);
    res.status(200).json({ status: "success", data: result });
  } catch (error) { next(error); }
};

const run = async (req, res, next) => {
  try {
    const expense = await recurringService.runRecurring(req.user._id, req.params.id);
    res.status(201).json({ status: "success", data: { expense } });
  } catch (error) { next(error); }
};

module.exports = { list, create, update, remove, run };
