const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/category.controller");
const authenticate = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const {
  createCategorySchema,
  updateCategorySchema,
  categorySettingsQuerySchema,
  upsertCategoryBudgetSchema,
  deleteCategoryBudgetSchema,
  upsertCategorySplitRuleSchema,
  createMerchantCategoryRuleSchema,
  merchantRuleIdParamsSchema,
} = require("../validators/category.validator");

// All category routes require authentication
router.use(authenticate);

router.get("/", categoryController.getCategories);
router.get("/settings", validate(categorySettingsQuerySchema), categoryController.getSettings);
router.put("/budgets/:categoryId", validate(upsertCategoryBudgetSchema), categoryController.upsertBudget);
router.delete("/budgets/:categoryId", validate(deleteCategoryBudgetSchema), categoryController.deleteBudget);
router.put("/split-rules/:categoryId", validate(upsertCategorySplitRuleSchema), categoryController.upsertSplitRule);
router.post("/merchant-rules", validate(createMerchantCategoryRuleSchema), categoryController.createMerchantRule);
router.delete("/merchant-rules/:ruleId", validate(merchantRuleIdParamsSchema), categoryController.deleteMerchantRule);
router.post("/", validate(createCategorySchema), categoryController.createCategory);
router.put("/:id", validate(updateCategorySchema), categoryController.updateCategory);

module.exports = router;
