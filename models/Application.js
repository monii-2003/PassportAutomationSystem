const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
  name: String,
  address: String,
  passportNumber: String,
  photo: String, // path to uploaded photo in public/uploads
  status: { type: String, default: "Pending" },
  history: [
    {
      status: String,
      changedAt: { type: Date, default: Date.now }
    }
  ]
});

module.exports = mongoose.model("Application", applicationSchema);
