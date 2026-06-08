import client from './client';
import type { ApiResponse, CategoryResponse } from '../types';

export const getAll = () =>
  client.get<ApiResponse<CategoryResponse[]>>('/categories');

export const getById = (id: number) =>
  client.get<ApiResponse<CategoryResponse>>(`/categories/${id}`);

export const create = (data: { name: string; description?: string }) =>
  client.post<ApiResponse<CategoryResponse>>('/categories', data);

export const update = (id: number, data: { name: string; description?: string }) =>
  client.put<ApiResponse<CategoryResponse>>(`/categories/${id}`, data);

export const remove = (id: number) =>
  client.delete<ApiResponse<void>>(`/categories/${id}`);
