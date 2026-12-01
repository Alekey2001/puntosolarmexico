import { useId } from 'react';
import { navigateLink } from '../navigation.js';

export default function RenewableBatteryLink({ active = false, onNavigate = navigateLink }) {
  const id = useId();
  return <a href="/residencial" onClick={onNavigate} aria-label="Ir a sección Residencial" aria-current={active ? 'page' : undefined} className="residential-nav-link flex size-11 shrink-0 items-center justify-center rounded-lg border border-success/20 text-primary transition-colors hover:bg-success/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
    <svg aria-hidden="true" viewBox="0 0 28 32" className="size-8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <defs><clipPath id={id}><rect x="5" y="6" width="18" height="23" rx="3" /></clipPath></defs>
      <rect x="10" y="2" width="8" height="4" rx="1" /><rect x="4" y="5" width="20" height="25" rx="4" />
      <g clipPath={`url(#${id})`} stroke="none"><rect className="residential-battery-fill" x="5" y="6" width="18" height="23" fill="#f48020" fillOpacity=".3" /></g>
      <path className="residential-leaf-fill" d="M9 22C5 14 13 12 20 11c1 8-3 14-11 11Z" fill="#4a8b2c" stroke="none" />
      <path d="M9 22C5 14 13 12 20 11c1 8-3 14-11 11Zm-1 4 9-11" stroke="#4a8b2c" />
    </svg>
  </a>;
}
