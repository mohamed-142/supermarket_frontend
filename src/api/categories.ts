import client from './client';
import type { ApiResponse, CategoryResponse, PagedResponse } from '../types';

export interface CategoryPageParams {
  page?: number;
  size?: number;
  sort?: string;
}

export const getAll = (params: CategoryPageParams = {}) => {
  const { page = 0, size = 25, sort = 'name,asc' } = params;
  return client.get<ApiResponse<PagedResponse<CategoryResponse>>>('/categories', {
    params: { page, size, sort },
  });
};

export const getById = (id: number) =>
  client.get<ApiResponse<CategoryResponse>>(`/categories/${id}`);

export const create = (data: { name: string; description?: string }) =>
  client.post<ApiResponse<CategoryResponse>>('/categories', data);

export const update = (id: number, data: { name: string; description?: string }) =>
  client.put<ApiResponse<CategoryResponse>>(`/categories/${id}`, data);

export const remove = (id: number) =>
  client.delete<ApiResponse<void>>(`/categories/${id}`);
