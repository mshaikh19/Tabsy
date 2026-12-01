const Contact = require("../models/Contact");
const User = require("../models/User");
const mongoose = require("mongoose");
const { AppError } = require("../middleware/error.middleware");

const getInitials = (name) => {
  return (name || "?")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

const getAvatarColor = (name) => {
  const colors = [
    "bg-primary-fixed text-on-primary-fixed",
    "bg-secondary-fixed text-on-secondary-fixed",
    "bg-tertiary-fixed text-on-tertiary-fixed",
    "bg-surface-dim text-on-surface",
  ];
  let hash = 0;
  for (let i = 0; i < (name?.length || 0); i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

const listContacts = async (userId, { source, isActiveOnTabsy, limit = 50, skip = 0 } = {}) => {
  const query = { userId };
  if (source) query.source = source;
  if (typeof isActiveOnTabsy === "boolean") query.isActiveOnTabsy = isActiveOnTabsy;

  const contacts = await Contact.find(query)
    .sort({ lastSyncedAt: -1, name: 1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const total = await Contact.countDocuments(query);

  return { contacts, total };
};

const getContactStats = async (userId) => {
  const total = await Contact.countDocuments({ userId });
  const activeOnTabsy = await Contact.countDocuments({ userId, isActiveOnTabsy: true });
  const bySource = await Contact.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: "$source", count: { $sum: 1 } } },
  ]);

  const lastSync = await Contact.findOne({ userId }).sort({ lastSyncedAt: -1 }).select("lastSyncedAt").lean();

  return {
    total,
    activeOnTabsy,
    bySource: bySource.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
    lastSyncedAt: lastSync?.lastSyncedAt || null,
  };
};

const syncContacts = async (userId, contactsData) => {
  if (!Array.isArray(contactsData) || contactsData.length === 0) {
    throw new AppError("Contacts data is required", 400, "INVALID_DATA");
  }

  const results = { created: 0, updated: 0, errors: [] };

  for (const contact of contactsData) {
    try {
      if (!contact.name || (!contact.email && !contact.phone)) {
        results.errors.push({ contact, error: "Name and email/phone required" });
        continue;
      }

      const query = { userId };
      if (contact.email) query.email = contact.email.toLowerCase().trim();
      else if (contact.phone) query.phone = contact.phone.trim();

      const initials = getInitials(contact.name);
      const avatarColor = getAvatarColor(contact.name);

      // Check if user exists on Tabsy
      let tabsyUserId = null;
      let isActiveOnTabsy = false;
      if (contact.email) {
        const user = await User.findOne({ email: contact.email.toLowerCase().trim() }).select("_id").lean();
        if (user) {
          tabsyUserId = user._id;
          isActiveOnTabsy = true;
        }
      }

      const updateData = {
        name: contact.name.trim(),
        email: contact.email?.toLowerCase().trim() || null,
        phone: contact.phone?.trim() || null,
        source: contact.source || "manual",
        initials,
        avatarColor,
        isActiveOnTabsy,
        tabsyUserId,
        lastSyncedAt: new Date(),
      };

      const result = await Contact.findOneAndUpdate(query, updateData, { upsert: true, new: true });

      if (result.isNew) results.created++;
      else results.updated++;
    } catch (err) {
      results.errors.push({ contact, error: err.message });
    }
  }

  return results;
};

const inviteContact = async (userId, contactId, { method, message } = {}) => {
  const contact = await Contact.findOne({ _id: contactId, userId });
  if (!contact) throw new AppError("Contact not found", 404, "NOT_FOUND");

  // In a real app, this would send an actual invite via email/SMS
  // For now, we'll just return success
  return {
    success: true,
    method: method || "email",
    contactId: contact._id,
    contactName: contact.name,
  };
};

const bulkInviteContacts = async (userId, contactIds, { method, message } = {}) => {
  const contacts = await Contact.find({ _id: { $in: contactIds }, userId });
  if (!contacts.length) throw new AppError("No valid contacts found", 404, "NOT_FOUND");

  const results = [];
  for (const contact of contacts) {
    results.push({
      contactId: contact._id,
      contactName: contact.name,
      success: true,
      method: method || "email",
    });
  }

  return { sent: results.length, results };
};

const deleteContact = async (userId, contactId) => {
  const contact = await Contact.findOneAndDelete({ _id: contactId, userId });
  if (!contact) throw new AppError("Contact not found", 404, "NOT_FOUND");
  return { success: true };
};

module.exports = {
  listContacts,
  getContactStats,
  syncContacts,
  inviteContact,
  bulkInviteContacts,
  deleteContact,
};