// models/userModel.js
const bcrypt = require("bcryptjs");
const pool = require("../config/db");

// Create new user
const createUser = async (name, email, password, isAdmin = false) => {
  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, is_admin)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, is_admin, created_at`,
    [name, email, hashedPassword, isAdmin]
  );

  return result.rows[0];
};

// Find user by email
const findUserByEmail = async (email) => {
  const result = await pool.query(
    `SELECT * FROM users WHERE email = $1 LIMIT 1`,
    [email]
  );
  return result.rows[0];
};

module.exports = { createUser, findUserByEmail };
