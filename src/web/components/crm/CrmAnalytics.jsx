const segments = [
  { label: 'Residencial DAC', campaign: 'Hogar Sin CFE', count: 77, contacted: 74, percent: 54, contactRate: 96, color: '#172d5b' },
  { label: 'Comercial PDBT', campaign: 'PyMEs Solares', count: 44, contacted: 41, percent: 31, contactRate: 93, color: '#f48020' },
  { label: 'Industrial GDMTO', campaign: 'Industria Limpia', count: 21, contacted: 19, percent: 15, contactRate: 90, color: '#4a8b2c' },
];
const kpis = [
  ['PROSPECTOS DE META ADS', '142', 'leads', 'Este mes en campañas', '+18%'],
  ['CORREOS ENVIADOS POR IA', '386', 'correos', 'Secuencias automáticas', '64% apertura'],
  ['TASA DE RESPUESTA', '42%', 'respondieron', '60 prospectos en diálogo', 'Tiempo resp. < 2m'],
  ['PROSPECTOS CALIFICADOS', '58', 'listos', 'Para cotizar sistema solar', '40.8% conversión'],
];

export default function CrmAnalytics() {
  return <>
    <p className="mb-4 text-sm text-slate-600">Resumen mensual de demostración · Las métricas ilustrativas no representan campañas ni envíos reales.</p>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{kpis.map(([title, value, unit, note, badge], index) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-xs font-bold tracking-wide text-slate-500">{title}</h2><p className="mt-4 text-3xl font-bold">{value} <span className="text-sm font-normal text-slate-500">{unit}</span></p><p className="mt-2 text-sm text-slate-600">{note}</p><span className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-bold ${index === 1 ? 'bg-accent/10 text-primary' : 'bg-success/10 text-success'}`}>{badge}</span></article>)}</div>
    <div className="my-6 grid gap-6 xl:grid-cols-2">
      <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold">Distribución por Tipo de Cliente</h2><p className="mt-1 text-sm text-slate-500">Total: 142 · Muestra mensual</p><div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
        <svg viewBox="0 0 160 160" role="img" aria-label="142 prospectos: 54% Residencial DAC, 31% Comercial PDBT y 15% Industrial GDMTO" className="size-44 shrink-0">
          {segments.map((segment, index) => <circle key={segment.label} cx="80" cy="80" r="62" fill="none" stroke={segment.color} strokeWidth="16" pathLength="100" strokeDasharray={`${segment.percent} ${100 - segment.percent}`} strokeDashoffset={-segments.slice(0, index).reduce((sum, item) => sum + item.percent, 0)} transform="rotate(-90 80 80)" />)}
          <text x="80" y="78" textAnchor="middle" fill="#172d5b" fontSize="28" fontWeight="700">142</text><text x="80" y="98" textAnchor="middle" fill="#172d5b" fontSize="12">Prospectos</text>
        </svg>
        <div className="w-full space-y-5">{segments.map((segment) => <div key={segment.label}><div className="mb-2 flex justify-between gap-2 text-sm"><span>{segment.label}</span><strong>{segment.percent}% · {segment.count}</strong></div><div className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${segment.percent}%`, backgroundColor: segment.color }} /></div></div>)}</div>
      </div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold">Flujo Meta Ads vs. Contactados por IA</h2><p className="mt-2 text-xs text-slate-500">Azul: Meta Ads · Verde: Contactados por IA · Muestra mensual</p><div className="mt-6 space-y-6">{segments.map((segment) => <div key={segment.label}><div className="mb-2 flex justify-between gap-3 text-sm"><span className="font-bold">Campaña {segment.campaign}<span className="block text-xs font-normal text-slate-500">{segment.label}</span></span><span className="shrink-0 text-success">{segment.contactRate}% contactados</span></div><div className="space-y-1.5" aria-label={`${segment.count} prospectos y ${segment.contacted} contactados`}><div className="rounded bg-primary px-2 text-right text-xs text-white" style={{ width: `${segment.count / 77 * 100}%` }}>{segment.count}</div><div className="rounded bg-success px-2 text-right text-xs text-white" style={{ width: `${segment.contacted / 77 * 100}%` }}>{segment.contacted}</div></div></div>)}</div></section>
    </div>
  </>;
}
