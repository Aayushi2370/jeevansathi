const express = require("express");
const router = express.Router();

const { getTickets } = require("../controllers/ticketController");
const { verifyAdmin } = require("../middleware/authMiddleware");

router.get("/", verifyAdmin, getTickets);

module.exports = router;
