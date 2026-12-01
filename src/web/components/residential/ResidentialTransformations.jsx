import familyImage from '../../../assets/media/C1.webp';
import legacyImage from '../../../assets/media/C2.webp';
import roofImage from '../../../assets/media/C3.webp';
import { Icon, SectionHeading } from './ResidentialUI.jsx';

const pillars = [
  { number: '01', title: 'Paz Mental y Fin al Estrés del Recibo', description: 'Adiós a racionar el clima o apagar ventiladores con angustia. El verano ya no representa tensión familiar al abrir el recibo: vive en calma sabiendo que el sol cuida tu bienestar cada hora del día.', footer: 'Sin sorpresas de tarifa DAC • Tranquilidad 365 días.', icon: 'M12 22s9-4 9-12V5l-9-3-9 3v5c0 8 9 12 9 12Zm-4-11 3 3 5-6' },
  { number: '02', title: 'Libertad Financiera Reorientada', description: 'El capital que antes absorbía la factura de luz ahora impulsa tus metas: vacaciones familiares, colegiaturas y el patrimonio sólido que mereces construir con total holgura.', footer: 'Retorno en menos de 3.5 años • Fondo libre asegurado.', image: familyImage, badge: '$0 Pesos a CFE' },
  { number: '03', title: 'El Legado para Tus Hijos', description: 'Educar con el ejemplo dentro de casa: tus hijos crecen viendo un techo que genera vida limpia, respetando el entorno y entendiendo el verdadero valor de la autosuficiencia consciente.', footer: '-4.5 tons CO₂ evitadas/año • Futuro sustentable.', image: legacyImage, badge: 'Impacto Regenerativo' },
  { number: '04', title: 'Conexión y Orgullo del Hogar', description: 'Sentir que tu hogar es autosuficiente, moderno y un santuario de confort tecnológico silencioso. Frente a los aumentos de tarifas y cortes de red, tu familia disfruta de estabilidad blindada los 365 días.', footer: 'Microinversores de Última Gen • Monitoreo Móvil en Vivo.', icon: 'm3 11 9-8 9 8M5 10v11h14V10M9 21v-8h6v8M10 8h4' },
];

export function ResidentialTransformations() {
  return (
    <section id="transformacion" aria-labelledby="transformations-title" className="bg-white px-6 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading id="transformations-title" eyebrow="Enfoque humano y cotidiano" title="Las 4 transformaciones reales en tu día a día">Tu techo puede hacer mucho más que protegerte: puede darte tiempo, libertad y un futuro que se siente en casa.</SectionHeading>
        <div className="grid gap-6 md:grid-cols-2">
          {pillars.map((pillar, index) => <article key={pillar.number} data-residential-reveal style={{ '--reveal-delay': `${(index % 2) * 140}ms` }} className="flex flex-col overflow-hidden rounded-2xl border border-primary/10 bg-slate-50 shadow-lg">
            {pillar.image ? <div className="relative"><img src={pillar.image} alt={pillar.title} loading="lazy" decoding="async" className="aspect-[16/8] w-full object-cover" /><span className={`absolute right-4 top-4 rounded-full px-4 py-2 text-sm font-bold shadow-sm ${pillar.number === '03' ? 'bg-success text-white' : 'bg-white text-primary'}`}>{pillar.badge}</span></div> : <span className="ml-8 mt-8 flex size-16 items-center justify-center rounded-2xl bg-success/10 text-success"><Icon path={pillar.icon} className="size-8" /></span>}
            <div className="flex flex-1 flex-col p-6 sm:p-8"><p className="self-start rounded-full bg-accent/15 px-3 py-1 text-sm font-bold text-primary">Pilar {pillar.number}</p><h3 className="mt-4 text-2xl font-bold">{pillar.title}</h3><p className="mb-6 mt-4 leading-relaxed text-primary/75">{pillar.description}</p><p className="mt-auto border-t border-primary/10 pt-5 text-sm font-bold text-success">{pillar.footer}</p></div>
          </article>)}
        </div>
      </div>
    </section>
  );
}

export function ResidentialEngineering() {
  return <section id="arquitectura" aria-labelledby="engineering-title" className="bg-primary px-6 py-16 text-white lg:py-20"><div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2"><div data-residential-reveal><p className="inline-flex rounded-full bg-accent px-4 py-2 text-sm font-bold text-primary">Ingeniería Certificada</p><h2 id="engineering-title" className="mt-5 text-3xl font-bold leading-tight sm:text-4xl">Arquitectura solar perfectamente integrada a tu azotea</h2><p className="mt-5 text-lg leading-relaxed text-white/80">Tu tranquilidad comienza con una instalación bien diseñada. Protegemos la impermeabilización de tu hogar con anclajes y soluciones adaptados a tu azotea: cero perforaciones riesgosas y un acabado limpio que respeta tu casa.</p><ul className="mt-8 space-y-4">{['Estructura de Aluminio Anodizado', 'Instalación ágil en 48 hrs'].map((item) => <li key={item} className="flex items-center gap-3 font-bold"><Icon path="m5 12 4 4L19 6" className="size-6 shrink-0 text-accent" />{item}</li>)}</ul></div><img data-residential-reveal src={roofImage} alt="Instalación fotovoltaica residencial sobre azotea" loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-2xl border border-white/20 object-cover shadow-xl" /></div></section>;
}
