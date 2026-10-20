export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface PageMeta {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PagedResponse<T> {
  items: T[];
  meta: PageMeta;
}

export interface PageParams {
  page?: number;
  size?: number;
  sort?: string;
}

export interface AuthResponse {
  id: number;
  token: string;
  username: string;
  role: 'ADMIN' | 'CASHIER';
}

export interface CategoryResponse {
  id: number;
  /** Null only on categories created before Arabic names existed. */
  nameAr: string | null;
  nameEn: string | null;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductResponse {
  id: number;
  sku: string;
  barcode: string | null;
  /** Null only on products created before Arabic names existed. */
  nameAr: string | null;
  nameEn: string | null;
  description: string | null;
  sellingPrice: number;
  costPrice: number;
  stockQuantity: number;
  minimumStockLevel: number;
  unitOfMeasure: UnitOfMeasure;
  categoryId: number;
  categoryNameAr: string | null;
  categoryNameEn: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeResponse {
  id: number;
  username: string;
  fullName: string;
  role: 'ADMIN' | 'CASHIER';
  createdAt: string;
  updatedAt: string;
}

export type UnitOfMeasure =
  | 'PIECE' | 'KILOGRAM' | 'GRAM' | 'LITER' | 'MILLILITER'
  | 'BOTTLE' | 'CAN' | 'BOX' | 'BAG' | 'PACK'
  | 'JAR' | 'CARTON' | 'TIN' | 'TUBE' | 'TUB'
  | 'BLOCK' | 'BUNCH' | 'ROLL' | 'DOZEN' | 'DECK' | 'CARD';

export const UNIT_OF_MEASURE_OPTIONS: UnitOfMeasure[] = [
  'PIECE', 'KILOGRAM', 'GRAM', 'LITER', 'MILLILITER',
  'BOTTLE', 'CAN', 'BOX', 'BAG', 'PACK',
  'JAR', 'CARTON', 'TIN', 'TUBE', 'TUB',
  'BLOCK', 'BUNCH', 'ROLL', 'DOZEN', 'DECK', 'CARD',
];

export type SessionStatus = 'OPEN' | 'CLOSED';
export type PaymentMethod = 'CASH' | 'CARD' | 'WALLET' | 'INSTAPAY';

export interface CashierSessionResponse {
  id: number;
  employeeId: number;
  employeeUsername: string;
  employeeFullName: string;
  openedAt: string;
  closedAt: string | null;
  openingCash: number;
  closingCash: number | null;
  expectedClosingCash: number | null;
  status: SessionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SaleItemResponse {
  id: number;
  productId: number;
  productNameAr: string | null;
  productNameEn: string | null;
  productSku: string;
  quantity: number;
  unitOfMeasure: UnitOfMeasure;
  unitPrice: number;
  totalPrice: number;
  manualWeight: boolean;
}

export interface SaleResponse {
  id: number;
  receiptNumber: string;
  employeeId: number;
  employeeUsername: string;
  sessionId: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  items: SaleItemResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface SalesReportResponse {
  from: string;
  to: string;
  totalSales: number;
  totalRevenue: number;
  totalDiscount: number;
  totalTax: number;
  salesByPaymentMethod: Record<PaymentMethod, number>;
  revenueByPaymentMethod: Record<PaymentMethod, number>;
}

export interface CashierSalesReportResponse {
  employeeId: number;
  username: string;
  fullName: string;
  from: string;
  to: string;
  totalSales: number;
  totalRevenue: number;
  totalDiscount: number;
}

export interface ProductSalesReportResponse {
  productId: number;
  sku: string;
  nameAr: string | null;
  nameEn: string | null;
  totalQuantitySold: number;
  totalRevenue: number;
}

export interface LowStockItemResponse {
  productId: number;
  sku: string;
  nameAr: string | null;
  nameEn: string | null;
  currentStock: number;
  minimumStockLevel: number;
  deficit: number;
}

export interface LowStockReportResponse {
  generatedAt: string;
  totalItems: number;
  items: LowStockItemResponse[];
}

export interface SessionSummaryReportResponse {
  sessionId: number;
  employeeId: number;
  username: string;
  fullName: string;
  status: SessionStatus;
  openedAt: string;
  closedAt: string | null;
  openingCash: number;
  closingCash: number | null;
  expectedClosingCash: number;
  totalSales: number;
  totalRevenue: number;
  cashSalesCount: number;
  cashRevenue: number;
}

export interface CartItem {
  product: ProductResponse;
  quantity: number;
  /** True when the cashier typed the weight instead of scanning a scale label (audit flag). */
  manualWeight?: boolean;
}

/** Result of GET /products/scan/{code}: a product barcode, or a scale label carrying the quantity. */
export interface ProductScanResponse {
  product: ProductResponse;
  quantity: number | null;
  scaleLabel: boolean;
}

export interface CustomerResponse {
  id: number;
  customerCode: string;
  fullName: string;
  phone: string;
  email: string | null;
  accountBalance: number;
  creditLimit: number;
  isCreditEnabled: boolean;
  isAppEnabled: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerAddressResponse {
  id: number;
  customerId: number;
  label: string;
  addressLine: string;
  city: string;
  notes: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export type LedgerTransactionType = 'SALE' | 'PAYMENT' | 'REFUND' | 'REVERSAL' | 'ADJUSTMENT';

export interface CustomerLedgerResponse {
  id: number;
  customerId: number;
  sessionId: number | null;
  transactionType: LedgerTransactionType;
  referenceType: string | null;
  referenceId: number | null;
  amount: number;
  balanceAfter: number;
  notes: string | null;
  createdByEmployeeId: number;
  createdByEmployeeName: string;
  createdAt: string;
  updatedAt: string;
}

export type StockMovementType =
  | 'OPENING_BALANCE' | 'RECEIVE' | 'DELIVERY_CANCELLED' | 'SALE' | 'RETURN'
  | 'ADJUSTMENT_IN' | 'ADJUSTMENT_OUT' | 'DAMAGE' | 'EXPIRED';

/** The movement types staff enter by hand; the rest are recorded by the system. */
export type StockAdjustmentType = Extract<StockMovementType, 'ADJUSTMENT_IN' | 'ADJUSTMENT_OUT' | 'DAMAGE' | 'EXPIRED'>;

export interface StockMovementResponse {
  id: number;
  productId: number;
  productSku: string;
  productNameAr: string | null;
  productNameEn: string | null;
  unitOfMeasure: UnitOfMeasure;
  type: StockMovementType;
  /** Always positive; the type gives the direction. */
  quantity: number;
  stockAfter: number;
  unitCost: number | null;
  /** The delivery of a receipt, or of a cancelled delivery's reversal; null for other movements. */
  deliveryId: number | null;
  deliveryNumber: string | null;
  supplierNameAr: string | null;
  supplierNameEn: string | null;
  invoiceNumber: string | null;
  referenceType: 'SALE' | null;
  referenceId: number | null;
  reason: string | null;
  /** Null for movements the system recorded on its own (opening balances). */
  employeeUsername: string | null;
  createdAt: string;
}

export interface SupplierResponse {
  id: number;
  nameAr: string;
  nameEn: string | null;
  companyName: string | null;
  mobile: string | null;
  isActive: boolean;
  /** The built-in "New external supplier": choosing it needs a note saying who delivered. */
  isPlaceholder: boolean;
  /** The photo is fetched from GET /suppliers/{id}/image. */
  hasImage: boolean;
  createdAt: string;
  updatedAt: string;
}

export type DeliveryStatus = 'RECEIVED' | 'CANCELLED';

export interface DeliveryLineResponse {
  movementId: number;
  productId: number;
  productSku: string;
  productNameAr: string | null;
  productNameEn: string | null;
  unitOfMeasure: UnitOfMeasure;
  quantity: number;
  unitCost: number;
  lineTotal: number;
}

interface DeliveryBase {
  id: number;
  deliveryNumber: string;
  supplierId: number;
  supplierNameAr: string;
  supplierNameEn: string | null;
  supplierIsPlaceholder: boolean;
  supplierNote: string | null;
  invoiceNumber: string | null;
  totalCost: number;
  status: DeliveryStatus;
  createdByUsername: string;
  createdAt: string;
}

export interface DeliveryResponse extends DeliveryBase {
  cancelReason: string | null;
  cancelledAt: string | null;
  cancelledByUsername: string | null;
  lines: DeliveryLineResponse[];
  photoIds: number[];
}

export interface DeliverySummaryResponse extends DeliveryBase {
  lineCount: number;
  photoCount: number;
}

export interface SupplierPurchasesResponse {
  supplierId: number;
  supplierNameAr: string;
  supplierNameEn: string | null;
  supplierIsPlaceholder: boolean;
  deliveryCount: number;
  totalCost: number;
}

export interface PurchasesReportResponse {
  from: string;
  to: string;
  deliveryCount: number;
  totalCost: number;
  suppliers: SupplierPurchasesResponse[];
}

export interface ProductPurchasesResponse {
  productId: number;
  sku: string;
  nameAr: string | null;
  nameEn: string | null;
  unitOfMeasure: UnitOfMeasure;
  quantity: number;
  totalCost: number;
  averageUnitCost: number;
}

export interface SupplierPurchasesReportResponse {
  supplierId: number;
  supplierNameAr: string;
  supplierNameEn: string | null;
  from: string;
  to: string;
  deliveryCount: number;
  totalCost: number;
  products: ProductPurchasesResponse[];
}
