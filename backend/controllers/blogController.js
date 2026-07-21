const db = require("../config/db");
const multer = require("multer");
const path = require("path");

// ================= Upload =================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/blogs");
  },

  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() +
        "-" +
        Math.round(Math.random() * 1e9) +
        path.extname(file.originalname)
    );
  },
});

exports.upload = multer({
  storage,
});

// ================= All Blogs =================

exports.getBlogs = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        b.id,
        b.title,
        b.slug,
        b.image,
        b.short_description,
        b.status,
        b.created_at,
        c.category_name AS category

      FROM blogs b

      LEFT JOIN blog_categories c
      ON b.category_id=c.id

      WHERE b.deleted_at IS NULL

      ORDER BY b.id DESC
    `);

    res.json(rows);
  } catch (err) {
    console.log(err);

    res.status(500).json([]);
  }
};

// ================= Single Blog =================

exports.getBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `
      SELECT b.*, c.category_name AS category
      FROM blogs b
      LEFT JOIN blog_categories c ON b.category_id = c.id
      WHERE b.id = ? AND b.deleted_at IS NULL
      `,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    res.json(rows[0]);
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

exports.getBlogBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const [rows] = await db.query(
      `
      SELECT b.*, c.category_name AS category
      FROM blogs b
      LEFT JOIN blog_categories c ON b.category_id = c.id
      WHERE b.slug = ? AND b.deleted_at IS NULL AND b.status = 1
      LIMIT 1
      `,
      [slug]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    res.json(rows[0]);
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ================= Add Blog =================

exports.createBlog = async (req, res) => {
  try {
    const {
      category_id,
      title,
      slug,
      short_description,
      description,
      meta_title,
      meta_description,
      meta_keywords,
      status,
    } = req.body;

    const image = req.files?.image?.[0]?.filename || null;
    const banner = req.files?.banner?.[0]?.filename || null;

    const baseFields = [
      "category_id",
      "title",
      "slug",
      "image",
      "short_description",
      "description",
      "meta_title",
      "meta_description",
      "meta_keywords",
      "status",
    ];
    const baseValues = [
      category_id,
      title,
      slug,
      image,
      short_description,
      description,
      meta_title,
      meta_description,
      meta_keywords,
      status,
    ];

    try {
      if (banner) {
        await db.query(
          `INSERT INTO blogs
            (category_id, title, slug, image, banner, short_description, description, meta_title, meta_description, meta_keywords, status)
           VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
          [...baseValues.slice(0, 4), banner, ...baseValues.slice(4)]
        );
      } else {
        await db.query(
          `INSERT INTO blogs (${baseFields.join(", ")}) VALUES (${baseFields.map(() => "?").join(", ")})`,
          baseValues
        );
      }
    } catch (insertErr) {
      if (banner && insertErr.code === "ER_BAD_FIELD_ERROR") {
        await db.query(
          `INSERT INTO blogs (${baseFields.join(", ")}) VALUES (${baseFields.map(() => "?").join(", ")})`,
          baseValues
        );
      } else {
        throw insertErr;
      }
    }

    res.json({
      success: true,
      message: "Blog Added Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ================= Update =================

exports.updateBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      category_id,
      title,
      slug,
      short_description,
      description,
      meta_title,
      meta_description,
      meta_keywords,
      status,
    } = req.body;

    const [old] = await db.query(
      `SELECT image, banner FROM blogs WHERE id=?`,
      [id]
    );

    let image = old[0]?.image;
    let banner = old[0]?.banner;

    if (req.files?.image?.[0]) {
      image = req.files.image[0].filename;
    }
    if (req.files?.banner?.[0]) {
      banner = req.files.banner[0].filename;
    }

    try {
      await db.query(
        `UPDATE blogs SET
          category_id=?, title=?, slug=?, image=?, banner=?,
          short_description=?, description=?, meta_title=?,
          meta_description=?, meta_keywords=?, status=?
         WHERE id=?`,
        [
          category_id,
          title,
          slug,
          image,
          banner,
          short_description,
          description,
          meta_title,
          meta_description,
          meta_keywords,
          status,
          id,
        ]
      );
    } catch (updateErr) {
      if (updateErr.code === "ER_BAD_FIELD_ERROR") {
        await db.query(
          `UPDATE blogs SET
            category_id=?, title=?, slug=?, image=?,
            short_description=?, description=?, meta_title=?,
            meta_description=?, meta_keywords=?, status=?
           WHERE id=?`,
          [
            category_id,
            title,
            slug,
            image,
            short_description,
            description,
            meta_title,
            meta_description,
            meta_keywords,
            status,
            id,
          ]
        );
      } else {
        throw updateErr;
      }
    }

    res.json({
      success: true,
      message: "Blog Updated Successfully",
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
    });
  }
};

// ================= Delete =================

exports.deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query(
      `
      UPDATE blogs
      SET deleted_at = NOW()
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