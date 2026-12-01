import { useId, useRef, useState } from 'react';
import { navigateLink } from '../navigation.js';
import logo from '../../assets/media/logo.webp';
import RenewableBatteryLink from './RenewableBatteryLink.jsx';

export default function NavigationShell({ links, residential = false, logoHref = "/" }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const toggle = useRef(null);
  function navigate(event) {
    navigateLink(event);
    if (event.defaultPrevented) setOpen(false);
  }
  const renderLinks = () => links.map(([label, href]) => <a key={href} href={href} onClick={navigate} className="flex min-h-11 items-center rounded px-2 py-3 text-sm font-bold decoration-accent underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-primary">{label}</a>);
  return <header className="sticky top-0 z-50 w-full bg-white text-primary shadow-md">
    <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:bg-white focus:p-4">Saltar al contenido</a>
    <nav aria-label={residential ? 'Navegación residencial' : 'Navegación principal'} className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6 sm:py-5">
      <a href={logoHref} onClick={navigate} aria-label="Punto Solar México, inicio" className="flex shrink-0 items-center gap-2 rounded focus-visible:outline-2 focus-visible:outline-primary sm:gap-3">
        <img src={logo} alt="" width="48" height="48" className="h-8 w-auto object-contain sm:h-12" />
        <span className="text-[13px] font-bold leading-tight sm:text-lg">PUNTO SOLAR<span className="block text-xs tracking-[0.2em] sm:text-sm">MÉXICO</span></span>
      </a>
      <div className="hidden items-center xl:flex">{renderLinks()}</div>
      <div className="ml-auto flex items-center gap-2 xl:ml-0">
        <button ref={toggle} type="button" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)} className="flex size-11 items-center justify-center rounded-lg border border-primary/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary xl:hidden">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-6"><path d={open ? 'm6 6 12 12M6 18 18 6' : 'M4 6h16M4 12h16M4 18h16'} /></svg>
        </button>
        <RenewableBatteryLink active={residential} onNavigate={navigate} />
      </div>
      <div id={menuId} hidden={!open} data-mobile-menu className="w-full border-t border-primary/15 pt-3 xl:hidden" onKeyDown={(event) => { if (event.key === 'Escape') { setOpen(false); toggle.current?.focus(); } }}>
        {renderLinks()}
      </div>
    </nav>
  </header>;
}
