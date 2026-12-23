import mysql, { type Pool } from "mysql2/promise";
import env from "./env.js";
const db = mysql.createPool({
    host: env.MYSQLHOST || "localhost",
    user: env.MYSQLUSER || "root",
    password: env.MYSQLPASSWORD || "root",
    database: env.MYSQLDATABASE || "SCE",
    allowPublicKeyRetrieval: true,
});

// Aceita tanto o pool quanto a conexão de uma transação.
export type DbExecutor = Pick<Pool, "execute">;

export default db;