const express = require("express");
const router = express.Router();

const {
  getMembers,
  createMember,
  getMemberById,
  updateMember,
  deleteMember,
  getReligions,
  getCastes,
  getCities,
  getStates,
  getLanguages,
  getOccupations,
  getCountries,
} = require("../controllers/memberController");

const { verifyAdmin } = require("../middleware/authMiddleware");
const { optionalAuth } = require("../middleware/optionalAuth");

router.get("/countries", getCountries);
router.get("/states", getStates);
router.get("/cities", getCities);
router.get("/religions", getReligions);
router.get("/castes", getCastes);
router.get("/languages", getLanguages);
router.get("/occupations", getOccupations);

router.get("/", optionalAuth, getMembers);
router.get("/:id", getMemberById);

router.post("/", verifyAdmin, createMember);
router.put("/:id", verifyAdmin, updateMember);
router.delete("/:id", verifyAdmin, deleteMember);

module.exports = router;
