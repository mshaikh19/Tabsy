const { z } = require("zod");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");

const createReportSchema = {
  body: z.object({
    title: z.string().min(1, "Title is required").max(120),
    description: z.string().min(1, "Description is required").max(2000),
    category: z.enum(["split", "conduct", "fraud", "receipt", "support", "other"]).optional(),
    accused: objectId.optional().nullable(),
    groupId: objectId.optional().nullable(),
  }),
};

module.exports = { createReportSchema };