import client from './client';
import type { ApiResponse, PagedResponse, SaleResponse, PaymentMethod } from '../types';

export interface SaleItemPayload {
  productId: number;
  quantity: number;
  manualWeight?: boolean;
}

export interface CreateSalePayload {
  items: SaleItemPayload[];
  discount?: number;
  paymentMethod: PaymentMethod;
}

export interface SalePageParams {
  page?: number;
  size?: number;
  sort?: string;
}

export const getAll = (params: SalePageParams = {}) => {
  const { page = 0, size = 25, sort = 'createdAt,desc' } = params;
  return client.get<ApiResponse<PagedResponse<SaleResponse>>>('/sales', {
    params: { page, size, sort },
  });
};

export const getById = (id: number) =>
  client.get<ApiResponse<SaleResponse>>(`/sales/${id}`);

export const getBySession = (sessionId: number) =>
  client.get<ApiResponse<SaleResponse[]>>(`/sales/session/${sessionId}`);

export const getByEmployee = (employeeId: number, params: SalePageParams = {}) => {
  const { page = 0, size = 25, sort = 'createdAt,desc' } = params;
  return client.get<ApiResponse<PagedResponse<SaleResponse>>>(`/sales/employee/${employeeId}`, {
    params: { page, size, sort },
  });
};

export const create = (data: CreateSalePayload) =>
  client.post<ApiResponse<SaleResponse>>('/sales', data);
