const express = require("express");
const router = express.Router();
const pool = require("../config/db"); // PostgreSQL connection
const { createOrder } = require("../models/orderModel");

// TEMP: for testing without auth
const TEST_USER_ID = 1;

/**
 * Add item(s) to cart
 * Accepts either a single item:
 *   { "productId": 1, "quantity": 2 }
 * or multiple items:
 *   [
 *     { "productId": 1, "quantity": 2 },
 *     { "productId": 3, "quantity": 1 }
 *   ]
 */
router.post("/", async (req, res) => {
  const userId = TEST_USER_ID;
  let items = req.body;

  // Normalize to array if a single object
  if (!Array.isArray(items)) items = [items];

  if (!items.length) {
    return res.status(400).json({ message: "Cart items are required" });
  }

  try {
    for (const item of items) {
      const { productId, quantity } = item;

      if (!productId || !quantity) {
        return res.status(400).json({ message: "Each item must have productId and quantity" });
      }

      const existingItem = await pool.query(
        `SELECT * FROM cart_items WHERE user_id = $1 AND product_id = $2`,
        [userId, productId]
      );

      if (existingItem.rows.length > 0) {
        await pool.query(
          `UPDATE cart_items SET quantity = quantity + $1 WHERE user_id = $2 AND product_id = $3`,
          [quantity, userId, productId]
        );
      } else {
        await pool.query(
          `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)`,
          [userId, productId, quantity]
        );
      }
    }

    // Return updated cart
    const cartItems = await pool.query(
      `SELECT ci.*, p.name, p.price 
       FROM cart_items ci 
       JOIN products p ON ci.product_id = p.id 
       WHERE ci.user_id = $1`,
      [userId]
    );

    res.json({ message: "Items added", cart: cartItems.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add items to cart" });
  }
});

// Get cart items
router.get("/", async (req, res) => {
  const userId = TEST_USER_ID;

  try {
    const cartItems = await pool.query(
      `SELECT ci.*, p.name, p.price 
       FROM cart_items ci 
       JOIN products p ON ci.product_id = p.id 
       WHERE ci.user_id = $1`,
      [userId]
    );

    res.json(cartItems.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch cart items" });
  }
});

// Delete a specific item from cart
router.delete("/:productId", async (req, res) => {
  const userId = TEST_USER_ID;
  const productId = parseInt(req.params.productId);

  try {
    const result = await pool.query(
      `DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2 RETURNING *`,
      [userId, productId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    const cartItems = await pool.query(
      `SELECT ci.*, p.name, p.price 
       FROM cart_items ci 
       JOIN products p ON ci.product_id = p.id 
       WHERE ci.user_id = $1`,
      [userId]
    );

    res.json({ message: "Item removed from cart", cart: cartItems.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to remove item from cart" });
  }
});

// Clear entire cart
router.delete("/", async (req, res) => {
  const userId = TEST_USER_ID;

  try {
    await pool.query(`DELETE FROM cart_items WHERE user_id = $1`, [userId]);
    res.json({ message: "Cart cleared" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to clear cart" });
  }
});

// Checkout
router.post("/checkout", async (req, res) => {
  const userId = TEST_USER_ID;

  try {
    // Get cart items with product info
    const cartResult = await pool.query(
      `SELECT ci.product_id, ci.quantity, p.price, p.stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = $1`,
      [userId]
    );

    const items = cartResult.rows.map(row => ({
      productId: row.product_id,
      quantity: row.quantity,
      price: row.price,
      stock: row.stock
    }));

    if (items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // Check stock availability
    for (const item of items) {
      if (item.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for product ${item.productId}` });
      }
    }

    const total = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

    // Create order
    const order = await createOrder(userId, items, total);

    // Reduce stock for each product
    for (const item of items) {
      await pool.query(
        `UPDATE products SET stock = stock - $1 WHERE id = $2`,
        [item.quantity, item.productId]
      );
    }

    // Clear cart
    await pool.query(`DELETE FROM cart_items WHERE user_id = $1`, [userId]);

    res.status(201).json({ message: "Order placed successfully", order });
  } catch (err) {
    console.error("Checkout ERROR:", err);  
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
