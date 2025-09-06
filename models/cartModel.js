let cart = []; // temporary cart storage

const addToCart = (productId, quantity) => {
  const existing = cart.find(item => item.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ productId, quantity });
  }
  return cart;
};

const getCart = () => cart;

module.exports = { addToCart, getCart };
