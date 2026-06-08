import { useTranslation } from 'react-i18next';
import { POS_SHORTCUT_HINTS } from '../posShortcuts';

/** Persistent reminder strip — keeps shortcuts discoverable without leaving the keyboard. */
export default function ShortcutHintsBar() {
  const { t } = useTranslation('pos');

  return (
    <div className="border-t border-gray-200 bg-gray-50 px-6 py-3 flex flex-wrap items-center gap-x-5 gap-y-2">
      {POS_SHORTCUT_HINTS.map(({ combo, labelKey }) => (
        <span key={combo} className="flex items-center gap-2 text-base text-gray-600">
          <kbd className="px-2 py-1 bg-white border border-gray-300 rounded-md text-sm font-mono font-bold text-indigo-700 shadow-sm">
            {combo}
          </kbd>
          {t(labelKey)}
        </span>
      ))}
    </div>
  );
}
