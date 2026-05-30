const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User"); // path to your User model

mongoose.connect("mongodb://localhost:27017/civictrack") // replace with your DB
  .then(async () => {
    const hashedPassword = await bcrypt.hash("admin123", 10);

    await User.updateOne(
      { email: "admin@example.com" },
      { $set: { password: hashedPassword } }
    );

    console.log("Admin password updated with hash!");
    mongoose.disconnect();
  })
  .catch(err => console.log(err));