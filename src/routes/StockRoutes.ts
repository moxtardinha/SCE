import {
  CreateStockMovementController,
  GetAllStockMovementsController,
  GetStockMovementByIdController,
} from "../controllers/StockController.js";
import express from "express";
import { AuthMiddleware } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.use(AuthMiddleware);
router.post("/", CreateStockMovementController);
router.get("/", GetAllStockMovementsController);
router.get("/:id", GetStockMovementByIdController);

export default router;
