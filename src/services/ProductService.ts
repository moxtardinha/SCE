import {
  CreateProductRepository,
  DeleteProductRepository,
  GetAllProductsRepository,
  GetProductByIdRepository,
  GetProductBySkuRepository,
  UpdateProductRepository,
} from "../repositories/ProductRepository.js";
import type { ProductCreate } from "../schemas/ProductSchema.js";

export async function CreateProductService(product: ProductCreate) {
  const [sameSku] = await GetProductBySkuRepository(product.sku);
  if (sameSku) {
    return { message: "SKU already registered", status: 409 };
  }
  await CreateProductRepository(product);
  return { message: "Product created successfully", status: 201 };
}

export async function GetAllProductsService() {
  const products = await GetAllProductsRepository();
  return { message: "Products found successfully", status: 200, products };
}

export async function GetProductByIdService(id: number) {
  const product = await GetProductByIdRepository(id);
  if (!product) {
    return { message: "Product not found", status: 404 };
  }
  return { message: "Product found successfully", status: 200, product };
}

export async function UpdateProductService(
  id: number,
  product: Omit<ProductCreate, "quantity">,
) {
  const [sameSku] = await GetProductBySkuRepository(product.sku);
  if (sameSku && sameSku.id !== id) {
    return { message: "SKU already registered", status: 409 };
  }
  const result = await UpdateProductRepository(id, product);
  if (result.affectedRows === 0) {
    return { message: "Product not found", status: 404 };
  }
  return { message: "Product updated successfully", status: 200 };
}

export async function DeleteProductService(id: number) {
  const result = await DeleteProductRepository(id);
  if (result.affectedRows === 0) {
    return { message: "Product not found", status: 404 };
  }
  return { message: "Product deleted successfully", status: 200 };
}
