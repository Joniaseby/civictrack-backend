const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded images
app.use("/uploads", express.static("uploads"));

// ---------- CREATE UPLOADS FOLDER ----------
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

// ---------- MONGODB CONNECTION ----------
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));


// ---------- ISSUE MODEL ----------
const Issue = mongoose.model("Issue", new mongoose.Schema({

  category: {
    type: String,
    required: true
  },

  description: {
    type: String,
    required: true
  },

  image: String,

  latitude: Number,
  longitude: Number,

  // 🔥 CONNECT USER
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  // 🔥 NEW FIELD
  department: {
    type: String,
    default: ""
  },

  status: {
    type: String,
    enum: ["Pending", "In Progress", "Resolved"],
    default: "Pending"
  }

}, { timestamps: true }));


// ---------- AUTH ROUTES ----------
const authRoutes = require("./routes/AuthRoutes");
app.use("/api/auth", authRoutes);


// ---------- MULTER CONFIG ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });


// ---------- REPORT ISSUE ----------
app.post("/api/issues", upload.single("image"), async (req, res) => {
  try {

    const { category, description, latitude, longitude, userId } = req.body;

    const image = req.file ? req.file.filename : null;

    const issue = new Issue({
      category,
      description,
      image,
      latitude,
      longitude,
      userId
    });

    await issue.save();

    res.status(201).json({
      message: "Issue reported successfully",
      issue
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});


// ---------- GET ALL ISSUES (ADMIN) ----------
app.get("/api/issues", async (req, res) => {
  try {

    const issues = await Issue.find()
      .populate("userId", "name email") // 🔥 IMPORTANT
      .sort({ createdAt: -1 });

    res.json(issues);

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});


// ---------- GET USER ISSUES ----------
app.get("/api/issues/user/:userId", async (req, res) => {
  try {

    const issues = await Issue.find({
      userId: req.params.userId
    }).sort({ createdAt: -1 });

    res.json(issues);

  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});


// ---------- ADMIN: FORWARD ISSUE ----------
app.put("/api/admin/forward/:id", async (req, res) => {
  try {

    const { department } = req.body;

    const issue = await Issue.findByIdAndUpdate(
      req.params.id,
      {
        department,
        status: "In Progress"
      },
      { new: true }
    );

    res.json(issue);

  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});


// ---------- ADMIN: UPDATE STATUS ----------
app.put("/api/admin/status/:id", async (req, res) => {
  try {

    const { status } = req.body;

    const issue = await Issue.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json(issue);

  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});


// ---------- START SERVER ----------
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});