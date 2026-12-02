const categoryService = require("../services/category.service");

const getCategories = async (req, res, next) => {
  try {
    const includeArchived = req.query.includeArchived === "true";
    const categories = await categoryService.getCategories(req.user._id, includeArchived);

    res.status(200).json({
      status: "success",
      results: categories.length,
      data: {
        categories,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const category = await categoryService.createCategory(req.user._id, req.body);

    res.status(201).json({
      status: "success",
      data: {
        category,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getSettings = async (req, res, next) => {
  try {
    const settings = await categoryService.getCategorySettings(
      req.user._id,
      req.query.month,
      req.query.currency,
    );
    res.status(200).json({ status: "success", data: settings });
  } catch (error) {
    next(error);
  }
};

const upsertBudget = async (req, res, next) => {
  try {
    const budget = await categoryService.upsertCategoryBudget(
      req.user._id,
      req.params.categoryId,
      req.body,
    );
    res.status(200).json({ status: "success", data: { budget } });
  } catch (error) {
    next(error);
  }
};

const deleteBudget = async (req, res, next) => {
  try {
    await categoryService.deleteCategoryBudget(
      req.user._id,
      req.params.categoryId,
      req.query.month,
    );
    res.status(200).json({ status: "success", message: "Budget removed" });
  } catch (error) {
    next(error);
  }
};

const upsertSplitRule = async (req, res, next) => {
  try {
    const splitRule = await categoryService.upsertCategorySplitRule(
      req.user._id,
      req.params.categoryId,
      req.body,
    );
    res.status(200).json({ status: "success", data: { splitRule } });
  } catch (error) {
    next(error);
  }
};

const createMerchantRule = async (req, res, next) => {
  try {
    const merchantRule = await categoryService.createMerchantCategoryRule(
      req.user._id,
      req.body,
    );
    res.status(201).json({ status: "success", data: { merchantRule } });
  } catch (error) {
    next(error);
  }
};

const deleteMerchantRule = async (req, res, next) => {
  try {
    await categoryService.deleteMerchantCategoryRule(req.user._id, req.params.ruleId);
    res.status(200).json({ status: "success", message: "Merchant rule removed" });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await categoryService.updateCategory(
      req.user._id,
      req.params.id,
      req.body,
    );

    res.status(200).json({
      status: "success",
      data: {
        category,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  getSettings,
  upsertBudget,
  deleteBudget,
  upsertSplitRule,
  createMerchantRule,
  deleteMerchantRule,
};
