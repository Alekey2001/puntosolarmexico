import { useEffect, useRef } from 'react';

export default function CrmModal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = overflow; previous?.focus({ preventScroll: true }); };
  }, []);
  return <dialog ref={ref} aria-labelledby="crm-modal-title" onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) { const rect = ref.current.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose(); } }} className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-6 font-sans text-primary shadow-xl backdrop:bg-primary/70">
    <div className="mb-5 flex items-center justify-between gap-4"><h2 id="crm-modal-title" className="text-xl font-bold">{title}</h2><button type="button" onClick={onClose} aria-label="Cerrar ventana" className="size-10 rounded-lg hover:bg-slate-100">✕</button></div>
    {children}
  </dialog>;
}
