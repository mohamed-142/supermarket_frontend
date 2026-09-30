import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import * as stockApi from '../../api/stock';
import type { ProductResponse, StockAdjustmentType, StockMovementResponse, StockMovementType } from '../../types';
import { DEFAULT_PAGE_SIZE, EMPTY_PAGE_META } from '../../constants/pagination';
import { useLocalizedName } from '../../hooks/useLocalizedName';
import { useFormatQuantity } from '../../hooks/useFormatQuantity';
import { useFormatCurrency } from '../../hooks/useFormatCurrency';
import { useFormatDate } from '../../hooks/useFormatDate';
import { useEnumLabels } from '../../hooks/useEnumLabels';
import { isFractionalUnit } from '../../utils/quantity';
import { ADJUSTMENT_TYPES, isIncoming, previewStockAfter } from '../../utils/stockMovement';

type Tab = 'receive' | 'adjust' | 'history';

const ALL_TYPES: StockMovementType[] = [
  'OPENING_BALANCE', 'RECEIVE', 'SALE', 'RETURN', 'ADJUSTMENT_IN', 'ADJUSTMENT_OUT', 'DAMAGE', 'EXPIRED',
];

const inputClass = 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none';
const labelClass = 'block text-base font-medium text-gray-700 mb-1';

interface Props {
  product: ProductResponse;
  onClose: () => void;
  /** Called after stock changed, so the product list can refresh. */
  onChanged: () => void;
}

