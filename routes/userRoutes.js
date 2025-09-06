// routes/userRoutes.js
const express = require("express");
const { registerUser, loginUser, getUserProfile } = require("../controllers/userController");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected route
router.get("/profile", authenticateToken, getUserProfile);

module.exports = router;
