const pool = require("../config/db");

const createOrder = async (userId, items, total) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Insert new order
    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING *`,
      [userId, total]
    );
    const orderId = orderResult.rows[0].id;

    // Insert items and deduct stock
    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
         VALUES ($1, $2, $3, $4)`,
        [orderId, item.productId, item.quantity, item.price]
      );

      await client.query(
        `UPDATE products SET stock = stock - $1 WHERE id = $2`,
        [item.quantity, item.productId]
      );
    }

    await client.query("COMMIT");
    return orderResult.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { createOrder };
