import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { Employee, EmployeeCreate } from "../schemas/EmployeeSchema.js";
import db from "../config/database.js";


export async function CreateEmployeeRepository(employee: EmployeeCreate) {
  const [result] = await db.execute<ResultSetHeader>(
    "INSERT INTO employees (name, email, password_hash, role, active) VALUES (?, ?, ?, ?, ?)",
    [
      employee.name,
      employee.email,
      employee.password,
      employee.role,
      employee.active,
    ],
  );
  return result;
}

export async function GetAllEmployeesRepository() {
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT id, name, email, role, active, created_at AS createdAt, updated_at AS updatedAt FROM employees",
  );
  return rows as Employee[];
}

export async function GetEmployeeByIdRepository(id: number) {
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT id, name, email, role, active, created_at AS createdAt, updated_at AS updatedAt FROM employees WHERE id = ?",
    [id],
  );
  return rows[0] as Employee | undefined;
}

export async function UpdateEmployeeRepository(
  id: number,
  employee: EmployeeCreate,
) {
  const [result] = await db.execute<ResultSetHeader>(
    "UPDATE employees SET name = ?, email = ?, password_hash = ?, role = ?, active = ? WHERE id = ?",
    [
      employee.name,
      employee.email,
      employee.password,
      employee.role,
      employee.active,
      id,
    ],
  );
  return result;
}

export async function DeleteEmployeeRepository(id: number) {
  const [result] = await db.execute<ResultSetHeader>(
    "DELETE FROM employees WHERE id = ?",
    [id],
  );
  return result;
}
