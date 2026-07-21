const express = require("express");
const router = express.Router();

const {
  createOrder,
  verifyPayment,
  getKey,
} = require("../controllers/razorpayController");

const { verifyMember } = require("../middleware/authMiddleware");

router.get("/key", getKey);
router.post("/create-order", verifyMember, createOrder);
router.post("/verify", verifyMember, verifyPayment);

module.exports = router;
