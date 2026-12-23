import {
  CreateEmployeeRepository,
  DeleteEmployeeRepository,
  GetAllEmployeesRepository,
  GetEmployeeByIdRepository,
  UpdateEmployeeRepository,
} from "../repositories/EmployeeRepository.js";
import argon2 from "argon2";
import type { EmployeeCreate } from "../schemas/EmployeeSchema.js";

export async function CreateEmployeeService(employee: EmployeeCreate) {
  const hashedPassword = await argon2.hash(employee.password);
  const hashedEmployee: EmployeeCreate = {
    ...employee,
    password: hashedPassword,
  };
  await CreateEmployeeRepository(hashedEmployee);
  return { message: "Employee created successfully", status: 201 };
}

export async function GetAllEmployeesService() {
  const employees = await GetAllEmployeesRepository();
  return { message: "Employees found successfully", status: 200, employees };
}

export async function GetEmployeeByIdService(id: number) {
  const employee = await GetEmployeeByIdRepository(id);
  if (!employee) {
    return { message: "Employee not found", status: 404 };
  }
  return { message: "Employee found successfully", status: 200, employee };
}

export async function UpdateEmployeeService(
  id: number,
  employee: EmployeeCreate,
) {
  const hashedPassword = await argon2.hash(employee.password);
  const hashedEmployee: EmployeeCreate = {
    ...employee,
    password: hashedPassword,
  };
  const result = await UpdateEmployeeRepository(id, hashedEmployee);
  if (result.affectedRows === 0) {
    return { message: "Employee not found", status: 404 };
  }
  return { message: "Employee updated successfully", status: 200 };
}

export async function DeleteEmployeeService(id: number) {
  const result = await DeleteEmployeeRepository(id);
  if (result.affectedRows === 0) {
    return { message: "Employee not found", status: 404 };
  }
  return { message: "Employee deleted successfully", status: 200 };
}
