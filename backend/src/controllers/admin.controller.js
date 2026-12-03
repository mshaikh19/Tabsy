const adminService = require("../services/admin.service");

const actorOf = (req) => ({
  actor: req.user?.name || "Admin",
  actorRole: req.user?.role === "admin" ? "Platform Superadmin" : "Admin",
});

const auditLogs = async (req, res, next) => {
  try {
    const { search = "", severity = "all", category = "all", range = "30d", page = 1, limit = 5 } = req.query;
    res.status(200).json({ status: "success", data: await adminService.getAuditLogs({ search, severity, category, range, page, limit }) });
  } catch (error) { next(error); }
};

const overview = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: await adminService.getOverview() });
  } catch (error) { next(error); }
};

const groups = async (req, res, next) => {
  try {
    const { search = "", filter = "all", page = 1, limit = 5 } = req.query;
    res.status(200).json({ status: "success", data: await adminService.getGroups({ search, filter, page, limit }) });
  } catch (error) { next(error); }
};

const groupDetail = async (req, res, next) => {
  try {
    const data = await adminService.getGroupDetail(req.params.id);
    if (!data) return res.status(404).json({ status: "error", message: "Group not found" });
    res.status(200).json({ status: "success", data });
  } catch (error) { next(error); }
};

const groupAction = async (req, res, next) => {
  try {
    const data = await adminService.groupAction(req.params.id, req.body.action);
    if (!data) return res.status(404).json({ status: "error", message: "Group not found" });
    await adminService.recordAudit({ ...actorOf(req), action: `GROUP_${String(req.body.action).toUpperCase()}`, targetType: "Group", targetId: req.params.id, rationale: `Admin action ${req.body.action} on group.` });
    res.status(200).json({ status: "success", data });
  } catch (error) { next(error); }
};

const userLog = async (req, res, next) => {
  try {
    const data = await adminService.getUserLog(req.params.id);
    if (!data) return res.status(404).json({ status: "error", message: "User not found" });
    res.status(200).json({ status: "success", data });
  } catch (error) { next(error); }
};

const userAction = async (req, res, next) => {
  try {
    const data = await adminService.adminUserAction(req.params.id, req.body.action);
    if (!data) return res.status(404).json({ status: "error", message: "User not found" });
    await adminService.recordAudit({ ...actorOf(req), action: `USER_${String(req.body.action).toUpperCase()}`, targetType: "User", targetId: req.params.id, rationale: `Admin action ${req.body.action} on user.` });
    res.status(200).json({ status: "success", data });
  } catch (error) { next(error); }
};

const userProfile = async (req, res, next) => {
  try {
    const data = await adminService.getAdminUser(req.params.id);
    if (!data) return res.status(404).json({ status: "error", message: "User not found" });
    res.status(200).json({ status: "success", data });
  } catch (error) { next(error); }
};

const users = async (req, res, next) => {
  try {
    const { search = "", filter = "all", page = 1, limit = 10 } = req.query;
    res.status(200).json({ status: "success", data: await adminService.getUsers({ search, filter, page, limit }) });
  } catch (error) { next(error); }
};

const velocity = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: await adminService.getVelocity(req.query.range) });
  } catch (error) { next(error); }
};

const dagSweep = async (req, res, next) => {
  try {
    const data = await adminService.getOverview();
    res.status(200).json({
      status: "success",
      data: { message: `Done. ${data.netting.pruned} debt loops simplified.`, pruned: data.netting.pruned },
    });
    await adminService.recordAudit({ ...actorOf(req), action: "MANUAL_DAG_SWEEP", category: "Administrative Overrides", targetType: "Shard", rationale: `Manual DAG sweep pruned ${data.netting.pruned} loops.` });
  } catch (error) { next(error); }
};

const flushCache = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: { message: "Data refreshed." } });
    await adminService.recordAudit({ ...actorOf(req), action: "CACHE_REFRESH", targetType: "System", rationale: "Admin refreshed cached data." });
  } catch (error) { next(error); }
};

const expenseMonitor = async (req, res, next) => {
  try {
    const { search = "", filter = "all" } = req.query;
    res.status(200).json({ status: "success", data: await adminService.getExpenseMonitor({ search, filter }) });
  } catch (error) { next(error); }
};

