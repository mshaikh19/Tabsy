import API from "./api";

export const reportService = {
  async create(payload) {
    const { data } = await API.post("/reports", payload);
    return data.data.report;
  },
  async mine() {
    const { data } = await API.get("/reports");
    return data.data.reports;
  },
};

export const friendService = {
  async list() {
    const { data } = await API.get("/friends");
    return data.data.friends;
  },
  async requests() {
    const { data } = await API.get("/friends/requests");
    return data.data;
  },
  async send(payload) {
    const { data } = await API.post("/friends/request", payload);
    return data.data.friendship;
  },
  async accept(id) {
    const { data } = await API.patch(`/friends/requests/${id}/accept`);
    return data.data.friendship;
  },
  async reject(id) {
    const { data } = await API.patch(`/friends/requests/${id}/reject`);
    return data.data.friendship;
  },
  async remove(id) {
    const { data } = await API.delete(`/friends/${id}`);
    return data;
  },
  async getFriend(id) {
    const { data } = await API.get(`/friends/${id}`);
    return data.data.friend;
  },
  async getFriendBalance(id) {
    const { data } = await API.get(`/friends/${id}/balance`);
    return data.data;
  },
  async getRules(id) {
    const { data } = await API.get(`/friends/${id}/rules`);
    return data.data.rules;
  },
  async saveRules(id, rules) {
    const { data } = await API.put(`/friends/${id}/rules`, rules);
    return data.data.rules;
  },
  async disputes(id) {
    const { data } = await API.get(`/friends/${id}/disputes`);
    return data.data.disputes;
  },
  async createDispute(id, payload) {
    const { data } = await API.post(`/friends/${id}/disputes`, payload);
    return data.data.dispute;
  },
  async resolveDispute(id, disputeId) {
    const { data } = await API.patch(`/friends/${id}/disputes/${disputeId}/resolve`);
    return data.data.dispute;
  },
  async affinity() {
    const { data } = await API.get("/friends/affinity");
    return data.data.affinity;
  },
};

export const groupService = {
  async list() {
    const { data } = await API.get("/groups");
    return data.data.groups;
  },
  async get(id) {
    const { data } = await API.get(`/groups/${id}`);
    return data.data.group;
  },
  async create(payload) {
    const { data } = await API.post("/groups", payload);
    return data.data.group;
  },
  async update(id, payload) {
    const { data } = await API.patch(`/groups/${id}`, payload);
    return data.data.group;
  },
  async remove(id) {
    const { data } = await API.delete(`/groups/${id}`);
    return data;
  },
  async members(id) {
    const { data } = await API.get(`/groups/${id}/members`);
    return data.data.members;
  },
  async addMembers(id, members) {
    const { data } = await API.post(`/groups/${id}/members`, { members });
    return data.data;
  },
  async updateMemberRole(id, userId, role) {
    const { data } = await API.patch(`/groups/${id}/members/${userId}/role`, { role });
    return data.data.members;
  },
  async removeMember(id, userId) {
    const { data } = await API.delete(`/groups/${id}/members/${userId}`);
    return data.data.members;
  },
  async leave(id) {
    const { data } = await API.post(`/groups/${id}/leave`);
    return data;
  },
  async joinByCode(code) {
    const { data } = await API.post("/groups/join", { code });
    return data.data.group;
  },
  async balances(id) {
    const { data } = await API.get(`/groups/${id}/balances`);
    return data.data;
  },
  async settlementPlan(id) {
    const { data } = await API.get(`/groups/${id}/balances/plan`);
    return data.data.plan;
  },
  async settle(id, payload) {
    const { data } = await API.post(`/groups/${id}/settle`, payload);
    return data.data.settlement;
  },
  async createSettlement(id, payload) {
    const { data } = await API.post(`/groups/${id}/settlements`, payload);
    return data.data.settlement;
  },
  async settlements(id) {
    const { data } = await API.get(`/groups/${id}/settlements`);
    return data.data.settlements;
  },
  async updateSettlement(groupId, settlementId, payload) {
    const { data } = await API.patch(`/settlements/${groupId}/${settlementId}`, payload);
    return data.data.settlement;
  },
  async expenses(id, params = {}) {
    const { data } = await API.get(`/groups/${id}/expenses`, { params });
    return data.data;
  },
  async activity(id) {
    const { data } = await API.get(`/groups/${id}/activity`);
    return data.data;
  },
};

