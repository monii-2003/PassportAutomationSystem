const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const Application = require("./models/Application");
const multer = require("multer");
const path = require("path");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public")); // serve frontend files

// serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// configure multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, 'public', 'uploads'));
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, unique + ext);
  }
});
const upload = multer({ storage });

// Connect MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/passportSystem")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.error(err));

// Routes
app.get("/", (req, res) => {
  res.send("Passport Automation System API is running...");
});

// Save new application
// Accept multipart form with an optional `photo` file
app.post("/apply", upload.single('photo'), async (req, res) => {
  try {
    const data = req.body || {};
    if (req.file) {
      data.photo = `/uploads/${req.file.filename}`;
    }

    // Log incoming data for debugging
    console.log('[/apply] req.body ->', req.body);
    console.log('[/apply] req.file ->', req.file ? { filename: req.file.filename, mimetype: req.file.mimetype } : null);

    const newApp = new Application(data);
    // initialize history with initial status
    newApp.history = [{ status: newApp.status }];
    await newApp.save();
    // return saved app so client can inspect the stored fields
    res.json({ message: "Application submitted successfully!", app: newApp });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all applications
app.get("/applications", async (req, res) => {
  try {
    const apps = await Application.find();
    res.json(apps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update status (approve/reject)
app.patch("/applications/:id", async (req, res) => {
  try {
    const updated = await Application.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete application
app.delete("/applications/:id", async (req, res) => {
  try {
    await Application.findByIdAndDelete(req.params.id);
    res.json({ message: "Application deleted successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
