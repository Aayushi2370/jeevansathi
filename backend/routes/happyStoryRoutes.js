const express = require("express");
const router = express.Router();

const {
  getHappyStories,
  getHappyStory,
  addHappyStory,
  updateHappyStory,
  deleteHappyStory,
} = require("../controllers/happyStoryController");

const { verifyAdmin } = require("../middleware/authMiddleware");

router.get("/", getHappyStories);
router.get("/:id", getHappyStory);

router.post("/", verifyAdmin, addHappyStory);
router.put("/:id", verifyAdmin, updateHappyStory);
router.delete("/:id", verifyAdmin, deleteHappyStory);

module.exports = router;
