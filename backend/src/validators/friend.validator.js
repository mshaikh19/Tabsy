const { z } = require("zod");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");

const sendRequestSchema = {
  body: z.object({
    recipientId: objectId.optional(),
    email: z.string().email("Valid email required").optional(),
  }).refine((d) => d.recipientId || d.email, {
    message: "recipientId or email is required",
  }),
};

const friendParamsSchema = {
  params: z.object({ id: objectId }),
};

const friendRulesSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    protocol: z.enum(["remove", "block", "mute"]),
    switches: z.object({
      preserve: z.boolean(),
      notifyAdmin: z.boolean(),
      autoDecline: z.boolean(),
    }).strict(),
    reason: z.enum([
      "No longer sharing expenses or plans",
      "Leaving a shared group",
      "Inactive friend / cleaning up contacts",
      "Privacy preference",
      "Disputed ledger / unresolved split",
      "Other personal reason",
    ]),
  }).strict(),
};

const friendDisputeCreateSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().min(1).max(2000),
  }).strict(),
};

const friendDisputeParamsSchema = {
  params: z.object({ id: objectId, disputeId: objectId }),
};

module.exports = {
  sendRequestSchema,
  friendParamsSchema,
  friendRulesSchema,
  friendDisputeCreateSchema,
  friendDisputeParamsSchema,
};

