import {
  CreateEmployeeController,
  DeleteEmployeeController,
  GetAllEmployeesController,
  GetEmployeeByIdController,
  UpdateEmployeeController,
} from "../controllers/EmployeeController.js";
import express from "express";
import { AuthMiddleware } from "../middlewares/authMiddleware.js";
import { RoleCheckMiddleware } from "../middlewares/roleCheckMiddleware.js"
const router = express.Router();
router.use(AuthMiddleware);
router.use(RoleCheckMiddleware)
router.post("/", CreateEmployeeController);
router.get("/", GetAllEmployeesController);
router.get("/:id", GetEmployeeByIdController);
router.put("/:id", UpdateEmployeeController);
router.delete("/:id", DeleteEmployeeController);

export default router;
