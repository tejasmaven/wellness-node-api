const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth.middleware");
const permit = require("../middleware/permission.middleware");
const controller = require("../controllers/center.controller");


router.post("/verify", auth, permit("CENTER_VERIFY"), controller.verifyCenter);

module.exports = router;
