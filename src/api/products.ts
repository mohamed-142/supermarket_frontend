import client from './client';
import i18n from '../i18n';
import { nameSort } from '../utils/localizedName';
import type { ApiResponse, PagedResponse, ProductResponse, ProductScanResponse, UnitOfMeasure } from '../types';

export interface ProductPayload {
  sku: string;
  barcode?: string;
  nameAr: string;
  nameEn?: string;
  description?: string;
  sellingPrice: number;
  costPrice: number;
  stockQuantity: number;
  minimumStockLevel: number;
  unitOfMeasure: UnitOfMeasure;
  categoryId: number;
  isActive?: boolean;
}

export interface ProductPageParams {
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
  categoryId?: number;
  activeOnly?: boolean;
}

export const getAll = (params: ProductPageParams = {}) => {
  const { page = 0, size = 25, sort = nameSort(i18n.language), search, categoryId, activeOnly } = params;
  return client.get<ApiResponse<PagedResponse<ProductResponse>>>('/products', {
    params: { page, size, sort, search, categoryId, activeOnly },
  });
};

export const getByBarcode = (barcode: string) =>
  client.get<ApiResponse<ProductResponse>>(`/products/barcode/${encodeURIComponent(barcode)}`);

/** Resolves anything the till scanned: a product barcode or a scale label (weight/price). */
export const scan = (code: string) =>
  client.get<ApiResponse<ProductScanResponse>>(`/products/scan/${encodeURIComponent(code)}`);

export const getById = (id: number) =>
  client.get<ApiResponse<ProductResponse>>(`/products/${id}`);

export const getLowStock = () =>
  client.get<ApiResponse<ProductResponse[]>>('/products/low-stock');

export const create = (data: ProductPayload) =>
  client.post<ApiResponse<ProductResponse>>('/products', data);

export const update = (id: number, data: Partial<ProductPayload>) =>
  client.put<ApiResponse<ProductResponse>>(`/products/${id}`, data);

export const remove = (id: number) =>
  client.delete<ApiResponse<void>>(`/products/${id}`);
