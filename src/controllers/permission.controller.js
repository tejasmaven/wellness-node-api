const db = require("../config/db");

exports.createPermission = (req, res) => {
  const { perm_key, module, description } = req.body;

  if (!perm_key) {
    return res.status(400).json({ message: "perm_key required" });
  }

  const sql =
    "INSERT INTO rbac_permissions (perm_key, module, description) VALUES (?, ?, ?)";
  db.query(sql, [perm_key, module, description], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ message: "Permission already exists" });
      }
      return res.status(500).json({ message: "DB error" });
    }

    res.json({
      id: result.insertId,
      perm_key,
      module,
      description
    });
  });
};

exports.getPermissions = (req, res) => {
  const sql = "SELECT * FROM rbac_permissions ORDER BY created_at DESC";

  db.query(sql, (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "DB error" });
    }
    res.json(rows);
  });
};

exports.updatePermission = (req, res) => {
  const { id } = req.params;
  const { module, description } = req.body;

  const sql =
    "UPDATE rbac_permissions SET module = ?, description = ? WHERE id = ?";

  db.query(sql, [module, description, id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: "DB error" });
    }

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Permission not found" });
    }

    res.json({ message: "Permission updated" });
  });
};

exports.deletePermission = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM rbac_permissions WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: "DB error" });
    }
    if (!result.affectedRows) {
      return res.status(404).json({ message: "Permission not found" });
    }
    res.json({ message: "Permission deleted" });
  });
};
