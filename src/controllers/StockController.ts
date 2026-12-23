import {
  CreateStockMovementService,
  GetAllStockMovementsService,
  GetStockMovementByIdService,
} from "../services/StockService.js";
import type { Request, Response } from "express";
import {
  StockMovementCreateSchema,
  StockMovementSchema,
} from "../schemas/StockSchema.js";

export async function CreateStockMovementController(req: Request, res: Response) {
  // O funcionário é sempre o que está logado, nunca o que vier no body.
  const movement = StockMovementCreateSchema.parse({
    ...req.body,
    employeeId: res.locals.user.id,
  });
  const result = await CreateStockMovementService(movement);
  return res.status(result.status).json({ message: result.message });
}

export async function GetAllStockMovementsController(req: Request, res: Response) {
  const result = await GetAllStockMovementsService();
  return res.status(result.status).json({ message: result.message, movements: result.movements });
}

export async function GetStockMovementByIdController(req: Request, res: Response) {
  const id = StockMovementSchema.shape.id.parse(Number(req.params.id));
  const result = await GetStockMovementByIdService(id);
  return res.status(result.status).json({ message: result.message, movement: result.movement });
}
