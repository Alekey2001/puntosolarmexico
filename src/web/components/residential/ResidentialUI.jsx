import { navigateLink } from '../../navigation.js';

export function Icon({ path, className = 'size-6' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}><path d={path} /></svg>;
}

export function QuoteLink({ children = 'Hablar con un asesor', secondary = false }) {
  return <a href="#contacto" onClick={navigateLink} className={`inline-flex min-h-12 items-center justify-center rounded-lg px-6 py-3 text-center font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${secondary ? 'border border-primary/20 bg-white text-primary hover:bg-slate-50' : 'bg-accent text-primary hover:bg-accent/90'}`}>{children}</a>;
}

export function SectionHeading({ eyebrow, title, children, id }) {
  return <header data-residential-reveal className="mx-auto mb-10 max-w-3xl text-center"><p className="text-sm font-bold uppercase tracking-widest text-success">{eyebrow}</p><h2 id={id} className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">{title}</h2>{children && <p className="mt-4 text-lg leading-relaxed text-primary/75">{children}</p>}</header>;
}
