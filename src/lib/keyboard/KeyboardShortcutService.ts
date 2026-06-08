export type ShortcutHandler = (e: KeyboardEvent) => void;

export interface ShortcutBinding {
  /** Normalized combo, e.g. "F2", "ArrowUp", "Delete", "ctrl+Enter" */
  combo: string;
  handler: ShortcutHandler;
  /** Human-readable description, used by shortcut-hint UIs */
  description?: string;
  preventDefault?: boolean;
}

/**
 * Normalizes a KeyboardEvent into a combo string like "F2", "ctrl+Enter", "ArrowUp".
 * Modifier order is fixed (ctrl, alt, shift) so lookups are stable.
 */
export function normalizeCombo(e: KeyboardEvent): string {
  const parts: string[] = [];
  if (e.ctrlKey) parts.push('ctrl');
  if (e.altKey) parts.push('alt');
  if (e.shiftKey) parts.push('shift');
  parts.push(e.key.length === 1 ? e.key.toUpperCase() : e.key);
  return parts.join('+');
}

/**
 * Centralized, scope-stacked global keyboard shortcut registry.
 *
 * Scopes are pushed/popped (e.g. by dialogs) and only the active
 * (top-of-stack) scope receives key events — this lets a dialog
 * fully suspend page-level shortcuts while it is open, including
 * letting Esc close it without colliding with other handlers.
 */
class KeyboardShortcutService {
  private scopes = new Map<string, Map<string, ShortcutBinding>>();
  private stack: string[] = [];
  private listening = false;

  private ensureScope(scopeId: string): Map<string, ShortcutBinding> {
    let scope = this.scopes.get(scopeId);
    if (!scope) {
      scope = new Map();
      this.scopes.set(scopeId, scope);
    }
    return scope;
  }

  pushScope(scopeId: string): void {
    this.ensureScope(scopeId);
    this.stack = this.stack.filter((id) => id !== scopeId);
    this.stack.push(scopeId);
    this.start();
  }

  popScope(scopeId: string): void {
    this.stack = this.stack.filter((id) => id !== scopeId);
  }

  register(scopeId: string, binding: ShortcutBinding): void {
    this.ensureScope(scopeId).set(binding.combo, binding);
  }

  unregister(scopeId: string, combo: string): void {
    this.scopes.get(scopeId)?.delete(combo);
  }

  /** Returns the bindings for the currently active (topmost) scope, for hint UIs. */
  getActiveBindings(): ShortcutBinding[] {
    const activeScopeId = this.stack[this.stack.length - 1];
    if (!activeScopeId) return [];
    return Array.from(this.scopes.get(activeScopeId)?.values() ?? []);
  }

  private start(): void {
    if (this.listening) return;
    this.listening = true;
    document.addEventListener('keydown', this.handleKeyDown);
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const activeScopeId = this.stack[this.stack.length - 1];
    if (!activeScopeId) return;

    const target = e.target as HTMLElement | null;
    const isTypingTarget =
      target && (target.tagName === 'TEXTAREA' || (target.tagName === 'INPUT' && target.getAttribute('type') === 'text'));

    const combo = normalizeCombo(e);
    const binding = this.scopes.get(activeScopeId)?.get(combo);
    if (!binding) return;

    // Function keys / Escape / arrows / delete must work even while the
    // barcode input (a text field) has focus — that's the whole point of
    // a scanner-driven POS. Plain printable-character combos are skipped
    // so typing isn't hijacked.
    if (isTypingTarget && combo.length === 1) return;

    if (binding.preventDefault !== false) e.preventDefault();
    binding.handler(e);
  };
}

export const keyboardShortcutService = new KeyboardShortcutService();
