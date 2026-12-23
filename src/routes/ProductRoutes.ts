import {
  CreateProductController,
  DeleteProductController,
  GetAllProductsController,
  GetProductByIdController,
  UpdateProductController,
} from "../controllers/ProductController.js";
import express from "express";
import { AuthMiddleware } from "../middlewares/authMiddleware.js";
import { RoleCheckMiddleware } from "../middlewares/roleCheckMiddleware.js";
const router = express.Router();

router.use(AuthMiddleware);
router.get("/", GetAllProductsController);
router.get("/:id", GetProductByIdController);
router.post("/", RoleCheckMiddleware, CreateProductController);
router.put("/:id", RoleCheckMiddleware, UpdateProductController);
router.delete("/:id", RoleCheckMiddleware, DeleteProductController);

export default router;
