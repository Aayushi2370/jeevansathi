const db = require("../config/db");

exports.getWallets = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
      id,
      user_id,
      amount,
      payment_method,
      approval,
      created_at
      FROM wallets
      ORDER BY id DESC
    `);

    res.json(rows);
  } catch (error) {
    console.log(error);

    res.status(500).json([]);
  }
};