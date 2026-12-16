import Lenis from 'lenis';

// One smooth scroller for the whole site. People who turn motion off get the browser's own.
let lenis = null;

export function startScroll() {
  history.scrollRestoration = 'manual';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, prevent: (el) => !!el.closest?.('.wheel-face, dialog, [data-own-scroll]') });
  let id = requestAnimationFrame(function tick(t) {
    lenis?.raf(t);
    id = requestAnimationFrame(tick);
  });
  return () => {
    cancelAnimationFrame(id);
    lenis.destroy();
    lenis = null;
  };
}

export function scrollToY(y, now = false) {
  if (!lenis) return window.scrollTo({ top: y, behavior: 'instant' });
  lenis.resize();
  lenis.scrollTo(y, now ? { immediate: true, force: true } : { duration: 1.5, easing: (t) => 1 - (1 - t) ** 4 });
}
