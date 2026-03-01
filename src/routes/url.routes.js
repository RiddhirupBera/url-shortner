const express = require("express");
const {
  createShortUrl,
  redirectUrl,
  getStats,
} = require("../controllers/url.controller");
const rateLimiter = require("../middlewares/rateLimiter");

const router = express.Router();

// POST /shorten — create a short URL
router.post("/shorten", rateLimiter, createShortUrl);

// GET /:shortCode/stats — get click stats for a short URL
// Must be defined BEFORE /:shortCode to avoid being swallowed by the wildcard
router.get("/:shortCode/stats", rateLimiter, getStats);

// GET /:shortCode — redirect to original URL
router.get("/:shortCode", rateLimiter, redirectUrl);

module.exports = router;