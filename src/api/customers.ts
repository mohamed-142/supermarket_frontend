import client from './client';
import type { ApiResponse, PagedResponse, CustomerResponse, CustomerAddressResponse, CustomerLedgerResponse, LedgerTransactionType } from '../types';

export interface CustomerPayload {
  fullName: string;
  phone: string;
  email?: string;
  creditLimit?: number;
  isCreditEnabled?: boolean;
  isActive?: boolean;
}

export interface CustomerAddressPayload {
  label: string;
  addressLine: string;
  city: string;
  notes?: string;
  isDefault?: boolean;
}

export interface CustomerPageParams {
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
  activeOnly?: boolean;
}

export const getAll = (params: CustomerPageParams = {}) => {
  const { page = 0, size = 25, sort = 'fullName,asc', search, activeOnly } = params;
  return client.get<ApiResponse<PagedResponse<CustomerResponse>>>('/customers', {
    params: { page, size, sort, search, activeOnly },
  });
};

export const getById = (id: number) =>
  client.get<ApiResponse<CustomerResponse>>(`/customers/${id}`);

export const create = (data: CustomerPayload) =>
  client.post<ApiResponse<CustomerResponse>>('/customers', data);

export const update = (id: number, data: Partial<CustomerPayload>) =>
  client.put<ApiResponse<CustomerResponse>>(`/customers/${id}`, data);

export const remove = (id: number) =>
  client.delete<ApiResponse<void>>(`/customers/${id}`);

export const getAddresses = (customerId: number) =>
  client.get<ApiResponse<CustomerAddressResponse[]>>(`/customers/${customerId}/addresses`);

export const createAddress = (customerId: number, data: CustomerAddressPayload) =>
  client.post<ApiResponse<CustomerAddressResponse>>(`/customers/${customerId}/addresses`, data);

export const updateAddress = (customerId: number, addressId: number, data: Partial<CustomerAddressPayload>) =>
  client.put<ApiResponse<CustomerAddressResponse>>(`/customers/${customerId}/addresses/${addressId}`, data);

export const removeAddress = (customerId: number, addressId: number) =>
  client.delete<ApiResponse<void>>(`/customers/${customerId}/addresses/${addressId}`);

export interface LedgerEntryPayload {
  transactionType: LedgerTransactionType;
  amount: number;
  notes?: string;
}

export const getLedger = (customerId: number, params: { page?: number; size?: number } = {}) => {
  const { page = 0, size = 10 } = params;
  return client.get<ApiResponse<PagedResponse<CustomerLedgerResponse>>>(`/customers/${customerId}/ledger`, {
    params: { page, size },
  });
};

export const createLedgerEntry = (customerId: number, data: LedgerEntryPayload) =>
  client.post<ApiResponse<CustomerLedgerResponse>>(`/customers/${customerId}/ledger`, data);
