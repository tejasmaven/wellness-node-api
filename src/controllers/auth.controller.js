const db = require("../config/db");
const bcrypt = require("bcryptjs");
const { generateToken } = require("../utils/jwt");

exports.login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "email and password required" });
  }

  const sql = `
    SELECT au.id, au.password, r.id AS role_id, r.name AS role_name
    FROM admin_users au
    JOIN admin_user_roles aur ON aur.admin_user_id = au.id
    JOIN rbac_roles r ON r.id = aur.role_id
    WHERE au.email = ?
      AND au.status = 'ACTIVE'
    LIMIT 1
  `;

  db.query(sql, [email], (err, rows) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "DB error" });
    }

    if (!rows.length) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const admin = rows[0];
    const ok = bcrypt.compareSync(password, admin.password);

    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken({
      adminUserId: admin.id,
      roleId: admin.role_id
    });

    res.json({ token });
  });
};


exports.me = (req, res) => {
  const adminUserId = req.user.adminUserId;

  const sql = `
    SELECT 
      au.id,
      au.name,
      au.email,
      r.id AS role_id,
      r.name AS role_name,
      p.perm_key
    FROM admin_users au
    JOIN admin_user_roles aur ON aur.admin_user_id = au.id
    JOIN rbac_roles r ON r.id = aur.role_id
    LEFT JOIN rbac_role_permissions rp ON rp.role_id = r.id
    LEFT JOIN rbac_permissions p ON p.id = rp.permission_id
    WHERE au.id = ?
  `;

  db.query(sql, [adminUserId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "DB error" });
    }

    if (!rows.length) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const base = rows[0];
    const permissions = rows.map(r => r.perm_key).filter(Boolean);

    res.json({
      id: base.id,
      name: base.name,
      email: base.email,
      role: {
        id: base.role_id,
        name: base.role_name
      },
      permissions
    });
  });
};