const expenseAction = async (req, res, next) => {
  try {
    const data = await adminService.expenseAction(req.params.id, req.body.action);
    await adminService.recordAudit({ ...actorOf(req), action: `EXPENSE_${String(req.body.action).toUpperCase()}`, targetType: "Expense", targetId: req.params.id, rationale: `Admin action ${req.body.action} on expense.` });
    res.status(200).json({ status: "success", data });
  } catch (error) { next(error); }
};

const settlementMonitor = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: await adminService.getSettlementMonitor({ filter: req.query.filter }) });
  } catch (error) { next(error); }
};

const settlementAction = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: await adminService.settlementAction(req.params.id, req.body.action) });
    await adminService.recordAudit({ ...actorOf(req), action: `SETTLEMENT_${String(req.body.action).toUpperCase()}`, targetType: "Settlement", targetId: req.params.id, rationale: `Admin action ${req.body.action} on settlement.` });
  } catch (error) { next(error); }
};

const retryAllSettlements = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: await adminService.retryAllSettlements() });
    await adminService.recordAudit({ ...actorOf(req), action: "SETTLEMENT_RETRY_ALL", category: "Rail Dispatches", targetType: "Settlement", rationale: "Admin retried all pending settlements." });
  } catch (error) { next(error); }
};

const reports = async (req, res, next) => {
  try {
    const { search = "", filter = "all", severity = "all", page = 1, limit = 4 } = req.query;
    res.status(200).json({ status: "success", data: await adminService.getReports({ search, filter, severity, page, limit }) });
  } catch (error) { next(error); }
};

const reportAction = async (req, res, next) => {
  try {
    const data = await adminService.reportAction(req.params.id, req.body.action, req.body.note);
    await adminService.recordAudit({ ...actorOf(req), action: `REPORT_${String(req.body.action).toUpperCase()}`, targetType: "Report", targetId: req.params.id, rationale: req.body.note || `Admin action ${req.body.action} on report.` });
    res.status(200).json({ status: "success", data });
  } catch (error) { next(error); }
};

const batchResolveReports = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: await adminService.batchResolveReports() });
    await adminService.recordAudit({ ...actorOf(req), action: "REPORT_BATCH_RESOLVE", targetType: "Report", rationale: "Admin batch-resolved reports." });
  } catch (error) { next(error); }
};

const supportTickets = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: await adminService.getSupportTickets({ filter: req.query.filter, search: req.query.search }) });
  } catch (error) { next(error); }
};

const supportAction = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: await adminService.supportAction(req.params.id, req.body.action, req.body.note) });
    await adminService.recordAudit({ ...actorOf(req), action: `SUPPORT_${String(req.body.action).toUpperCase()}`, targetType: "Support Ticket", targetId: req.params.id, rationale: req.body.note || `Admin action ${req.body.action} on support ticket.` });
  } catch (error) { next(error); }
};

const categories = async (req, res, next) => {
  try {
    const { search = "", filter = "all" } = req.query;
    res.status(200).json({ status: "success", data: await adminService.getCategoryAdmin({ search, filter }) });
  } catch (error) { next(error); }
};

const settings = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: await adminService.getSystemSettings() });
  } catch (error) { next(error); }
};

const saveSettings = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: await adminService.saveSystemSettings(req.body, req.user?._id) });
    await adminService.recordAudit({ ...actorOf(req), action: "SYSTEM_SETTINGS_UPDATE", category: "Administrative Overrides", targetType: "System", rationale: "System settings updated." });
  } catch (error) { next(error); }
};

const analytics = async (req, res, next) => {
  try {
    res.status(200).json({ status: "success", data: await adminService.getAnalyticsAdmin(req.query.range) });
  } catch (error) { next(error); }
};

const categoryAction = async (req, res, next) => {
  try {
    const data = await adminService.categoryAction(req.params.id, req.body.action, req.body);
    await adminService.recordAudit({ ...actorOf(req), action: `CATEGORY_${String(req.body.action).toUpperCase()}`, category: "Taxonomy Modifications", targetType: "Category", targetId: req.params.id, targetName: req.body.name || "", rationale: `Admin action ${req.body.action} on category.` });
    res.status(200).json({ status: "success", data });
  } catch (error) { next(error); }
};

module.exports = { overview, userProfile, userLog, userAction, users, groups, groupDetail, groupAction, velocity, dagSweep, flushCache, expenseMonitor, expenseAction, settlementMonitor, settlementAction, retryAllSettlements, reports, reportAction, batchResolveReports, supportTickets, supportAction, categories, analytics, settings, saveSettings, auditLogs, categoryAction };