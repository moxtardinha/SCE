import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type {
  StockMovement,
  StockMovementCreate,
} from "../schemas/StockSchema.js";
import db, { type DbExecutor } from "../config/database.js";

export async function CreateStockMovementRepository(
  movement: StockMovementCreate,
  connection: DbExecutor = db,
) {
  const [result] = await connection.execute<ResultSetHeader>(
    "INSERT INTO stock_movements (product_id, employee_id, type, quantity, reason, reversal_of) VALUES (?, ?, ?, ?, ?, ?)",
    [
      movement.productId,
      movement.employeeId,
      movement.type,
      movement.quantity,
      movement.reason ?? null,
      movement.reversalOf ?? null,
    ],
  );
  return result;
}

export async function GetAllStockMovementsRepository() {
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT id, product_id AS productId, employee_id AS employeeId, type, quantity, reason, reversal_of AS reversalOf, created_at AS createdAt FROM stock_movements",
  );
  return rows as StockMovement[];
}

export async function GetStockMovementByIdRepository(id: number) {
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT id, product_id AS productId, employee_id AS employeeId, type, quantity, reason, reversal_of AS reversalOf, created_at AS createdAt FROM stock_movements WHERE id = ?",
    [id],
  );
  return rows[0] as StockMovement | undefined;
}
