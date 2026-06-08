import client from './client';
import type { ApiResponse, EmployeeResponse } from '../types';

export interface CreateEmployeePayload {
  username: string;
  password: string;
  fullName: string;
  role: 'ADMIN' | 'CASHIER';
}

export interface UpdateEmployeePayload {
  fullName: string;
  role: 'ADMIN' | 'CASHIER';
}

export const getAll = () =>
  client.get<ApiResponse<EmployeeResponse[]>>('/employees');

export const getById = (id: number) =>
  client.get<ApiResponse<EmployeeResponse>>(`/employees/${id}`);

export const create = (data: CreateEmployeePayload) =>
  client.post<ApiResponse<EmployeeResponse>>('/employees', data);

export const update = (id: number, data: UpdateEmployeePayload) =>
  client.put<ApiResponse<EmployeeResponse>>(`/employees/${id}`, data);

export const remove = (id: number) =>
  client.delete<ApiResponse<void>>(`/employees/${id}`);

export const changePassword = (id: number, currentPassword: string, newPassword: string) =>
  client.patch<ApiResponse<void>>(`/employees/${id}/password`, { currentPassword, newPassword });
