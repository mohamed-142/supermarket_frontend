import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../components/Modal';
import AuthImage from '../../components/AuthImage';
import ErrorBanner from '../../components/ErrorBanner';
import SupplierPicker from '../suppliers/SupplierPicker';
import * as deliveriesApi from '../../api/deliveries';
import type { DeliveryResponse, SupplierResponse } from '../../types';
import { useLocalizedName } from '../../hooks/useLocalizedName';
import { useFormatCurrency } from '../../hooks/useFormatCurrency';
import { useFormatQuantity } from '../../hooks/useFormatQuantity';
import { useFormatDate } from '../../hooks/useFormatDate';
import { useApiError } from '../../hooks/useApiError';

interface Props {
  deliveryId: number;
  onClose: () => void;
  /** Called after the delivery was moved or cancelled, so the list can refresh. */
  onChanged: () => void;
}

/**
 * A saved delivery. It is never edited: one under New external supplier can be moved to the real supplier, and
 * any delivery can be cancelled with a reason (its goods go back out of stock).
 */
export default function DeliveryDetails({ deliveryId, onClose, onChanged }: Props) {
  const { t } = useTranslation('deliveries');
  const { t: tCommon } = useTranslation('common');
  const apiError = useApiError();
  const localizedName = useLocalizedName();
  const { formatCurrency } = useFormatCurrency();
  const { formatQuantity } = useFormatQuantity();
  const { formatDateTime } = useFormatDate();

  const [delivery, setDelivery] = useState<DeliveryResponse | null>(null);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [moveTo, setMoveTo] = useState<SupplierResponse | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const [enlarged, setEnlarged] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stale = false;
    deliveriesApi.getById(deliveryId)
      .then((res) => { if (!stale) { setDelivery(res.data.data); setLoadError(''); } })
      .catch((err) => { if (!stale) setLoadError(apiError(err)); });
    return () => { stale = true; };
  }, [deliveryId, attempt, apiError]);

  const act = async (request: () => Promise<DeliveryResponse>) => {
    setBusy(true);
    setError('');
    try {
      setDelivery(await request());
      setMoveTo(null);
      setCancelling(false);
      setReason('');
      onChanged();
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  const move = () => moveTo && act(async () => (await deliveriesApi.moveToSupplier(deliveryId, moveTo.id)).data.data);
  const cancel = () => act(async () => (await deliveriesApi.cancel(deliveryId, reason.trim())).data.data);

  const title = delivery ? t('detailsTitle', { number: delivery.deliveryNumber }) : t('title');
  const received = delivery?.status === 'RECEIVED';

  return (
    <Modal title={title} onClose={onClose} size="2xl">
      {loadError && <ErrorBanner message={loadError} onRetry={() => setAttempt((n) => n + 1)} />}
      {!delivery && !loadError && (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        </div>
      )}
      {delivery && (
        <div className="space-y-4">
          {delivery.status === 'CANCELLED' && (
            <p className="text-base text-red-700 bg-red-50 px-3 py-2 rounded-lg">
              {t('cancelledBanner', {
                date: delivery.cancelledAt ? formatDateTime(delivery.cancelledAt) : '',
                user: delivery.cancelledByUsername ?? '',
                reason: delivery.cancelReason ?? '',
              })}
            </p>
          )}

          <dl className="grid grid-cols-4 gap-4 text-base">
            <div>
              <dt className="text-gray-500">{t('colSupplier')}</dt>
              <dd className={`font-medium ${delivery.supplierIsPlaceholder ? 'text-amber-700' : 'text-gray-900'}`}>
                {localizedName(delivery.supplierNameAr, delivery.supplierNameEn)}
              </dd>
              {delivery.supplierNote && <dd className="text-sm text-gray-500">{delivery.supplierNote}</dd>}
            </div>
            <div>
              <dt className="text-gray-500">{t('colInvoice')}</dt>
              <dd className="font-medium text-gray-900"><bdi>{delivery.invoiceNumber || '—'}</bdi></dd>
            </div>
            <div>
              <dt className="text-gray-500">{t('colDate')}</dt>
              <dd className="text-gray-900">{formatDateTime(delivery.createdAt)}</dd>
              <dd className="text-sm text-gray-500">{delivery.createdByUsername}</dd>
            </div>
            <div>
              <dt className="text-gray-500">{t('colTotal')}</dt>
              <dd className="font-bold text-gray-900">{formatCurrency(delivery.totalCost)}</dd>
            </div>
          </dl>

          <table className="w-full text-base border border-gray-100 rounded-lg overflow-hidden">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-start px-3 py-2 font-medium text-gray-500">#</th>
                <th className="text-start px-3 py-2 font-medium text-gray-500">{t('colProduct')}</th>
                <th className="text-end px-3 py-2 font-medium text-gray-500">{t('colQuantity')}</th>
                <th className="text-end px-3 py-2 font-medium text-gray-500">{t('colUnitCost')}</th>
                <th className="text-end px-3 py-2 font-medium text-gray-500">{t('colLineTotal')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {delivery.lines.map((line, index) => (
                <tr key={line.movementId}>
                  <td className="px-3 py-2 text-gray-400">{index + 1}</td>
                  <td className="px-3 py-2">
                    <span className="font-medium text-gray-900">{localizedName(line.productNameAr, line.productNameEn)}</span>
                    <span className="ms-2 text-sm text-gray-500"><bdi>{line.productSku}</bdi></span>
                  </td>
                  <td className="px-3 py-2 text-end">{formatQuantity(line.quantity, line.unitOfMeasure)}</td>
                  <td className="px-3 py-2 text-end">{formatCurrency(line.unitCost)}</td>
                  <td className="px-3 py-2 text-end font-medium">{formatCurrency(line.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div>
            <p className="text-base font-medium text-gray-700 mb-2">{t('photos')}</p>
            {delivery.photoIds.length === 0 ? (
              <p className="text-base text-gray-400">{t('noPhotos')}</p>
            ) : (
              <div className="flex gap-3">
                {delivery.photoIds.map((photoId) => (
                  <button key={photoId} type="button" onClick={() => setEnlarged(photoId)}>
                    <AuthImage path={deliveriesApi.photoPath(deliveryId, photoId)} alt={t('photos')}
                      className="w-28 h-28 rounded-lg border border-gray-200 object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {error && <p role="alert" className="text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

          {delivery.supplierIsPlaceholder && (
            <div className="border border-amber-200 bg-amber-50 rounded-lg p-3 space-y-2">
              <p className="text-base text-amber-800">{t('moveHint')}</p>
              <div className="flex gap-3">
                <div className="flex-1">
                  <SupplierPicker value={moveTo} onChange={setMoveTo} exclude={(s) => s.isPlaceholder} />
                </div>
                <button type="button" onClick={move} disabled={!moveTo || busy}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium rounded-lg disabled:opacity-60">
                  {t('moveSave')}
                </button>
              </div>
            </div>
          )}

          {received && !cancelling && (
            <div className="flex justify-end">
              <button type="button" onClick={() => setCancelling(true)}
                className="px-4 py-2 text-base text-red-600 border border-red-200 hover:bg-red-50 rounded-lg">
                {t('cancelDelivery')}
              </button>
            </div>
          )}
          {received && cancelling && (
            <div className="border border-red-200 rounded-lg p-3 space-y-2">
              <p className="text-base text-gray-700">{t('cancelHint')}</p>
              <label className="block text-base font-medium text-gray-700">{t('cancelReason')} *</label>
              <textarea rows={2} maxLength={500} value={reason} autoFocus placeholder={t('cancelReasonPlaceholder')}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-400 outline-none resize-none" />
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setCancelling(false)} className="px-4 py-2 text-base text-gray-600">
                  {tCommon('cancel')}
                </button>
                <button type="button" onClick={cancel} disabled={!reason.trim() || busy}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-base font-medium rounded-lg disabled:opacity-60">
                  {t('cancelDelivery')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {enlarged != null && (
        <Modal title={t('photos')} onClose={() => setEnlarged(null)} size="2xl">
          <AuthImage path={deliveriesApi.photoPath(deliveryId, enlarged)} alt={t('photos')} className="w-full h-auto max-h-[75vh] object-contain" />
        </Modal>
      )}
    </Modal>
  );
}
