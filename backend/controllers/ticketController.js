const db = require("../config/db");

exports.getTickets = async (req, res) => {
  try {

    const [rows] = await db.query(`
      SELECT *
      FROM support_tickets
      ORDER BY id DESC
    `);

    res.json(rows);

  } catch (error) {
    console.log(error);
    res.status(500).json([]);
  }
};