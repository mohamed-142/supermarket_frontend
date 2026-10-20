import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../components/Modal';
import PhotoPicker from '../../components/PhotoPicker';
import SupplierPicker from '../suppliers/SupplierPicker';
import ProductSearchDialog from '../pos/components/ProductSearchDialog';
import * as deliveriesApi from '../../api/deliveries';
import * as productsApi from '../../api/products';
import type { DeliveryResponse, ProductResponse, SupplierResponse } from '../../types';
import { addToDraft, checkPhotos, draftTotal, MAX_PHOTOS, readyToSave, type DraftLine } from '../../utils/deliveryDraft';
import { isFractionalUnit, lineTotal } from '../../utils/quantity';
import { useLocalizedName } from '../../hooks/useLocalizedName';
import { useFormatCurrency } from '../../hooks/useFormatCurrency';
import { useEnumLabels } from '../../hooks/useEnumLabels';
import { useApiError } from '../../hooks/useApiError';
import { usePhotoProblemText } from '../../hooks/usePhotoProblemText';

const inputClass = 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none';
const labelClass = 'block text-base font-medium text-gray-700 mb-1';

interface Props {
  onClose: () => void;
  onSaved: (delivery: DeliveryResponse) => void;
}

/**
 * G2.5: one delivery from one supplier. Products are scanned (a product scanned again adds to its line) or
 * searched; the whole delivery, with its invoice photos, is saved at once.
 */
