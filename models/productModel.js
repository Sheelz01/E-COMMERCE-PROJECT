// models/productModel.js
const pool = require("../config/db");

// Create a new product in the database
const createProduct = async (name, category, price) => {
  const result = await pool.query(
    `INSERT INTO products (name, category, price)
     VALUES ($1, $2, $3)
     RETURNING id, name, category, price`,
    [name, category, price]
  );
  return result.rows[0];
};

// Get all products from the database
const getAllProducts = async () => {
  const result = await pool.query(
    `SELECT id, name, category, price FROM products ORDER BY id ASC`
  );
  return result.rows;
};

module.exports = { createProduct, getAllProducts };
