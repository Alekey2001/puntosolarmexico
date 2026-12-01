import { useLayoutEffect, useRef } from 'react';

export default function useResidentialReveal() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const root = ref.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!root || motion.matches || !('IntersectionObserver' in window)) return;
    const pending = new Set(root.querySelectorAll('[data-residential-reveal]'));
    let observer;
    const reveal = (element) => {
      element.dataset.revealState = 'visible';
      observer?.unobserve(element);
      pending.delete(element);
    };
    const revealAll = () => pending.forEach(reveal);
    const changeMotion = () => { if (motion.matches) revealAll(); };
    const focus = (event) => {
      pending.forEach((element) => { if (element.contains(event.target)) reveal(element); });
    };
    try {
      observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => { if (isIntersecting) reveal(target); });
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
      pending.forEach((element) => {
        element.dataset.revealState = 'pending';
        observer.observe(element);
      });
    } catch {
      revealAll();
    }
    motion.addEventListener('change', changeMotion);
    root.addEventListener('focusin', focus);
    return () => {
      observer?.disconnect();
      revealAll();
      motion.removeEventListener('change', changeMotion);
      root.removeEventListener('focusin', focus);
    };
  }, []);
  return ref;
}
