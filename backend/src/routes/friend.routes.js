const express = require("express");
const router = express.Router();
const friendController = require("../controllers/friend.controller");
const authenticate = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const {
  sendRequestSchema,
  friendParamsSchema,
  friendRulesSchema,
  friendDisputeCreateSchema,
  friendDisputeParamsSchema,
} = require("../validators/friend.validator");

router.use(authenticate);

router.get("/", friendController.listFriends);
router.get("/affinity", friendController.listAffinity);
router.get("/requests", friendController.listRequests);
router.get("/:id/rules", validate(friendParamsSchema), friendController.getFriendRules);
router.put("/:id/rules", validate(friendRulesSchema), friendController.saveFriendRules);
router.get("/:id/disputes", validate(friendParamsSchema), friendController.listFriendDisputes);
router.post("/:id/disputes", validate(friendDisputeCreateSchema), friendController.createFriendDispute);
router.patch(
  "/:id/disputes/:disputeId/resolve",
  validate(friendDisputeParamsSchema),
  friendController.resolveFriendDispute,
);
router.get("/:id/balance", validate(friendParamsSchema), friendController.getFriendBalance);
router.get("/:id", validate(friendParamsSchema), friendController.getFriend);
router.post("/request", validate(sendRequestSchema), friendController.sendRequest);
router.patch("/requests/:id/accept", validate(friendParamsSchema), friendController.acceptRequest);
router.patch("/requests/:id/reject", validate(friendParamsSchema), friendController.rejectRequest);
router.delete("/:id", validate(friendParamsSchema), friendController.removeFriend);

module.exports = router;

