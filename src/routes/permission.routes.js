const router = require("express").Router();
const controller = require("../controllers/permission.controller");
const auth = require("../middleware/auth.middleware");
const permit = require("../middleware/permission.middleware");

router.post("/", auth, permit("PERMISSION_MANAGE"), controller.createPermission);
router.get("/", auth, permit("PERMISSION_VIEW"), controller.getPermissions);
router.put("/:id", auth, permit("PERMISSION_MANAGE"), controller.updatePermission);
router.delete("/:id", auth, permit("PERMISSION_MANAGE"), controller.deletePermission);

module.exports = router;
