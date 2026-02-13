const db = require("../config/db");

module.exports = (req, res, next) => {
  const adminUserId = req.user.adminUserId;

  if (!adminUserId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const sql = `
    SELECT r.name
    FROM admin_user_roles aur
    JOIN rbac_roles r ON r.id = aur.role_id
    WHERE aur.admin_user_id = ?
    LIMIT 1
  `;

  db.query(sql, [adminUserId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "DB error" });
    }

    if (!rows.length || rows[0].name !== "SUPER_ADMIN") {
      return res.status(403).json({ message: "Super admin only" });
    }
    next();
});
};
