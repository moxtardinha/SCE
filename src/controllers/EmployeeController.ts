import {
  CreateEmployeeService,
  DeleteEmployeeService,
  GetAllEmployeesService,
  GetEmployeeByIdService,
  UpdateEmployeeService,
} from "../services/EmployeeService.js";
import type { Request, Response } from "express";
import {
  EmployeeCreateSchema,
  EmployeeSchema,
} from "../schemas/EmployeeSchema.js";

export async function CreateEmployeeController(req: Request, res: Response) {
  const { name, email, role, active,password } = EmployeeCreateSchema.parse(req.body);
  const Employee = {
    name,
    email,
    role,
    active,
    password
  };
  const result = await CreateEmployeeService(Employee);
  return res.status(result.status).json({ message: result.message });
}

export async function GetEmployeeByIdController(req: Request, res: Response) {
    const id = EmployeeSchema.shape.id.parse(Number(req.params.id));
    const result = await GetEmployeeByIdService(id);
    return res.status(result.status).json({ message: result.message, employee: result.employee });
}

export async function GetAllEmployeesController(req: Request, res: Response) {
  const result = await GetAllEmployeesService();
  return res.status(result.status).json({ message: result.message, employees: result.employees });
}

export async function UpdateEmployeeController(req: Request, res: Response) {
  const id = EmployeeSchema.shape.id.parse(Number(req.params.id));
  const { name, email, role, active, password } = EmployeeCreateSchema.parse(req.body);
  const Employee = {
    name,
    email,
    role,
    active,
    password
  };
  const result = await UpdateEmployeeService(id, Employee);
  return res.status(result.status).json({ message: result.message });
}

export async function DeleteEmployeeController(req: Request, res: Response) {
  const id = EmployeeSchema.shape.id.parse(Number(req.params.id));
  const result = await DeleteEmployeeService(id);
  return res.status(result.status).json({ message: result.message });
}
