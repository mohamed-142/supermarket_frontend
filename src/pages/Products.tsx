import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RowActions from '../components/RowActions';
import * as api from '../api/products';
import * as catApi from '../api/categories';
import type { ProductResponse, CategoryResponse } from '../types';
import type { ProductPayload } from '../api/products';
import { useFormatCurrency } from '../hooks/useFormatCurrency';

const emptyForm: ProductPayload = {
  sku: '', barcode: '', name: '', description: '',
  sellingPrice: 0, costPrice: 0, stockQuantity: 0,
  minimumStockLevel: 1, unitOfMeasure: 'PCS', categoryId: 0, isActive: true,
};

export default function Products() {
  const { t } = useTranslation('products');
  const { t: tCommon } = useTranslation('common');
  const { formatCurrency, localizeDigits } = useFormatCurrency();
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [selected, setSelected] = useState<ProductResponse | null>(null);
  const [form, setForm] = useState<ProductPayload>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ProductResponse | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([api.getAll(), catApi.getAll()]);
      setProducts(pRes.data.data);
      setCategories(cRes.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => { setForm(emptyForm); setError(''); setModal('create'); };
  const openEdit = (p: ProductResponse) => {
    setSelected(p);
    setForm({
      sku: p.sku, barcode: p.barcode ?? '', name: p.name,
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
      load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? tCommon('error'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.remove(deleteTarget.id);
      setDeleteTarget(null);
      load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setDeleteTarget(null);
      alert(msg ?? t('deleteError'));
    }
  };

  const stockBadge = (p: ProductResponse) => {
    if (p.stockQuantity <= 0) return <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-sm font-medium">{t('stockOut')}</span>;
    if (p.stockQuantity <= p.minimumStockLevel) return <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">{t('stockLow')}</span>;
    return <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-sm font-medium">{localizeDigits(String(p.stockQuantity))}</span>;
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 text-base mt-0.5">{t('subtitle', { count: products.length })}</p>
        </div>
        <button
          onClick={openCreate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium px-4 py-2 rounded-lg transition-colors"
        >
          {t('newProduct')}
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder={t('searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
        />
      </div>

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
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-sm text-gray-500">{p.barcode || '—'}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                  <td className="px-4 py-3 font-mono text-sm text-gray-500">{p.sku}</td>
                  <td className="px-4 py-3 text-gray-500">{p.categoryName}</td>
                  <td className="px-4 py-3 text-end font-medium">{formatCurrency(p.sellingPrice)}</td>
                  <td className="px-4 py-3 text-end text-gray-500">{formatCurrency(p.costPrice)}</td>
                  <td className="px-4 py-3 text-gray-500">{p.unitOfMeasure}</td>
                  <td className="px-4 py-3 text-center">{stockBadge(p)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-sm font-medium ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.isActive ? tCommon('yes') : tCommon('no')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <RowActions
                      onEdit={() => openEdit(p)}
                      onDelete={() => setDeleteTarget(p)}
                      editLabel={tCommon('edit')}
                      deleteLabel={tCommon('delete')}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="text-center py-10 text-gray-400">{t('noProducts')}</p>
          )}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'create' ? t('modalCreateTitle') : t('modalEditTitle')} onClose={closeModal} size="xl">
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldSku')} *</label>
              <input type="text" value={form.sku} onChange={(e) => setField('sku', e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldBarcode')}</label>
              <input type="text" value={form.barcode} onChange={(e) => setField('barcode', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div className="col-span-2">
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldName')} *</label>
              <input type="text" value={form.name} onChange={(e) => setField('name', e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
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
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldStockQuantity')} *</label>
              <input type="number" min="0" value={form.stockQuantity} onChange={(e) => setField('stockQuantity', parseInt(e.target.value))} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldMinStockLevel')} *</label>
              <input type="number" min="0" value={form.minimumStockLevel} onChange={(e) => setField('minimumStockLevel', parseInt(e.target.value))} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldUnitOfMeasure')} *</label>
              <input type="text" value={form.unitOfMeasure} onChange={(e) => setField('unitOfMeasure', e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldCategory')} *</label>
              <select value={form.categoryId} onChange={(e) => setField('categoryId', parseInt(e.target.value))} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                <option value={0} disabled>{t('selectCategory')}</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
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

      {deleteTarget && (
        <ConfirmDialog
          title={tCommon('confirmDeleteTitle')}
          message={t('deleteConfirm', { name: deleteTarget.name })}
          confirmLabel={tCommon('delete')}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
