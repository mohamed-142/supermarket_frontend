import client from './client';
import type { ApiResponse, CashierSessionResponse } from '../types';

export const getAll = () =>
  client.get<ApiResponse<CashierSessionResponse[]>>('/sessions');

export const getById = (id: number) =>
  client.get<ApiResponse<CashierSessionResponse>>(`/sessions/${id}`);

export const getActive = () =>
  client.get<ApiResponse<CashierSessionResponse>>('/sessions/active');

export const openSession = (openingCash: number) =>
  client.post<ApiResponse<CashierSessionResponse>>('/sessions/open', { openingCash });

export const closeSession = (id: number, closingCash: number) =>
  client.post<ApiResponse<CashierSessionResponse>>(`/sessions/${id}/close`, { closingCash });
