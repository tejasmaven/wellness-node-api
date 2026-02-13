const router = require("express").Router();
const controller = require("../controllers/role.controller");
const auth = require("../middleware/auth.middleware");
const permit = require("../middleware/permission.middleware");

// create role
router.post("/", auth, permit("ROLE_MANAGE"), controller.createRole);
router.get("/", auth, permit("ROLE_VIEW"), controller.getRoles);
router.delete("/:id", auth, permit("ROLE_MANAGE"), controller.deleteRole);
router.put("/:id/permissions", auth, permit("ROLE_MANAGE"), controller.updateRolePermissions);

module.exports = router;
