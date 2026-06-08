import client from './client';
import type { ApiResponse, SaleResponse, PaymentMethod } from '../types';

export interface SaleItemPayload {
  productId: number;
  quantity: number;
}

export interface CreateSalePayload {
  items: SaleItemPayload[];
  discount?: number;
  paymentMethod: PaymentMethod;
}

export const getAll = () =>
  client.get<ApiResponse<SaleResponse[]>>('/sales');

export const getById = (id: number) =>
  client.get<ApiResponse<SaleResponse>>(`/sales/${id}`);

export const getBySession = (sessionId: number) =>
  client.get<ApiResponse<SaleResponse[]>>(`/sales/session/${sessionId}`);

export const create = (data: CreateSalePayload) =>
  client.post<ApiResponse<SaleResponse>>('/sales', data);
