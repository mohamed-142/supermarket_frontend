import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

const ACCEPT = 'image/jpeg,image/png,image/webp';

interface Props {
  onFiles: (files: File[]) => void;
  multiple?: boolean;
  disabled?: boolean;
}

/** Two ways to add a photo: the camera (on phones and tablets) or a file already on the device. */
export default function PhotoPicker({ onFiles, multiple = false, disabled = false }: Props) {
  const { t } = useTranslation('common');
  const camera = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  const take = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = ''; // the same photo can be chosen again after removing it
    if (files.length > 0) onFiles(files);
  };

  const buttonClass = 'px-3 py-2 text-base border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={disabled} className={buttonClass} onClick={() => camera.current?.click()}>
        {t('photos.take')}
      </button>
      <button type="button" disabled={disabled} className={buttonClass} onClick={() => picker.current?.click()}>
        {t('photos.choose')}
      </button>
      <input ref={camera} type="file" accept={ACCEPT} capture="environment" hidden onChange={take} />
      <input ref={picker} type="file" accept={ACCEPT} multiple={multiple} hidden onChange={take} />
    </div>
  );
}
