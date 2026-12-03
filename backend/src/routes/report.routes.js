const express = require("express");
const router = express.Router();
const reportController = require("../controllers/report.controller");
const authenticate = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { createReportSchema } = require("../validators/report.validator");

router.use(authenticate);

router.get("/", reportController.listMyReports);
router.post("/", validate(createReportSchema), reportController.createReport);

module.exports = router;