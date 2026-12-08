'use client';

import { useEffect } from 'react';

// Pointer-following neon glow on cards. Mouse only; CSS draws the glow from --mx/--my.
const targets = '.catalog-card, .action-dock a, .stage-jumps a, .reference-card, .compare-grid section, .teach-terms dl > div, .pt-lab-picker button';

export function Spotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let frame = 0;
    let pending: { el: HTMLElement; x: number; y: number } | null = null;
    const onMove = (event: PointerEvent) => {
      const el = (event.target as Element | null)?.closest<HTMLElement>(targets);
      if (!el) return;
      const r = el.getBoundingClientRect();
      pending = { el, x: event.clientX - r.left, y: event.clientY - r.top };
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        if (!pending) return;
        pending.el.style.setProperty('--mx', `${pending.x}px`);
        pending.el.style.setProperty('--my', `${pending.y}px`);
      });
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => { document.removeEventListener('pointermove', onMove); cancelAnimationFrame(frame); };
  }, []);
  return null;
}
