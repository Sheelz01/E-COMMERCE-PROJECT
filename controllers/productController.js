// controllers/productController.js
const { createProduct, getAllProducts } = require("../models/productModel");

// Add product (Admins only)
const addProduct = async (req, res) => {
  console.log("Request body:", req.body);

  const { name, category, price } = req.body;

  if (!name || !category || !price) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const product = await createProduct(name, category, price);
    console.log("Product added:", product);

    res.status(201).json({
      message: "Product added",
      product,
    });
  } catch (error) {
    console.error("❌ Error adding product:", error); // detailed logging
    res.status(500).json({
      error: "Server error. See server logs for details",
      details: error.message, // include actual error message
    });
  }
};

// Get all products
const listProducts = async (req, res) => {
  try {
    const products = await getAllProducts();
    console.log("Listing products:", products);
    res.json(products);
  } catch (error) {
    console.error("❌ Error fetching products:", error); // detailed logging
    res.status(500).json({
      error: "Server error. See server logs for details",
      details: error.message, // include actual error message
    });
  }
};

module.exports = { addProduct, listProducts };
