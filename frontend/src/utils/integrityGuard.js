/**
 * Phase 2 Utility: Anti-Copy-Paste Assessment Guard
 * Attaches clipboard/paste and visibility-change listeners during strict assessments.
 */
export function createIntegrityTracker({ onViolation } = {}) {
  let pasteAttempts = 0;
  let tabSwitches = 0;

  const handlePaste = (e) => {
    e.preventDefault();
    pasteAttempts += 1;
    onViolation?.({ type: 'PASTE_BLOCKED', pasteAttempts, tabSwitches });
  };

  const handleVisibilityChange = () => {
    if (document.hidden) {
      tabSwitches += 1;
      onViolation?.({ type: 'TAB_SWITCH', pasteAttempts, tabSwitches });
    }
  };

  return {
    getStats: () => ({ pasteAttempts, tabSwitches }),
    handlePaste,
    handleVisibilityChange,
  };
}
