'use client';

import { useEffect } from 'react';

type PixelWindow = Window & {
  fbq?: (...args: unknown[]) => void;
};

export function ThankYouTracker({ receipt }: { receipt?: string }) {
  useEffect(() => {
    const storageKey = receipt ? `igt-lead-tracked:${receipt}` : 'igt-lead-tracked';
    try {
      if (sessionStorage.getItem(storageKey)) return;
      sessionStorage.setItem(storageKey, '1');
    } catch {
      // Continue if sessionStorage is unavailable.
    }
    const w = window as PixelWindow;
    if (typeof w.fbq === 'function') {
      w.fbq('track', 'Lead', receipt ? { eventID: receipt } : {});
    }
  }, [receipt]);

  return null;
}
