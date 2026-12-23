import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { Employee, EmployeeCreate } from "../schemas/EmployeeSchema.js";
import db from "../config/database.js";

type EmployeeData = Omit<EmployeeCreate, "password"> & { passwordHash: string };

export async function CreateEmployeeRepository(employee: EmployeeData) {
    const [result] = await db.execute<ResultSetHeader>(
        "INSERT INTO employees (name, email, password_hash, role, active) VALUES (?, ?, ?, ?, ?)",
        [employee.name, employee.email, employee.passwordHash, employee.role, employee.active]
    );
    return result;
}

export async function GetAllEmployeesRepository() {
    const [rows] = await db.execute<RowDataPacket[]>(
        "SELECT id, name, email, role, active, created_at AS createdAt, updated_at AS updatedAt FROM employees"
    );
    return rows as Employee[];
}


export async function GetEmployeeByIdRepository(id: number) {
    const [rows] = await db.execute<RowDataPacket[]>(
        "SELECT id, name, email, role, active, created_at AS createdAt, updated_at AS updatedAt FROM employees WHERE id = ?",
        [id]
    );
    return rows as Employee[];
}

export async function UpdateEmployeeRepository(id: number, employee: EmployeeData) {
    const [result] = await db.execute<ResultSetHeader>(
        "UPDATE employees SET name = ?, email = ?, password_hash = ?, role = ?, active = ? WHERE id = ?",
        [employee.name, employee.email, employee.passwordHash, employee.role, employee.active, id]
    );
    return result;
}

export async function DeleteEmployeeRepository(id: number) {
    const [result] = await db.execute<ResultSetHeader>(
        "DELETE FROM employees WHERE id = ?",
        [id]
    );
    return result;
}
