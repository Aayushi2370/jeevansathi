const db = require("../config/db");

// Get All Stories
exports.getHappyStories = async (req, res) => {
  try {
    const { approved } = req.query;

    let sql = `
      SELECT
        id,
        user_id,
        title,
        details,
        partner_name,
        photos,
        video_provider,
        video_link,
        approved,
        created_at
      FROM happy_stories
      WHERE 1=1
    `;

    const params = [];

    if (approved === "1" || approved === "true") {
      sql += ` AND approved = 1`;
    }

    sql += ` ORDER BY id DESC`;

    const [rows] = await db.query(sql, params);

    res.json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json([]);
  }
};

// Get Single Story
exports.getHappyStory = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM happy_stories WHERE id=?",
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Story Not Found",
      });
    }

    res.json(rows[0]);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
    });
  }
};

// Add Story
exports.addHappyStory = async (req, res) => {
  try {
    const {
      user_id,
      title,
      details,
      partner_name,
      photos,
      video_provider,
      video_link,
      approved,
    } = req.body;

    await db.query(
      `
      INSERT INTO happy_stories
      (
        user_id,
        title,
        details,
        partner_name,
        photos,
        video_provider,
        video_link,
        approved
      )
      VALUES (?,?,?,?,?,?,?,?)
    `,
      [
        user_id,
        title,
        details,
        partner_name,
        photos,
        video_provider,
        video_link,
        approved,
      ]
    );

    res.json({
      success: true,
      message: "Story Added Successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
    });
  }
};

// Update Story
exports.updateHappyStory = async (req, res) => {
  try {
    const {
      user_id,
      title,
      details,
      partner_name,
      photos,
      video_provider,
      video_link,
      approved,
    } = req.body;

    await db.query(
      `
      UPDATE happy_stories
      SET
      user_id=?,
      title=?,
      details=?,
      partner_name=?,
      photos=?,
      video_provider=?,
      video_link=?,
      approved=?
      WHERE id=?
    `,
      [
        user_id,
        title,
        details,
        partner_name,
        photos,
        video_provider,
        video_link,
        approved,
        req.params.id,
      ]
    );

    res.json({
      success: true,
      message: "Story Updated Successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
    });
  }
};

// Delete Story
exports.deleteHappyStory = async (req, res) => {
  try {
    await db.query(
      "DELETE FROM happy_stories WHERE id=?",
      [req.params.id]
    );

    res.json({
      success: true,
      message: "Story Deleted Successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
    });
  }
};