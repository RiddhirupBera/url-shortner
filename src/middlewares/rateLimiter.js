const redisClient = require("../config/redis");

const WINDOW_SIZE = 60; // seconds
const MAX_REQUESTS = 20;

module.exports = async (req, res, next) => {
  try {
    const ip = req.ip;
    const key = `rate:${ip}`;

    const current = await redisClient.get(key);

    if (current && parseInt(current) >= MAX_REQUESTS) {
      return res.status(429).json({ error: "Too many requests" });
    }

    if (!current) {
      await redisClient.setEx(key, WINDOW_SIZE, 1);
    } else {
      await redisClient.incr(key);
    }

    next();
  } catch (err) {
    next();
  }
};