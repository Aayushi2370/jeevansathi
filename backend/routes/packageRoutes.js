const express = require("express");
const router = express.Router();

const upload = require("../middleware/uploadPackage");

const {
  getPackages,
  getPackage,
  createPackage,
  updatePackage,
  deletePackage,
} = require("../controllers/packageController");

const { verifyAdmin } = require("../middleware/authMiddleware");

router.get("/", getPackages);
router.get("/:id", getPackage);

router.post("/", verifyAdmin, upload.single("image"), createPackage);
router.put("/:id", verifyAdmin, upload.single("image"), updatePackage);
router.delete("/:id", verifyAdmin, deletePackage);

module.exports = router;
