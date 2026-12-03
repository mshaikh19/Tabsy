const express = require("express");
const router = express.Router();
const controller = require("../controllers/admin.controller");
const authenticate = require("../middleware/auth.middleware");
const requireAdmin = require("../middleware/admin.middleware");

router.use(authenticate, requireAdmin);

router.get("/overview", controller.overview);
router.get("/users", controller.users);
router.get("/users/:id", controller.userProfile);
router.get("/users/:id/log", controller.userLog);
router.get("/groups", controller.groups);
router.get("/groups/:id", controller.groupDetail);
router.post("/groups/:id/action", controller.groupAction);
router.post("/users/:id/action", controller.userAction);
router.get("/velocity", controller.velocity);
router.get("/expenses", controller.expenseMonitor);
router.post("/expenses/:id/action", controller.expenseAction);
router.get("/settlements", controller.settlementMonitor);
router.post("/settlements/retry-all", controller.retryAllSettlements);
router.post("/settlements/:id/action", controller.settlementAction);
router.get("/reports", controller.reports);
router.post("/reports/batch-resolve", controller.batchResolveReports);
router.post("/reports/:id/action", controller.reportAction);
router.get("/support", controller.supportTickets);
router.post("/support/:id/action", controller.supportAction);
router.get("/categories", controller.categories);
router.get("/analytics", controller.analytics);
router.get("/settings", controller.settings);
router.get("/audit-logs", controller.auditLogs);
router.post("/settings", controller.saveSettings);
router.post("/categories/:id/action", controller.categoryAction);
router.post("/categories", controller.categoryAction);
router.post("/dag-sweep", controller.dagSweep);
router.post("/flush-cache", controller.flushCache);

module.exports = router;