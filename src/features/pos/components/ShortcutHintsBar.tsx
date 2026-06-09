import { useTranslation } from 'react-i18next';
import { POS_SHORTCUT_HINTS } from '../posShortcuts';

/** Compact shortcut strip — keeps bindings discoverable without leaving the keyboard. */
export default function ShortcutHintsBar() {
  const { t } = useTranslation('pos');

  return (
    <div className="shrink-0 border-t border-gray-200 bg-gray-50 px-4 py-2 flex flex-wrap items-center gap-x-5 gap-y-1.5">
      {POS_SHORTCUT_HINTS.map(({ combo, labelKey }) => (
        <span key={combo} className="flex items-center gap-1.5 text-sm text-gray-500">
          {/* Key badge is visually dominant over the description */}
          <kbd className="px-2 py-0.5 bg-white border border-gray-300 rounded text-sm font-mono font-bold text-indigo-700 shadow-sm leading-none">
            {combo}
          </kbd>
          {t(labelKey)}
        </span>
      ))}
    </div>
  );
}
