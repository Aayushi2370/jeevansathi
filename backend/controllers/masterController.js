const db = require("../config/db");

// Get All Religions
exports.getReligions = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id,name
      FROM religions
      ORDER BY name ASC
    `);

    res.json(rows);
  } catch (err) {
    console.log(err);
    res.status(500).json([]);
  }
};

// Get Castes By Religion
exports.getCastes = async (req, res) => {
  try {
    const { religionId } = req.params;

    const [rows] = await db.query(
      `
      SELECT
      id,
      name
      FROM castes
      WHERE religion_id=?
      ORDER BY name ASC
      `,
      [religionId]
    );

    res.json(rows);

  } catch (err) {
    console.log(err);
    res.status(500).json([]);
  }
};