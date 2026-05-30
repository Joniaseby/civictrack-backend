require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User"); // make sure path is correct

// Connect to local MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.error(err));

async function resetAdmin() {
  try {
    const adminEmail = "admin@example.com";
    const adminPassword = "admin222";

    // Check if admin exists
    let admin = await User.findOne({ email: adminEmail });

    if (!admin) {
      // Create new admin if not exists
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      admin = new User({
        name: "Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin"
      });
      await admin.save();
      console.log("✅ Admin created successfully");
    } else {
      // Reset password if admin exists
      admin.password = await bcrypt.hash(adminPassword, 10);
      await admin.save();
      console.log("✅ Admin password reset successfully");
    }

    console.log("Email:", adminEmail);
    console.log("Password:", adminPassword);
    process.exit();

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

resetAdmin();