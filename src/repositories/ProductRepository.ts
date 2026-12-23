import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { Product, ProductCreate } from "../schemas/ProductSchema.js";
import db, { type DbExecutor } from "../config/database.js";

export async function CreateProductRepository(product: ProductCreate) {
  const [result] = await db.execute<ResultSetHeader>(
    "INSERT INTO products (sku, name, description, quantity, min_stock, active) VALUES (?, ?, ?, ?, ?, ?)",
    [
      product.sku,
      product.name,
      product.description ?? null,
      product.quantity,
      product.minStock,
      product.active,
    ],
  );
  return result;
}

export async function GetAllProductsRepository() {
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT id, sku, name, description, quantity, min_stock AS minStock, active, created_at AS createdAt, updated_at AS updatedAt FROM products",
  );
  return rows as Product[];
}

export async function GetProductBySkuRepository(sku: string) {
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT id, sku, name, description, quantity, min_stock AS minStock, active, created_at AS createdAt, updated_at AS updatedAt FROM products WHERE sku = ?",
    [sku],
  );
  return rows as Product[];
}

export async function GetProductByIdRepository(id: number) {
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT id, sku, name, description, quantity, min_stock AS minStock, active, created_at AS createdAt, updated_at AS updatedAt FROM products WHERE id = ?",
    [id],
  );
  return rows[0] as Product | undefined;
}

export async function UpdateProductRepository(
  id: number,
  product: Omit<ProductCreate, "quantity">,
) {
  const [result] = await db.execute<ResultSetHeader>(
    "UPDATE products SET sku = ?, name = ?, description = ?, min_stock = ?, active = ? WHERE id = ?",
    [
      product.sku,
      product.name,
      product.description ?? null,
      product.minStock,
      product.active,
      id,
    ],
  );
  return result;
}

export async function UpdateProductQuantityRepository(
  id: number,
  change: number,
  connection: DbExecutor = db,
) {
  const [result] = await connection.execute<ResultSetHeader>(
    "UPDATE products SET quantity = quantity + ? WHERE id = ? AND quantity + ? >= 0",
    [change, id, change],
  );
  return result;
}

export async function DeleteProductRepository(id: number) {
  const [result] = await db.execute<ResultSetHeader>(
    "DELETE FROM products WHERE id = ?",
    [id],
  );
  return result;
}
