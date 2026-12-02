const { z } = require("zod");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");

const contactSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Valid email required").optional().nullable(),
  phone: z.string().optional().nullable(),
  source: z.enum(["icloud", "google", "manual", "csv"]).optional(),
}).refine((d) => d.email || d.phone, { message: "Email or phone is required" });

const syncContactsSchema = {
  body: z.object({
    contacts: z.array(contactSchema).min(1, "At least one contact required"),
  }),
};

const contactParamsSchema = {
  params: z.object({ id: objectId }),
};

const bulkInviteSchema = {
  body: z.object({
    contactIds: z.array(objectId).min(1, "At least one contact ID required"),
    method: z.enum(["email", "sms", "link"]).optional(),
    message: z.string().optional(),
  }),
};

const inviteSchema = {
  body: z.object({
    method: z.enum(["email", "sms", "link"]).optional(),
    message: z.string().optional(),
  }),
};

module.exports = {
  syncContactsSchema,
  contactParamsSchema,
  bulkInviteSchema,
  inviteSchema,
};