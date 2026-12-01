const contactsService = require("../services/contacts.service");

const listContacts = async (req, res, next) => {
  try {
    const { source, isActiveOnTabsy, limit, skip } = req.query;
    const { contacts, total } = await contactsService.listContacts(req.user._id, {
      source,
      isActiveOnTabsy: isActiveOnTabsy === "true" ? true : isActiveOnTabsy === "false" ? false : undefined,
      limit: limit ? parseInt(limit) : 50,
      skip: skip ? parseInt(skip) : 0,
    });
    res.status(200).json({ status: "success", results: contacts.length, total, data: { contacts } });
  } catch (error) {
    next(error);
  }
};

const getContactStats = async (req, res, next) => {
  try {
    const stats = await contactsService.getContactStats(req.user._id);
    res.status(200).json({ status: "success", data: stats });
  } catch (error) {
    next(error);
  }
};

const syncContacts = async (req, res, next) => {
  try {
    const results = await contactsService.syncContacts(req.user._id, req.body.contacts);
    res.status(200).json({ status: "success", data: results });
  } catch (error) {
    next(error);
  }
};

const inviteContact = async (req, res, next) => {
  try {
    const result = await contactsService.inviteContact(req.user._id, req.params.id, req.body);
    res.status(200).json({ status: "success", data: result });
  } catch (error) {
    next(error);
  }
};

const bulkInviteContacts = async (req, res, next) => {
  try {
    const result = await contactsService.bulkInviteContacts(req.user._id, req.body.contactIds, req.body);
    res.status(200).json({ status: "success", data: result });
  } catch (error) {
    next(error);
  }
};

const deleteContact = async (req, res, next) => {
  try {
    const result = await contactsService.deleteContact(req.user._id, req.params.id);
    res.status(200).json({ status: "success", data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listContacts,
  getContactStats,
  syncContacts,
  inviteContact,
  bulkInviteContacts,
  deleteContact,
};