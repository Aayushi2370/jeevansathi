const express = require("express");
const router = express.Router();

const {
  getPayments,
  getPaymentById,
  addPayment,
  updatePayment,
  deletePayment,
} = require("../controllers/paymentController");

const { verifyAdmin } = require("../middleware/authMiddleware");

router.get("/", verifyAdmin, getPayments);
router.get("/:id", verifyAdmin, getPaymentById);
router.post("/", verifyAdmin, addPayment);
router.put("/:id", verifyAdmin, updatePayment);
router.delete("/:id", verifyAdmin, deletePayment);

module.exports = router;
