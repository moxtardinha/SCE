import {
  CreateProductService,
  DeleteProductService,
  GetAllProductsService,
  GetProductByIdService,
  UpdateProductService,
} from "../services/ProductService.js";
import type { Request, Response } from "express";
import {
  ProductCreateSchema,
  ProductSchema,
  ProductUpdateSchema,
} from "../schemas/ProductSchema.js";

export async function CreateProductController(req: Request, res: Response) {
  const product = ProductCreateSchema.parse(req.body);
  const result = await CreateProductService(product);
  return res.status(result.status).json({ message: result.message });
}

export async function GetAllProductsController(req: Request, res: Response) {
  const result = await GetAllProductsService();
  return res.status(result.status).json({ message: result.message, products: result.products });
}

export async function GetProductByIdController(req: Request, res: Response) {
  const id = ProductSchema.shape.id.parse(Number(req.params.id));
  const result = await GetProductByIdService(id);
  return res.status(result.status).json({ message: result.message, product: result.product });
}

export async function UpdateProductController(req: Request, res: Response) {
  const id = ProductSchema.shape.id.parse(Number(req.params.id));
  const product = ProductUpdateSchema.parse(req.body);
  const result = await UpdateProductService(id, product);
  return res.status(result.status).json({ message: result.message });
}

export async function DeleteProductController(req: Request, res: Response) {
  const id = ProductSchema.shape.id.parse(Number(req.params.id));
  const result = await DeleteProductService(id);
  return res.status(result.status).json({ message: result.message });
}
