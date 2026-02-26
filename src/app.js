const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());

// routes
app.use("/auth", require("./routes/auth.routes"));
app.use("/admins", require("./routes/admin.routes"));
app.use("/roles", require("./routes/role.routes"));
app.use("/permissions", require("./routes/permission.routes"));
app.use("/centers", require("./routes/center.routes"));
app.use("/partners", require("./routes/partner.routes"));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

module.exports = app;
