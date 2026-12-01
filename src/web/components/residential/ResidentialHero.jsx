import heroVideo from '../../../assets/media/hero-residencial.mp4';
import { navigateLink } from '../../navigation.js';
import { Icon, QuoteLink } from './ResidentialUI.jsx';

export default function ResidentialHero() {
  return (
    <section id="inicio" aria-labelledby="residential-title" className="bg-slate-50 px-6 py-12 lg:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
        <div data-residential-reveal>
          <p className="inline-flex rounded-full bg-success/10 px-4 py-2 text-sm font-bold text-success">Bienestar energético en el hogar • Tarifas 2026</p>
          <h1 id="residential-title" className="mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">Más que energía limpia: la <span className="text-accent">tranquilidad y libertad</span> que tu familia merece.</h1>
          <p className="mt-6 text-lg leading-relaxed text-primary/75">Imagina borrar hasta el 99% de tu recibo de luz y disfrutar tu casa como siempre quisiste. Convierte el sol en bienestar para tu familia, mientras cuidas el aire que respiran tus hijos.</p>
          <div className="my-8 grid grid-cols-3 gap-3">
            {[['-99%', 'En consumo bimestral'], ['24/7', 'Clima sin culpa'], ['+10% a +15%', 'Plusvalía patrimonial']].map(([value, label], index) => <div key={label} data-residential-reveal style={{ '--reveal-delay': `${index * 100}ms` }} className="rounded-xl border border-primary/10 bg-white p-3 shadow-sm sm:p-4"><p className="text-lg font-bold text-success sm:text-2xl">{value}</p><p className="mt-2 text-sm leading-snug text-primary/75">{label}</p></div>)}
          </div>
          <div className="flex flex-col items-stretch gap-3 sm:items-start">
            <QuoteLink>Calcula la transformación de tu hogar →</QuoteLink>
            <a href="#testimonios" onClick={navigateLink} className="inline-flex min-h-12 items-center justify-center rounded-lg border border-primary/20 bg-white px-6 py-3 font-bold hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Ver testimonios reales</a>
          </div>
          <p className="mt-6 flex items-start gap-2 text-sm text-primary/75"><Icon path="m5 12 4 4L19 6" className="size-5 shrink-0 text-success" />30 años de garantía</p>
        </div>
        <div data-residential-reveal className="relative isolate overflow-hidden rounded-2xl bg-primary shadow-xl">
          <video autoPlay loop muted playsInline preload="metadata" aria-label="Energía solar y bienestar en el hogar" className="aspect-[4/5] min-h-[34rem] w-full object-cover sm:min-h-96"><source src={heroVideo} type="video/mp4" /></video>
          <div className="residential-float absolute right-4 top-4 max-w-56 rounded-xl bg-white/95 p-4 shadow-lg"><p className="text-xs font-bold uppercase tracking-wider text-success">Huella de Carbono</p><p className="mt-1 font-bold">Hogar Cero Emisiones</p></div>
          <div className="residential-float residential-float-delayed absolute inset-x-4 bottom-4 rounded-xl border border-white/60 bg-white/95 p-5 shadow-lg backdrop-blur-sm sm:p-6"><span className="mb-3 inline-flex rounded-lg bg-accent/15 p-2 text-accent"><Icon path="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 5l3 3 3-3M9 19l3-3 3 3" /></span><h2 className="text-xl font-bold">El aire acondicionado encendido todo el día sin culpa</h2><p className="mt-2 leading-relaxed text-primary/75">Confort térmico total en las horas de más calor en México, abastecido por energía solar directa.</p></div>
        </div>
      </div>
    </section>
  );
}
