const paymentMethodService = require("../services/paymentMethod.service");

const list = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: { methods: await paymentMethodService.list(req.user._id) } });
  } catch (error) { next(error); }
};

const create = async (req, res, next) => {
  try {
    res.status(201).json({ status: "success", data: { method: await paymentMethodService.create(req.user._id, req.body) } });
  } catch (error) { next(error); }
};

const update = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: { method: await paymentMethodService.update(req.user._id, req.params.id, req.body) } });
  } catch (error) { next(error); }
};

const remove = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: await paymentMethodService.remove(req.user._id, req.params.id) });
  } catch (error) { next(error); }
};

module.exports = { list, create, update, remove };