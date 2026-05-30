const mongoose = require("mongoose");

const IssueSchema = new mongoose.Schema({

  category: {
    type: String,
    required: true
  },

  description: {
    type: String,
    required: true
  },

  image: {
    type: String
  },

  latitude: Number,
  longitude: Number,

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  status: {
    type: String,
    enum: ["Pending","In Progress","Resolved"],
    default: "Pending"
  }

}, { timestamps: true });

module.exports = mongoose.model("Issue", IssueSchema);