// middleware/roleCheck.js

const checkAdmin = (req, res, next) => {
  // Ensure user info is attached (after auth middleware)
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized: No user information" });
  }

  // Check if user has admin privileges
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: "Access denied: Admins only" });
  }

  // User is admin, proceed
  next();
};

module.exports = { checkAdmin };
