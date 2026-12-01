const express = require("express");
const router = express.Router();
const friendController = require("../controllers/friend.controller");
const authenticate = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { sendRequestSchema, friendParamsSchema } = require("../validators/friend.validator");

router.use(authenticate);

router.get("/", friendController.listFriends);
router.get("/affinity", friendController.listAffinity);
router.get("/requests", friendController.listRequests);
router.post("/request", validate(sendRequestSchema), friendController.sendRequest);
router.patch("/requests/:id/accept", validate(friendParamsSchema), friendController.acceptRequest);
router.patch("/requests/:id/reject", validate(friendParamsSchema), friendController.rejectRequest);
router.delete("/:id", validate(friendParamsSchema), friendController.removeFriend);

module.exports = router;

