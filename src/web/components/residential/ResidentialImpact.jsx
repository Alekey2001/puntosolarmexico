import { useRef, useState } from 'react';
import { Icon, QuoteLink, SectionHeading } from './ResidentialUI.jsx';
import { calculateResidentialSavings, DEFAULT_MONTHLY_KWH, MIN_MONTHLY_KWH, MAX_MONTHLY_KWH, RESIDENTIAL_RATE } from '../../data/residentialSavings.js';

const money = (value) => `$${value.toLocaleString('en-US')} MXN`;

function getImpacts(savings) {
  return [
    { id: 'hogar', label: 'Tu Hogar', eyebrow: 'Tu recibo deja espacio para vivir', before: money(savings.bimonthlyCost), beforeLabel: 'Consumo bimestral estimado', after: money(savings.bimonthlyRemaining), afterLabel: 'Importe restante estimado', value: `${money(savings.annualSavings)} / año`, valueLabel: 'Ahorro anual estimado · 99%', note: `Estimación con ${savings.monthlyKwh.toLocaleString('en-US')} kWh mensuales a $${RESIDENTIAL_RATE.toFixed(2)}/kWh, igual que la calculadora principal. No incluye cargos fijos ni ajustes del recibo CFE.`, asideTitle: 'Fondo Libre Familiar', aside: 'Convierte lo que antes pagabas en luz en experiencias con tus hijos, educación y nuevos planes. Tu ahorro tiene un destino mucho más importante: tu familia.', icon: 'M3 7h18v14H3V7Zm0 4h18M7 16h3M5 7V3h14v4' },
    { id: 'planeta', label: 'Tu Planeta', eyebrow: 'Un techo que deja una huella positiva', before: '4.5 toneladas', beforeLabel: 'CO₂ evitado al año · escenario de referencia', after: '225 árboles', afterLabel: 'Equivalencia anual de referencia', value: 'Energía limpia, todos los días', valueLabel: 'Un legado que crece con tu familia', note: 'Escenario ambiental de referencia, independiente del selector de consumo. El impacto de tu hogar se determina con su estudio solar.', asideTitle: 'Un futuro que se respira', aside: 'Cada kilowatt-hora solar es una oportunidad para reducir la huella de tu casa. Conoce la generación estimada de tu azotea y comparte con tus hijos el impacto de cada día.', icon: 'M20 4C9 2 3 7 5 14c2 8 16 7 15-10ZM4 21 15 10' },
    { id: 'patrimonio', label: 'Tu Patrimonio', eyebrow: 'Invierte en la casa que construye tu futuro', before: money(savings.bimonthlySavings), beforeLabel: 'Ahorro bimestral disponible', after: money(savings.annualSavings), afterLabel: 'Ahorro anual para tus metas', value: '30 años de garantía', valueLabel: 'Tecnología que acompaña tu patrimonio', note: 'Ahorro estimado con la misma tarifa, consumo y reducción del 99% de la calculadora principal. No representa una valuación inmobiliaria.', asideTitle: 'Patrimonio con visión de futuro', aside: 'Destina tu ahorro a educación, mejoras de tu hogar y proyectos familiares. Una solución solar bien diseñada acompaña tus planes de largo plazo.', icon: 'm3 11 9-8 9 8M5 10v11h14V10M9 21v-8h6v8' },
  ];
}

export default function ResidentialImpact() {
  const [active, setActive] = useState(0);
  const [monthlyKwh, setMonthlyKwh] = useState(DEFAULT_MONTHLY_KWH);
  const impacts = getImpacts(calculateResidentialSavings(monthlyKwh));
  const tabs = useRef([]);
  function handleKey(event, index) {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % impacts.length;
    else if (event.key === 'ArrowLeft') next = (index + impacts.length - 1) % impacts.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = impacts.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    tabs.current[next].focus();
  }
  return <section id="impacto" aria-labelledby="impact-residential-title" className="bg-slate-50 px-6 py-16 lg:py-24"><div className="mx-auto max-w-7xl">
    <SectionHeading id="impact-residential-title" eyebrow="Métricas claras y tangibles" title="El impacto cuantificable en tu vida" />
    <div data-residential-reveal className="mx-auto mb-6 max-w-xl rounded-xl border border-primary/10 bg-white p-5 shadow-sm">
      <label htmlFor="residential-consumption" className="block text-sm font-bold">Consumo promedio mensual (kWh)</label>
      <input id="residential-consumption" type="number" min={MIN_MONTHLY_KWH} max={MAX_MONTHLY_KWH} step="1" value={monthlyKwh} onChange={(event) => setMonthlyKwh(event.target.value)} onBlur={() => setMonthlyKwh(calculateResidentialSavings(monthlyKwh).monthlyKwh)} className="mt-2 min-h-12 w-full rounded-lg border border-primary/20 px-4 py-3 focus:outline-2 focus:outline-primary" />
      <p className="mt-2 text-sm text-primary/70">Ajusta tu consumo para actualizar Tu Hogar y Tu Patrimonio. Tarifa residencial: ${RESIDENTIAL_RATE.toFixed(2)} / kWh.</p>
    </div>
    <div data-residential-reveal role="tablist" aria-label="Beneficios de la energía residencial" className="mx-auto mb-8 flex max-w-xl rounded-xl border border-primary/10 bg-white p-1.5 shadow-sm">{impacts.map((impact, index) => <button key={impact.id} ref={(element) => { tabs.current[index] = element; }} type="button" role="tab" id={`tab-${impact.id}`} aria-selected={active === index} aria-controls={`panel-${impact.id}`} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={(event) => handleKey(event, index)} className={`min-h-12 flex-1 rounded-lg px-2 py-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-base ${active === index ? 'bg-primary text-white shadow-sm' : 'text-primary hover:bg-primary/5'}`}>{impact.label}</button>)}</div>
    {impacts.map((impact, index) => <div data-residential-reveal key={impact.id} role="tabpanel" id={`panel-${impact.id}`} aria-labelledby={`tab-${impact.id}`} hidden={active !== index} tabIndex={0} className="rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"><div className="grid overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-lg lg:grid-cols-[1.5fr_1fr]">
      <div className="p-6 sm:p-10"><p className="text-sm font-bold uppercase tracking-wide text-success">{impact.eyebrow}</p><div className="mt-6 grid gap-4 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-5"><p className="text-sm text-primary/70">{impact.beforeLabel}</p><p className="mt-3 break-words text-2xl font-bold sm:text-3xl">{impact.before}</p></div><div className="rounded-xl border border-success/25 bg-success/10 p-5"><p className="text-sm text-primary/70">{impact.afterLabel}</p><p className="mt-3 break-words text-2xl font-bold sm:text-3xl text-success">{impact.after}</p></div></div><p className="mt-8 text-sm text-primary/75">{impact.valueLabel}</p><p className="mt-2 text-2xl font-bold sm:text-3xl">{impact.value}</p><p className="mt-4 text-sm leading-relaxed text-primary/65">{impact.note}</p></div>
      <aside className="flex flex-col items-start justify-center border-t border-primary/10 bg-accent/5 p-6 sm:p-10 lg:border-l lg:border-t-0"><span className="rounded-xl bg-accent/15 p-3 text-accent"><Icon path={impact.icon} className="size-8" /></span><h3 className="mt-5 text-2xl font-bold">{impact.asideTitle}</h3><p className="mb-6 mt-4 leading-relaxed text-primary/75">{impact.aside}</p><QuoteLink /></aside>
    </div></div>)}
  </div></section>;
}
