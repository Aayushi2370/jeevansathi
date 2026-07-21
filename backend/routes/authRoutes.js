const express = require("express");
const router = express.Router();

const {
  adminLogin,
  register,
  login,
  getMe,
} = require("../controllers/authController");

const { verifyMember } = require("../middleware/authMiddleware");

router.post("/admin/login", adminLogin);
router.post("/auth/register", register);
router.post("/auth/login", login);
router.get("/auth/me", verifyMember, getMe);

module.exports = router;
