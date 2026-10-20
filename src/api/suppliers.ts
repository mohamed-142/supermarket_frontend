import client from './client';
import i18n from '../i18n';
import { nameSort } from '../utils/localizedName';
import type { ApiResponse, PagedResponse, SupplierResponse } from '../types';

export interface SupplierPayload {
  nameAr: string;
  nameEn?: string;
  companyName?: string;
  mobile?: string;
  isActive?: boolean;
}

export interface SupplierPageParams {
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
  activeOnly?: boolean;
}

export const getAll = (params: SupplierPageParams = {}) => {
  const { page = 0, size = 25, sort = nameSort(i18n.language), search, activeOnly } = params;
  return client.get<ApiResponse<PagedResponse<SupplierResponse>>>('/suppliers', {
    params: { page, size, sort, search, activeOnly },
  });
};

export const getById = (id: number) =>
  client.get<ApiResponse<SupplierResponse>>(`/suppliers/${id}`);

export const create = (data: SupplierPayload) =>
  client.post<ApiResponse<SupplierResponse>>('/suppliers', data);

export const update = (id: number, data: SupplierPayload) =>
  client.put<ApiResponse<SupplierResponse>>(`/suppliers/${id}`, data);

/** Suppliers are deactivated, never deleted. */
export const deactivate = (id: number) =>
  client.delete<ApiResponse<void>>(`/suppliers/${id}`);

export const uploadImage = (id: number, file: File) => {
  const form = new FormData();
  form.append('file', file);
  return client.put<ApiResponse<SupplierResponse>>(`/suppliers/${id}/image`, form);
};

export const removeImage = (id: number) =>
  client.delete<ApiResponse<void>>(`/suppliers/${id}/image`);

/** Path of the photo, for AuthImage (photos are served to signed-in users only). */
export const imagePath = (id: number) => `/suppliers/${id}/image`;
