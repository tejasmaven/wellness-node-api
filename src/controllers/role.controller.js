const db = require("../config/db");

exports.createRole = (req, res) => {
const { name, description } = req.body;
if (!name) {
    return res.status(400).json({ message: "role name required" });
}
const sql ="INSERT INTO rbac_roles (name, description) VALUES (?, ?)";
db.query(sql, [name, description], (err, result) => {
    if (err) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "Role already exists" });
        }
        return res.status(500).json({ message: "DB error" });
    }
    res.json({
    id: result.insertId,
    name,
    description
    });
});
};



exports.getRoles = (req, res) => {
  const sql = `SELECT r.id, r.name,p.id AS permission_id, p.perm_key FROM rbac_roles r LEFT JOIN rbac_role_permissions rp ON rp.role_id = r.id
    LEFT JOIN rbac_permissions p ON p.id = rp.permission_id
    ORDER BY r.id`;
  db.query(sql, (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "DB error" });
    }
    const map = {};

    rows.forEach(row => {
      if (!map[row.id]) {
        map[row.id] = {
          id: row.id,
          name: row.name,
          permissions: []
        };
      }
      if (row.permission_id) {
        map[row.id].permissions.push(row.perm_key);
      }
    });
    res.json(Object.values(map));
  });
};



exports.assignPermissions = (req, res) => {
const roleId = req.params.id;
const { permissionIds } = req.body;
if (!Array.isArray(permissionIds)) {
    return res.status(400).json({ message: "permissionIds must be array" });
}
db.query("DELETE FROM rbac_role_permissions WHERE role_id = ?",
    [roleId],
    (err) => {
        if (err) {
            return res.status(500).json({ message: "DB error" });
        }

    if (!permissionIds.length) {
        return res.json({ message: "Permissions updated" });
    }
const values = permissionIds.map((pid) => [roleId, pid]);

db.query("INSERT INTO rbac_role_permissions (role_id, permission_id) VALUES ?",
    [values],
    (err2) => {
    if (err2) {
            return res.status(500).json({ message: "DB error" });
        }
    res.json({ message: "Permissions updated" });
        }
    );
});
};

exports.deleteRole = (req, res) => {
  const roleId = req.params.id;

  db.query(
    "SELECT COUNT(*) AS count FROM admin_user_roles WHERE role_id = ?",
    [roleId],
    (err, rows) => {
      if (rows[0].count > 0) {
        return res.status(409).json({ message: "Role in use" });
      }

      db.query(
        "DELETE FROM rbac_roles WHERE id = ?",
        [roleId],
        () => res.json({ message: "Role deleted" })
      );
    }
  );
};

// PUT /roles/:id/permissions
exports.updateRolePermissions = (req, res) => {
  const { id } = req.params;
  const { permissionIds } = req.body;

  if (!Array.isArray(permissionIds)) {
    return res.status(400).json({
      message: "permissionIds array required"
    });
  }

  // remove old permissions
  db.query(
    "DELETE FROM rbac_role_permissions WHERE role_id = ?",
    [id],
    (err) => {
      if (err) return res.status(500).json({ message: "DB error" });

      if (!permissionIds.length) {
        return res.json({ message: "Permissions cleared" });
      }

      const values = permissionIds.map(pid => [id, pid]);

      db.query(
        "INSERT INTO rbac_role_permissions (role_id, permission_id) VALUES ?",
        [values],
        (err2) => {
          if (err2)
            return res.status(500).json({ message: "Insert failed" });

          res.json({ message: "Permissions updated" });
        }
      );
    }
  );
};


//exports.guardSuperAdmin = (req, res, next) => {
//  if (req.role?.name === "SUPER_ADMIN") {
//    return res.status(403).json({ message: "SUPER_ADMIN cannot be modified" });
//  }
//  next();
//};
