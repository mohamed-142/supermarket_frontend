/**
 * Makes every number field select its whole content when it gets focus, so typing replaces the
 * current value (e.g. a default 0) instead of appending to it ("0" + "5" -> "05").
 * Installed once at startup, so it covers all current and future forms.
 */
export function selectNumberInputsOnFocus(): void {
  // The field selected by the latest focus; a click places the caret on mouseup, which would undo it
  let selectedOnFocus: EventTarget | null = null;

  document.addEventListener('mousedown', () => {
    selectedOnFocus = null;
  });

  document.addEventListener('focusin', (event) => {
    const field = event.target;
    if (field instanceof HTMLInputElement && field.type === 'number') {
      field.select();
      selectedOnFocus = field;
    }
  });

  document.addEventListener('mouseup', (event) => {
    if (selectedOnFocus !== null && event.target === selectedOnFocus) {
      event.preventDefault();
    }
    selectedOnFocus = null;
  });
}
