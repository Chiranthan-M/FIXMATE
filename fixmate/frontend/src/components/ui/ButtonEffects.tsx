import { useEffect } from 'react';

const APP_SURFACE = '[data-fm-surface="app"]';

/**
 * One delegated listener layer for buttons that already exist across FixMate.
 * It never changes handlers, and it only touches buttons inside the app
 * surface, so the landing page remains completely untouched.
 */
export const ButtonEffects: React.FC = () => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let magnet: HTMLElement | null = null;
    let frame = 0;

    const resetMagnet = (node: HTMLElement | null = magnet) => {
      if (!node) return;
      cancelAnimationFrame(frame);
      node.style.removeProperty('--fm-magnet-x');
      node.style.removeProperty('--fm-magnet-y');
      if (magnet === node) magnet = null;
    };

    const handleMotionPreference = () => {
      if (motionQuery.matches) resetMagnet();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || motionQuery.matches) return;
      const target = event.target instanceof Element ? event.target.closest('button') : null;
      if (!target || !target.closest(APP_SURFACE)) return;
      if (target.classList.contains('fm-ui-btn') || target.hasAttribute('data-fm-no-ripple')) return;
      if (target.hasAttribute('disabled') || target.getAttribute('aria-disabled') === 'true') return;

      const color = window.getComputedStyle(target).color;
      const orb = document.createElement('span');
      orb.className = 'fm-ripple-orb';
      orb.setAttribute('aria-hidden', 'true');
      orb.style.left = `${event.clientX}px`;
      orb.style.top = `${event.clientY}px`;
      orb.style.setProperty('--fm-ripple-color', color);
      document.body.appendChild(orb);

      let removed = false;
      const remove = () => {
        if (removed) return;
        removed = true;
        orb.remove();
      };
      orb.addEventListener('animationend', remove, { once: true });
      window.setTimeout(remove, 700);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || motionQuery.matches) return;
      const target = event.target instanceof Element
        ? event.target.closest<HTMLElement>('button[data-fm-magnetic="true"]:not(:disabled):not([aria-disabled="true"]), button.fm-variant-primary:not(:disabled):not([aria-disabled="true"])')
        : null;
      if (!target || !target.closest(APP_SURFACE)) {
        resetMagnet();
        return;
      }
      if (magnet && magnet !== target) resetMagnet(magnet);

      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 5;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 3.2;
      magnet = target;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        target.style.setProperty('--fm-magnet-x', `${x.toFixed(2)}px`);
        target.style.setProperty('--fm-magnet-y', `${y.toFixed(2)}px`);
      });
    };

    const handlePointerOut = (event: PointerEvent) => {
      const target = event.target instanceof Element
        ? event.target.closest<HTMLElement>('button[data-fm-magnetic="true"]:not(:disabled):not([aria-disabled="true"]), button.fm-variant-primary:not(:disabled):not([aria-disabled="true"])')
        : null;
      if (!target) return;
      if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;
      resetMagnet(target);
    };

    const handleBlur = () => resetMagnet();

    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerout', handlePointerOut, { passive: true });
    window.addEventListener('blur', handleBlur);
    motionQuery.addEventListener('change', handleMotionPreference);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerout', handlePointerOut);
      window.removeEventListener('blur', handleBlur);
      motionQuery.removeEventListener('change', handleMotionPreference);
      cancelAnimationFrame(frame);
      resetMagnet();
    };
  }, []);

  return null;
};

export default ButtonEffects;
