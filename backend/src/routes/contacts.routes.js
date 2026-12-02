const express = require("express");
const router = express.Router();
const googleContactController = require("../controllers/googleContactController");
const contactController = require("../controllers/contactController");
const authenticate = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { z } = require("zod");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");

const matchContactsSchema = {
  body: z.object({
    contacts: z.array(
      z.object({
        name: z.string().optional(),
        emails: z.array(z.string().email()).optional(),
        phones: z.array(z.string()).optional(),
        source: z.enum(["icloud", "google", "manual", "csv"]).optional(),
      })
    ).min(1, "At least one contact required"),
  }),
};

const inviteSchema = {
  body: z.object({
    contactIds: z.array(objectId).min(1, "At least one contact ID required"),
    method: z.enum(["email", "sms", "link"]).optional(),
    message: z.string().optional(),
  }),
};

const saveContactSchema = {
  body: z.object({
    name: z.string().min(1, "Name is required").max(100),
    email: z.string().email("Valid email required").optional().nullable(),
    phone: z.string().optional().nullable(),
  }).refine((d) => d.email || d.phone, { message: "Email or phone is required" }),
};

const bulkSaveSchema = {
  body: z.object({
    contacts: z.array(
      z.object({
        name: z.string().min(1, "Name is required").max(100),
        email: z.string().email("Valid email required").optional().nullable(),
        phone: z.string().optional().nullable(),
        source: z.enum(["icloud", "google", "manual", "csv"]).optional(),
      })
    ).min(1, "At least one contact required"),
  }),
};

router.use(authenticate);

router.get("/google/auth", googleContactController.googleAuth);
router.get("/google/callback", googleContactController.googleCallback);
router.get("/google/list", googleContactController.googleList);
router.post("/google/disconnect", googleContactController.googleDisconnect);
router.get("/google/status", googleContactController.googleStatus);

router.post("/match", validate(matchContactsSchema), contactController.matchContacts);
router.post("/invite", validate(inviteSchema), contactController.inviteContacts);
router.post("/manual", validate(saveContactSchema), contactController.saveManualContact);
router.post("/bulk", validate(bulkSaveSchema), contactController.bulkSaveContacts);
router.get("/", contactController.listContacts);
router.get("/stats", contactController.getContactStats);

module.exports = router;