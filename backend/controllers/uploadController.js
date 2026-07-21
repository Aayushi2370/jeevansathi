const db = require("../config/db");

exports.getUploads = async (req, res) => {
  try {

    const [rows] = await db.query(`
      SELECT *
      FROM uploads
      ORDER BY id DESC
    `);

    res.json(rows);

  } catch (error) {
    console.log(error);
    res.status(500).json([]);
  }
};