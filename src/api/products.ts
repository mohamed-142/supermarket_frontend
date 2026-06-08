import client from './client';
import type { ApiResponse, ProductResponse } from '../types';

export interface ProductPayload {
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  sellingPrice: number;
  costPrice: number;
  stockQuantity: number;
  minimumStockLevel: number;
  unitOfMeasure: string;
  categoryId: number;
  isActive?: boolean;
}

export const getAll = () =>
  client.get<ApiResponse<ProductResponse[]>>('/products');

export const getByBarcode = (barcode: string) =>
  client.get<ApiResponse<ProductResponse>>(`/products/barcode/${encodeURIComponent(barcode)}`);

export const getById = (id: number) =>
  client.get<ApiResponse<ProductResponse>>(`/products/${id}`);

export const create = (data: ProductPayload) =>
  client.post<ApiResponse<ProductResponse>>('/products', data);

export const update = (id: number, data: Partial<ProductPayload>) =>
  client.put<ApiResponse<ProductResponse>>(`/products/${id}`, data);

export const remove = (id: number) =>
  client.delete<ApiResponse<void>>(`/products/${id}`);
