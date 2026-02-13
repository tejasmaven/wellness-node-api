const router = require("express").Router();
const controller = require("../controllers/admin.controller");
const auth = require("../middleware/auth.middleware");
const permit = require("../middleware/permission.middleware");

// create admin
router.post(
  "/",
  auth,
permit("ADMIN_MANAGE"),
  controller.createAdmin
);

// list admins
router.get(
  "/",
  auth,
  permit("ADMIN_MANAGE"),
  controller.listAdmins
);

// update admin role
router.put(
  "/:id/role",
  auth,
  permit("ADMIN_MANAGE"),
  controller.updateAdminRole
);

// suspend / activate admin
router.patch(
  "/:id/status",
  auth,
  permit("ADMIN_MANAGE"),
  controller.toggleAdminStatus
);

// dashboard  profile
router.get(
  "/dashboard-stats",
  auth,
  permit("DASHBOARD_VIEW"),
  controller.dashboardStats
);

// delete (suspend) admin
router.delete(
  "/:id",
  auth,
  permit("ADMIN_MANAGE"),
  controller.deleteAdmin
);

module.exports = router;
