const db = require("../config/db");

module.exports = (requiredPermission) => {
  return (req, res, next) => {
    const adminUserId = req.user.adminUserId;

    if (!adminUserId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const sql = `SELECT p.perm_key FROM admin_user_roles aur JOIN rbac_role_permissions rp ON rp.role_id = aur.role_id JOIN rbac_permissions p
     ON p.id = rp.permission_id WHERE aur.admin_user_id = ?`;

    db.query(sql, [adminUserId], (err, rows) => {
      if (err) {
        return res.status(500).json({ message: "DB error" });
      }

      const permissions = rows.map((r) => r.perm_key);

      if (!permissions.includes(requiredPermission)) {
        return res.status(403).json({ message: "Access denied" });
      }
      req.permissions = permissions;

      next();
    });
  };
};
