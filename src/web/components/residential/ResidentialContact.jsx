import { whatsappUrl } from '../../data/contact.js';
import { Icon } from './ResidentialUI.jsx';

export default function ResidentialContact() {
  return <section id="contacto" aria-labelledby="residential-contact-title" className="bg-slate-50 px-6 py-16 lg:py-20">
    <div data-residential-reveal className="mx-auto max-w-4xl rounded-2xl bg-primary p-6 text-center text-white shadow-xl sm:p-10">
      <p className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-bold">Asesoría Humana Sin Compromiso</p>
      <h2 id="residential-contact-title" className="mt-5 text-3xl font-bold leading-tight sm:text-4xl">La mejor decisión de tu vida comienza hoy.</h2>
      <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-white/80">Platiquemos de tu hogar y de lo que quieres lograr. Un asesor local te acompaña a encontrar la solución solar para tu familia.</p>
      <ul className="mx-auto my-7 grid max-w-2xl gap-4 text-left">{['Estudio de radiación satelital gratuito', 'Opciones de financiamiento bancario sin enganche', 'Acompañamiento cálido por ingenieros locales'].map((benefit, index) => <li key={benefit} data-residential-reveal style={{ '--reveal-delay': `${index * 90}ms` }} className="flex items-start gap-3 leading-relaxed"><Icon path="m5 12 4 4L19 6" className="mt-0.5 size-6 shrink-0 text-accent" />{benefit}</li>)}</ul>
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-success px-6 py-4 font-bold text-white hover:bg-success/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Platica con un asesor especializado para ti</a>
    </div>
  </section>;
}
