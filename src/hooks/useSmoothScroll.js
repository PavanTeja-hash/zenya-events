import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Lenis smooth scrolling on mouse/trackpad, native momentum on touch.
 * Same-page anchor links glide to their section and land under the nav;
 * long jumps skip most of the distance instantly so pinned scenes never play in between.
 */
export default function useSmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const lenis = !reduce && fine ? new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) }) : null;
    let raf;
    if (lenis) {
      const loop = (time) => { lenis.raf(time); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
      window.__lenis = lenis;
      if (document.documentElement.style.overflow === 'hidden') lenis.stop(); // the opening curtain is still up
    }
    const onReady = () => lenis && lenis.start();
    window.addEventListener('zenya:ready', onReady);

    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - (el.dataset.flush ? 0 : 72));
      const far = Math.abs(y - window.scrollY) > window.innerHeight * 1.5;
      if (lenis) {
        if (far) {
          const dir = y > window.scrollY ? 1 : -1;
          lenis.scrollTo(y - dir * window.innerHeight * 0.35, { immediate: true, force: true });
        }
        lenis.scrollTo(y, { duration: 1.0, force: true });
      } else {
        window.scrollTo({ top: y, behavior: far ? 'auto' : 'smooth' });
      }
    };
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('zenya:ready', onReady);
      document.removeEventListener('click', onClick);
      cancelAnimationFrame(raf);
      lenis?.destroy();
      delete window.__lenis;
    };
  }, []);
}
