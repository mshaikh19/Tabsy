const libphonenumber = require("libphonenumber-js");
const User = require("../models/User");
const Contact = require("../models/Contact");
const { AppError } = require("../middleware/error.middleware");

const normalizePhone = (phone) => {
  try {
    const parsed = libphonenumber.parsePhoneNumber(phone);
    return parsed ? parsed.format("E.164") : null;
  } catch {
    return null;
  }
};

const normalizeEmail = (email) => {
  return email?.toLowerCase().trim() || null;
};

const matchContacts = async (req, res, next) => {
  try {
    const { contacts } = req.body;

    if (!Array.isArray(contacts) || contacts.length === 0) {
      throw new AppError("Contacts array is required", 400, "INVALID_DATA");
    }

    const emailMap = new Map();
    const phoneMap = new Map();

    const validContacts = contacts
      .map((c, idx) => {
        const normalizedEmails = (c.emails || (c.email ? [c.email] : []))
          .map(normalizeEmail)
          .filter(Boolean);
        const normalizedPhones = (c.phones || (c.phone ? [c.phone] : []))
          .map(normalizePhone)
          .filter(Boolean);

        if (normalizedEmails.length === 0 && normalizedPhones.length === 0) {
          return null;
        }

        normalizedEmails.forEach((email) => {
          if (!emailMap.has(email)) emailMap.set(email, []);
          emailMap.get(email).push(idx);
        });

        normalizedPhones.forEach((phone) => {
          if (!phoneMap.has(phone)) phoneMap.set(phone, []);
          phoneMap.get(phone).push(idx);
        });

        return {
          originalIndex: idx,
          name: c.name?.trim() || "Unknown",
          emails: normalizedEmails,
          phones: normalizedPhones,
          source: ["icloud", "google", "manual", "csv"].includes(c.source) ? c.source : "manual",
        };
      })
      .filter(Boolean);

    const emailQueries = Array.from(emailMap.keys());
    const phoneQueries = Array.from(phoneMap.keys());

    const [usersByEmail, usersByPhone] = await Promise.all([
      emailQueries.length > 0
        ? User.find({ email: { $in: emailQueries } }).select("_id name email handle avatarEmoji").lean()
        : [],
      phoneQueries.length > 0
        ? User.find({ phone: { $in: phoneQueries } }).select("_id name email handle avatarEmoji").lean()
        : [],
    ]);

    const userByEmail = new Map();
    usersByEmail.forEach((u) => userByEmail.set(u.email, u));

    const userByPhone = new Map();
    usersByPhone.forEach((u) => userByPhone.set(u.phone, u));

    const results = await Promise.all(validContacts.map(async (contact) => {
      let matchedUser = null;
      let matchType = null;

      for (const email of contact.emails) {
        if (userByEmail.has(email)) {
          matchedUser = userByEmail.get(email);
          matchType = "email";
          break;
        }
      }

      if (!matchedUser) {
        for (const phone of contact.phones) {
          if (userByPhone.has(phone)) {
            matchedUser = userByPhone.get(phone);
            matchType = "phone";
            break;
          }
        }
      }

      let persistedContact = null;
      const query = { userId: req.user._id };
      if (contact.emails[0]) query.email = contact.emails[0];
      else if (contact.phones[0]) query.phone = contact.phones[0];

      if (query.email || query.phone) {
        persistedContact = await Contact.findOneAndUpdate(
          query,
          {
            name: contact.name,
            email: contact.emails[0] || null,
            phone: contact.phones[0] || null,
            source: contact.source,
            isActiveOnTabsy: Boolean(matchedUser),
            tabsyUserId: matchedUser?._id || null,
            lastSyncedAt: new Date(),
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        );
      }

      return {
        contact: {
          _id: persistedContact?._id?.toString(),
          name: contact.name,
          emails: contact.emails,
          phones: contact.phones,
        },
        status: matchedUser ? "registered" : "not_registered",
        matchedUser: matchedUser
          ? {
              id: matchedUser._id.toString(),
              name: matchedUser.name,
              email: matchedUser.email,
              handle: matchedUser.handle,
              avatarEmoji: matchedUser.avatarEmoji,
            }
          : null,
        matchType,
      };
    }));

    const registered = results.filter((r) => r.status === "registered");
    const notRegistered = results.filter((r) => r.status === "not_registered");

    res.status(200).json({
      status: "success",
      data: {
        total: contacts.length,
        matched: registered.length,
        unmatched: notRegistered.length,
        results,
        registered,
        notRegistered,
      },
    });
  } catch (error) {
    next(error);
  }
};

const inviteContacts = async (req, res, next) => {
  try {
    const { contactIds, method = "email", message } = req.body;

    if (!Array.isArray(contactIds) || contactIds.length === 0) {
      throw new AppError("Contact IDs array is required", 400, "INVALID_DATA");
    }

    const results = [];
    for (const contactId of contactIds) {
      const contact = await Contact.findOne({ _id: contactId, userId: req.user._id });
      if (!contact) {
        results.push({ contactId, success: false, error: "Contact not found" });
        continue;
      }

      if (!contact.email && !contact.phone) {
        results.push({ contactId, success: false, error: "No email or phone to invite" });
        continue;
      }

      const inviteLink = `${process.env.FRONTEND_URL}/join?invite=${contact._id}&ref=${req.user._id}`;

      results.push({
        contactId: contact._id,
        contactName: contact.name,
        success: true,
        method,
        inviteLink,
      });
    }

    res.status(200).json({ status: "success", data: { results } });
  } catch (error) {
    next(error);
  }
};

const saveManualContact = async (req, res, next) => {
  try {
    const { name, email, phone } = req.body;

    if (!name?.trim()) {
      throw new AppError("Name is required", 400, "INVALID_DATA");
    }

    if (!email && !phone) {
      throw new AppError("Email or phone is required", 400, "INVALID_DATA");
    }

    const normalizedEmail = normalizeEmail(email);
    const normalizedPhone = normalizePhone(phone);

    if (email && !normalizedEmail) {
      throw new AppError("Invalid email format", 400, "INVALID_EMAIL");
    }
    if (phone && !normalizedPhone) {
      throw new AppError("Invalid phone format", 400, "INVALID_PHONE");
    }

    const query = { userId: req.user._id };
    if (normalizedEmail) query.email = normalizedEmail;
    else if (normalizedPhone) query.phone = normalizedPhone;

    let contact = await Contact.findOne(query);

    if (contact) {
      contact.name = name.trim();
      if (normalizedEmail) contact.email = normalizedEmail;
      if (normalizedPhone) contact.phone = normalizedPhone;
      contact.source = "manual";
      await contact.save();
    } else {
      contact = await Contact.create({
        userId: req.user._id,
        name: name.trim(),
        email: normalizedEmail,
        phone: normalizedPhone,
        source: "manual",
      });
    }

    res.status(201).json({ status: "success", data: { contact } });
  } catch (error) {
    next(error);
  }
};

const bulkSaveContacts = async (req, res, next) => {
  try {
    const { contacts } = req.body;

    if (!Array.isArray(contacts) || contacts.length === 0) {
      throw new AppError("Contacts array is required", 400, "INVALID_DATA");
    }

    const results = { created: 0, updated: 0, errors: [] };

    for (const contactData of contacts) {
      try {
        const { name, email, phone, source = "manual" } = contactData;

        if (!name?.trim()) {
          results.errors.push({ contact: contactData, error: "Name required" });
          continue;
        }

        const normalizedEmail = normalizeEmail(email);
        const normalizedPhone = normalizePhone(phone);

        if (!normalizedEmail && !normalizedPhone) {
          results.errors.push({ contact: contactData, error: "Email or phone required" });
          continue;
        }

        const query = { userId: req.user._id };
        if (normalizedEmail) query.email = normalizedEmail;
        else query.phone = normalizedPhone;

        const allowedSource = ["icloud", "google", "manual", "csv"].includes(source) ? source : "manual";
        const updateData = {
          name: name.trim(),
          email: normalizedEmail,
          phone: normalizedPhone,
          source: allowedSource,
        };

        const result = await Contact.findOneAndUpdate(query, updateData, { upsert: true, new: true });

        if (result.isNew) results.created++;
        else results.updated++;
      } catch (err) {
        results.errors.push({ contact: contactData, error: err.message });
      }
    }

    res.status(200).json({ status: "success", data: results });
  } catch (error) {
    next(error);
  }
};

const listContacts = async (req, res, next) => {
  try {
    const {
      search = "",
      source,
      active,
      page = 1,
      limit = 100,
    } = req.query;

    const filter = { userId: req.user._id };
    if (source) filter.source = source;
    if (active === "true") filter.isActiveOnTabsy = true;
    if (active === "false") filter.isActiveOnTabsy = false;
    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
        { phone: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(100, Math.max(1, Number(limit) || 100));
    const skip = (pageNumber - 1) * limitNumber;

    const [contacts, total] = await Promise.all([
      Contact.find(filter)
        .sort({ lastSyncedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),
      Contact.countDocuments(filter),
    ]);

    res.status(200).json({
      status: "success",
      data: {
        contacts,
        pagination: {
          total,
          page: pageNumber,
          limit: limitNumber,
          totalPages: Math.ceil(total / limitNumber) || 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getContactStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [total, activeOnTabsy, google, manual, icloud] = await Promise.all([
      Contact.countDocuments({ userId }),
      Contact.countDocuments({ userId, isActiveOnTabsy: true }),
      Contact.countDocuments({ userId, source: "google" }),
      Contact.countDocuments({ userId, source: "manual" }),
      Contact.countDocuments({ userId, source: "icloud" }),
    ]);

    res.status(200).json({
      status: "success",
      data: {
        total,
        activeOnTabsy,
        inactiveOnTabsy: total - activeOnTabsy,
        bySource: { google, manual, icloud },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  matchContacts,
  inviteContacts,
  saveManualContact,
  bulkSaveContacts,
  listContacts,
  getContactStats,
};