import mysql from "mysql2/promise";
import env from "./env.js";
const db = mysql.createPool({
    host: env.MYSQLHOST || "localhost",
    user: env.MYSQLUSER || "root",
    password: env.MYSQLPASSWORD || "root",
    database: env.MYSQLDATABASE || "SCE",
    allowPublicKeyRetrieval: true,
});

export default db;