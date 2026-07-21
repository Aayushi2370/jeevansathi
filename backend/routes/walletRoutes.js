const express = require("express");
const router = express.Router();

const { getWallets } = require("../controllers/walletController");
const { verifyAdmin } = require("../middleware/authMiddleware");

router.get("/", verifyAdmin, getWallets);

module.exports = router;
