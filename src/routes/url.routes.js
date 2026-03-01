const express = require("express");
const {
  createShortUrl,
  redirectUrl,
} = require("../controllers/url.controller");
const rateLimiter = require("../middlewares/rateLimiter");

const router = express.Router();

router.post("/shorten", rateLimiter, createShortUrl);
router.get("/:shortCode", redirectUrl);

module.exports = router;