const User = require("../models/User");
const bcrypt = require("bcrypt"); // <- you need this

// Register User
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const user = new User({
      name,
      email,
      password,
      role: "user"
    });

    await user.save();

    res.json({ message: "User Registered" });
  } catch (err) {
    res.status(500).json(err);
  }
};



exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    // ✅ Compare typed password with hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Wrong Password" });

    res.json({
      message: "Login success",
      role: user.role,
      user
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};