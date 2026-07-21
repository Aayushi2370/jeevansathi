const express = require("express");
const router = express.Router();

const dashboardController = require("../controllers/dashboardController");
const { verifyAdmin } = require("../middleware/authMiddleware");

router.get("/stats", verifyAdmin, dashboardController.getDashboardStats);

module.exports = router;
