const { z } = require("zod");

const createCategorySchema = {
  body: z.object({
    name: z.string().min(1, "Category name is required").max(50, "Max 50 characters").trim(),
    color: z.string().regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, "Valid hex color required").optional().default("#6366F1"),
    icon: z.string().max(30).optional().default("tag"),
  }),
};

const updateCategorySchema = {
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid Category ID format"),
  }),
  body: z.object({
    name: z.string().min(1, "Category name cannot be empty").max(50).trim().optional(),
    color: z.string().regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, "Valid hex color required").optional(),
    icon: z.string().max(30).optional(),
    isArchived: z.boolean().optional(),
  }),
};

const categorySettingsQuerySchema = {
  query: z.object({
    month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must be in YYYY-MM format"),
    currency: z.string().length(3).transform((value) => value.toUpperCase()),
  }),
};

const categoryIdParamsSchema = {
  params: z.object({
    categoryId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid Category ID format"),
  }),
};

const upsertCategoryBudgetSchema = {
  ...categoryIdParamsSchema,
  body: z.object({
    month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must be in YYYY-MM format"),
    currency: z.string().length(3).transform((value) => value.toUpperCase()),
    limit: z.number().int().positive("Budget must be greater than zero"),
  }),
};

const deleteCategoryBudgetSchema = {
  ...categoryIdParamsSchema,
  query: z.object({
    month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must be in YYYY-MM format"),
    currency: z.string().length(3).transform((value) => value.toUpperCase()),
  }),
};

const upsertCategorySplitRuleSchema = {
  ...categoryIdParamsSchema,
  body: z.object({
    splitMode: z.enum(["equal", "weighted", "itemized", "percentage"]),
    allowOptOut: z.boolean(),
  }),
};

const createMerchantCategoryRuleSchema = {
  body: z.object({
    keyword: z.string().trim().min(1).max(100),
    categoryId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid Category ID format"),
  }),
};

const merchantRuleIdParamsSchema = {
  params: z.object({
    ruleId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid rule ID format"),
  }),
};

module.exports = {
  createCategorySchema,
  updateCategorySchema,
  categorySettingsQuerySchema,
  upsertCategoryBudgetSchema,
  deleteCategoryBudgetSchema,
  upsertCategorySplitRuleSchema,
  createMerchantCategoryRuleSchema,
  merchantRuleIdParamsSchema,
};
