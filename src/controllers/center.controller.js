const db = require("../config/db");

exports.createCenter = (req, res) => {
  const {
    name,
    center_type,
    description,
    address_line1,
    city,
    state,
    pincode,
    partner_id // Accept partner_id from the frontend
  } = req.body;

  // 1. Validate required fields, including partner_id
  if (!name || !center_type || !city || !state || !partner_id) {
    return res.status(400).json({
      message: "Required fields missing (name, center_type, city, state, partner_id)"
    });
  }

  // 2. Check if the partner exists in the partner_users table
  db.query(
    "SELECT id FROM partner_users WHERE id = ?",
    [partner_id],
    (err, partnerRows) => {
      if (err) {
        console.error("Error checking partner:", err);
        return res.status(500).json({ message: "DB error while checking partner" });
      }

      if (partnerRows.length === 0) {
        return res.status(404).json({ message: "Partner not found. Cannot assign center." });
      }

      // 3. Partner exists, now insert the center mapped to this partner
      const centerSql = `
        INSERT INTO centers
        (name, center_type, description, owner_partner_user_id)
        VALUES (?, ?, ?, ?)
      `;

      db.query(
        centerSql,
        [name, center_type, description, partner_id], // Dynamic partner_id injected here
        (err2, result) => {
          if (err2) {
            console.error("Center create failed:", err2);
            return res.status(500).json({ message: "Center create failed" });
          }

          const centerId = result.insertId;

          // 4. Insert center location details
          const locationSql = `
            INSERT INTO center_locations
            (center_id, address_line1, city, state, pincode, lat, lng)
            VALUES (?, ?, ?, ?, ?, 0, 0)
          `;

          db.query(
            locationSql,
            [centerId, address_line1, city, state, pincode],
            (err3) => {
              if (err3) {
                 console.error("Location insert failed:", err3);
                 return res.status(500).json({ message: "Center created, but location details failed" });
              }

              res.status(201).json({
                message: "Center created successfully and mapped to partner",
                center_id: centerId
              });
            }
          );
        }
      );
    }
  );
};



exports.listPendingCenters = (req, res) => {
  const sql = `
    SELECT id, name, center_type, verified_status, created_at
    FROM centers
    WHERE verified_status='PENDING'
    ORDER BY created_at DESC
  `;

  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ message: "DB error" });
    res.json(rows);
  });
};



exports.verifyCenter = (req, res) => {
  const id = req.params.id;
  const { status } = req.body;

  if (!["VERIFIED", "REJECTED"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  db.query(
    "UPDATE centers SET verified_status=? WHERE id=?",
    [status, id],
    () => res.json({ message: "Center updated" })
  );
};


exports.listVerifiedCenters = (req, res) => {
  const sql = `
    SELECT id, name, center_type, verified_status, created_at
    FROM centers
    WHERE verified_status='VERIFIED'
    ORDER BY created_at DESC
  `;

  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ message: "DB error" });
    res.json(rows);
  });
};