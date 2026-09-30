import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormatCurrency } from '../hooks/useFormatCurrency';
import { useFormatDate } from '../hooks/useFormatDate';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RowActions from '../components/RowActions';
import Pagination from '../components/Pagination';
import * as api from '../api/employees';
import type { EmployeeResponse } from '../types';
import { useEnumLabels } from '../hooks/useEnumLabels';
import { DEFAULT_PAGE_SIZE, EMPTY_PAGE_META } from '../constants/pagination';

interface CreateForm { username: string; password: string; fullName: string; role: 'ADMIN' | 'CASHIER' }
interface EditForm { fullName: string; role: 'ADMIN' | 'CASHIER' }
interface PasswordForm { currentPassword: string; newPassword: string; confirmPassword: string }

const emptyCreate: CreateForm = { username: '', password: '', fullName: '', role: 'CASHIER' };
const emptyPassword: PasswordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function Employees() {
  const { t } = useTranslation('employees');
  const { t: tCommon } = useTranslation('common');
  const { roleName } = useEnumLabels();
  const { localizeDigits } = useFormatCurrency();
  const { formatDate } = useFormatDate();
  const [employees, setEmployees] = useState<EmployeeResponse[]>([]);
  const [meta, setMeta] = useState(EMPTY_PAGE_META);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(DEFAULT_PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'create' | 'edit' | 'password' | null>(null);
  const [selected, setSelected] = useState<EmployeeResponse | null>(null);
  const [createForm, setCreateForm] = useState<CreateForm>(emptyCreate);
  const [editForm, setEditForm] = useState<EditForm>({ fullName: '', role: 'CASHIER' });
  const [passwordForm, setPasswordForm] = useState<PasswordForm>(emptyPassword);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<EmployeeResponse | null>(null);

  const load = async (p = page, s = size) => {
    setLoading(true);
    try {
      const res = await api.getAll({ page: p, size: s });
      setEmployees(res.data.data.items);
      setMeta(res.data.data.meta);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(0, DEFAULT_PAGE_SIZE); }, []);

  const handlePageChange = (p: number) => { setPage(p); load(p, size); };
  const handleSizeChange = (s: number) => { setSize(s); setPage(0); load(0, s); };

  const openCreate = () => { setCreateForm(emptyCreate); setError(''); setModal('create'); };
  const openEdit = (emp: EmployeeResponse) => {
    setSelected(emp);
    setEditForm({ fullName: emp.fullName, role: emp.role });
    setError('');
    setModal('edit');
  };
  const openPassword = (emp: EmployeeResponse) => {
    setSelected(emp);
    setPasswordForm(emptyPassword);
    setError('');
    setModal('password');
  };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.create(createForm);
      closeModal();
      load(page, size);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? tCommon('error'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setError('');
    try {
      await api.update(selected.id, editForm);
      closeModal();
      load(page, size);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? tCommon('error'));
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError(t('passwordMismatch'));
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.changePassword(selected.id, passwordForm.currentPassword, passwordForm.newPassword);
      closeModal();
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
      load(page, size);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setDeleteTarget(null);
      alert(msg ?? t('deleteError'));
    }
  };

  const roleBadge = (role: 'ADMIN' | 'CASHIER') => (
    <span className={`px-2 py-0.5 rounded-full text-sm font-medium ${role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'}`}>
      {roleName(role)}
    </span>
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 text-base mt-0.5">{t('subtitle', { count: meta.totalElements })}</p>
        </div>
        <button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium px-4 py-2 rounded-lg transition-colors">
          {t('newEmployee')}
        </button>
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
                <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colId')}</th>
                <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colUsername')}</th>
                <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colFullName')}</th>
                <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colRole')}</th>
                <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colCreated')}</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-gray-400">#{localizeDigits(String(emp.id))}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{emp.username}</td>
                  <td className="px-6 py-4 text-gray-600">{emp.fullName}</td>
                  <td className="px-6 py-4">{roleBadge(emp.role)}</td>
                  <td className="px-6 py-4 text-gray-400">{formatDate(emp.createdAt)}</td>
                  <td className="px-6 py-4 text-end">
                    <RowActions
                      onEdit={() => openEdit(emp)}
                      onPassword={() => openPassword(emp)}
                      onDelete={() => setDeleteTarget(emp)}
                      editLabel={t('btnEdit')}
                      passwordLabel={t('btnPassword')}
                      deleteLabel={t('btnDelete')}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {employees.length === 0 && <p className="text-center py-10 text-gray-400">{tCommon('noData')}</p>}
          {meta.totalPages > 0 && (
            <Pagination
              meta={meta}
              onPageChange={handlePageChange}
              onSizeChange={handleSizeChange}
            />
          )}
        </div>
      )}

      {modal === 'create' && (
        <Modal title={t('modalCreateTitle')} onClose={closeModal}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldUsername')} *</label>
              <input type="text" value={createForm.username} onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })} required autoFocus className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldFullName')} *</label>
              <input type="text" value={createForm.fullName} onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldPassword')} *</label>
              <input type="password" value={createForm.password} onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldRole')} *</label>
              <select value={createForm.role} onChange={(e) => setCreateForm({ ...createForm, role: e.target.value as 'ADMIN' | 'CASHIER' })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                <option value="CASHIER">{roleName('CASHIER')}</option>
                <option value="ADMIN">{roleName('ADMIN')}</option>
              </select>
            </div>
            {error && <p className="text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <div className="flex gap-3 justify-end pt-2">
              <button type="button" onClick={closeModal} className="px-4 py-2 text-base text-gray-600 hover:text-gray-800">{tCommon('cancel')}</button>
              <button type="submit" disabled={saving} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium rounded-lg disabled:opacity-60">
                {saving ? t('creating') : tCommon('create')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'password' && selected && (
        <Modal title={t('modalPasswordTitle', { username: selected.username })} onClose={closeModal} size="sm">
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldCurrentPassword')} *</label>
              <input type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} required autoFocus className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldNewPassword')} *</label>
              <input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldConfirmPassword')} *</label>
              <input type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            {error && <p className="text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <div className="flex gap-3 justify-end pt-2">
              <button type="button" onClick={closeModal} className="px-4 py-2 text-base text-gray-600 hover:text-gray-800">{tCommon('cancel')}</button>
              <button type="submit" disabled={saving} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium rounded-lg disabled:opacity-60">
                {saving ? t('changingPassword') : t('changePassword')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'edit' && selected && (
        <Modal title={t('modalEditTitle', { username: selected.username })} onClose={closeModal}>
          <form onSubmit={handleEdit} className="space-y-4">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldFullName')} *</label>
              <input type="text" value={editForm.fullName} onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })} required autoFocus className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldRole')} *</label>
              <select value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value as 'ADMIN' | 'CASHIER' })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                <option value="CASHIER">{roleName('CASHIER')}</option>
                <option value="ADMIN">{roleName('ADMIN')}</option>
              </select>
            </div>
            {error && <p className="text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <div className="flex gap-3 justify-end pt-2">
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
          message={t('deleteConfirm', { username: deleteTarget.username })}
          confirmLabel={tCommon('delete')}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
