const express = require("express");
const router = express.Router();

const { getUploads } = require("../controllers/uploadController");
const { verifyAdmin } = require("../middleware/authMiddleware");

router.get("/", verifyAdmin, getUploads);

module.exports = router;
