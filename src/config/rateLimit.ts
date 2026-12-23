import { rateLimit } from "express-rate-limit";

const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5000, 
  standardHeaders: true, 
  legacyHeaders: false,
});

const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10, 
    standardHeaders: true, 
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({ message: "Too many login attempts. Please try again later." });
    },
});

export { globalRateLimiter, authRateLimiter };