function apiMessage(err: unknown): string | undefined {
  return (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
}

/** G2: the only place stock changes by hand. Receive goods, adjust with a reason, or read the history. */
export default function StockDialog({ product, onClose, onChanged }: Props) {
  const { t } = useTranslation('stock');
  const { t: tCommon } = useTranslation('common');
  const localizedName = useLocalizedName();
  const { formatQuantity } = useFormatQuantity();
  const { formatCurrency } = useFormatCurrency();
  const { formatDateTime } = useFormatDate();
  const { movementTypeName } = useEnumLabels();

  const unit = product.unitOfMeasure;
  const quantityStep = isFractionalUnit(unit) ? '0.001' : '1';

  const [tab, setTab] = useState<Tab>('receive');
  const [stock, setStock] = useState(Number(product.stockQuantity));
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [receiveForm, setReceiveForm] = useState({ quantity: '', unitCost: '', supplierName: '', supplierInvoiceNumber: '' });
  const [adjustForm, setAdjustForm] = useState<{ type: StockAdjustmentType; quantity: string; reason: string }>(
    { type: 'DAMAGE', quantity: '', reason: '' },
  );

  const [movements, setMovements] = useState<StockMovementResponse[]>([]);
  const [meta, setMeta] = useState(EMPTY_PAGE_META);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [filters, setFilters] = useState<{ type: StockMovementType | ''; from: string; to: string }>(
    { type: '', from: '', to: '' },
  );
  const [size, setSize] = useState(DEFAULT_PAGE_SIZE);

  const switchTab = (next: Tab) => {
    setTab(next);
    setError('');
    setNotice('');
    if (next === 'history') loadHistory(0, size, filters);
  };

  const loadHistory = async (page: number, pageSize: number, f: typeof filters) => {
    setHistoryLoading(true);
    try {
      const res = await stockApi.getHistory({
        productId: product.id,
        type: f.type || undefined,
        from: f.from || undefined,
        to: f.to || undefined,
        page,
        size: pageSize,
      });
      setMovements(res.data.data.items);
      setMeta(res.data.data.meta);
    } catch (err) {
      setError(apiMessage(err) ?? tCommon('error'));
    } finally {
      setHistoryLoading(false);
    }
  };

  const changeFilters = (next: typeof filters) => {
    setFilters(next);
    loadHistory(0, size, next);
  };

  const afterSave = (movement: StockMovementResponse) => {
    setStock(Number(movement.stockAfter));
    setNotice(t('saved', { stock: formatQuantity(movement.stockAfter, unit) }));
    onChanged();
  };

  const submit = async (e: React.FormEvent, send: () => Promise<StockMovementResponse>, reset: () => void) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      afterSave(await send());
      reset();
    } catch (err) {
      setError(apiMessage(err) ?? tCommon('error'));
    } finally {
      setSaving(false);
    }
  };

  const receiveQuantity = Number(receiveForm.quantity);
  const adjustQuantity = Number(adjustForm.quantity);
  const receivePreview = receiveQuantity > 0 ? previewStockAfter(stock, 'RECEIVE', receiveQuantity) : null;
  const adjustPreview = adjustQuantity > 0 ? previewStockAfter(stock, adjustForm.type, adjustQuantity) : null;

  const handleReceive = (e: React.FormEvent) => submit(e,
    async () => (await stockApi.receive({
      productId: product.id,
      quantity: receiveQuantity,
      unitCost: receiveForm.unitCost ? Number(receiveForm.unitCost) : undefined,
      supplierName: receiveForm.supplierName || undefined,
      supplierInvoiceNumber: receiveForm.supplierInvoiceNumber || undefined,
    })).data.data,
    () => setReceiveForm({ quantity: '', unitCost: '', supplierName: '', supplierInvoiceNumber: '' }));

  const handleAdjust = (e: React.FormEvent) => submit(e,
    async () => (await stockApi.adjust({
      productId: product.id,
      type: adjustForm.type,
      quantity: adjustQuantity,
      reason: adjustForm.reason,
    })).data.data,
    () => setAdjustForm({ ...adjustForm, quantity: '', reason: '' }));

  const details = (m: StockMovementResponse) => [
    m.supplierName,
    m.supplierInvoiceNumber && t('invoiceRef', { number: m.supplierInvoiceNumber }),
    m.unitCost != null && t('costRef', { cost: formatCurrency(m.unitCost) }),
    m.referenceType === 'SALE' && m.referenceId != null && t('saleRef', { id: m.referenceId }),
    m.reason,
  ].filter(Boolean).join(' · ');

  const preview = (value: number | null) => value != null && (
    <p className={`text-base ${value < 0 ? 'text-red-600' : 'text-gray-600'}`}>
      {value < 0 ? t('notEnoughStock') : `${t('stockAfter')}: ${formatQuantity(value, unit)}`}
    </p>
  );

  const tabClass = (name: Tab) => `px-4 py-2 text-base font-medium rounded-lg transition-colors ${
    tab === name ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-100'
  }`;

  return (
    <Modal title={t('title', { name: localizedName(product.nameAr, product.nameEn) })} onClose={onClose} size="xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          <button type="button" className={tabClass('receive')} onClick={() => switchTab('receive')}>{t('tabReceive')}</button>
          <button type="button" className={tabClass('adjust')} onClick={() => switchTab('adjust')}>{t('tabAdjust')}</button>
          <button type="button" className={tabClass('history')} onClick={() => switchTab('history')}>{t('tabHistory')}</button>
        </div>
        <p className="text-base text-gray-600">
          {t('currentStock')}: <span className="font-semibold text-gray-900">{formatQuantity(stock, unit)}</span>
        </p>
      </div>

      {notice && <p className="mb-3 text-base text-green-700 bg-green-50 px-3 py-2 rounded-lg">{notice}</p>}
      {error && <p className="mb-3 text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

      {tab === 'receive' && (
        <form onSubmit={handleReceive} className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{t('fieldQuantity')} *</label>
            <input type="number" min={quantityStep} step={quantityStep} required autoFocus value={receiveForm.quantity}
              onChange={(e) => setReceiveForm({ ...receiveForm, quantity: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>{t('fieldUnitCost')}</label>
            <input type="number" min="0.01" step="0.01" value={receiveForm.unitCost}
              onChange={(e) => setReceiveForm({ ...receiveForm, unitCost: e.target.value })} className={inputClass} />
            <p className="text-sm text-gray-500 mt-1">{t('unitCostHint')}</p>
          </div>
          <div>
            <label className={labelClass}>{t('fieldSupplier')}</label>
            <input type="text" maxLength={150} value={receiveForm.supplierName}
              onChange={(e) => setReceiveForm({ ...receiveForm, supplierName: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>{t('fieldInvoice')}</label>
            <input type="text" dir="ltr" maxLength={100} value={receiveForm.supplierInvoiceNumber}
              onChange={(e) => setReceiveForm({ ...receiveForm, supplierInvoiceNumber: e.target.value })} className={inputClass} />
          </div>
          <div className="col-span-2 flex items-center justify-between">
            {preview(receivePreview) || <span />}
            <button type="submit" disabled={saving || !(receiveQuantity > 0)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium rounded-lg disabled:opacity-60">
              {saving ? tCommon('saving') : t('submitReceive')}
            </button>
          </div>
        </form>
      )}

      {tab === 'adjust' && (
        <form onSubmit={handleAdjust} className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{t('fieldType')} *</label>
            <select value={adjustForm.type} onChange={(e) => setAdjustForm({ ...adjustForm, type: e.target.value as StockAdjustmentType })}
              className={`${inputClass} bg-white`}>
              {ADJUSTMENT_TYPES.map((type) => <option key={type} value={type}>{movementTypeName(type)}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>{t('fieldQuantity')} *</label>
            <input type="number" min={quantityStep} step={quantityStep} required autoFocus value={adjustForm.quantity}
              onChange={(e) => setAdjustForm({ ...adjustForm, quantity: e.target.value })} className={inputClass} />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>{t('fieldReason')} *</label>
            <textarea rows={2} required maxLength={500} value={adjustForm.reason} placeholder={t('reasonPlaceholder')}
              onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })} className={`${inputClass} resize-none`} />
          </div>
          <div className="col-span-2 flex items-center justify-between">
            {preview(adjustPreview) || <span />}
            <button type="submit"
              disabled={saving || !(adjustQuantity > 0) || !adjustForm.reason.trim() || (adjustPreview != null && adjustPreview < 0)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium rounded-lg disabled:opacity-60">
              {saving ? tCommon('saving') : t('submitAdjust')}
            </button>
          </div>
        </form>
      )}

      {tab === 'history' && (
        <div>
          <div className="flex flex-wrap gap-3 mb-3">
            <select value={filters.type} onChange={(e) => changeFilters({ ...filters, type: e.target.value as StockMovementType | '' })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-base bg-white">
              <option value="">{t('allTypes')}</option>
              {ALL_TYPES.map((type) => <option key={type} value={type}>{movementTypeName(type)}</option>)}
            </select>
            <label className="flex items-center gap-2 text-base text-gray-600">
              {t('from')}
              <input type="date" value={filters.from} onChange={(e) => changeFilters({ ...filters, from: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg" />
            </label>
            <label className="flex items-center gap-2 text-base text-gray-600">
              {t('to')}
              <input type="date" value={filters.to} onChange={(e) => changeFilters({ ...filters, to: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg" />
            </label>
          </div>

          {historyLoading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
            </div>
          ) : movements.length === 0 ? (
            <p className="text-center py-10 text-gray-400">{t('noMovements')}</p>
          ) : (
            <table className="w-full text-base">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-start px-3 py-2 font-medium text-gray-500">{t('colDate')}</th>
                  <th className="text-start px-3 py-2 font-medium text-gray-500">{t('colType')}</th>
                  <th className="text-end px-3 py-2 font-medium text-gray-500">{t('colQuantity')}</th>
                  <th className="text-end px-3 py-2 font-medium text-gray-500">{t('colStockAfter')}</th>
                  <th className="text-start px-3 py-2 font-medium text-gray-500">{t('colBy')}</th>
                  <th className="text-start px-3 py-2 font-medium text-gray-500">{t('colDetails')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2 text-gray-500 whitespace-nowrap">{formatDateTime(m.createdAt)}</td>
                    <td className="px-3 py-2">{movementTypeName(m.type)}</td>
                    <td className={`px-3 py-2 text-end font-medium whitespace-nowrap ${isIncoming(m.type) ? 'text-green-700' : 'text-red-600'}`}>
                      <bdi>{isIncoming(m.type) ? '+' : '−'}{formatQuantity(m.quantity, m.unitOfMeasure)}</bdi>
                    </td>
                    <td className="px-3 py-2 text-end whitespace-nowrap">{formatQuantity(m.stockAfter, m.unitOfMeasure)}</td>
                    <td className="px-3 py-2 text-gray-500">{m.employeeUsername ?? t('bySystem')}</td>
                    <td className="px-3 py-2 text-gray-500">{details(m) || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {meta.totalPages > 0 && (
            <Pagination
              meta={meta}
              onPageChange={(p) => loadHistory(p, size, filters)}
              onSizeChange={(s) => { setSize(s); loadHistory(0, s, filters); }}
            />
          )}
        </div>
      )}
    </Modal>
  );
}
