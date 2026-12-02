const express = require("express");
const router = express.Router();
const controller = require("../controllers/recurring.controller");
const authenticate = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const {
  createRecurringSchema,
  updateRecurringSchema,
  recurringParamsSchema,
} = require("../validators/recurring.validator");

router.use(authenticate);

router.get("/", controller.list);
router.post("/", validate(createRecurringSchema), controller.create);
router.patch("/:id", validate(updateRecurringSchema), controller.update);
router.delete("/:id", validate(recurringParamsSchema), controller.remove);
router.post("/:id/run", validate(recurringParamsSchema), controller.run);

module.exports = router;
