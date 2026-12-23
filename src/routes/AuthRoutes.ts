import { AuthByEmailController, LogoutController, MeController } from "../controllers/AuthController.js";
import express from "express";
import { authRateLimiter } from "../config/rateLimit.js";
import { AuthMiddleware } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.post("/login", authRateLimiter, AuthByEmailController);
router.post("/logout", authRateLimiter, LogoutController);
router.get("/me", AuthMiddleware, MeController);

export default router;