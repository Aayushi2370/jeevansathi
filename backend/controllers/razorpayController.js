const Razorpay = require("razorpay");
const crypto = require("crypto");
const db = require("../config/db");

function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return null;
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

exports.createOrder = async (req, res) => {
  try {
    const { package_id } = req.body;
    const userId = req.user.id;

    if (!package_id) {
      return res.status(400).json({
        success: false,
        message: "Package ID is required",
      });
    }

    const [packages] = await db.query(
      "SELECT * FROM packages WHERE id = ? AND active = 1 LIMIT 1",
      [package_id]
    );

    if (!packages.length) {
      return res.status(404).json({
        success: false,
        message: "Package not found or inactive",
      });
    }

    const pkg = packages[0];
    const amountPaise = Math.round(Number(pkg.price) * 100);

    if (amountPaise < 100) {
      return res.status(400).json({
        success: false,
        message: "Invalid package price",
      });
    }

    const razorpay = getRazorpayInstance();

    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message:
          "Payment gateway not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend .env",
      });
    }

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `pkg_${package_id}_u${userId}_${Date.now()}`,
      notes: {
        package_id: String(package_id),
        user_id: String(userId),
      },
    });

    res.json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: process.env.RAZORPAY_KEY_ID,
      package: {
        id: pkg.id,
        name: pkg.name,
        price: pkg.price,
        validity: pkg.validity,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to create payment order",
    });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      package_id,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !package_id
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification data",
      });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(503).json({
        success: false,
        message: "Payment gateway not configured",
      });
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }

    const [packages] = await db.query(
      "SELECT * FROM packages WHERE id = ? LIMIT 1",
      [package_id]
    );

    if (!packages.length) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    const pkg = packages[0];
    const userId = req.user.id;

    await db.query(
      `INSERT INTO package_payments
        (package_id, user_id, payment_method, payment_status, amount)
       VALUES (?, ?, ?, ?, ?)`,
      [package_id, userId, "razorpay", "paid", pkg.price]
    );

    await db.query("UPDATE users SET membership = 2 WHERE id = ?", [userId]);

    try {
      await db.query(
        "UPDATE members SET current_package_id = ?, package_validity = ? WHERE user_id = ?",
        [package_id, pkg.validity, userId]
      );
    } catch (err) {
      if (err.code !== "ER_BAD_FIELD_ERROR") throw err;
      try {
        await db.query(
          "UPDATE members SET current_package_id = ? WHERE user_id = ?",
          [package_id, userId]
        );
      } catch (inner) {
        if (inner.code !== "ER_BAD_FIELD_ERROR") throw inner;
      }
    }

    res.json({
      success: true,
      message: "Payment successful! Your premium membership is now active.",
      payment_id: razorpay_payment_id,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message || "Payment verification failed",
    });
  }
};

exports.getKey = async (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!keyId) {
    return res.status(503).json({
      success: false,
      message: "Payment gateway not configured",
    });
  }
  res.json({ success: true, key_id: keyId });
};
