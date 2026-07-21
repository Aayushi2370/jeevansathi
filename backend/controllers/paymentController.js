const db = require("../config/db");

// Get All Payments
exports.getPayments = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        pp.id,
        pp.package_id,
        pp.user_id,
        pp.payment_method,
        pp.payment_status,
        pp.amount,
        pp.created_at,
        u.first_name,
        u.last_name,
        u.code AS user_code,
        p.name AS package_name
      FROM package_payments pp
      LEFT JOIN users u ON u.id = pp.user_id
      LEFT JOIN packages p ON p.id = pp.package_id
      ORDER BY pp.id DESC
    `);

    res.json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json([]);
  }
};

// Get Single Payment
exports.getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `SELECT * FROM package_payments WHERE id=?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    res.json(rows[0]);
  } catch (error) {
    console.log(error);
    res.status(500).json({});
  }
};

// Add Payment
exports.addPayment = async (req, res) => {
  try {
    const {
      package_id,
      user_id,
      payment_method,
      payment_status,
      amount,
    } = req.body;

    await db.query(
      `INSERT INTO package_payments
      (package_id,user_id,payment_method,payment_status,amount)
      VALUES(?,?,?,?,?)`,
      [
        package_id,
        user_id,
        payment_method,
        payment_status,
        amount,
      ]
    );

    res.json({
      success: true,
      message: "Payment Added Successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
    });
  }
};

// Update Payment
exports.updatePayment = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      package_id,
      user_id,
      payment_method,
      payment_status,
      amount,
    } = req.body;

    await db.query(
      `UPDATE package_payments
       SET
       package_id=?,
       user_id=?,
       payment_method=?,
       payment_status=?,
       amount=?
       WHERE id=?`,
      [
        package_id,
        user_id,
        payment_method,
        payment_status,
        amount,
        id,
      ]
    );

    res.json({
      success: true,
      message: "Payment Updated Successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
    });
  }
};

// Delete Payment
exports.deletePayment = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query(
      `DELETE FROM package_payments WHERE id=?`,
      [id]
    );

    res.json({
      success: true,
      message: "Payment Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
    });
  }
};