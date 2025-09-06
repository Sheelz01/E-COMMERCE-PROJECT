// controllers/userController.js
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { createUser, findUserByEmail } = require("../models/userModel");

// @desc Register a new user
const registerUser = async (req, res) => {
  const { name, email, password, isAdmin } = req.body; // <- added isAdmin

  try {
    // Check if user already exists
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Create user; default isAdmin = false
    const newUser = await createUser(name, email, password, isAdmin || false);

    // Exclude password from response
    const { password: _, ...userWithoutPassword } = newUser;

    res.status(201).json({
      message: "User registered successfully",
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error("❌ Error registering user:", error.message);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
};

// @desc Login user
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Generate JWT including isAdmin
    const token = jwt.sign(
      { id: user.id, email: user.email, isAdmin: user.is_admin },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Exclude password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      message: "Login successful",
      user: userWithoutPassword,
      token,
    });
  } catch (error) {
    console.error("❌ Error logging in:", error.message);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
};

// @desc Get user profile (protected)
const getUserProfile = (req, res) => {
  // req.user is added by authenticateToken middleware
  res.json({
    id: req.user.id,
    email: req.user.email,
    isAdmin: req.user.isAdmin, // include isAdmin in profile
  });
};

module.exports = { registerUser, loginUser, getUserProfile };
