require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
require("./config/redis");

const urlRoutes = require("./routes/url.routes");

const app = express();

connectDB();

app.use(express.json());

app.use("/", urlRoutes);

app.get("/", (req, res) => {
  res.send("URL Shortener API Running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});