const pool = require("../db/pool");
const bcrypt = require("bcrypt");
const { body, validationResult } = require("express-validator");

const signupValidation = [
  body("first_name").trim().notEmpty().withMessage("First name is required."),
  body("last_name").trim().notEmpty().withMessage("Last name is required."),
  body("username")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must have at least 6 characters."),
  body("confirmPassword")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match."),
];
function signupGet(req, res) {
  res.render("signup", { errors: [] });
}

async function signupPost(req, res) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render("signup", {
      errors: errors.array(),
    });
  }

  const { first_name, last_name, username, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users
       (first_name, last_name, username, password)
       VALUES ($1, $2, $3, $4)`,
      [first_name, last_name, username, hashedPassword]
    );

    res.redirect("/login");
  } catch (error) {
    if (error.code === "23505") {
      return res.status(400).render("signup", {
        errors: [{ msg: "Username already exists." }],
      });
    }

    console.error(error);
    res.status(500).send("Something went wrong.");
  }
}

function loginGet(req, res) {
  res.render("login", {
    error: req.query.error ? "Invalid email or password." : null,
  });
}

function joinClubGet(req, res) {
  res.render("join-club", { error: null });
}

async function joinClubPost(req, res) {
  const { passcode } = req.body;

  const isMember = passcode === process.env.CLUB_PASSCODE;
  const isAdmin = passcode === process.env.ADMIN_PASSCODE;

  if (!isMember && !isAdmin) {
    return res.status(400).render("join-club", {
      error: "Incorrect passcode.",
    });
  }

  try {
    await pool.query(
      `UPDATE users
       SET membership_status = TRUE,
           is_admin = CASE WHEN $1 THEN TRUE ELSE is_admin END
       WHERE id = $2`,
      [isAdmin, req.user.id]
    );

    const result = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [req.user.id]
    );

    req.user = result.rows[0];

    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong.");
  }
}

module.exports = {
  signupValidation,
  signupGet,
  signupPost,
  loginGet,
  joinClubGet,
  joinClubPost,
};
function signupGet(req, res) {
  res.render("signup", { errors: [] });
}

async function signupPost(req, res) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render("signup", {
      errors: errors.array(),
    });
  }

  const { first_name, last_name, username, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users
       (first_name, last_name, username, password)
       VALUES ($1, $2, $3, $4)`,
      [first_name, last_name, username, hashedPassword]
    );

    res.redirect("/login");
  } catch (error) {
    if (error.code === "23505") {
      return res.status(400).render("signup", {
        errors: [{ msg: "Username already exists." }],
      });
    }

    console.error(error);
    res.status(500).send("Something went wrong.");
  }
}

function loginGet(req, res) {
  res.render("login", { error: null });
}

function joinClubGet(req, res) {
  res.render("join-club", { error: null });
}

async function joinClubPost(req, res) {
  const { passcode } = req.body;

  const isMember = passcode === process.env.CLUB_PASSCODE;
  const isAdmin = passcode === process.env.ADMIN_PASSCODE;

  if (!isMember && !isAdmin) {
    return res.status(400).render("join-club", {
      error: "Incorrect passcode.",
    });
  }

  try {
    await pool.query(
      `UPDATE users
       SET membership_status = TRUE,
           is_admin = CASE WHEN $1 THEN TRUE ELSE is_admin END
       WHERE id = $2`,
      [isAdmin, req.user.id]
    );

    await refreshUser(req);

    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong.");
  }
}

async function refreshUser(req) {
  const result = await pool.query(
    "SELECT * FROM users WHERE id = $1",
    [req.user.id]
  );

  req.user = result.rows[0];
}

module.exports = {
  signupValidation,
  signupGet,
  signupPost,
  loginGet,
  joinClubGet,
  joinClubPost,
};