export const categoryService = {
  async list() {
    const { data } = await API.get("/categories");
    return data.data.categories;
  },
  async create(payload) {
    const { data } = await API.post("/categories", payload);
    return data.data.category;
  },
  async settings(params) {
    const { data } = await API.get("/categories/settings", { params });
    return data.data;
  },
  async saveBudget(categoryId, payload) {
    const { data } = await API.put(`/categories/budgets/${categoryId}`, payload);
    return data.data.budget;
  },
  async removeBudget(categoryId, params) {
    const { data } = await API.delete(`/categories/budgets/${categoryId}`, { params });
    return data;
  },
  async saveSplitRule(categoryId, payload) {
    const { data } = await API.put(`/categories/split-rules/${categoryId}`, payload);
    return data.data.splitRule;
  },
  async createMerchantRule(payload) {
    const { data } = await API.post("/categories/merchant-rules", payload);
    return data.data.merchantRule;
  },
  async removeMerchantRule(ruleId) {
    const { data } = await API.delete(`/categories/merchant-rules/${ruleId}`);
    return data;
  },
};

export const expenseService = {
  async listAll(params = {}) {
    const { data } = await API.get("/expenses", { params });
    return data.data.expenses;
  },
  async get(id) {
    const { data } = await API.get(`/expenses/${id}`);
    return data.data.expense;
  },
  async history(id) {
    const { data } = await API.get(`/expenses/${id}/history`);
    return data.data.history;
  },
  async create(groupId, payload) {
    const { data } = await API.post(`/groups/${groupId}/expenses`, payload);
    return data.data.expense;
  },
  async update(id, payload) {
    const { data } = await API.patch(`/expenses/${id}`, payload);
    return data.data.expense;
  },
  async remove(id) {
    const { data } = await API.delete(`/expenses/${id}`);
    return data;
  },
  async updateParticipants(id, participants, splitMode) {
    const { data } = await API.patch(`/expenses/${id}/participants`, { participants, splitMode });
    return data.data.expense;
  },
};

export const dashboardService = {
  async overview() {
    const { data } = await API.get("/dashboard/overview");
    return data.data;
  },
  async tabs() {
    const { data } = await API.get("/dashboard/tabs");
    return data.data.tabs;
  },
  async graphPlan() {
    const { data } = await API.get("/dashboard/graph-plan");
    return data.data;
  },
  async liveFeed() {
    const { data } = await API.get("/dashboard/live-feed");
    return data.data.feed;
  },
};

export const balanceService = {
  async overview() {
    const { data } = await API.get("/balances/overview");
    return data.data;
  },
};

export const notificationService = {
  async list() {
    const { data } = await API.get("/notifications");
    return data.data;
  },
  async markRead(id) {
    const { data } = await API.patch(`/notifications/${id}/read`);
    return data.data.notification;
  },
  async markAllRead() {
    const { data } = await API.patch("/notifications/read-all");
    return data;
  },
};

export const activityService = {
  async list() {
    const { data } = await API.get("/activity");
    return data.data.items;
  },
  async overview() {
    const { data } = await API.get("/activity");
    return data.data;
  },
};

export const analyticsService = {
  async overview(params = {}) {
    const { data } = await API.get("/analytics/overview", { params });
    return data.data;
  },
};

export const recurringService = {
  async list() {
    const { data } = await API.get("/recurring");
    return data.data.rules;
  },
  async create(payload) {
    const { data } = await API.post("/recurring", payload);
    return data.data.rule;
  },
  async update(id, payload) {
    const { data } = await API.patch(`/recurring/${id}`, payload);
    return data.data.rule;
  },
  async remove(id) {
    const { data } = await API.delete(`/recurring/${id}`);
    return data.data;
  },
  async run(id) {
    const { data } = await API.post(`/recurring/${id}/run`);
    return data.data.expense;
  },
};

