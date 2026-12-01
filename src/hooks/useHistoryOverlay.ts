import { useCallback, useEffect } from 'react';

/** Push a history entry while an overlay is open so phone Back closes it, not the tab. */
export function useHistoryOverlay(id: string | null, onClose: () => void) {
  useEffect(() => {
    if (!id) return;

    const prev = typeof history.state === 'object' && history.state ? history.state : {};
    const next = { ...prev, aarkOverlay: id };
    if (prev && 'aarkOverlay' in prev && prev.aarkOverlay) {
      history.replaceState(next, '');
    } else {
      history.pushState(next, '');
    }

    const onPop = () => onClose();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [id, onClose]);

  return useCallback(() => {
    if (history.state && typeof history.state === 'object' && history.state.aarkOverlay) {
      history.back();
      return;
    }
    onClose();
  }, [onClose]);
}
