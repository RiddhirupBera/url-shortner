require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
require("./config/redis");
const urlRoutes = require("./routes/url.routes");

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());

// Health check — must be BEFORE app.use("/", urlRoutes)
// Otherwise /:shortCode swallows this route and it never runs
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "URL Shortener API is running" });
});

// Routes
app.use("/", urlRoutes);

// 404 fallback — catches anything not matched above
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global error handler — catches any unhandled errors passed via next(err)
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Something went wrong" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});