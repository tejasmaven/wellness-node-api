const db = require("../config/db");
const bcrypt = require("bcryptjs");
const SALT_ROUNDS = 10;


exports.createPartner = async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Name, email and password required",
    });
  }

  try {
    db.query(
      "SELECT id FROM partner_users WHERE email = ?",
      [email],
      async (err, rows) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: "DB error" });
        }

        if (rows.length > 0) {
          return res.status(409).json({
            message: "Partner already exists",
          });
        }

      
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

        db.query(
          `INSERT INTO partner_users
           (name, email, password, phone)
           VALUES (?, ?, ?, ?)`,
          [name, email, hashedPassword, phone || null],
          (err2, result) => {
            if (err2) {
              console.error(err2);
              return res.status(500).json({ message: "DB error" });
            }

            return res.status(201).json({
              id: result.insertId,
              message: "Partner created successfully",
            });
          }
        );
      }
    );
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};


exports.listPartners = (req, res) => {
  db.query(
    `SELECT id, name, email, phone, status, created_at
     FROM partner_users
     ORDER BY created_at DESC`,
    (err, rows) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "DB error" });
      }
      return res.json(rows);
    }
  );
};


exports.updatePartner = (req, res) => {
  const { id } = req.params;
  const { name, phone } = req.body;

  db.query(
    `UPDATE partner_users
     SET name = ?, phone = ?
     WHERE id = ?`,
    [name, phone, id],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "DB error" });
      }

      if (!result.affectedRows) {
        return res.status(404).json({ message: "Partner not found" });
      }

      return res.json({ message: "Partner updated successfully" });
    }
  );
};


exports.togglePartnerStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!["ACTIVE", "SUSPENDED"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  db.query(
    "UPDATE partner_users SET status = ? WHERE id = ?",
    [status, id],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "DB error" });
      }

      if (!result.affectedRows) {
        return res.status(404).json({ message: "Partner not found" });
      }

      return res.json({ message: "Status updated successfully" });
    }
  );
};


exports.deletePartner = (req, res) => {
  const { id } = req.params;

  db.query(
    "UPDATE partner_users SET status = 'DELETED' WHERE id = ?",
    [id],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "DB error" });
      }

      if (!result.affectedRows) {
        return res.status(404).json({ message: "Partner not found" });
      }

      return res.json({ message: "Partner deleted successfully" });
    }
  );
};