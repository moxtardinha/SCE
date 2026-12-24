import "dotenv/config";
import db from "../config/database.js";
import { EmployeeCreateSchema } from "../schemas/EmployeeSchema.js";
import {
  CreateEmployeeService,
  GetAllEmployeesService,
  UpdateEmployeeService,
} from "../services/EmployeeService.js";

const senhaPadrao = "senha123";
const senhaInformada = process.env.ADMIN_PASSWORD;

try {
  // A senha padrão é pública no repositório, então não serve para produção.
  if (process.env.NODE_ENV === "production" && (!senhaInformada || senhaInformada === senhaPadrao)) {
    throw new Error("Em produção, informe uma senha própria em ADMIN_PASSWORD.");
  }

  const admin = EmployeeCreateSchema.parse({
    name: "Admin",
    email: "admin@teste.com",
    password: senhaInformada || senhaPadrao,
    role: "ADMIN",
    active: true,
  });

  const { employees } = await GetAllEmployeesService();
  const adminAtivo = employees.find((e) => e.role === "ADMIN" && e.active);
  const mesmoEmail = employees.find((e) => e.email.toLowerCase() === admin.email);

  if (adminAtivo) {
    console.log("Já existe um admin ativo, nada foi alterado.");
  } else if (mesmoEmail) {
    await UpdateEmployeeService(mesmoEmail.id, admin);
    console.log(`Admin restaurado: ${admin.email}`);
  } else {
    await CreateEmployeeService(admin);
    console.log(`Admin criado: ${admin.email}`);
  }
} catch (error) {
  console.error("Não foi possível criar o admin:", error);
  process.exitCode = 1;
} finally {
  await db.end();
}
