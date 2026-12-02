import API from "../services/api";

export const contactsService = {
  async googleAuth() {
    const { data } = await API.get("/contacts/google/auth");
    return data.data.authUrl;
  },

  async googleList() {
    const { data } = await API.get("/contacts/google/list");
    return data.data.contacts;
  },

  async googleStatus() {
    const { data } = await API.get("/contacts/google/status");
    return data.data;
  },

  async googleDisconnect() {
    const { data } = await API.post("/contacts/google/disconnect");
    return data;
  },

  async matchContacts(contacts) {
    const { data } = await API.post("/contacts/match", { contacts });
    return data.data;
  },

  async inviteContacts(contactIds, method = "email", message) {
    const { data } = await API.post("/contacts/invite", { contactIds, method, message });
    return data.data;
  },

  async saveManualContact(contact) {
    const { data } = await API.post("/contacts/manual", contact);
    return data.data.contact;
  },

  async bulkSaveContacts(contacts) {
    const { data } = await API.post("/contacts/bulk", { contacts });
    return data.data;
  },

  async sync(contacts) {
    return this.bulkSaveContacts(contacts);
  },

  async invite(contactId, { method = "email", message } = {}) {
    return this.inviteContacts([contactId], method, message);
  },

  async bulkInvite(contactIds, { method = "email", message } = {}) {
    return this.inviteContacts(contactIds, method, message);
  },

  async listContacts(params = {}) {
    const { data } = await API.get("/contacts", { params });
    return data.data.contacts;
  },

  async stats() {
    const { data } = await API.get("/contacts/stats");
    return data.data;
  },
};