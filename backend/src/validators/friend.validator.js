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

module.exports = { sendRequestSchema, friendParamsSchema };

