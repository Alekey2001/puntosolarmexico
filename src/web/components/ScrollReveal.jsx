import { useEffect, useRef, useState } from 'react';

export default function ScrollReveal({ children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || !('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(ref.current);
    function revealForMotion() {
      if (motion.matches) { setVisible(true); observer.disconnect(); }
    }
    motion.addEventListener('change', revealForMotion);
    return () => { observer.disconnect(); motion.removeEventListener('change', revealForMotion); };
  }, []);
  return <div ref={ref} onFocusCapture={() => setVisible(true)} className={`transition-all duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>{children}</div>;
}
