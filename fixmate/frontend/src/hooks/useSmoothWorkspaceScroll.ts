import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const IGNORE_SCROLL_TARGETS =
  'canvas, iframe, input, textarea, select, [contenteditable="true"], [data-smooth-scroll-ignore], [data-lenis-prevent]';

/**
 * Lenis smooth scrolling across the entire FixMate application, including the
 * landing page and every nested scrollable workspace panel. Reduced-motion
 * preferences are respected natively by Lenis (`respectReducedMotion: true`).
 */
export function useSmoothWorkspaceScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
      anchors: true,
      allowNestedScroll: 'smooth',
      respectReducedMotion: true,
      prevent: (node) => {
        if (!(node instanceof Element)) return false;
        return Boolean(node.closest(IGNORE_SCROLL_TARGETS));
      }
    });

    return () => {
      lenis.destroy();
    };
  }, [enabled]);
}
