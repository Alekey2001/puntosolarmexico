import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const badge = 'BLACK FRIDAY SOLAR • VÁLIDO ANTES DEL 31 DE DICIEMBRE';

export default function BlackFridayPromo({ whatsappUrl }) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const applyRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const dialog = dialogRef.current;
    dialog.querySelector('button').focus();
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') setOpen(false);
      if (event.key !== 'Tab') return;
      const controls = dialog.querySelectorAll('button, a[href]');
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!dialog.contains(document.activeElement) || (event.shiftKey && document.activeElement === first)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (applyRef.current) {
        applyRef.current = false;
        const form = document.getElementById('cotizador');
        form?.focus({ preventScroll: true });
        form?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
      } else {
        previousFocus?.focus({ preventScroll: true });
      }
    };
  }, [open]);

  const promotionUrl = new URL(whatsappUrl);
  promotionUrl.searchParams.set('text', 'Hola, quiero apartar la promoción Black Friday Solar: 2 limpiezas gratis + revisión profesional y estudio técnico con simulación solar 3D sin costo, al contratar antes del 31 de diciembre.');

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="mx-auto mb-3 block w-full cursor-pointer rounded-xl border border-[#fbbf24]/80 bg-[#09090b] px-3.5 py-2.5 text-left shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fbbf24] sm:px-4 sm:py-3">
        <span className="block text-center text-[10px] font-extrabold uppercase tracking-wider text-[#fbbf24]">{badge}</span>
        <span className="mt-1 flex items-center justify-between gap-3">
          <span className="min-w-0">
            <span className="block text-xs font-bold leading-tight text-white sm:text-sm">2 Limpiezas Gratis + Revisión Profesional</span>
            <span className="mt-0.5 block text-[11px] text-slate-300">Vigencia de 1 año al contratar antes del 31 de dic.</span>
          </span>
          <span className="shrink-0 cursor-pointer rounded-lg bg-[#fbbf24] px-3 py-1.5 text-xs font-extrabold text-slate-950 transition-colors hover:bg-amber-300">Reclamar →</span>
        </span>
      </button>
      {open && createPortal(
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/75 p-4 font-sans backdrop-blur-xs" onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}>
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="black-friday-title" className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#fbbf24]/80 bg-white text-[#172d5b] shadow-2xl">
            <div className="flex items-start justify-between gap-3 bg-[#09090b] p-5 sm:p-6">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#fbbf24]">{badge}</p>
                <h2 id="black-friday-title" className="mt-2 text-xl font-bold text-white">Beneficios Exclusivos al Contratar antes del 31 de Diciembre</h2>
              </div>
              <button type="button" aria-label="Cerrar promoción" onClick={() => setOpen(false)} className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#fbbf24] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#fbbf24]">✕</button>
            </div>
            <div className="p-5 sm:p-6">
              <ol className="list-decimal space-y-4 pl-5 text-sm leading-relaxed marker:font-bold marker:text-[#4a8b2c]">
                <li><strong>2 limpiezas gratis</strong> para tus paneles solares (con caducidad de 1 año a partir de la instalación).</li>
                <li><strong>Revisión profesional capacitada</strong> incluida para validar la operación y rendimiento óptimo de tu sistema.</li>
                <li><strong>Estudio técnico y simulación solar 3D sin costo.</strong></li>
              </ol>
              <div className="mt-6 flex flex-col gap-3">
                <button type="button" onClick={() => { applyRef.current = true; setOpen(false); }} className="cursor-pointer rounded-xl bg-[#f48020] px-4 py-3 font-bold text-white hover:bg-[#e07015] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Aplicar promoción en el formulario</button>
                <a href={promotionUrl.href} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#25D366] px-4 py-3 text-center font-bold text-white hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Apartar por WhatsApp<span className="sr-only"> (abre en nueva pestaña)</span></a>
              </div>
            </div>
          </div>
        </div>, document.body,
      )}
    </>
  );
}
