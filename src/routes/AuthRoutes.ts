import { AuthByEmailController, LogoutController } from "../controllers/AuthController.js";
import express from "express";
import { authRateLimiter } from "../config/rateLimit.js";
const router = express.Router();

router.post("/login", authRateLimiter, AuthByEmailController);
router.post("/logout", authRateLimiter, LogoutController);

export default router;