const db = require("../config/db");


exports.createCenter = (req, res) => {
  const {
    name,
    center_type,
    description,
    address_line1,
    city,
    state,
    pincode
  } = req.body;

  if (!name || !center_type || !city || !state) {
    return res.status(400).json({
      message: "Required fields missing"
    });
  }


  const centerSql = `
    INSERT INTO centers
    (name, center_type, description, owner_partner_user_id)
    VALUES (?, ?, ?, 1)
  `;

  db.query(
    centerSql,
    [name, center_type, description],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: "Center create failed" });
      }

      const centerId = result.insertId;

    
      const locationSql = `
        INSERT INTO center_locations
        (center_id, address_line1, city, state, pincode, lat, lng)
        VALUES (?, ?, ?, ?, ?, 0, 0)
      `;

      db.query(
        locationSql,
        [centerId, address_line1, city, state, pincode],
        () => {
          res.json({
            message: "Center created successfully",
            center_id: centerId
          });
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