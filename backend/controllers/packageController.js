const db = require("../config/db");

// =====================
// Get All Packages
// =====================
exports.getPackages = async (req, res) => {
  try {
    const { active } = req.query;

    let sql = `SELECT * FROM packages WHERE 1=1`;
    const params = [];

    if (active === "1" || active === "true") {
      sql += ` AND active = 1`;
    }

    sql += ` ORDER BY id DESC`;

    const [rows] = await db.query(sql, params);

    res.json(rows);

  } catch (err) {
    console.log(err);
    res.status(500).json([]);
  }
};

// =====================
// Get Single Package
// =====================
exports.getPackage = async (req, res) => {
  try {

    const { id } = req.params;

    const [rows] = await db.query(
      `
      SELECT *
      FROM packages
      WHERE id=?
      `,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    res.json(rows[0]);

  } catch (err) {

    console.log(err);
    res.status(500).json({});

  }
};

// =====================
// Create Package
// =====================
exports.createPackage = async (req, res) => {

  try {

    const {
      name,
      express_interest,
      photo_gallery,
      contact,
      profile_viewers_view,
      profile_image_view,
      gallery_image_view,
      auto_profile_match,
      price,
      active,
      validity,
    } = req.body;

    const image = req.file
      ? req.file.filename
      : "";

    await db.query(
      `
      INSERT INTO packages
      (
        name,
        express_interest,
        photo_gallery,
        contact,
        profile_viewers_view,
        profile_image_view,
        gallery_image_view,
        auto_profile_match,
        price,
        active,
        validity,
        image
      )
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
      `,
      [
        name,
        express_interest,
        photo_gallery,
        contact,
        profile_viewers_view,
        profile_image_view,
        gallery_image_view,
        auto_profile_match,
        price,
        active,
        validity,
        image,
      ]
    );

    res.json({
      success: true,
      message: "Package Added Successfully",
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });

  }

};

// =====================
// Update Package
// =====================
exports.updatePackage = async (req, res) => {

  try {

    const { id } = req.params;

    const {
      name,
      express_interest,
      photo_gallery,
      contact,
      profile_viewers_view,
      profile_image_view,
      gallery_image_view,
      auto_profile_match,
      price,
      active,
      validity,
    } = req.body;

    // Old Image
    const [oldData] = await db.query(
      "SELECT image FROM packages WHERE id=?",
      [id]
    );

    let image = oldData[0]?.image || "";

    if (req.file) {
      image = req.file.filename;
    }

    await db.query(
      `
      UPDATE packages
      SET
      name=?,
      express_interest=?,
      photo_gallery=?,
      contact=?,
      profile_viewers_view=?,
      profile_image_view=?,
      gallery_image_view=?,
      auto_profile_match=?,
      price=?,
      active=?,
      validity=?,
      image=?
      WHERE id=?
      `,
      [
        name,
        express_interest,
        photo_gallery,
        contact,
        profile_viewers_view,
        profile_image_view,
        gallery_image_view,
        auto_profile_match,
        price,
        active,
        validity,
        image,
        id,
      ]
    );

    res.json({
      success: true,
      message: "Package Updated Successfully",
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });

  }

};

// =====================
// Delete Package
// =====================
exports.deletePackage = async (req, res) => {

  try {

    const { id } = req.params;

    await db.query(
      "DELETE FROM packages WHERE id=?",
      [id]
    );

    res.json({
      success: true,
      message: "Package Deleted Successfully",
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });

  }

};