export default function DeliveryForm({ onClose, onSaved }: Props) {
  const { t } = useTranslation('deliveries');
  const { t: tCommon } = useTranslation('common');
  const apiError = useApiError();
  const photoProblemText = usePhotoProblemText();
  const localizedName = useLocalizedName();
  const { formatCurrency } = useFormatCurrency();
  const { unitName } = useEnumLabels();

  const [supplier, setSupplier] = useState<SupplierResponse | null>(null);
  const [prefilled, setPrefilled] = useState(false);
  const [note, setNote] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [lines, setLines] = useState<DraftLine[]>([]);
  const [photos, setPhotos] = useState<{ file: File; preview: string }[]>([]);
  const [code, setCode] = useState('');
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const scanRef = useRef<HTMLInputElement>(null);
  const previews = useRef<string[]>([]);

  useEffect(() => () => previews.current.forEach((url) => URL.revokeObjectURL(url)), []);

  /** The first product decides the supplier when none is chosen yet: the one it last came from. */
  const prefillSupplier = async (product: ProductResponse) => {
    if (supplier || lines.length > 0) return;
    try {
      const last = (await deliveriesApi.lastSupplier(product.id)).data.data;
      if (last) {
        setSupplier((current) => current ?? last);
        setPrefilled(true);
      }
    } catch {
      // only a convenience: the supplier is chosen by hand instead
    }
  };

  const add = (product: ProductResponse, quantity?: number) => {
    setError('');
    void prefillSupplier(product);
    setLines((current) => addToDraft(current, product, quantity ?? undefined));
  };

  const scan = async (e: React.FormEvent) => {
    e.preventDefault();
    const scanned = code.trim();
    if (!scanned) return;
    try {
      const result = (await productsApi.scan(scanned)).data.data;
      add(result.product, result.quantity ?? undefined);
      setCode('');
    } catch (err) {
      setError(apiError(err));
    }
    scanRef.current?.select();
  };

  const updateLine = (index: number, field: 'quantity' | 'unitCost', value: string) =>
    setLines((current) => current.map((line, i) => (i === index ? { ...line, [field]: value } : line)));

  const attach = (files: File[]) => {
    const { accepted, problem } = checkPhotos(photos.length, files);
    setError(problem ? photoProblemText(problem) : '');
    const added = accepted.map((file) => ({ file, preview: URL.createObjectURL(file) }));
    previews.current.push(...added.map((photo) => photo.preview));
    setPhotos((current) => [...current, ...added]);
  };

  const save = async () => {
    if (!supplier) return;
    setSaving(true);
    setError('');
    try {
      const saved = (await deliveriesApi.receive({
        supplierId: supplier.id,
        supplierNote: note.trim() || undefined,
        invoiceNumber: invoiceNumber.trim() || undefined,
        lines: lines.map((line) => ({
          productId: line.product.id, quantity: Number(line.quantity), unitCost: Number(line.unitCost),
        })),
      }, photos.map((photo) => photo.file))).data.data;
      onSaved(saved);
    } catch (err) {
      setError(apiError(err));
      setSaving(false);
    }
  };

  const ready = readyToSave({ supplier, note, lines });

  /** Escape or a click outside must not lose a delivery being entered; Escape in the search closes only the search. */
  const requestClose = () => {
    if (searching || saving) return;
    if (lines.length === 0 || window.confirm(t('discardConfirm'))) onClose();
  };

  return (
    <Modal title={t('newDelivery')} onClose={requestClose} size="2xl">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>{t('supplier')} *</label>
            <SupplierPicker value={supplier} onChange={(s) => { setSupplier(s); setPrefilled(false); }} />
            {prefilled && <p className="text-sm text-gray-500 mt-1">{t('prefilled')}</p>}
          </div>
          <div>
            <label className={labelClass}>{supplier?.isPlaceholder ? `${t('externalNote')} *` : t('note')}</label>
            <input type="text" maxLength={255} value={note} onChange={(e) => setNote(e.target.value)}
              className={`${inputClass} ${supplier?.isPlaceholder && !note.trim() ? 'border-amber-400' : ''}`} />
          </div>
          <div>
            <label className={labelClass}>{t('invoiceNumber')}</label>
            <input type="text" dir="ltr" maxLength={100} value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)} className={inputClass} />
          </div>
        </div>

        <form onSubmit={scan} className="flex gap-3">
          <input ref={scanRef} type="text" dir="ltr" autoFocus value={code} placeholder={t('scanPlaceholder')}
            onChange={(e) => setCode(e.target.value)} className={`${inputClass} font-mono`} />
          <button type="button" onClick={() => setSearching(true)}
            className="shrink-0 px-4 py-2 border border-gray-300 rounded-lg text-base text-gray-700 hover:bg-gray-50">
            {t('searchProduct')}
          </button>
        </form>

        {error && <p role="alert" className="text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <table className="w-full text-base">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-start px-3 py-2 font-medium text-gray-500">#</th>
                <th className="text-start px-3 py-2 font-medium text-gray-500">{t('colProduct')}</th>
                <th className="text-start px-3 py-2 font-medium text-gray-500 w-36">{t('colQuantity')}</th>
                <th className="text-start px-3 py-2 font-medium text-gray-500 w-36">{t('colUnitCost')}</th>
                <th className="text-end px-3 py-2 font-medium text-gray-500">{t('colLineTotal')}</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {lines.map((line, index) => {
                const step = isFractionalUnit(line.product.unitOfMeasure) ? '0.001' : '1';
                const quantity = Number(line.quantity);
                const unitCost = Number(line.unitCost);
                return (
                  <tr key={line.product.id}>
                    <td className="px-3 py-2 text-gray-400">{index + 1}</td>
                    <td className="px-3 py-2">
                      <p className="font-medium text-gray-900">{localizedName(line.product.nameAr, line.product.nameEn)}</p>
                      <p className="text-sm text-gray-500"><bdi>{line.product.sku}</bdi> · {unitName(line.product.unitOfMeasure)}</p>
                    </td>
                    <td className="px-3 py-2">
                      <input type="number" min={step} step={step} value={line.quantity}
                        onChange={(e) => updateLine(index, 'quantity', e.target.value)} className={inputClass} />
                    </td>
                    <td className="px-3 py-2">
                      <input type="number" min="0.01" step="0.01" value={line.unitCost}
                        onChange={(e) => updateLine(index, 'unitCost', e.target.value)} className={inputClass} />
                    </td>
                    <td className="px-3 py-2 text-end font-medium whitespace-nowrap">
                      {quantity > 0 && unitCost > 0 ? formatCurrency(lineTotal(unitCost, quantity)) : '—'}
                    </td>
                    <td className="px-3 py-2 text-end">
                      <button type="button" onClick={() => setLines((current) => current.filter((_, i) => i !== index))}
                        aria-label={t('removeLine')} title={t('removeLine')}
                        className="w-8 h-8 rounded-lg text-red-600 hover:bg-red-50">×</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {lines.length === 0 && <p className="text-center py-8 text-gray-400">{t('emptyLines')}</p>}
        </div>

        <div className="flex items-start justify-between gap-6">
          <div className="space-y-2">
            <p className={labelClass}>{t('photos')}</p>
            <div className="flex flex-wrap items-center gap-3">
              {photos.map((photo, index) => (
                <div key={photo.preview} className="relative">
                  <img src={photo.preview} alt={photo.file.name} className="w-20 h-20 rounded-lg object-cover border border-gray-200" />
                  <button type="button" aria-label={tCommon('photos.remove')} title={tCommon('photos.remove')}
                    onClick={() => setPhotos((current) => current.filter((_, i) => i !== index))}
                    className="absolute -top-2 -end-2 w-6 h-6 rounded-full bg-white border border-gray-300 text-red-600 text-sm">×</button>
                </div>
              ))}
              {photos.length < MAX_PHOTOS && <PhotoPicker onFiles={attach} multiple disabled={saving} />}
            </div>
            <p className="text-sm text-gray-500">{t('photosHint')}</p>
          </div>
          <div className="text-end space-y-3">
            <p className="text-lg">
              {t('total')}: <span className="font-bold text-gray-900">{formatCurrency(draftTotal(lines))}</span>
            </p>
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={requestClose} className="px-4 py-2 text-base text-gray-600 hover:text-gray-800">{t('discard')}</button>
              <button type="button" onClick={save} disabled={!ready || saving}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium rounded-lg disabled:opacity-60">
                {saving ? tCommon('saving') : t('save')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {searching && (
        <ProductSearchDialog
          onSelect={(product) => { add(product); setSearching(false); scanRef.current?.focus(); }}
          onClose={() => setSearching(false)}
        />
      )}
    </Modal>
  );
}
