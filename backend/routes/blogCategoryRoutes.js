const express = require("express");
const router = express.Router();

const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/blogCategoryController");

const { verifyAdmin } = require("../middleware/authMiddleware");

router.get("/", getCategories);
router.get("/:id", getCategory);

router.post("/", verifyAdmin, createCategory);
router.put("/:id", verifyAdmin, updateCategory);
router.delete("/:id", verifyAdmin, deleteCategory);

module.exports = router;
