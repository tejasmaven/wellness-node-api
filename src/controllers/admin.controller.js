const bcrypt = require("bcryptjs");
const db = require("../config/db");
const util = require("util");

const query = util.promisify(db.query).bind(db);

/* =====================================================
   CREATE ADMIN
===================================================== */
exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password, role_id } = req.body;

    if (!name || !email || !password || !role_id) {
      return res.status(400).json({ message: "Missing fields" });
    }

    // ✅ prevent duplicate email
    const existing = await query(
      "SELECT id FROM admin_users WHERE email = ?",
      [email]
    );

    if (existing.length) {
      return res.status(409).json({
        message: "Admin with this email already exists"
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    const result = await query(
      "INSERT INTO admin_users (name,email,password) VALUES (?,?,?)",
      [name, email, hashed]
    );

    await query(
      "INSERT INTO admin_user_roles (admin_user_id, role_id) VALUES (?,?)",
      [result.insertId, role_id]
    );

    res.json({ message: "Admin created successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Create admin failed" });
  }
};


/* =====================================================
   LIST ADMINS
===================================================== */
exports.listAdmins = (req, res) => {
  const sql = `
    SELECT
      au.id,
      au.name,
      au.email,
      au.status,
      r.id AS role_id,
      r.name AS role_name
    FROM admin_users au
    JOIN admin_user_roles aur ON aur.admin_user_id = au.id
    JOIN rbac_roles r ON r.id = aur.role_id
    ORDER BY au.created_at DESC
  `;

  db.query(sql, (err, rows) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "DB error" });
    }

    res.json(rows);
  });
};


/* =====================================================
   UPDATE ROLE
===================================================== */
exports.updateAdminRole = (req, res) => {
  const adminId = req.params.id;
  const { role_id } = req.body;

  if (!role_id) {
    return res.status(400).json({ message: "role_id required" });
  }

  db.query(
    "UPDATE admin_user_roles SET role_id=? WHERE admin_user_id=?",
    [role_id, adminId],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB error" });

      if (!result.affectedRows) {
        return res.status(404).json({ message: "Admin not found" });
      }

      res.json({ message: "Role updated" });
    }
  );
};


/* =====================================================
   TOGGLE ACTIVE / SUSPENDED
===================================================== */
exports.toggleAdminStatus = (req, res) => {
  const adminId = req.params.id;
  const { status } = req.body;

  if (!["ACTIVE", "SUSPENDED"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  db.query(
    "UPDATE admin_users SET status=? WHERE id=?",
    [status, adminId],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB error" });

      if (!result.affectedRows) {
        return res.status(404).json({ message: "Admin not found" });
      }

      res.json({ message: "Status updated" });
    }
  );
};


/* =====================================================
   CURRENT USER
===================================================== */
exports.me = (req, res) => {
  const adminId = req.user.id;

  const sql = `
    SELECT
      au.id,
      au.name,
      au.email,
      au.status,
      r.name AS role_name
    FROM admin_users au
    JOIN admin_user_roles aur ON aur.admin_user_id = au.id
    JOIN rbac_roles r ON r.id = aur.role_id
    WHERE au.id = ?
    LIMIT 1
  `;

  db.query(sql, [adminId], (err, rows) => {
    if (err || !rows.length) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    res.json(rows[0]);
  });
};


/* =====================================================
   DASHBOARD STATS
===================================================== */
exports.dashboardStats = async (req, res) => {
  try {
    const admins = await query("SELECT COUNT(*) total FROM admin_users");
    const roles = await query("SELECT COUNT(*) total FROM rbac_roles");
    const permissions = await query("SELECT COUNT(*) total FROM rbac_permissions");

    res.json({
      admins: admins[0].total,
      roles: roles[0].total,
      permissions: permissions[0].total,
      pendingCenters: 0
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Dashboard stats failed" });
  }
};


/* =====================================================
   SOFT DELETE (SUSPEND)
===================================================== */
exports.deleteAdmin = (req, res) => {
  const adminIdToDelete = req.params.id;
  const currentAdminId = req.user.id;

  if (adminIdToDelete == currentAdminId) {
    return res.status(400).json({
      message: "You cannot suspend yourself"
    });
  }

  db.query(
    "UPDATE admin_users SET status='SUSPENDED' WHERE id=?",
    [adminIdToDelete],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB error" });

      if (!result.affectedRows) {
        return res.status(404).json({ message: "Admin not found" });
      }

      res.json({ message: "Admin suspended" });
    }
  );
};
