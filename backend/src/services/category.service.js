const Category = require("../models/Category");
const Budget = require("../models/Budget");
const CategorySplitRule = require("../models/CategorySplitRule");
const MerchantCategoryRule = require("../models/MerchantCategoryRule");
const { AppError } = require("../middleware/error.middleware");

const getCategories = async (userId, includeArchived = false) => {
  const query = {
    $or: [{ userId }, { userId: null }],
  };

  if (!includeArchived) {
    query.isArchived = { $ne: true };
  }

  // Sort default categories first, then user categories alphabetically
  return Category.find(query).sort({ isDefault: -1, name: 1 });
};

const createCategory = async (userId, { name, color, icon }) => {
  // Check if category already exists for user (case insensitive)
  const existing = await Category.findOne({
    $or: [{ userId }, { userId: null }],
    name: { $regex: new RegExp(`^${name}$`, "i") },
    isArchived: false,
  });

  if (existing) {
    throw new AppError(`Category '${name}' already exists`, 409, "CATEGORY_EXISTS");
  }

  const category = new Category({
    userId,
    name,
    color: color || "#6366F1",
    icon: icon || "tag",
    isDefault: false,
    isArchived: false,
  });

  return category.save();
};

const getAccessibleCategory = async (userId, categoryId) => {
  const category = await Category.findOne({
    _id: categoryId,
    isArchived: { $ne: true },
    $or: [{ userId }, { userId: null }],
  });
  if (!category) {
    throw new AppError("Category not found", 404, "CATEGORY_NOT_FOUND");
  }
  return category;
};

const getCategorySettings = async (userId, month, currency) => {
  const [budgets, splitRules, merchantRules] = await Promise.all([
    Budget.find({ userId, month, currency, categoryId: { $ne: null } }).populate("categoryId", "name color icon").lean(),
    CategorySplitRule.find({ userId }).populate("categoryId", "name color icon").lean(),
    MerchantCategoryRule.find({ userId }).populate("categoryId", "name color icon").sort({ createdAt: -1 }).lean(),
  ]);
  return { budgets, splitRules, merchantRules };
};

const upsertCategoryBudget = async (userId, categoryId, data) => {
  await getAccessibleCategory(userId, categoryId);
  return Budget.findOneAndUpdate(
    { userId, categoryId, month: data.month },
    { $set: { limit: data.limit, currency: data.currency } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).populate("categoryId", "name color icon");
};

const deleteCategoryBudget = async (userId, categoryId, month) => {
  await getAccessibleCategory(userId, categoryId);
  await Budget.findOneAndDelete({ userId, categoryId, month });
};

const upsertCategorySplitRule = async (userId, categoryId, data) => {
  await getAccessibleCategory(userId, categoryId);
  return CategorySplitRule.findOneAndUpdate(
    { userId, categoryId },
    { $set: data },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).populate("categoryId", "name color icon");
};

const createMerchantCategoryRule = async (userId, { keyword, categoryId }) => {
  await getAccessibleCategory(userId, categoryId);
  const normalizedKeyword = keyword.trim().toLowerCase();
  const existing = await MerchantCategoryRule.findOne({ userId, normalizedKeyword }).lean();
  if (existing) {
    throw new AppError("A merchant rule already uses this keyword", 409, "MERCHANT_RULE_EXISTS");
  }
  try {
    const rule = await MerchantCategoryRule.create({
      userId,
      keyword: keyword.trim(),
      normalizedKeyword,
      categoryId,
    });
    return rule.populate("categoryId", "name color icon");
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError("A merchant rule already uses this keyword", 409, "MERCHANT_RULE_EXISTS");
    }
    throw error;
  }
};

const deleteMerchantCategoryRule = async (userId, ruleId) => {
  const rule = await MerchantCategoryRule.findOneAndDelete({ _id: ruleId, userId });
  if (!rule) {
    throw new AppError("Merchant rule not found", 404, "MERCHANT_RULE_NOT_FOUND");
  }
};

const matchMerchantCategoryRule = async (userId, merchant) => {
  const normalizedMerchant = String(merchant || "").trim().toLowerCase();
  if (!normalizedMerchant) return null;
  const rules = await MerchantCategoryRule.find({ userId })
    .populate("categoryId", "name color icon")
    .lean();
  return rules
    .sort((a, b) => b.normalizedKeyword.length - a.normalizedKeyword.length)
    .find((rule) => normalizedMerchant.includes(rule.normalizedKeyword)) || null;
};

const getCategorySplitRule = async (userId, categoryName) => {
  if (!categoryName) return null;
  const category = await Category.findOne({
    name: categoryName,
    isArchived: { $ne: true },
    $or: [{ userId }, { userId: null }],
  }).select("_id").lean();
  if (!category) return null;
  return CategorySplitRule.findOne({ userId, categoryId: category._id }).lean();
};

const updateCategory = async (userId, categoryId, updateData) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    throw new AppError("Category not found", 404, "CATEGORY_NOT_FOUND");
  }

  // Cannot modify system default categories
  if (category.isDefault || !category.userId) {
    throw new AppError("Default categories cannot be modified or archived", 403, "FORBIDDEN");
  }

  // Ensure category belongs to requesting user
  if (category.userId.toString() !== userId.toString()) {
    throw new AppError("You do not have permission to modify this category", 403, "FORBIDDEN");
  }

  if (updateData.name && updateData.name !== category.name) {
    const existing = await Category.findOne({
      _id: { $ne: categoryId },
      $or: [{ userId }, { userId: null }],
      name: { $regex: new RegExp(`^${updateData.name}$`, "i") },
      isArchived: false,
    });

    if (existing) {
      throw new AppError(`Category '${updateData.name}' already exists`, 409, "CATEGORY_EXISTS");
    }
    category.name = updateData.name;
  }

  if (updateData.color !== undefined) category.color = updateData.color;
  if (updateData.icon !== undefined) category.icon = updateData.icon;
  if (updateData.isArchived !== undefined) category.isArchived = updateData.isArchived;

  return category.save();
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  getCategorySettings,
  upsertCategoryBudget,
  deleteCategoryBudget,
  upsertCategorySplitRule,
  createMerchantCategoryRule,
  deleteMerchantCategoryRule,
  matchMerchantCategoryRule,
  getCategorySplitRule,
};
