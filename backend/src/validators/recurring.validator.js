const { z } = require("zod");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");

const participantSchema = z.object({
  userId: objectId,
  weight: z.number().min(0).optional(),
  amount: z.number().min(0).optional(),
  percent: z.number().min(0).max(100).optional(),
});

const createRecurringSchema = {
  body: z.object({
    groupId: objectId,
    title: z.string().min(1).max(200),
    merchant: z.string().max(200).optional(),
    amount: z.number().int().positive(),
    currency: z.string().length(3).optional(),
    category: z.string().max(60).optional(),
    paidBy: objectId.optional(),
    splitMode: z.enum(["equal", "weighted", "itemized", "percentage"]).optional(),
    participants: z.array(participantSchema).min(1),
    frequency: z.enum(["weekly", "monthly", "yearly"]),
    nextRunDate: z.string().optional(),
    endDate: z.string().nullable().optional(),
  }),
};

const updateRecurringSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    title: z.string().min(1).max(200).optional(),
    merchant: z.string().max(200).optional(),
    amount: z.number().int().positive().optional(),
    currency: z.string().length(3).optional(),
    category: z.string().max(60).optional(),
    paidBy: objectId.optional(),
    splitMode: z.enum(["equal", "weighted", "itemized", "percentage"]).optional(),
    participants: z.array(participantSchema).min(1).optional(),
    frequency: z.enum(["weekly", "monthly", "yearly"]).optional(),
    nextRunDate: z.string().optional(),
    endDate: z.string().nullable().optional(),
    isActive: z.boolean().optional(),
    guardrails: z.object({
      surgePercent: z.number().min(0).max(100).optional(),
      freezeAmount: z.number().min(0).optional(),
    }).optional(),
  }),
};

const recurringParamsSchema = {
  params: z.object({ id: objectId }),
};

module.exports = {
  createRecurringSchema,
  updateRecurringSchema,
  recurringParamsSchema,
};
