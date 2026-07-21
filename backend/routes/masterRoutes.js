const express = require("express");

const router = express.Router();

const {
  getReligions,
  getCastes,
} = require("../controllers/masterController");

router.get("/religions", getReligions);

router.get("/castes/:religionId", getCastes);

module.exports = router;