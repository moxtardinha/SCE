import type { Employee } from "../schemas/EmployeeSchema.js";
import db from "../config/database.js";
import type { RowDataPacket } from "mysql2";
export async function AuthByEmailRepository(email: string) {
    const [rows] = await db.execute<RowDataPacket[]>(
        "SELECT id, name, email, password_hash, role, active, created_at, updated_at FROM employees WHERE email = ?",
        [email]
    );
    return rows as (Employee & { password_hash: string })[];
}

