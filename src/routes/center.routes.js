const router = require("express").Router();
const controller = require("../controllers/center.controller");

const auth = require("../middleware/auth.middleware");
const permit = require("../middleware/permission.middleware");

router.post("/", auth, permit("CENTER_VERIFY"), controller.createCenter);

router.get( "/pending", auth, permit("CENTER_VERIFY"), controller.listPendingCenters);

router.patch("/:id/verify", auth, permit("CENTER_VERIFY"), controller.verifyCenter);

router.get("/verified", auth, permit("CENTER_VERIFY"), controller.listVerifiedCenters);
module.exports = router;