const db = require("../config/db");
const bcrypt = require("bcrypt");

// ======================================
// GET MEMBERS
// ======================================

exports.getMembers = async (req, res) => {
  try {
    const {
      search,
      religion,
      caste,
      gender,
      city,
      state,
      language,
      occupation,
      minAge,
      maxAge,
      slug,
    } = req.query;

    const isAdmin = req.user?.role === "admin";

    let sql = `
      SELECT
        m.id,
        m.user_id,
        u.code,
        u.first_name,
        u.last_name,
        u.email,
        u.phone,
        u.membership,
        u.approved,
        m.gender,
        m.birthday,
        m.created_at,
        m.current_package_id,
        p.name AS package_name,
        p.validity AS package_validity,
        r.id AS religion_id,
        r.name AS religion,
        c.id AS caste_id,
        c.name AS caste,
        ci.id AS city_id,
        ci.name AS city,
        s.id AS state_id,
        s.name AS state,
        l.id AS language_id,
        l.name AS language,
        o.id AS occupation_id,
        o.occupation_name AS occupation
      FROM members m
      LEFT JOIN users u ON u.id = m.user_id
      LEFT JOIN religions r ON r.id = m.religion_id
      LEFT JOIN castes c ON c.id = m.caste_id
      LEFT JOIN cities ci ON ci.id = m.city_id
      LEFT JOIN states s ON s.id = m.state_id
      LEFT JOIN languages l ON l.id = m.language_id
      LEFT JOIN occupations o ON o.id = m.occupation_id
      LEFT JOIN packages p ON p.id = m.current_package_id
      WHERE 1=1
      AND (m.deleted_at IS NULL)
    `;

    if (!isAdmin) {
      sql += ` AND u.approved = 1`;
    }

    const params = [];

    // Search

    if (search) {

      sql += `
      AND (

        u.first_name LIKE ?

        OR u.last_name LIKE ?

        OR u.code LIKE ?

        OR u.phone LIKE ?

        OR r.name LIKE ?

        OR c.name LIKE ?

        OR ci.name LIKE ?

        OR s.name LIKE ?

        OR l.name LIKE ?

        OR o.occupation_name LIKE ?

      )
      `;

      const value = `%${search}%`;

      params.push(
        value,
        value,
        value,
        value,
        value,
        value,
        value,
        value,
        value,
        value
      );
    }



    // Slug — community pages e.g. bihari-matrimonial, hindi-delhi-matrimonial
    if (slug) {
      const slugName = slug
        .replace("-matrimonial", "")
        .replace(/-/g, " ")
        .trim()
        .toLowerCase();

      sql += `
      AND (
        LOWER(l.name) = ?
        OR LOWER(l.name) LIKE ?
        OR LOWER(r.name) = ?
        OR LOWER(c.name) = ?
      )
      `;

      params.push(slugName, `${slugName}%`, slugName, slugName);
    }

    if (religion) {
      sql += ` AND m.religion_id=?`;
      params.push(religion);
    }

    if (caste) {
      sql += ` AND m.caste_id=?`;
      params.push(caste);
    }

    if (gender) {
      sql += ` AND m.gender=?`;
      params.push(gender);
    }

    if (occupation) {
      sql += ` AND m.occupation_id=?`;
      params.push(occupation);
    }

    if (language) {
      sql += ` AND m.language_id=?`;
      params.push(language);
    }

    if (state) {
      sql += ` AND m.state_id=?`;
      params.push(state);
    }

    if (city) {
      sql += ` AND m.city_id=?`;
      params.push(city);
    }

    if (minAge) {
      sql += `
      AND
      TIMESTAMPDIFF(
      YEAR,
      m.birthday,
      CURDATE()
      )>=?
      `;
      params.push(minAge);
    }

    if (maxAge) {
      sql += `
      AND
      TIMESTAMPDIFF(
      YEAR,
      m.birthday,
      CURDATE()
      )<=?
      `;
      params.push(maxAge);
    }

    sql += `
      ORDER BY
      m.id DESC
    `;

    const [rows] = await db.query(sql, params);

    res.json(rows);

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};

exports.getCountries = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, name
      FROM countries
      WHERE deleted_at IS NULL
      ORDER BY name
    `);

    res.json(rows);
  } catch (err) {
    console.log(err);
    res.status(500).json([]);
  }
};

// ======================================
// RELIGIONS
// ======================================

exports.getReligions = async (req, res) => {

  try {

    const [rows] = await db.query(`
      SELECT
      id,
      name
      FROM religions
      ORDER BY name
    `);

    res.json(rows);

  } catch (err) {

    console.log(err);

    res.status(500).json([]);

  }

};

// ======================================
// CASTES
// ======================================

exports.getCastes = async (req, res) => {

  try {

    const { religion } = req.query;

    let sql = `
      SELECT
      id,
      name
      FROM castes
    `;

    const params = [];

    if (religion) {

      sql += `
      WHERE religion_id=?
      `;

      params.push(religion);

    }

    sql += `
      ORDER BY name
    `;

    const [rows] = await db.query(sql, params);

    res.json(rows);

  } catch (err) {

    console.log(err);

    res.status(500).json([]);

  }

};


// ======================================
// GET MEMBER BY ID
// ======================================

exports.getMemberById = async (req, res) => {
  try {

    const { id } = req.params;

    const [rows] = await db.query(
      `
      SELECT

        m.*,

        u.first_name,
        u.last_name,
        u.email,
        u.phone,
        u.code,

        r.name AS religion,
        c.name AS caste,
        ci.name AS city,
        s.name AS state,
        l.name AS language,
        o.occupation_name AS occupation
      FROM members m

      LEFT JOIN users u
      ON u.id=m.user_id

      LEFT JOIN religions r
      ON r.id=m.religion_id

      LEFT JOIN castes c
      ON c.id=m.caste_id

      LEFT JOIN cities ci
      ON ci.id=m.city_id

      LEFT JOIN states s
      ON s.id=m.state_id

      LEFT JOIN languages l
      ON l.id=m.language_id

      LEFT JOIN occupations o
      ON o.id=m.occupation_id

      WHERE m.id=?
      `,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    res.json(rows[0]);

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};


// ======================================
// CITIES (Jeevansathi Style)
// ======================================

exports.getCities = async (req, res) => {

  try {

    const {
      state_id,
      search,
    } = req.query;

    let sql = `
      SELECT
      id,
      name
      FROM cities
      WHERE deleted_at IS NULL
    `;

    const params = [];

    if (state_id) {

      sql += `
      AND state_id=?
      `;

      params.push(state_id);

    }

    if (search) {

      sql += `
      AND name LIKE ?
      `;

      params.push(`%${search}%`);

    }

    sql += `
      ORDER BY name
      LIMIT 100
    `;

    const [rows] = await db.query(sql, params);

    res.json(rows);

  } catch (err) {

    console.log(err);

    res.status(500).json([]);

  }

};


// ======================================
// STATES
// ======================================

exports.getStates = async (req, res) => {

  try {

    const { search, country_id } = req.query;
    const countryId = country_id || "101";

    let sql = `
      SELECT
      id,
      name
      FROM states
      WHERE
      deleted_at IS NULL
      AND country_id = ?
    `;

    const params = [countryId];

    if (search) {

      sql += `
      AND name LIKE ?
      `;

      params.push(`%${search}%`);

    }

    sql += `
      ORDER BY name
    `;

    const [rows] = await db.query(sql, params);

    res.json(rows);

  } catch (err) {

    console.log(err);

    res.status(500).json([]);

  }

};


// ======================================
// LANGUAGES
// ======================================

exports.getLanguages = async (req, res) => {

  try {

    const { search } = req.query;

    let sql = `
      SELECT
      id,
      name
      FROM languages
      WHERE deleted_at IS NULL
    `;

    const params = [];

    if (search) {

      sql += `
      AND name LIKE ?
      `;

      params.push(`%${search}%`);

    }

    sql += `
      ORDER BY name
    `;

    const [rows] = await db.query(sql, params);

    res.json(rows);

  } catch (err) {

    console.log(err);

    res.status(500).json([]);

  }

};


// ======================================
// OCCUPATIONS
// ======================================

exports.getOccupations = async (req, res) => {

  try {

    const { search } = req.query;

    let sql = `
      SELECT
      id,
      occupation_name AS name
      FROM occupations
      WHERE 1=1
    `;

    const params = [];

    if (search) {

      sql += `
      AND occupation_name LIKE ?
      `;

      params.push(`%${search}%`);

    }

    sql += `
      ORDER BY occupation_name
    `;

    const [rows] = await db.query(sql, params);

    res.json(rows);

  } catch (err) {

    console.log(err);

    res.status(500).json([]);

  }

};
// ======================================
// CREATE MEMBER
// ======================================

exports.createMember = async (req, res) => {
  try {

    const {
      first_name,
      last_name,
      email,
      phone,
      password,
      gender,
      birthday,
      religion_id,
      caste_id,
      language_id,
      state_id,
      city_id,
      occupation_id,
    } = req.body;

    if (!first_name || !last_name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    // Duplicate Email
    const [emailExists] = await db.query(
      "SELECT id FROM users WHERE email=? LIMIT 1",
      [email]
    );

    if (emailExists.length) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    // Duplicate Phone
    const [phoneExists] = await db.query(
      "SELECT id FROM users WHERE phone=? LIMIT 1",
      [phone]
    );

    if (phoneExists.length) {
      return res.status(400).json({
        success: false,
        message: "Phone already exists",
      });
    }

    const hash = await bcrypt.hash(password, 10);

    const memberCode =
      "JS" + Math.floor(100000 + Math.random() * 900000);

    const [user] = await db.query(
      `
      INSERT INTO users
      (
        user_type,
        membership,
        code,
        first_name,
        last_name,
        email,
        phone,
        password,
        approved,
        balance
      )
      VALUES (?,?,?,?,?,?,?,?,?,?)
      `,
      [
        "member",
        1,
        memberCode,
        first_name,
        last_name,
        email,
        phone,
        hash,
        1,
        0,
      ]
    );

    await db.query(
      `
      INSERT INTO members
      (
        user_id,
        gender,
        birthday,
        religion_id,
        caste_id,
        language_id,
        state_id,
        city_id,
        occupation_id
      )
      VALUES (?,?,?,?,?,?,?,?,?)
      `,
      [
        user.insertId,
        gender,
        birthday,
        religion_id,
        caste_id,
        language_id,
        state_id,
        city_id,
        occupation_id,
      ]
    );

    res.json({
      success: true,
      message: "Member Created Successfully",
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};


// ======================================
// UPDATE MEMBER
// ======================================

exports.updateMember = async (req, res) => {

  try {

    const { id } = req.params;

    const {
      first_name,
      last_name,
      email,
      phone,
      gender,
      birthday,
      religion_id,
      caste_id,
      language_id,
      state_id,
      city_id,
      occupation_id,
    } = req.body;

    const [member] = await db.query(
      "SELECT user_id FROM members WHERE id=?",
      [id]
    );

    if (!member.length) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    const userId = member[0].user_id;

    await db.query(
      `
      UPDATE users
      SET
        first_name=?,
        last_name=?,
        email=?,
        phone=?
      WHERE id=?
      `,
      [
        first_name,
        last_name,
        email,
        phone,
        userId,
      ]
    );

    await db.query(
      `
      UPDATE members
      SET
        gender=?,
        birthday=?,
        religion_id=?,
        caste_id=?,
        language_id=?,
        state_id=?,
        city_id=?,
        occupation_id=?
      WHERE id=?
      `,
      [
        gender,
        birthday,
        religion_id,
        caste_id,
        language_id,
        state_id,
        city_id,
        occupation_id,
        id,
      ]
    );

    res.json({
      success: true,
      message: "Member Updated Successfully",
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }

};


// ======================================
// DELETE MEMBER
// ======================================

exports.deleteMember = async (req, res) => {

  try {

    const { id } = req.params;

    const [member] = await db.query(
      "SELECT user_id FROM members WHERE id=?",
      [id]
    );

    if (!member.length) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    await db.query(
      "DELETE FROM members WHERE id=?",
      [id]
    );

    await db.query(
      "DELETE FROM users WHERE id=?",
      [member[0].user_id]
    );

    res.json({
      success: true,
      message: "Member Deleted Successfully",
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }

};