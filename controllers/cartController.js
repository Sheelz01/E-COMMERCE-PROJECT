const { addToCart, getCart } = require("../models/cartModel");

// Add item to cart
const addItem = (req, res) => {
  const { productId, quantity } = req.body;
  if (!productId || !quantity) return res.status(400).json({ message: "Required fields missing" });
  const cartItems = addToCart(productId, quantity);
  res.json({ message: "Item added", cart: cartItems });
};

// Get cart
const viewCart = (req, res) => {
  const cartItems = getCart();
  res.json(cartItems);
};

module.exports = { addItem, viewCart };
