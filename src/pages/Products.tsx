import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RowActions from '../components/RowActions';
import Pagination from '../components/Pagination';
import StockDialog from '../features/stock/StockDialog';
import * as api from '../api/products';
import * as catApi from '../api/categories';
import type { ProductResponse, CategoryResponse } from '../types';
import { UNIT_OF_MEASURE_OPTIONS } from '../types';
import type { ProductPayload } from '../api/products';
import { useFormatCurrency } from '../hooks/useFormatCurrency';
import { isFractionalUnit } from '../utils/quantity';
import { useFormatQuantity } from '../hooks/useFormatQuantity';
import { useEnumLabels } from '../hooks/useEnumLabels';
import { useLocalizedName } from '../hooks/useLocalizedName';
import { DEFAULT_PAGE_SIZE, EMPTY_PAGE_META } from '../constants/pagination';
import { useApiError } from '../hooks/useApiError';
import ErrorBanner from '../components/ErrorBanner';

const emptyForm: ProductPayload = {
  sku: '', barcode: '', nameAr: '', nameEn: '', description: '',
  sellingPrice: 0, costPrice: 0, stockQuantity: 0,
  minimumStockLevel: 1, unitOfMeasure: 'PIECE', categoryId: 0, isActive: true,
};

export default function Products() {
  const { t } = useTranslation('products');
  const apiError = useApiError();
  const { t: tCommon } = useTranslation('common');
  const { formatQuantity } = useFormatQuantity();
  const { unitName } = useEnumLabels();
  const { formatCurrency } = useFormatCurrency();
  const localizedName = useLocalizedName();

  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [meta, setMeta] = useState(EMPTY_PAGE_META);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<number | undefined>(undefined);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(DEFAULT_PAGE_SIZE);

  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [selected, setSelected] = useState<ProductResponse | null>(null);
  const [form, setForm] = useState<ProductPayload>(emptyForm);
  // Weighed products: stock in 3 decimals, and the SKU doubles as the 5-digit scale-label item code
  const weighed = isFractionalUnit(form.unitOfMeasure);
  const quantityStep = weighed ? '0.001' : '1';
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ProductResponse | null>(null);
  const [stockTarget, setStockTarget] = useState<ProductResponse | null>(null);

  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = async (p = page, s = size, q = search, cat = categoryFilter) => {
    setLoading(true);
    setLoadError('');
    try {
      const [pRes, cRes] = await Promise.all([
        api.getAll({ page: p, size: s, search: q || undefined, categoryId: cat }),
        catApi.getAll({ size: 1000 }),
      ]);
      setProducts(pRes.data.data.items);
      setMeta(pRes.data.data.meta);
      setCategories(cRes.data.data.items);
    } catch (err) {
      setLoadError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(0, size, search, undefined); }, []);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setPage(0);
      load(0, size, value, categoryFilter);
    }, 350);
  };

  const handleCategoryChange = (catId: number | undefined) => {
    setCategoryFilter(catId);
    setPage(0);
    load(0, size, search, catId);
  };

  const handlePageChange = (p: number) => {
    setPage(p);
    load(p, size, search, categoryFilter);
  };

  const handleSizeChange = (s: number) => {
    setSize(s);
    setPage(0);
    load(0, s, search, categoryFilter);
  };

  const openCreate = () => { setForm(emptyForm); setError(''); setModal('create'); };
  const openEdit = (p: ProductResponse) => {
    setSelected(p);
    setForm({
      sku: p.sku, barcode: p.barcode ?? '', nameAr: p.nameAr ?? '', nameEn: p.nameEn ?? '',
      description: p.description ?? '', sellingPrice: p.sellingPrice,
      costPrice: p.costPrice, stockQuantity: p.stockQuantity,
      minimumStockLevel: p.minimumStockLevel, unitOfMeasure: p.unitOfMeasure,
      categoryId: p.categoryId, isActive: p.isActive,
    });
    setError('');
    setModal('edit');
  };
  const closeModal = () => { setModal(null); setSelected(null); };

  const setField = (field: keyof ProductPayload, value: unknown) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (modal === 'create') await api.create(form);
      else if (selected) await api.update(selected.id, form);
      closeModal();
      load(page, size, search);
    } catch (err: unknown) {
      setError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.remove(deleteTarget.id);
      setDeleteTarget(null);
      load(page, size, search);
    } catch (err: unknown) {
      setDeleteTarget(null);
      alert(apiError(err));
    }
  };

  const stockBadge = (p: ProductResponse) => {
    if (p.stockQuantity <= 0)
      return <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-sm font-medium">{t('stockOut')}</span>;
    if (p.stockQuantity <= p.minimumStockLevel)
      return <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">{t('stockLow')}</span>;
    return <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-sm font-medium">{formatQuantity(p.stockQuantity, p.unitOfMeasure)}</span>;
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 text-base mt-0.5">
            {t('subtitle', { count: meta.totalElements })}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium px-4 py-2 rounded-lg transition-colors"
        >
          {t('newProduct')}
        </button>
      </div>

      <div className="flex gap-3 mb-4">
        <input
          type="text"
          placeholder={t('searchPlaceholder')}
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
        />
        <select
          value={categoryFilter ?? ''}
          onChange={(e) => handleCategoryChange(e.target.value ? Number(e.target.value) : undefined)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
        >
          <option value="">{t('allCategories')}</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{localizedName(c.nameAr, c.nameEn)}</option>)}
        </select>
      </div>

      {loadError && <ErrorBanner message={loadError} onRetry={() => load()} />}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-base">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colBarcode')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colName')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colSku')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colCategory')}</th>
                <th className="text-end px-4 py-3 font-medium text-gray-500">{t('colSellingPrice')}</th>
                <th className="text-end px-4 py-3 font-medium text-gray-500">{t('colCostPrice')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colUnit')}</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500">{t('colStock')}</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500">{t('colActive')}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-sm text-gray-500">{p.barcode || '—'}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{localizedName(p.nameAr, p.nameEn)}</td>
                  <td className="px-4 py-3 font-mono text-sm text-gray-500">{p.sku}</td>
                  <td className="px-4 py-3 text-gray-500">{localizedName(p.categoryNameAr, p.categoryNameEn)}</td>
                  <td className="px-4 py-3 text-end font-medium">{formatCurrency(p.sellingPrice)}</td>
                  <td className="px-4 py-3 text-end text-gray-500">{formatCurrency(p.costPrice)}</td>
                  <td className="px-4 py-3 text-gray-500">{unitName(p.unitOfMeasure)}</td>
                  <td className="px-4 py-3 text-center">{stockBadge(p)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-sm font-medium ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.isActive ? tCommon('yes') : tCommon('no')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <RowActions
                      onEdit={() => openEdit(p)}
                      onStock={() => setStockTarget(p)}
                      onDelete={() => setDeleteTarget(p)}
                      editLabel={tCommon('edit')}
                      stockLabel={t('stockAction')}
                      deleteLabel={tCommon('delete')}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && (
            <p className="text-center py-10 text-gray-400">{t('noProducts')}</p>
          )}
          {meta.totalPages > 0 && (
            <Pagination
              meta={meta}
              onPageChange={handlePageChange}
              onSizeChange={handleSizeChange}
            />
          )}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'create' ? t('modalCreateTitle') : t('modalEditTitle')} onClose={closeModal} size="xl">
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldSku')} *</label>
              <input type="text" value={form.sku} onChange={(e) => setField('sku', e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
              {weighed && <p className="mt-1 text-sm text-gray-500">{t('skuScaleHint')}</p>}
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldBarcode')}</label>
              <input type="text" value={form.barcode} onChange={(e) => setField('barcode', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldNameAr')} *</label>
              <input type="text" dir="rtl" value={form.nameAr} onChange={(e) => setField('nameAr', e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldNameEn')}</label>
              <input type="text" dir="ltr" value={form.nameEn ?? ''} onChange={(e) => setField('nameEn', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div className="col-span-2">
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldDescription')}</label>
              <textarea value={form.description} onChange={(e) => setField('description', e.target.value)} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldSellingPrice')} *</label>
              <input type="number" step="0.01" min="0" value={form.sellingPrice} onChange={(e) => setField('sellingPrice', parseFloat(e.target.value))} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldCostPrice')} *</label>
              <input type="number" step="0.01" min="0" value={form.costPrice} onChange={(e) => setField('costPrice', parseFloat(e.target.value))} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              {/* G2: stock only changes through recorded movements, so it is set here once, when the product is created */}
              {modal === 'create' ? (
                <>
                  <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldOpeningStock')} *</label>
                  <input type="number" min="0" step={quantityStep} value={form.stockQuantity} onChange={(e) => setField('stockQuantity', parseFloat(e.target.value))} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
                </>
              ) : (
                <>
                  <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldStockQuantity')}</label>
                  <input type="text" disabled value={formatQuantity(form.stockQuantity, form.unitOfMeasure)} className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500" />
                  <p className="text-sm text-gray-500 mt-1">{t('stockReadOnlyHint')}</p>
                </>
              )}
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldMinStockLevel')} *</label>
              <input type="number" min="0" step={quantityStep} value={form.minimumStockLevel} onChange={(e) => setField('minimumStockLevel', parseFloat(e.target.value))} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldUnitOfMeasure')} *</label>
              <select value={form.unitOfMeasure} onChange={(e) => setField('unitOfMeasure', e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                {UNIT_OF_MEASURE_OPTIONS.map((u) => <option key={u} value={u}>{unitName(u)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldCategory')} *</label>
              <select value={form.categoryId || ''} onChange={(e) => setField('categoryId', parseInt(e.target.value))} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                {/* Empty value, so the browser's required check blocks saving until a category is picked */}
                <option value="" disabled>{t('selectCategory')}</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{localizedName(c.nameAr, c.nameEn)}</option>)}
              </select>
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <input type="checkbox" id="isActive" checked={form.isActive} onChange={(e) => setField('isActive', e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
              <label htmlFor="isActive" className="text-base text-gray-700">{t('fieldActive')}</label>
            </div>
            {error && <p className="col-span-2 text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <div className="col-span-2 flex gap-3 justify-end pt-2">
              <button type="button" onClick={closeModal} className="px-4 py-2 text-base text-gray-600 hover:text-gray-800">{tCommon('cancel')}</button>
              <button type="submit" disabled={saving} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium rounded-lg disabled:opacity-60">
                {saving ? tCommon('saving') : tCommon('save')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {stockTarget && (
        <StockDialog
          product={stockTarget}
          onClose={() => setStockTarget(null)}
          onChanged={() => load(page, size, search, categoryFilter)}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title={tCommon('confirmDeleteTitle')}
          message={t('deleteConfirm', { name: localizedName(deleteTarget.nameAr, deleteTarget.nameEn) })}
          confirmLabel={tCommon('delete')}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
