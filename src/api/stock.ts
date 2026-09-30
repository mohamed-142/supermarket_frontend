import client from './client';
import type {
  ApiResponse, PagedResponse, StockAdjustmentType, StockMovementResponse, StockMovementType,
} from '../types';

export interface ReceiveStockPayload {
  productId: number;
  quantity: number;
  /** When given, becomes the product's cost price. */
  unitCost?: number;
  supplierName?: string;
  supplierInvoiceNumber?: string;
}

export interface AdjustStockPayload {
  productId: number;
  type: StockAdjustmentType;
  quantity: number;
  reason: string;
}

export interface StockHistoryParams {
  productId?: number;
  type?: StockMovementType;
  /** yyyy-MM-dd, inclusive */
  from?: string;
  to?: string;
  page?: number;
  size?: number;
}

export const receive = (data: ReceiveStockPayload) =>
  client.post<ApiResponse<StockMovementResponse>>('/stock-movements/receive', data);

export const adjust = (data: AdjustStockPayload) =>
  client.post<ApiResponse<StockMovementResponse>>('/stock-movements/adjust', data);

/** Newest first. */
export const getHistory = (params: StockHistoryParams = {}) =>
  client.get<ApiResponse<PagedResponse<StockMovementResponse>>>('/stock-movements', { params });
