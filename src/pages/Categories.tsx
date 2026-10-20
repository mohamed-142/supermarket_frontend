import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormatCurrency } from '../hooks/useFormatCurrency';
import { useFormatDate } from '../hooks/useFormatDate';
import { useLocalizedName } from '../hooks/useLocalizedName';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RowActions from '../components/RowActions';
import Pagination from '../components/Pagination';
import * as api from '../api/categories';
import type { CategoryResponse } from '../types';
import { DEFAULT_PAGE_SIZE, EMPTY_PAGE_META } from '../constants/pagination';
import { useApiError } from '../hooks/useApiError';
import ErrorBanner from '../components/ErrorBanner';

interface FormState {
  nameAr: string;
  nameEn: string;
  description: string;
}

const empty: FormState = { nameAr: '', nameEn: '', description: '' };

export default function Categories() {
  const { t } = useTranslation('categories');
  const apiError = useApiError();
  const { t: tCommon } = useTranslation('common');
  const { localizeDigits } = useFormatCurrency();
  const { formatDate } = useFormatDate();
  const localizedName = useLocalizedName();
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [meta, setMeta] = useState(EMPTY_PAGE_META);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(DEFAULT_PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [selected, setSelected] = useState<CategoryResponse | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<CategoryResponse | null>(null);

  const load = async (p = page, s = size) => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await api.getAll({ page: p, size: s });
      setCategories(res.data.data.items);
      setMeta(res.data.data.meta);
    } catch (err) {
      setLoadError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (p: number) => { setPage(p); load(p, size); };
  const handleSizeChange = (s: number) => { setSize(s); setPage(0); load(0, s); };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(empty); setError(''); setModal('create'); };
  const openEdit = (cat: CategoryResponse) => {
    setSelected(cat);
    setForm({ nameAr: cat.nameAr ?? '', nameEn: cat.nameEn ?? '', description: cat.description ?? '' });
    setError('');
    setModal('edit');
  };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (modal === 'create') {
        await api.create(form);
      } else if (selected) {
        await api.update(selected.id, form);
      }
      closeModal();
      load();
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
      load();
    } catch (err: unknown) {
      setDeleteTarget(null);
      alert(apiError(err));
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 text-base mt-0.5">{t('subtitle', { count: meta.totalElements })}</p>
        </div>
        <button
          onClick={openCreate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium px-4 py-2 rounded-lg transition-colors"
        >
          {t('newCategory')}
        </button>
      </div>

      {loadError && <ErrorBanner message={loadError} onRetry={() => load()} />}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-20 text-gray-400">{t('noCategories')}</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-base">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colId')}</th>
                <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colName')}</th>
                <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colDescription')}</th>
                <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colCreated')}</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-gray-400">#{localizeDigits(String(cat.id))}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{localizedName(cat.nameAr, cat.nameEn)}</td>
                  <td className="px-6 py-4 text-gray-500">{cat.description || '—'}</td>
                  <td className="px-6 py-4 text-gray-400">{formatDate(cat.createdAt)}</td>
                  <td className="px-6 py-4 text-end">
                    <RowActions
                      onEdit={() => openEdit(cat)}
                      onDelete={() => setDeleteTarget(cat)}
                      editLabel={tCommon('edit')}
                      deleteLabel={tCommon('delete')}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination meta={meta} onPageChange={handlePageChange} onSizeChange={handleSizeChange} />
        </div>
      )}

      {modal && (
        <Modal
          title={modal === 'create' ? t('modalCreateTitle') : t('modalEditTitle')}
          onClose={closeModal}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldNameAr')} *</label>
              <input
                type="text"
                dir="rtl"
                value={form.nameAr}
                onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                required
                autoFocus
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldNameEn')}</label>
              <input
                type="text"
                dir="ltr"
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldDescription')}</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
              />
            </div>
            {error && <p className="text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <div className="flex gap-3 justify-end pt-2">
              <button type="button" onClick={closeModal} className="px-4 py-2 text-base text-gray-600 hover:text-gray-800">
                {tCommon('cancel')}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium rounded-lg disabled:opacity-60"
              >
                {saving ? tCommon('saving') : tCommon('save')}
              </button>
            </div>
          </form>
        </Modal>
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
