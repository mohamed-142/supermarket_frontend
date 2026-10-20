import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RowActions from '../components/RowActions';
import Pagination from '../components/Pagination';
import ErrorBanner from '../components/ErrorBanner';
import AuthImage from '../components/AuthImage';
import PhotoPicker from '../components/PhotoPicker';
import * as api from '../api/suppliers';
import type { SupplierPayload } from '../api/suppliers';
import type { SupplierResponse } from '../types';
import { useLocalizedName } from '../hooks/useLocalizedName';
import { useApiError } from '../hooks/useApiError';
import { usePhotoProblemText } from '../hooks/usePhotoProblemText';
import { checkPhotos } from '../utils/deliveryDraft';
import { DEFAULT_PAGE_SIZE, EMPTY_PAGE_META } from '../constants/pagination';

const emptyForm: SupplierPayload = { nameAr: '', nameEn: '', companyName: '', mobile: '', isActive: true };
const inputClass = 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none';
const labelClass = 'block text-base font-medium text-gray-700 mb-1';

/** G2.5: who goods are received from. Suppliers are deactivated, never deleted. */
export default function Suppliers() {
  const { t } = useTranslation('suppliers');
  const { t: tCommon } = useTranslation('common');
  const apiError = useApiError();
  const photoProblemText = usePhotoProblemText();
  const localizedName = useLocalizedName();

  const [suppliers, setSuppliers] = useState<SupplierResponse[]>([]);
  const [meta, setMeta] = useState(EMPTY_PAGE_META);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState({ page: 0, size: DEFAULT_PAGE_SIZE, search: '', showInactive: false, version: 0 });

  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [selected, setSelected] = useState<SupplierResponse | null>(null);
  const [form, setForm] = useState<SupplierPayload>(emptyForm);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deactivateTarget, setDeactivateTarget] = useState<SupplierResponse | null>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let stale = false;
    api.getAll({ page: query.page, size: query.size, search: query.search || undefined, activeOnly: !query.showInactive })
      .then((res) => {
        if (stale) return;
        setSuppliers(res.data.data.items);
        setMeta(res.data.data.meta);
        setLoadError('');
      })
      .catch((err) => { if (!stale) setLoadError(apiError(err)); })
      .finally(() => { if (!stale) setLoading(false); });
    return () => { stale = true; };
  }, [query, apiError]);

  /** Reloads the list, optionally with other filters or page. */
  const load = (changes: Partial<Omit<typeof query, 'version'>> = {}) => {
    setLoading(true);
    setQuery((current) => ({ ...current, ...changes, version: current.version + 1 }));
  };
  useEffect(() => () => { if (photoPreview) URL.revokeObjectURL(photoPreview); }, [photoPreview]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => load({ page: 0, search: value }), 350);
  };

  const choosePhoto = (files: File[]) => {
    const { accepted, problem } = checkPhotos(0, files.slice(0, 1));
    setError(problem ? photoProblemText(problem) : '');
    if (accepted[0]) {
      setPhoto(accepted[0]);
      setPhotoPreview(URL.createObjectURL(accepted[0]));
    }
  };

  const openCreate = () => {
    setForm(emptyForm); setSelected(null); setPhoto(null); setPhotoPreview(null); setError(''); setModal('create');
  };
  const openEdit = (s: SupplierResponse) => {
    setSelected(s);
    setForm({ nameAr: s.nameAr, nameEn: s.nameEn ?? '', companyName: s.companyName ?? '', mobile: s.mobile ?? '', isActive: s.isActive });
    setPhoto(null); setPhotoPreview(null); setError(''); setModal('edit');
  };
  const closeModal = () => { setModal(null); setSelected(null); };

  const setField = (field: keyof SupplierPayload, value: unknown) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const saved = modal === 'create'
        ? (await api.create(form)).data.data
        : (await api.update(selected!.id, form)).data.data;
      // the supplier is saved first; if only the photo fails, the form stays open on the edit view to retry it
      setSelected(saved);
      setModal('edit');
      if (photo) await api.uploadImage(saved.id, photo);
      closeModal();
      load();
    } catch (err) {
      setError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const removePhoto = async () => {
    if (!selected) return;
    try {
      await api.removeImage(selected.id);
      setSelected({ ...selected, hasImage: false });
      load();
    } catch (err) {
      setError(apiError(err));
    }
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;
    try {
      await api.deactivate(deactivateTarget.id);
      setDeactivateTarget(null);
      load();
    } catch (err) {
      setDeactivateTarget(null);
      alert(apiError(err));
    }
  };

  const avatar = (s: SupplierResponse) => s.hasImage
    ? <AuthImage path={api.imagePath(s.id)} alt={localizedName(s.nameAr, s.nameEn)} className="w-9 h-9 rounded-full object-cover" />
    : <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-semibold">
        {localizedName(s.nameAr, s.nameEn).charAt(0)}
      </div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 text-base mt-0.5">{t('subtitle')}</p>
        </div>
        <button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium px-4 py-2 rounded-lg transition-colors">
          {t('add')}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-4 mb-4">
        <input
          type="text"
          placeholder={t('search')}
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 outline-none"
        />
        <label className="flex items-center gap-2 text-base text-gray-600">
          <input type="checkbox" checked={query.showInactive}
            onChange={(e) => load({ page: 0, showInactive: e.target.checked })}
            className="w-4 h-4 text-indigo-600 rounded" />
          {t('showInactive')}
        </label>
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
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colName')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colCompany')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colMobile')}</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500">{t('colStatus')}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {suppliers.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {avatar(s)}
                      <div>
                        <p className="font-medium text-gray-900">{localizedName(s.nameAr, s.nameEn)}</p>
                        {s.isPlaceholder && <p className="text-sm text-gray-500">{t('builtInHint')}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{s.companyName || '—'}</td>
                  <td className="px-4 py-3 text-gray-500"><bdi>{s.mobile || '—'}</bdi></td>
                  <td className="px-4 py-3 text-center">
                    {s.isPlaceholder ? (
                      <span className="px-2 py-0.5 rounded-full text-sm font-medium bg-amber-100 text-amber-700">{t('builtIn')}</span>
                    ) : (
                      <span className={`px-2 py-0.5 rounded-full text-sm font-medium ${s.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {s.isActive ? t('active') : t('inactive')}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    {/* the built-in supplier cannot be changed or deactivated */}
                    {!s.isPlaceholder && (
                      <RowActions
                        onEdit={() => openEdit(s)}
                        onDelete={s.isActive ? () => setDeactivateTarget(s) : undefined}
                        editLabel={tCommon('edit')}
                        deleteLabel={t('deactivate')}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {suppliers.length === 0 && <p className="text-center py-10 text-gray-400">{t('noSuppliers')}</p>}
          {meta.totalPages > 0 && (
            <Pagination
              meta={meta}
              onPageChange={(p) => load({ page: p })}
              onSizeChange={(s) => load({ page: 0, size: s })}
            />
          )}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'create' ? t('createTitle') : t('editTitle')} onClose={closeModal} size="xl">
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{t('nameAr')} *</label>
              <input type="text" dir="rtl" required maxLength={150} value={form.nameAr}
                onChange={(e) => setField('nameAr', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('nameEn')}</label>
              <input type="text" dir="ltr" maxLength={150} value={form.nameEn ?? ''}
                onChange={(e) => setField('nameEn', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('companyName')}</label>
              <input type="text" maxLength={150} value={form.companyName ?? ''}
                onChange={(e) => setField('companyName', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>{t('mobile')}</label>
              <input type="tel" dir="ltr" maxLength={20} value={form.mobile ?? ''}
                onChange={(e) => setField('mobile', e.target.value)} className={inputClass} />
            </div>
            <div className="col-span-2">
              <label className={labelClass}>{t('photo')}</label>
              <div className="flex items-center gap-4">
                {photoPreview
                  ? <img src={photoPreview} alt="" className="w-16 h-16 rounded-full object-cover" />
                  : selected?.hasImage
                    ? <AuthImage path={api.imagePath(selected.id)} alt={form.nameAr} className="w-16 h-16 rounded-full object-cover" />
                    : <div className="w-16 h-16 rounded-full bg-gray-100" />}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <PhotoPicker onFiles={choosePhoto} disabled={saving} />
                    {selected?.hasImage && !photo && (
                      <button type="button" onClick={removePhoto} className="px-3 py-2 text-base text-red-600 hover:bg-red-50 rounded-lg">
                        {tCommon('photos.remove')}
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">{tCommon('photos.hint')}</p>
                </div>
              </div>
            </div>
            {modal === 'edit' && (
              <div className="col-span-2 flex items-center gap-2">
                <input type="checkbox" id="supplierActive" checked={form.isActive}
                  onChange={(e) => setField('isActive', e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
                <label htmlFor="supplierActive" className="text-base text-gray-700">{t('active')}</label>
              </div>
            )}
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

      {deactivateTarget && (
        <ConfirmDialog
          title={t('deactivateTitle')}
          message={t('deactivateMessage', { name: localizedName(deactivateTarget.nameAr, deactivateTarget.nameEn) })}
          confirmLabel={t('deactivate')}
          onConfirm={handleDeactivate}
          onCancel={() => setDeactivateTarget(null)}
        />
      )}
    </div>
  );
}
