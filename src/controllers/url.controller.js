const Url = require("../models/url.model");
const generateShortCode = require("../utils/generateShortCode");
const redisClient = require("../config/redis");

// Create Short URL
exports.createShortUrl = async (req, res) => {
  try {
    const { originalUrl } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ error: "URL is required" });
    }

    const shortCode = generateShortCode();

    const newUrl = await Url.create({
      originalUrl,
      shortCode,
    });

    res.status(201).json({
      shortUrl: `${process.env.BASE_URL}/${shortCode}`,
    });
  } catch (err) {
    res.status(500).json({ error: "Server Error" });
  }
};

// Redirect
exports.redirectUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;

    // 1️⃣ Check Redis Cache
    const cachedUrl = await redisClient.get(shortCode);

    if (cachedUrl) {
      return res.redirect(cachedUrl);
    }

    // 2️⃣ Fetch from DB
    const urlDoc = await Url.findOne({ shortCode });

    if (!urlDoc) {
      return res.status(404).json({ error: "URL not found" });
    }

    // 3️⃣ Increment clicks
    urlDoc.clicks += 1;
    await urlDoc.save();

    // 4️⃣ Store in cache (1 hour TTL)
    await redisClient.setEx(shortCode, 3600, urlDoc.originalUrl);

    res.redirect(urlDoc.originalUrl);
  } catch (err) {
    res.status(500).json({ error: "Server Error" });
  }
};