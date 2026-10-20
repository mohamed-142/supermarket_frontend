import client from './client';
import type {
  ApiResponse,
  SalesReportResponse,
  CashierSalesReportResponse,
  ProductSalesReportResponse,
  LowStockReportResponse,
  SessionSummaryReportResponse,
  PurchasesReportResponse,
  SupplierPurchasesReportResponse,
} from '../types';

export const getSalesReport = (from: string, to: string) =>
  client.get<ApiResponse<SalesReportResponse>>('/reports/sales', { params: { from, to } });

export const getCashierSalesReport = (employeeId: number, from: string, to: string) =>
  client.get<ApiResponse<CashierSalesReportResponse>>(`/reports/sales/cashier/${employeeId}`, {
    params: { from, to },
  });

export const getProductSalesReport = (from: string, to: string) =>
  client.get<ApiResponse<ProductSalesReportResponse[]>>('/reports/sales/products', {
    params: { from, to },
  });

export const getLowStockReport = () =>
  client.get<ApiResponse<LowStockReportResponse>>('/reports/low-stock');

export const getSessionSummaries = () =>
  client.get<ApiResponse<SessionSummaryReportResponse[]>>('/reports/sessions');

export const getSessionSummary = (sessionId: number) =>
  client.get<ApiResponse<SessionSummaryReportResponse>>(`/reports/sessions/${sessionId}`);

/** Spending per supplier, biggest first; cancelled deliveries left out. */
export const getPurchasesReport = (from: string, to: string) =>
  client.get<ApiResponse<PurchasesReportResponse>>('/reports/purchases', { params: { from, to } });

/** What was bought from one supplier, per product. */
export const getSupplierPurchasesReport = (supplierId: number, from: string, to: string) =>
  client.get<ApiResponse<SupplierPurchasesReportResponse>>(`/reports/purchases/suppliers/${supplierId}`, {
    params: { from, to },
  });
