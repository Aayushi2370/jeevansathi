const db = require("../config/db");

exports.getContacts = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
      id,
      name,
      email,
      subject,
      description,
      status,
      created_at
      FROM contact_us
      ORDER BY id DESC
    `);

    res.json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json([]);
  }
};

exports.submitContact = async (req, res) => {
  try {
    const { name, email, subject, description } = req.body;

    if (!name || !email || !subject || !description) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    await db.query(
      `INSERT INTO contact_us (name, email, subject, description, status)
       VALUES (?, ?, ?, ?, ?)`,
      [name.trim(), email.trim(), subject.trim(), description.trim(), "pending"]
    );

    res.status(201).json({
      success: true,
      message: "Your message has been submitted. We will get back to you soon.",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Failed to submit. Please try again later.",
    });
  }
};

exports.updateContactStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    await db.query(`UPDATE contact_us SET status = ? WHERE id = ?`, [
      status,
      id,
    ]);

    res.json({
      success: true,
      message: "Status updated",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Update failed" });
  }
};
