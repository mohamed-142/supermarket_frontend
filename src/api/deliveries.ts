import client from './client';
import type {
  ApiResponse, DeliveryResponse, DeliveryStatus, DeliverySummaryResponse, PagedResponse, SupplierResponse,
} from '../types';

export interface DeliveryPayload {
  supplierId: number;
  /** Who really delivered; required for New external supplier. */
  supplierNote?: string;
  invoiceNumber?: string;
  lines: { productId: number; quantity: number; unitCost: number }[];
}

export interface DeliveryListParams {
  supplierId?: number;
  status?: DeliveryStatus;
  /** yyyy-MM-dd, inclusive */
  from?: string;
  to?: string;
  page?: number;
  size?: number;
}

/** Saves the delivery and its invoice photos in one request: all of it, or nothing. */
export const receive = (delivery: DeliveryPayload, photos: File[]) => {
  const form = new FormData();
  form.append('delivery', new Blob([JSON.stringify(delivery)], { type: 'application/json' }));
  photos.forEach((photo) => form.append('photos', photo));
  return client.post<ApiResponse<DeliveryResponse>>('/deliveries', form);
};

/** Newest first. */
export const getAll = (params: DeliveryListParams = {}) =>
  client.get<ApiResponse<PagedResponse<DeliverySummaryResponse>>>('/deliveries', { params });

export const getById = (id: number) =>
  client.get<ApiResponse<DeliveryResponse>>(`/deliveries/${id}`);

/** Only for deliveries recorded under New external supplier. */
export const moveToSupplier = (id: number, supplierId: number) =>
  client.put<ApiResponse<DeliveryResponse>>(`/deliveries/${id}/supplier`, { supplierId });

export const cancel = (id: number, reason: string) =>
  client.post<ApiResponse<DeliveryResponse>>(`/deliveries/${id}/cancel`, { reason });

/** The real supplier the product last came from; data is absent when there is none. */
export const lastSupplier = (productId: number) =>
  client.get<ApiResponse<SupplierResponse | undefined>>('/deliveries/last-supplier', { params: { productId } });

/** Path of an invoice photo, for AuthImage. */
export const photoPath = (deliveryId: number, photoId: number) => `/deliveries/${deliveryId}/photos/${photoId}`;
