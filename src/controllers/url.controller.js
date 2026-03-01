const Url = require("../models/url.model");
const generateShortCode = require("../utils/generateShortCode");
const redisClient = require("../config/redis");

// Create Short URL
exports.createShortUrl = async (req, res) => {
  try {
    const { originalUrl } = req.body;

    // 1. Check URL exists
    if (!originalUrl) {
      return res.status(400).json({ error: "URL is required" });
    }

    // 2. Validate it's an actual URL (fixes the missing validation bug)
    try {
      new URL(originalUrl);
    } catch {
      return res.status(400).json({ error: "Invalid URL. Please include http:// or https://" });
    }

    // 3. Block potentially dangerous schemes
    const { protocol } = new URL(originalUrl);
    if (!["http:", "https:"].includes(protocol)) {
      return res.status(400).json({ error: "Only http and https URLs are allowed" });
    }

    const shortCode = generateShortCode();

    await Url.create({ originalUrl, shortCode });

    res.status(201).json({
      shortUrl: `${process.env.BASE_URL}/${shortCode}`,
      shortCode,
    });
  } catch (err) {
    console.error("createShortUrl error:", err);
    res.status(500).json({ error: "Server Error" });
  }
};

// Redirect
exports.redirectUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;

    // 1. Check Redis cache
    const cachedUrl = await redisClient.get(shortCode);
    if (cachedUrl) {
      // Fix: increment clicks even on cache hit, fire-and-forget so it doesn't slow redirect
      Url.findOneAndUpdate({ shortCode }, { $inc: { clicks: 1 } }).catch((err) =>
        console.error("Click increment error:", err)
      );
      return res.redirect(cachedUrl);
    }

    // 2. Fetch from DB
    const urlDoc = await Url.findOne({ shortCode });
    if (!urlDoc) {
      return res.status(404).json({ error: "Short URL not found" });
    }

    // 3. Increment clicks
    urlDoc.clicks += 1;
    await urlDoc.save();

    // 4. Cache for 1 hour
    await redisClient.setEx(shortCode, 3600, urlDoc.originalUrl);

    res.redirect(urlDoc.originalUrl);
  } catch (err) {
    console.error("redirectUrl error:", err);
    res.status(500).json({ error: "Server Error" });
  }
};

// Stats — exposes click data that was being tracked but never readable
exports.getStats = async (req, res) => {
  try {
    const { shortCode } = req.params;

    const urlDoc = await Url.findOne({ shortCode });
    if (!urlDoc) {
      return res.status(404).json({ error: "Short URL not found" });
    }

    res.status(200).json({
      shortCode: urlDoc.shortCode,
      originalUrl: urlDoc.originalUrl,
      clicks: urlDoc.clicks,
      createdAt: urlDoc.createdAt,
    });
  } catch (err) {
    console.error("getStats error:", err);
    res.status(500).json({ error: "Server Error" });
  }
};