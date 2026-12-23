import {
  CreateStockMovementRepository,
  GetAllStockMovementsRepository,
  GetStockMovementByIdRepository,
} from "../repositories/StockRepository.js";
import {
  GetProductByIdRepository,
  UpdateProductQuantityRepository,
} from "../repositories/ProductRepository.js";
import db from "../config/database.js";
import type { StockMovementCreate } from "../schemas/StockSchema.js";

export async function CreateStockMovementService(
  movement: StockMovementCreate,
) {
  const product = await GetProductByIdRepository(movement.productId);
  if (!product) {
    return { message: "Product not found", status: 404 };
  }

  if (movement.reversalOf) {
    const original = await GetStockMovementByIdRepository(movement.reversalOf);
    if (!original) {
      return { message: "Stock movement to reverse not found", status: 404 };
    }
    if (
      original.productId !== movement.productId ||
      original.quantity !== movement.quantity ||
      original.type === movement.type
    ) {
      return {
        message:
          "Reversal must have the same product and quantity and the opposite type",
        status: 400,
      };
    }
  }

  const change =
    movement.type === "IN" ? movement.quantity : -movement.quantity;

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const result = await UpdateProductQuantityRepository(
      movement.productId,
      change,
      connection,
    );
    if (result.affectedRows === 0) {
      await connection.rollback();
      return { message: "Insufficient stock", status: 409 };
    }
    await CreateStockMovementRepository(movement, connection);
    await connection.commit();
    return { message: "Stock movement created successfully", status: 201 };
  } catch (error) {
    await connection.rollback();
    if ((error as { code?: string }).code === "ER_DUP_ENTRY") {
      return { message: "Stock movement already reversed", status: 409 };
    }
    throw error;
  } finally {
    connection.release();
  }
}

export async function GetAllStockMovementsService() {
  const movements = await GetAllStockMovementsRepository();
  return {
    message: "Stock movements found successfully",
    status: 200,
    movements,
  };
}

export async function GetStockMovementByIdService(id: number) {
  const movement = await GetStockMovementByIdRepository(id);
  if (!movement) {
    return { message: "Stock movement not found", status: 404 };
  }
  return {
    message: "Stock movement found successfully",
    status: 200,
    movement,
  };
}
