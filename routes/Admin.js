const express = require("express");
const router = express.Router();
const Issue = require("../models/Issue");

// 🔹 Get all issues
router.get("/issues", async (req, res) => {
  try {
    const issues = await Issue.find().populate("userId", "name email");
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// 🔹 Forward issue to department
router.put("/forward/:id", async (req, res) => {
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
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 🔹 Update status (Solved / Pending)
router.put("/status/:id", async (req, res) => {
  try {
    const { status } = req.body;

    const issue = await Issue.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json(issue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;