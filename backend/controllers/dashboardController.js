const db = require("../config/db");

exports.getDashboardStats = async (req, res) => {
  try {
    const [members] = await db.query(`
      SELECT COUNT(*) totalMembers
      FROM members
      WHERE deleted_at IS NULL
    `);

    const [male] = await db.query(`
      SELECT COUNT(*) totalMale
      FROM members
      WHERE gender = 1
      AND deleted_at IS NULL
    `);

    const [female] = await db.query(`
      SELECT COUNT(*) totalFemale
      FROM members
      WHERE gender = 2
      AND deleted_at IS NULL
    `);

    const [premium] = await db.query(`
      SELECT COUNT(*) totalPremium
      FROM members
      WHERE current_package_id IS NOT NULL
      AND current_package_id > 0
      AND deleted_at IS NULL
    `);

    const [revenue] = await db.query(`
      SELECT COALESCE(SUM(amount), 0) AS totalRevenue
      FROM package_payments
      WHERE payment_status IN ('paid', 'Success', 'success')
    `);

    res.json({
      totalMembers: members[0].totalMembers,
      totalMale: male[0].totalMale,
      totalFemale: female[0].totalFemale,
      totalPremium: premium[0].totalPremium,
      totalRevenue: revenue[0].totalRevenue,
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: err.message,
    });
  }
};