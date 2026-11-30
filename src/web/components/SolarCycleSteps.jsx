import { useEffect, useId, useRef, useState } from 'react';

const steps = [
  { title: 'Diseño y cotización', description: 'Revisamos tu recibo de luz y las condiciones de tu espacio para definir el sistema, la inversión y una estimación de generación.', label: 'Simulación de Sombras 3D', color: '#4a8b2c', position: 'lg:col-start-1 lg:row-start-1' },
  { title: 'Instalación', description: 'Planeamos los trabajos contigo, instalamos el equipo y revisamos el sistema antes de comenzar a generar.', label: 'Mano de obra certificada', color: '#f48020', position: 'lg:col-start-2 lg:row-start-1' },
  { title: 'Gestoría con CFE', description: 'Gestionamos el trámite completo de interconexión y el cambio a medidor bidireccional ante CFE para dejar tu sistema autorizado.', label: 'Interconexión con CFE', color: '#4a8b2c', position: 'lg:col-start-2 lg:row-start-2' },
  { title: 'Encendido y ahorro', description: 'Con la interconexión lista, ponemos en marcha tu sistema y te orientamos para consultar su generación y dar seguimiento a tu ahorro.', label: 'Seguimiento de tu ahorro', color: '#172d5b', position: 'lg:col-start-1 lg:row-start-2' },
];
const arcs = [
  { d: 'M 440 150 Q 500 85 560 150', color: '#f48020' },
  { d: 'M 780 276 Q 850 300 780 324', color: '#f48020' },
  { d: 'M 560 450 Q 500 515 440 450', color: '#4a8b2c' },
  { d: 'M 220 324 Q 150 300 220 276', color: '#172d5b' },
];
const actionClass = 'flex w-full items-center gap-2 rounded-lg px-4 py-3 text-left text-sm font-bold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

function SunIcon({ className = 'size-6' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
    </svg>
  );
}

export default function SolarCycleSteps() {
  const [isContactMenuOpen, setIsContactMenuOpen] = useState(false);
  const contactRef = useRef(null);
  const triggerRef = useRef(null);
  const id = useId();
  const menuId = `${id}-contact`;

  useEffect(() => {
    if (!isContactMenuOpen) return;
    function handleOutside(event) {
      if (!contactRef.current?.contains(event.target)) setIsContactMenuOpen(false);
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setIsContactMenuOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isContactMenuOpen]);

  function goToForm() {
    setIsContactMenuOpen(false);
    const form = document.getElementById('cotizador');
    form?.focus({ preventScroll: true });
    form?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
  }

  return (
    <section id="energia-solar" aria-labelledby={`${id}-title`} className="scroll-mt-28 bg-slate-50 px-6 py-16 font-sans sm:px-10 lg:py-20">
      <span id="proceso" aria-hidden="true" className="block scroll-mt-28" />
      <header className="mx-auto mb-12 max-w-3xl text-center">
        <p className="inline-block rounded-full bg-accent/10 px-4 py-2 text-sm font-bold tracking-wide text-primary">METODOLOGÍA INTEGRAL PUNTO SOLAR</p>
        <h2 id={`${id}-title`} className="mt-5 text-3xl font-bold leading-tight text-primary sm:text-4xl">Paso a paso: Tu camino hacia la energía solar</h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">Un flujo circular de ingeniería, financiamiento e interconexión diseñado para maximizar tu ahorro desde el día uno.</p>
      </header>
      <div className="relative mx-auto max-w-5xl">
        <svg aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block">
          <defs>
            {arcs.map(({ color }, index) => (
              <marker key={index} id={`${id}-arrow-${index}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M0 0 10 5 0 10Z" fill={color} />
              </marker>
            ))}
          </defs>
          {arcs.map(({ d, color }, index) => (
            <g key={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round">
              <path d={d} opacity="0.4" markerEnd={`url(#${id}-arrow-${index})`} />
              <path d={d} pathLength="100" className="solar-cycle-pulse" style={{ '--cycle-delay': `${index * 1.5}s`, color }} />
            </g>
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 m-auto hidden h-28 w-28 flex-col items-center justify-center rounded-full border border-accent/30 bg-white text-primary shadow-sm ring-8 ring-primary/5 outline-8 outline-accent/5 lg:flex">
          <SunIcon className="size-9 text-accent" />
          <span className="mt-1 text-sm font-bold">Ciclo Solar</span>
        </div>
        <ol className="relative mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:auto-rows-fr lg:grid-cols-2 lg:gap-x-28 lg:gap-y-16">
          {steps.map(({ title, description, label, color, position }, index) => (
            <li key={title} className={`relative flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm ${position}`}>
              <p className="text-sm font-bold tracking-widest text-primary">PASO 0{index + 1}</p>
              <h3 className="mt-3 text-xl font-bold leading-snug text-primary">{title}</h3>
              <p className="mb-5 mt-3 leading-relaxed text-slate-600">{description}</p>
              <p className="mt-auto border-t border-slate-100 pt-4 text-sm font-bold" style={{ color }}>{label} <span aria-hidden="true">→</span></p>
              {index < 3 && (
                <svg aria-hidden="true" viewBox="0 0 20 24" className="pointer-events-none absolute -bottom-[25px] left-1/2 h-6 w-5 -translate-x-1/2 lg:hidden" fill="none" stroke={color} strokeWidth="2">
                  <path d="M10 0v21m-5-5 5 5 5-5" opacity="0.4" />
                  <path d="M10 0v21" pathLength="100" className="solar-cycle-pulse" style={{ '--cycle-delay': `${index * 1.5}s`, color }} />
                </svg>
              )}
            </li>
          ))}
        </ol>
      </div>
      <div id="contacto" ref={contactRef} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setIsContactMenuOpen(false); }} className="relative mx-auto mt-10 flex max-w-3xl scroll-mt-28 flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm sm:flex-row">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent"><SunIcon /></span>
          <div>
            <h3 className="font-bold text-primary">Hablemos de tu proyecto</h3>
            <p className="mt-1 text-sm text-slate-600">Explora tu potencial solar para hogar, negocio o industria.</p>
          </div>
        </div>
        <button ref={triggerRef} type="button" aria-expanded={isContactMenuOpen} aria-controls={menuId} onClick={() => setIsContactMenuOpen((open) => !open)} className="shrink-0 rounded-xl bg-[#f48020] px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-[#e07015] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">El siguiente paso empieza contigo <span aria-hidden="true">▾</span></button>
        <div id={menuId} hidden={!isContactMenuOpen} aria-label="Opciones de contacto" className="absolute left-0 right-0 top-full z-30 mt-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg sm:left-auto sm:w-72">
          <a href="https://wa.me/5213332175444?text=Hola%2C%20quisiera%20cotizar%20mi%20proyecto%20solar" target="_blank" rel="noopener noreferrer" onClick={() => setIsContactMenuOpen(false)} className={`${actionClass} bg-[#25D366] text-[#172d5b]`}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0">
              <path d="M21 11.5a9 9 0 0 1-13.5 7.8L3 21l1.7-4.5A9 9 0 1 1 21 11.5ZM8 7l2 3-1 1c1 2 2 3 4 4l1-1 3 2c-1 3-5 1-7-1s-4-6-2-8Z" />
            </svg>
            WhatsApp <span className="sr-only">(abre en nueva pestaña)</span></a>
          <button type="button" onClick={goToForm} className={`${actionClass} mt-2 bg-[#172d5b] text-white`}>Ir al formulario</button>
        </div>
      </div>
    </section>
  );
}
