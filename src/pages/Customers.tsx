import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import RowActions, { ActionIconButton } from '../components/RowActions';
import Pagination from '../components/Pagination';
import * as api from '../api/customers';
import type { CustomerResponse, CustomerAddressResponse, CustomerLedgerResponse, LedgerTransactionType } from '../types';
import type { CustomerPayload, CustomerAddressPayload } from '../api/customers';
import { useFormatCurrency } from '../hooks/useFormatCurrency';
import { DEFAULT_PAGE_SIZE, EMPTY_PAGE_META } from '../constants/pagination';

const emptyForm: CustomerPayload = {
  fullName: '',
  phone: '',
  email: '',
  creditLimit: 0,
  isCreditEnabled: false,
  isActive: true,
};

const emptyAddrForm: CustomerAddressPayload = {
  label: '',
  addressLine: '',
  city: '',
  notes: '',
  isDefault: false,
};

const MapPinIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const LedgerIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <line x1="10" y1="9" x2="8" y2="9" />
  </svg>
);

type FilterValue = 'all' | 'active' | 'inactive';
type AddrView = 'list' | 'add' | 'edit';

export default function Customers() {
  const { t } = useTranslation('customers');
  const { t: tCommon } = useTranslation('common');
  const { formatCurrency } = useFormatCurrency();

  // ── Customer list ──────────────────────────────────────────────
  const [customers, setCustomers] = useState<CustomerResponse[]>([]);
  const [meta, setMeta] = useState(EMPTY_PAGE_META);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterValue>('all');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(DEFAULT_PAGE_SIZE);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Customer CRUD ──────────────────────────────────────────────
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [selected, setSelected] = useState<CustomerResponse | null>(null);
  const [form, setForm] = useState<CustomerPayload>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<CustomerResponse | null>(null);

  // ── Ledger modal ───────────────────────────────────────────────
  const [ledgerCustomer, setLedgerCustomer] = useState<CustomerResponse | null>(null);
  const [ledgerEntries, setLedgerEntries] = useState<CustomerLedgerResponse[]>([]);
  const [ledgerMeta, setLedgerMeta] = useState(EMPTY_PAGE_META);
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const [ledgerPage, setLedgerPage] = useState(0);
  const [ledgerView, setLedgerView] = useState<'list' | 'add'>('list');
  const [ledgerForm, setLedgerForm] = useState<{ transactionType: LedgerTransactionType; amount: string; notes: string }>({
    transactionType: 'PAYMENT',
    amount: '',
    notes: '',
  });
  const [ledgerSaving, setLedgerSaving] = useState(false);
  const [ledgerError, setLedgerError] = useState('');

  // ── Addresses modal ────────────────────────────────────────────
  const [addrCustomer, setAddrCustomer] = useState<CustomerResponse | null>(null);
  const [addresses, setAddresses] = useState<CustomerAddressResponse[]>([]);
  const [addrLoading, setAddrLoading] = useState(false);
  const [addrView, setAddrView] = useState<AddrView>('list');
  const [selectedAddr, setSelectedAddr] = useState<CustomerAddressResponse | null>(null);
  const [addrForm, setAddrForm] = useState<CustomerAddressPayload>(emptyAddrForm);
  const [addrSaving, setAddrSaving] = useState(false);
  const [addrError, setAddrError] = useState('');
  const [addrDeleteTarget, setAddrDeleteTarget] = useState<CustomerAddressResponse | null>(null);

  // ── Data loading ───────────────────────────────────────────────
  const load = async (p = page, s = size, q = search, f = filter) => {
    setLoading(true);
    try {
      const activeOnly = f === 'active' ? true : f === 'inactive' ? false : undefined;
      const res = await api.getAll({ page: p, size: s, search: q || undefined, activeOnly });
      setCustomers(res.data.data.items);
      setMeta(res.data.data.meta);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(0, size, search, filter); }, []);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setPage(0);
      load(0, size, value, filter);
    }, 350);
  };

  const handleFilterChange = (f: FilterValue) => {
    setFilter(f);
    setPage(0);
    load(0, size, search, f);
  };

  const handlePageChange = (p: number) => {
    setPage(p);
    load(p, size, search, filter);
  };

  const handleSizeChange = (s: number) => {
    setSize(s);
    setPage(0);
    load(0, s, search, filter);
  };

  // ── Customer CRUD handlers ─────────────────────────────────────
  const openCreate = () => { setForm(emptyForm); setError(''); setModal('create'); };

  const openEdit = (c: CustomerResponse) => {
    setSelected(c);
    setForm({
      fullName: c.fullName,
      phone: c.phone,
      email: c.email ?? '',
      creditLimit: c.creditLimit,
      isCreditEnabled: c.isCreditEnabled,
      isActive: c.isActive,
    });
    setError('');
    setModal('edit');
  };

  const closeModal = () => { setModal(null); setSelected(null); };

  const setField = (field: keyof CustomerPayload, value: unknown) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (modal === 'create') await api.create(form);
      else if (selected) await api.update(selected.id, form);
      closeModal();
      load(page, size, search, filter);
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
      load(page, size, search, filter);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setDeleteTarget(null);
      alert(msg ?? t('deleteError'));
    }
  };

  // ── Address handlers ───────────────────────────────────────────
  const reloadAddresses = async (customerId: number) => {
    const res = await api.getAddresses(customerId);
    setAddresses(res.data.data);
  };

  const openAddresses = async (c: CustomerResponse) => {
    setAddrCustomer(c);
    setAddrView('list');
    setAddrLoading(true);
    try {
      await reloadAddresses(c.id);
    } finally {
      setAddrLoading(false);
    }
  };

  const openAddAddr = () => { setAddrForm(emptyAddrForm); setAddrError(''); setAddrView('add'); };

  const openEditAddr = (a: CustomerAddressResponse) => {
    setSelectedAddr(a);
    setAddrForm({
      label: a.label,
      addressLine: a.addressLine,
      city: a.city,
      notes: a.notes ?? '',
      isDefault: a.isDefault,
    });
    setAddrError('');
    setAddrView('edit');
  };

  const backToList = () => { setAddrView('list'); setSelectedAddr(null); };

  const setAddrField = (field: keyof CustomerAddressPayload, value: unknown) =>
    setAddrForm((prev) => ({ ...prev, [field]: value }));

  const handleAddrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrCustomer) return;
    setAddrSaving(true);
    setAddrError('');
    try {
      if (addrView === 'add') {
        await api.createAddress(addrCustomer.id, addrForm);
      } else if (selectedAddr) {
        await api.updateAddress(addrCustomer.id, selectedAddr.id, addrForm);
      }
      await reloadAddresses(addrCustomer.id);
      backToList();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setAddrError(msg ?? tCommon('error'));
    } finally {
      setAddrSaving(false);
    }
  };

  const handleAddrDelete = async () => {
    if (!addrDeleteTarget || !addrCustomer) return;
    try {
      await api.removeAddress(addrCustomer.id, addrDeleteTarget.id);
      setAddrDeleteTarget(null);
      await reloadAddresses(addrCustomer.id);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setAddrDeleteTarget(null);
      alert(msg ?? t('deleteAddressError'));
    }
  };

  // ── Ledger handlers ───────────────────────────────────────────
  const reloadLedger = async (customerId: number, p = 0) => {
    setLedgerLoading(true);
    try {
      const res = await api.getLedger(customerId, { page: p });
      setLedgerEntries(res.data.data.items);
      setLedgerMeta(res.data.data.meta);
    } finally {
      setLedgerLoading(false);
    }
  };

  const openLedger = async (c: CustomerResponse) => {
    setLedgerCustomer(c);
    setLedgerPage(0);
    setLedgerView('list');
    await reloadLedger(c.id, 0);
  };

  const handleLedgerPageChange = (p: number) => {
    if (!ledgerCustomer) return;
    setLedgerPage(p);
    reloadLedger(ledgerCustomer.id, p);
  };

  const openAddLedger = () => {
    setLedgerForm({ transactionType: 'PAYMENT', amount: '', notes: '' });
    setLedgerError('');
    setLedgerView('add');
  };

  const backToLedgerList = () => setLedgerView('list');

  const setLedgerField = (field: 'transactionType' | 'amount' | 'notes', value: string) =>
    setLedgerForm((prev) => ({ ...prev, [field]: value }));

  const handleLedgerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ledgerCustomer) return;
    setLedgerSaving(true);
    setLedgerError('');
    try {
      await api.createLedgerEntry(ledgerCustomer.id, {
        transactionType: ledgerForm.transactionType,
        amount: parseFloat(ledgerForm.amount),
        notes: ledgerForm.notes || undefined,
      });
      setLedgerPage(0);
      await reloadLedger(ledgerCustomer.id, 0);
      backToLedgerList();
      load(page, size, search, filter);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setLedgerError(msg ?? tCommon('error'));
    } finally {
      setLedgerSaving(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────
  return (
    <div className="p-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 text-base mt-0.5">{t('subtitle', { count: meta.totalElements })}</p>
        </div>
        <button
          onClick={openCreate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium px-4 py-2 rounded-lg transition-colors"
        >
          {t('newCustomer')}
        </button>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          type="text"
          placeholder={t('searchPlaceholder')}
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="w-full max-w-sm px-4 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
        />
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1 self-start">
          {(['all', 'active', 'inactive'] as FilterValue[]).map((f) => (
            <button
              key={f}
              onClick={() => handleFilterChange(f)}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                filter === f
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {f === 'all' ? t('filterAll') : f === 'active' ? t('filterActive') : t('filterInactive')}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-base">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colCode')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colName')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colPhone')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colEmail')}</th>
                <th className="text-end px-4 py-3 font-medium text-gray-500">{t('colBalance')}</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500">{t('colCredit')}</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500">{t('colActive')}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-sm text-gray-500">{c.customerCode}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{c.fullName}</td>
                  <td className="px-4 py-3 text-gray-600">{c.phone}</td>
                  <td className="px-4 py-3 text-gray-500">{c.email || '—'}</td>
                  <td className="px-4 py-3 text-end font-medium">{formatCurrency(c.accountBalance)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-sm font-medium ${
                      c.isCreditEnabled ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {c.isCreditEnabled ? t('creditOn') : t('creditOff')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-sm font-medium ${
                      c.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {c.isActive ? tCommon('yes') : tCommon('no')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <ActionIconButton
                        onClick={() => openAddresses(c)}
                        label={t('btnAddresses')}
                        variant="neutral"
                        icon={MapPinIcon}
                      />
                      <ActionIconButton
                        onClick={() => openLedger(c)}
                        label={t('btnLedger')}
                        variant="neutral"
                        icon={LedgerIcon}
                      />
                      <RowActions
                        onEdit={() => openEdit(c)}
                        onDelete={() => setDeleteTarget(c)}
                        editLabel={tCommon('edit')}
                        deleteLabel={tCommon('delete')}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {customers.length === 0 && (
            <p className="text-center py-10 text-gray-400">{t('noCustomers')}</p>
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

      {/* ── Customer Create / Edit Modal ── */}
      {modal && (
        <Modal
          title={modal === 'create' ? t('modalCreateTitle') : t('modalEditTitle')}
          onClose={closeModal}
          size="lg"
        >
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-base font-medium text-gray-700 mb-1">
                {t('fieldFullName')} *
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setField('fullName', e.target.value)}
                required
                autoFocus
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">
                {t('fieldPhone')} *
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setField('phone', e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">
                {t('fieldEmail')}
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">
                {t('fieldCreditLimit')}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.creditLimit}
                onChange={(e) => setField('creditLimit', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="flex flex-col gap-3 justify-center pt-5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isCreditEnabled}
                  onChange={(e) => setField('isCreditEnabled', e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
                <span className="text-base text-gray-700">{t('fieldCreditEnabled')}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setField('isActive', e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
                <span className="text-base text-gray-700">{t('fieldActive')}</span>
              </label>
            </div>

            {error && (
              <p className="col-span-2 text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
            )}

            <div className="col-span-2 flex gap-3 justify-end pt-2">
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

      {/* ── Delete Customer Confirm ── */}
      {deleteTarget && (
        <ConfirmDialog
          title={tCommon('confirmDeleteTitle')}
          message={t('deleteConfirm', { name: deleteTarget.fullName })}
          confirmLabel={tCommon('delete')}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          danger
        />
      )}

      {/* ── Addresses Modal ── */}
      {addrCustomer && (
        <Modal
          title={
            addrView === 'list'
              ? t('addressesTitle', { name: addrCustomer.fullName })
              : addrView === 'add'
              ? t('addAddressTitle')
              : t('editAddressTitle')
          }
          onClose={() => { setAddrCustomer(null); setAddrView('list'); }}
          size="xl"
        >
          {addrView === 'list' ? (
            <>
              <div className="flex justify-end mb-4">
                <button
                  onClick={openAddAddr}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  {t('newAddress')}
                </button>
              </div>

              {addrLoading ? (
                <div className="flex justify-center py-10">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
                </div>
              ) : (
                <div className="rounded-xl border border-gray-100 overflow-hidden">
                  <table className="w-full text-base">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colLabel')}</th>
                        <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colAddressLine')}</th>
                        <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colCity')}</th>
                        <th className="text-center px-4 py-3 font-medium text-gray-500">{t('colDefault')}</th>
                        <th className="px-4 py-3" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {addresses.map((a) => (
                        <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium">
                              {a.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-700">{a.addressLine}</td>
                          <td className="px-4 py-3 text-gray-500">{a.city}</td>
                          <td className="px-4 py-3 text-center">
                            {a.isDefault && (
                              <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                                {t('isDefault')}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-end">
                            <RowActions
                              onEdit={() => openEditAddr(a)}
                              onDelete={() => setAddrDeleteTarget(a)}
                              editLabel={tCommon('edit')}
                              deleteLabel={tCommon('delete')}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {addresses.length === 0 && (
                    <p className="text-center py-10 text-gray-400">{t('noAddresses')}</p>
                  )}
                </div>
              )}
            </>
          ) : (
            /* Address form — add or edit */
            <form onSubmit={handleAddrSubmit} className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-base font-medium text-gray-700 mb-1">
                  {t('fieldLabel')} *
                </label>
                <input
                  type="text"
                  value={addrForm.label}
                  onChange={(e) => setAddrField('label', e.target.value)}
                  required
                  autoFocus
                  placeholder="Home, Work…"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-base font-medium text-gray-700 mb-1">
                  {t('fieldCity')} *
                </label>
                <input
                  type="text"
                  value={addrForm.city}
                  onChange={(e) => setAddrField('city', e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-base font-medium text-gray-700 mb-1">
                  {t('fieldAddressLine')} *
                </label>
                <input
                  type="text"
                  value={addrForm.addressLine}
                  onChange={(e) => setAddrField('addressLine', e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-base font-medium text-gray-700 mb-1">
                  {t('fieldNotes')}
                </label>
                <textarea
                  value={addrForm.notes}
                  onChange={(e) => setAddrField('notes', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                />
              </div>

              <div className="col-span-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addrForm.isDefault}
                    onChange={(e) => setAddrField('isDefault', e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-base text-gray-700">{t('fieldDefault')}</span>
                </label>
              </div>

              {addrError && (
                <p className="col-span-2 text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{addrError}</p>
              )}

              <div className="col-span-2 flex gap-3 justify-between pt-2">
                <button type="button" onClick={backToList} className="px-4 py-2 text-base text-gray-600 hover:text-gray-800">
                  {tCommon('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={addrSaving}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium rounded-lg disabled:opacity-60"
                >
                  {addrSaving ? tCommon('saving') : tCommon('save')}
                </button>
              </div>
            </form>
          )}
        </Modal>
      )}

      {/* ── Delete Address Confirm ── */}
      {addrDeleteTarget && (
        <ConfirmDialog
          title={tCommon('confirmDeleteTitle')}
          message={t('deleteAddressConfirm', { label: addrDeleteTarget.label })}
          confirmLabel={tCommon('delete')}
          onConfirm={handleAddrDelete}
          onCancel={() => setAddrDeleteTarget(null)}
          danger
        />
      )}

      {/* ── Ledger Modal ── */}
      {ledgerCustomer && (
        <Modal
          title={
            ledgerView === 'list'
              ? t('ledgerTitle', { name: ledgerCustomer.fullName })
              : t('addLedgerTitle')
          }
          onClose={() => { setLedgerCustomer(null); setLedgerView('list'); }}
          size="2xl"
        >
          {ledgerView === 'list' ? (
            <>
              <div className="flex justify-end mb-4">
                <button
                  onClick={openAddLedger}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  {t('newLedgerEntry')}
                </button>
              </div>

              {ledgerLoading ? (
                <div className="flex justify-center py-10">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
                </div>
              ) : (
                <div className="rounded-xl border border-gray-100 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-base min-w-[720px]">
                      <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                          <th className="text-start px-4 py-3 font-medium text-gray-500 whitespace-nowrap">{t('colType')}</th>
                          <th className="text-end px-4 py-3 font-medium text-gray-500 whitespace-nowrap">{t('colAmount')}</th>
                          <th className="text-end px-4 py-3 font-medium text-gray-500 whitespace-nowrap">{t('colBalanceAfter')}</th>
                          <th className="text-start px-4 py-3 font-medium text-gray-500 whitespace-nowrap">{t('colCreatedBy')}</th>
                          <th className="text-start px-4 py-3 font-medium text-gray-500 whitespace-nowrap">{tCommon('createdAt')}</th>
                          <th className="text-start px-4 py-3 font-medium text-gray-500">{t('fieldNotes')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {ledgerEntries.map((entry) => {
                          const typeColors: Record<string, string> = {
                            SALE: 'bg-indigo-100 text-indigo-700',
                            PAYMENT: 'bg-green-100 text-green-700',
                            REFUND: 'bg-blue-100 text-blue-700',
                            REVERSAL: 'bg-orange-100 text-orange-700',
                            ADJUSTMENT: 'bg-purple-100 text-purple-700',
                          };
                          const isCredit = entry.amount >= 0;
                          const d = new Date(entry.createdAt);
                          const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
                          const timeStr = d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
                          return (
                            <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-4 py-3">
                                <span className={`px-2 py-0.5 rounded-full text-sm font-medium ${typeColors[entry.transactionType] ?? 'bg-gray-100 text-gray-600'}`}>
                                  {t(`type${entry.transactionType}`)}
                                </span>
                              </td>
                              <td className={`px-4 py-3 text-end font-semibold whitespace-nowrap ${isCredit ? 'text-green-600' : 'text-red-600'}`}>
                                {isCredit ? '+' : ''}{formatCurrency(entry.amount)}
                              </td>
                              <td className="px-4 py-3 text-end text-gray-700 font-medium whitespace-nowrap">{formatCurrency(entry.balanceAfter)}</td>
                              <td className="px-4 py-3 text-gray-600 text-sm whitespace-nowrap">{entry.createdByEmployeeName}</td>
                              <td className="px-4 py-3 text-sm whitespace-nowrap">
                                <span className="text-gray-700">{dateStr}</span>
                                <span className="block text-gray-400 text-xs">{timeStr}</span>
                              </td>
                              <td className="px-4 py-3 text-gray-500 text-sm">
                                {entry.notes
                                  ? <span title={entry.notes} className="block max-w-[180px] truncate cursor-default">{entry.notes}</span>
                                  : <span className="text-gray-300">—</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {ledgerEntries.length === 0 && (
                    <p className="text-center py-10 text-gray-400">{t('noLedgerEntries')}</p>
                  )}

                  {ledgerMeta.totalPages > 0 && (
                    <Pagination
                      meta={ledgerMeta}
                      onPageChange={handleLedgerPageChange}
                      onSizeChange={(s) => { setLedgerPage(0); api.getLedger(ledgerCustomer.id, { page: 0, size: s }).then((r) => { setLedgerEntries(r.data.data.items); setLedgerMeta(r.data.data.meta); }); }}
                    />
                  )}
                </div>
              )}
            </>
          ) : (
            <form onSubmit={handleLedgerSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-base font-medium text-gray-700 mb-1">
                  {t('fieldTransactionType')} *
                </label>
                <select
                  value={ledgerForm.transactionType}
                  onChange={(e) => setLedgerField('transactionType', e.target.value as LedgerTransactionType)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                >
                  {(['PAYMENT', 'REFUND', 'REVERSAL', 'ADJUSTMENT'] as LedgerTransactionType[]).map((type) => (
                    <option key={type} value={type}>{t(`type${type}`)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-base font-medium text-gray-700 mb-1">
                  {t('fieldAmount')} *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={ledgerForm.amount}
                  onChange={(e) => setLedgerField('amount', e.target.value)}
                  required
                  autoFocus
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <p className="mt-1 text-sm text-gray-400">{t('amountHint')}</p>
              </div>

              <div>
                <label className="block text-base font-medium text-gray-700 mb-1">
                  {t('fieldNotes')}
                </label>
                <textarea
                  value={ledgerForm.notes}
                  onChange={(e) => setLedgerField('notes', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                />
              </div>

              {ledgerError && (
                <p className="text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{ledgerError}</p>
              )}

              <div className="flex gap-3 justify-between pt-2">
                <button type="button" onClick={backToLedgerList} className="px-4 py-2 text-base text-gray-600 hover:text-gray-800">
                  {tCommon('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={ledgerSaving}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium rounded-lg disabled:opacity-60"
                >
                  {ledgerSaving ? tCommon('saving') : tCommon('save')}
                </button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
