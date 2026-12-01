'use client';

import { useEffect } from 'react';
import { playTapSound } from '@/lib/ui-sound';

function findInteractiveControl(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  const control = target.closest('button, a[href], [role="button"]');
  if (!(control instanceof HTMLElement)) return null;
  if (control.hasAttribute('disabled') || control.getAttribute('aria-disabled') === 'true') {
    return null;
  }
  if (control.hasAttribute('data-no-tap-sound')) {
    return null;
  }
  return control;
}

/** Attaches subtle global tap feedback to buttons and navigation links. */
export function UiSoundListener() {
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (findInteractiveControl(event.target)) {
        void playTapSound();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      if (findInteractiveControl(event.target)) {
        void playTapSound();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown, { passive: true });

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return null;
}
