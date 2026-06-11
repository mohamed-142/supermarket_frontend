import client from './client';
import type { ApiResponse, PagedResponse, CashierSessionResponse } from '../types';

export interface SessionPageParams {
  page?: number;
  size?: number;
  sort?: string;
}

export const getAll = (params: SessionPageParams = {}) => {
  const { page = 0, size = 25, sort = 'openedAt,desc' } = params;
  return client.get<ApiResponse<PagedResponse<CashierSessionResponse>>>('/sessions', {
    params: { page, size, sort },
  });
};

export const getById = (id: number) =>
  client.get<ApiResponse<CashierSessionResponse>>(`/sessions/${id}`);

export const getActive = () =>
  client.get<ApiResponse<CashierSessionResponse>>('/sessions/active');

export const openSession = (openingCash: number) =>
  client.post<ApiResponse<CashierSessionResponse>>('/sessions/open', { openingCash });

export const closeSession = (id: number, closingCash: number) =>
  client.post<ApiResponse<CashierSessionResponse>>(`/sessions/${id}/close`, { closingCash });
