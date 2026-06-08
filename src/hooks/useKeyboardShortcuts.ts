import { useEffect, useRef } from 'react';
import { keyboardShortcutService, type ShortcutHandler } from '../lib/keyboard/KeyboardShortcutService';

export interface ShortcutMap {
  [combo: string]: { handler: ShortcutHandler; description?: string; preventDefault?: boolean };
}

/**
 * Registers a named scope of keyboard shortcuts for the lifetime of the
 * component (or while `active` is true). Scopes stack: the most recently
 * activated scope receives key events first, so dialogs naturally suspend
 * page-level shortcuts while open.
 */
export function useKeyboardShortcuts(scopeId: string, shortcuts: ShortcutMap, active = true): void {
  const shortcutsRef = useRef(shortcuts);

  // Keep the ref current without touching it during render — handlers below
  // read it lazily (at key-event time), so the registration effect doesn't
  // need to re-run every time the caller passes new closures.
  useEffect(() => {
    shortcutsRef.current = shortcuts;
  });

  useEffect(() => {
    if (!active) return undefined;

    keyboardShortcutService.pushScope(scopeId);
    Object.entries(shortcutsRef.current).forEach(([combo, binding]) => {
      keyboardShortcutService.register(scopeId, {
        combo,
        description: binding.description,
        preventDefault: binding.preventDefault,
        handler: (e) => shortcutsRef.current[combo]?.handler(e),
      });
    });

    return () => {
      keyboardShortcutService.popScope(scopeId);
      Object.keys(shortcutsRef.current).forEach((combo) => keyboardShortcutService.unregister(scopeId, combo));
    };
  }, [scopeId, active]);
}
