const express = require("express");
const router = express.Router();

const controller = require("../controllers/auth.controller");
const auth = require("../middleware/auth.middleware"); 
// admin login (all roles)
router.post("/login", controller.login);
router.get("/me", auth, controller.me);
module.exports = router;
