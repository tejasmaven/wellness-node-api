require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("../src/config/db");

// CHANGE THESE ONCE
const SUPER_ADMIN_EMAIL = "superadmin@wellness.com";
const SUPER_ADMIN_PASSWORD = "admin123";
const SUPER_ADMIN_NAME = "Super Admin";

const run = () => {
  const hash = bcrypt.hashSync(SUPER_ADMIN_PASSWORD, 10);

  // 1. create admin user
  const insertAdmin = `
    INSERT INTO admin_users (name, email, password)
    VALUES (?, ?, ?)
  `;

  db.query(
    insertAdmin,
    [SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, hash],
    (err, result) => {
      if (err) {
        console.log("Admin insert failed:", err.message);
        process.exit(1);
      }

      const adminId = result.insertId;

      // 2. create SUPER_ADMIN role if not exists
      const insertRole = `
        INSERT IGNORE INTO rbac_roles (name)
        VALUES ('SUPER_ADMIN')
      `;

      db.query(insertRole, (err2) => {
        if (err2) {
          console.log("Role insert failed:", err2.message);
          process.exit(1);
        }

        // 3. fetch role id
        db.query(
          "SELECT id FROM rbac_roles WHERE name = 'SUPER_ADMIN' LIMIT 1",
          (err3, rows) => {
            if (err3 || !rows.length) {
              console.log("Role fetch failed");
              process.exit(1);
            }

            const roleId = rows[0].id;

            // 4. assign role to admin
            const assignRole = `
              INSERT INTO admin_user_roles (admin_user_id, role_id)
              VALUES (?, ?)
            `;

            db.query(assignRole, [adminId, roleId], (err4) => {
              if (err4) {
                console.log("Role assignment failed:", err4.message);
                process.exit(1);
              }

              console.log("✅ Super Admin created successfully");
              console.log("Email:", SUPER_ADMIN_EMAIL);
              console.log("Password:", SUPER_ADMIN_PASSWORD);
              process.exit(0);
            });
          }
        );
      });
    }
  );
};

run();
