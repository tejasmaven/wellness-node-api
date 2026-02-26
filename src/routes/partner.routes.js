const router = require("express").Router();
const controller = require("../controllers/partner.controller");
const auth = require("../middleware/auth.middleware");
const permit = require("../middleware/permission.middleware");

router.post("/", auth, permit("CENTER_VERIFY"), controller.createPartner);

router.get("/", auth, permit("CENTER_VERIFY"), controller.listPartners);

router.put("/:id", auth, permit("CENTER_VERIFY"), controller.updatePartner);

router.patch("/:id/status", auth, permit("CENTER_VERIFY"), controller.togglePartnerStatus);

router.delete("/:id", auth, permit("CENTER_VERIFY"), controller.deletePartner);

module.exports = router;