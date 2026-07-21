const db = require("../config/db");

exports.getSettings = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM settings
      ORDER BY id ASC
    `);

    res.json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json([]);
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { settings } = req.body;

    if (!Array.isArray(settings) || !settings.length) {
      return res.status(400).json({
        success: false,
        message: "Settings array is required",
      });
    }

    for (const item of settings) {
      if (!item.id) continue;
      await db.query(
        `UPDATE settings SET value = ? WHERE id = ?`,
        [item.value ?? "", item.id]
      );
    }

    res.json({
      success: true,
      message: "Settings updated successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Failed to update settings",
    });
  }
};
