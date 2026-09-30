import client from './client';
import i18n from '../i18n';
import { nameSort } from '../utils/localizedName';
import type { ApiResponse, CategoryResponse, PagedResponse } from '../types';

export interface CategoryPageParams {
  page?: number;
  size?: number;
  sort?: string;
}

export const getAll = (params: CategoryPageParams = {}) => {
  const { page = 0, size = 25, sort = nameSort(i18n.language) } = params;
  return client.get<ApiResponse<PagedResponse<CategoryResponse>>>('/categories', {
    params: { page, size, sort },
  });
};

export const getById = (id: number) =>
  client.get<ApiResponse<CategoryResponse>>(`/categories/${id}`);

export interface CategoryPayload {
  nameAr: string;
  nameEn?: string;
  description?: string;
}

export const create = (data: CategoryPayload) =>
  client.post<ApiResponse<CategoryResponse>>('/categories', data);

export const update = (id: number, data: CategoryPayload) =>
  client.put<ApiResponse<CategoryResponse>>(`/categories/${id}`, data);

export const remove = (id: number) =>
  client.delete<ApiResponse<void>>(`/categories/${id}`);
