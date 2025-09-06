// routes/productRoutes.js
const express = require("express");
const { addProduct, listProducts } = require("../controllers/productController");
const { authenticateToken } = require("../middleware/auth");
const { checkAdmin } = require("../middleware/roleCheck"); // new role-check middleware

const router = express.Router();

// Public route: get all products
router.get("/", listProducts);

// Admin route: add a new product
router.post("/", authenticateToken, checkAdmin, addProduct);

// Later you can add:
// router.put("/:id", authenticateToken, checkAdmin, updateProduct);
// router.delete("/:id", authenticateToken, checkAdmin, deleteProduct);

module.exports = router;
