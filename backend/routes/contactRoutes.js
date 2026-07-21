const express = require("express");
const router = express.Router();

const { getContacts, submitContact, updateContactStatus } = require("../controllers/contactController");
const { verifyAdmin } = require("../middleware/authMiddleware");

router.get("/", verifyAdmin, getContacts);
router.post("/", submitContact);
router.put("/:id/status", verifyAdmin, updateContactStatus);

module.exports = router;
