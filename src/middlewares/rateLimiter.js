const redisClient = require("../config/redis");

const WINDOW_SIZE = 60; // seconds
const MAX_REQUESTS = 20;

module.exports = async (req, res, next) => {
  try {
    const ip = req.ip;
    const key = `rate:${ip}`;

    // Atomic increment — no race condition
    const count = await redisClient.incr(key);

    // Set expiry only on first request in the window
    if (count === 1) {
      await redisClient.expire(key, WINDOW_SIZE);
    }

    if (count > MAX_REQUESTS) {
      return res.status(429).json({
        error: "Too many requests. Please try again in a minute.",
      });
    }

    next();
  } catch (err) {
    // Redis is down — fail CLOSED, don't let everyone through
    console.error("Rate limiter error:", err);
    return res.status(503).json({
      error: "Service temporarily unavailable. Please try again shortly.",
    });
  }
};