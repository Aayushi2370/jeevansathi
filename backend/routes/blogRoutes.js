const express = require("express");
const router = express.Router();

const {
  upload,
  getBlogs,
  getBlog,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
} = require("../controllers/blogController");

const { verifyAdmin } = require("../middleware/authMiddleware");

const blogUpload = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "banner", maxCount: 1 },
]);

router.get("/", getBlogs);
router.get("/slug/:slug", getBlogBySlug);
router.get("/:id", getBlog);

router.post("/", verifyAdmin, blogUpload, createBlog);
router.put("/:id", verifyAdmin, blogUpload, updateBlog);
router.delete("/:id", verifyAdmin, deleteBlog);

module.exports = router;
