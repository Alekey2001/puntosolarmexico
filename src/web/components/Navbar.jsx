import { navigateLink } from '../navigation.js';
import { useState } from 'react';
import logo from '../../assets/media/logo.webp';

const links = [['Calcula tu ahorro', '/#inicio'], ['Energía Solar', '/#energia-solar'], ['Formulario', '/#cotizador'], ['Preguntas y Respuestas', '/#preguntas-frecuentes']];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  function navigate(event) {
    navigateLink(event);
    if (event.defaultPrevented) setOpen(false);
  }
  const linkClass = 'rounded px-3 py-3 font-bold hover:underline decoration-accent underline-offset-8 focus-visible:outline-2 focus-visible:outline-primary';

  return (
    <header className="sticky top-0 z-50 w-full bg-white text-primary shadow-md transition-all duration-300">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:bg-white focus:p-4">Saltar al contenido</a>
      <nav aria-label="Navegación principal" className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
        <a href="/#inicio" onClick={navigate} aria-label="Punto Solar México, inicio" className="flex shrink-0 items-center gap-3 rounded focus-visible:outline-2 focus-visible:outline-primary">
          <img src={logo} alt="" width="48" height="48" className="h-12 w-auto object-contain" />
          <span className="text-lg font-bold leading-tight">PUNTO SOLAR<span className="block text-sm tracking-[0.2em]">MÉXICO</span></span>
        </a>
        <div className="mx-auto hidden items-center lg:flex">
          {links.map(([label, href]) => <a key={href} href={href} onClick={navigate} className={linkClass}>{label}</a>)}
        </div>
        <button type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)} className="min-h-11 rounded border border-primary px-4 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden">
          {open ? 'Cerrar' : 'Menú'}
        </button>
        <div id="mobile-menu" hidden={!open} className="w-full border-t border-primary/15 pt-3 lg:hidden" onKeyDown={(event) => { if (event.key === 'Escape') { setOpen(false); event.currentTarget.previousElementSibling.focus(); } }}>
          {links.map(([label, href]) => <a key={href} href={href} onClick={navigate} className={`block ${linkClass}`}>{label}</a>)}
        </div>
      </nav>
    </header>
  );
}
