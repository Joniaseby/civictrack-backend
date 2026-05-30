const express = require("express");
const router = express.Router();
const Issue = require("../models/Issue");


// CREATE ISSUE
router.post("/", async (req, res) => {

  try {

    const issue = new Issue(req.body);

    const savedIssue = await issue.save();

    res.status(201).json(savedIssue);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

});


// GET ISSUES BY USER
router.get("/user/:userId", async (req, res) => {

  try {

    const issues = await Issue.find({
      userId: req.params.userId
    });

    res.json(issues);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

});

module.exports = router;