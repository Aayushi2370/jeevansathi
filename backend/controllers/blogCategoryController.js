const db = require("../config/db");

exports.getCategories = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM blog_categories
      WHERE deleted_at IS NULL
      ORDER BY id DESC
    `);

    res.json(rows);
  } catch (err) {
    console.log(err);
    res.status(500).json([]);
  }
};

exports.getCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `
      SELECT *
      FROM blog_categories
      WHERE id=?
      `,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.json(rows[0]);
  } catch (err) {
    console.log(err);
    res.status(500).json({});
  }
};

exports.createCategory = async (req, res) => {
  try {
    const {
      category_name,
      slug,
    } = req.body;

    await db.query(
      `
      INSERT INTO blog_categories
      (
        category_name,
        slug
      )
      VALUES (?,?)
      `,
      [
        category_name,
        slug,
      ]
    );

    res.json({
      success: true,
      message: "Category Added Successfully",
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
    });

  }
};

exports.updateCategory = async (req, res) => {

  try {

    const { id } = req.params;

    const {
      category_name,
      slug,
    } = req.body;

    await db.query(
      `
      UPDATE blog_categories
      SET
      category_name=?,
      slug=?
      WHERE id=?
      `,
      [
        category_name,
        slug,
        id,
      ]
    );

    res.json({
      success: true,
      message: "Category Updated Successfully",
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
    });

  }

};

exports.deleteCategory = async (req, res) => {

  try {

    const { id } = req.params;

    await db.query(
      `
      DELETE FROM blog_categories
      WHERE id=?
      `,
      [id]
    );

    res.json({
      success: true,
      message: "Deleted Successfully",
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
    });

  }

};