export const userService = {
  async peers() {
    const { data } = await API.get("/users/peers");
    return data.data.peers;
  },
  async search(q) {
    const { data } = await API.get("/users/search", { params: { q } });
    return data.data.users;
  },
  async updateProfile(payload) {
    const { data } = await API.patch("/users/me", payload);
    return data.data.user;
  },
  async updatePreferences(payload) {
    const { data } = await API.patch("/users/me/preferences", payload);
    return data.data.user;
  },
  async completeOnboarding(payload) {
    const { data } = await API.post("/users/me/onboarding", payload);
    return data.data.user;
  },
};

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

  async listContacts(params = {}) {
    const { data } = await API.get("/contacts", { params });
    return data.data.contacts;
  },

  async stats() {
    const { data } = await API.get("/contacts/stats");
    return data.data;
  },
};

export const paymentMethodService = {
  async list() {
    const { data } = await API.get("/payment-methods");
    return data.data.methods;
  },
  async create(payload) {
    const { data } = await API.post("/payment-methods", payload);
    return data.data.method;
  },
  async update(id, payload) {
    const { data } = await API.patch(`/payment-methods/${id}`, payload);
    return data.data.method;
  },
  async remove(id) {
    const { data } = await API.delete(`/payment-methods/${id}`);
    return data.data;
  },
};

export const adminService = {
  async overview() {
    const { data } = await API.get("/admin/overview");
    return data.data;
  },
  async users(params = {}) {
    const { data } = await API.get("/admin/users", { params });
    return data.data;
  },
  async userProfile(id) {
    const { data } = await API.get(`/admin/users/${id}`);
    return data.data;
  },
  async groups(params = {}) {
    const { data } = await API.get("/admin/groups", { params });
    return data.data;
  },
  async groupDetail(id) {
    const { data } = await API.get(`/admin/groups/${id}`);
    return data.data;
  },
  async expenses(params = {}) {
    const { data } = await API.get("/admin/expenses", { params });
    return data.data;
  },
  async expenseAction(id, action) {
    const { data } = await API.post(`/admin/expenses/${id}/action`, { action });
    return data.data;
  },
  async settlements(params = {}) {
    const { data } = await API.get("/admin/settlements", { params });
    return data.data;
  },
  async settlementAction(id, action) {
    const { data } = await API.post(`/admin/settlements/${id}/action`, { action });
    return data.data;
  },
  async retryAllSettlements() {
    const { data } = await API.post("/admin/settlements/retry-all");
    return data.data;
  },
  async reports(params = {}) {
    const { data } = await API.get("/admin/reports", { params });
    return data.data;
  },
  async reportAction(id, action, note) {
    const { data } = await API.post(`/admin/reports/${id}/action`, { action, note });
    return data.data;
  },
  async batchResolveReports() {
    const { data } = await API.post("/admin/reports/batch-resolve");
    return data.data;
  },
  async supportTickets(params = {}) {
    const { data } = await API.get("/admin/support", { params });
    return data.data;
  },
  async supportAction(id, action, note) {
    const { data } = await API.post(`/admin/support/${id}/action`, { action, note });
    return data.data;
  },
  async categories(params = {}) {
    const { data } = await API.get("/admin/categories", { params });
    return data.data;
  },
  async categoryAction(id, action, payload = {}) {
    const { data } = await API.post(id ? `/admin/categories/${id}/action` : "/admin/categories", { action, ...payload });
    return data.data;
  },
  async groupAction(id, action) {
    const { data } = await API.post(`/admin/groups/${id}/action`, { action });
    return data.data;
  },
  async userLog(id) {
    const { data } = await API.get(`/admin/users/${id}/log`);
    return data.data;
  },
  async userAction(id, action) {
    const { data } = await API.post(`/admin/users/${id}/action`, { action });
    return data.data;
  },
  async auditLogs(params = {}) {
    const { data } = await API.get("/admin/audit-logs", { params });
    return data.data;
  },
  async settings() {
    const { data } = await API.get("/admin/settings");
    return data.data;
  },
  async saveSettings(payload = {}) {
    const { data } = await API.post("/admin/settings", payload);
    return data.data;
  },
  async analytics(range = "30d") {
    const { data } = await API.get("/admin/analytics", { params: { range } });
    return data.data;
  },
  async velocity(range = "24h") {
    const { data } = await API.get("/admin/velocity", { params: { range } });
    return data.data;
  },
  async dagSweep() {
    const { data } = await API.post("/admin/dag-sweep");
    return data.data;
  },
  async flushCache() {
    const { data } = await API.post("/admin/flush-cache");
    return data.data;
  },
};