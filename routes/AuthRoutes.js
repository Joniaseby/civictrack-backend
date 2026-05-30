const express = require("express");
const router = express.Router();

const { registerUser, loginUser } = require("../controllers/AuthController");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

// ------------------------
// REGISTER (normal users)
// ------------------------
router.post("/register", registerUser);

// ------------------------
// USER LOGIN
// ------------------------
router.post("/login", loginUser);

// ------------------------
// ADMIN LOGIN
// ------------------------
router.post("/admin-login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    // Check if user is admin
    if (user.role !== "admin")
      return res.status(403).json({ message: "Not an admin" });

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: "Wrong password" });

    // Success
    res.json({
      message: "Admin logged in successfully",
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ------------------------
// UPDATE PROFILE (protected)
// ------------------------
router.put("/update", authMiddleware, async (req, res) => {
  try {
    const { name, email } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true }
    );

    res.json(user);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Profile update failed" });
  }
});

module.exports = router;