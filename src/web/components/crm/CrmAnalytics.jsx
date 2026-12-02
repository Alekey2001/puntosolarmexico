import { projectTypes, money } from '../../data/crm.js';

export default function CrmAnalytics({ summary }) {
  const counts = summary.contadores;
  const colors = ['#172d5b', '#f48020', '#4a8b2c', '#94a3b8'];
  const segments = Object.entries(projectTypes).map(([key, label], index) => {
    const segment = summary.segmentos.find((item) => item.tipo_proyecto === key);
    const count = Number(segment?.total || 0), contacted = Number(segment?.contactados || 0);
    return { label, count, contacted, percent: counts.total ? count / counts.total * 100 : 0, color: colors[index] };
  });
  const maximum = Math.max(1, ...segments.map((segment) => segment.count));
  const kpis = [
    ['ENTRADAS NUEVAS', counts.nuevas, 'Pendientes de primer contacto'],
    ['EN SEGUIMIENTO', counts.seguimiento, `${counts.cotizadas} en etapa cotizado`],
    ['GANADAS', counts.ganadas, counts.total ? `${(counts.ganadas / counts.total * 100).toFixed(1)}% de los prospectos` : 'Sin registros todavía'],
    ['DESCARTADAS', counts.descartadas, 'Consulta los motivos registrados'],
  ];
  return <>
    <p className="mb-4 text-sm text-slate-600">Resumen de los prospectos que coinciden con los filtros · Fechas según el servidor.</p>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{kpis.map(([title, value, note]) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-sm font-bold tracking-wide text-slate-500">{title}</h2><p className="mt-4 text-3xl font-bold">{value}</p><p className="mt-2 text-sm text-slate-600">{note}</p><span className="mt-4 inline-block rounded-full bg-success/10 px-3 py-1 text-sm font-bold text-success">{counts.total} prospectos en la selección</span></article>)}</div>
    <div className="my-6 grid gap-6 xl:grid-cols-2">
      <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold">Distribución por Tipo de Cliente</h2><div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
        <svg viewBox="0 0 160 160" role="img" aria-label={`${counts.total} prospectos en la selección`} className="size-44 shrink-0">
          <circle cx="80" cy="80" r="62" fill="none" stroke="#e2e8f0" strokeWidth="16" />
          {segments.filter((segment) => segment.count).map((segment) => <circle key={segment.label} cx="80" cy="80" r="62" fill="none" stroke={segment.color} strokeWidth="16" pathLength="100" strokeDasharray={`${segment.percent} ${100 - segment.percent}`} strokeDashoffset={-segments.slice(0, segments.indexOf(segment)).reduce((sum, item) => sum + item.percent, 0)} transform="rotate(-90 80 80)" />)}
          <text x="80" y="78" textAnchor="middle" fill="#172d5b" fontSize="28" fontWeight="700">{counts.total}</text><text x="80" y="98" textAnchor="middle" fill="#172d5b" fontSize="12">Prospectos</text>
        </svg>
        <div className="w-full space-y-5">{segments.map((segment) => <div key={segment.label}><div className="mb-2 flex justify-between gap-2 text-sm"><span>{segment.label}</span><strong>{Math.round(segment.percent)}% · {segment.count}</strong></div><div className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${segment.percent}%`, backgroundColor: segment.color }} /></div></div>)}</div>
      </div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold">Prospectos y seguimiento por tipo</h2><p className="mt-2 text-sm text-slate-500">Azul: total · Verde: contactados, cotizados, en negociación o ganados.</p><div className="mt-6 space-y-6">{segments.map((segment) => <div key={segment.label}><div className="mb-2 flex justify-between gap-3 text-sm"><span className="font-bold">{segment.label}</span><span className="text-success">{segment.contacted} en seguimiento o ganados</span></div><div className="space-y-1.5"><div className="h-5 rounded bg-primary" style={{ width: `${segment.count / maximum * 100}%` }} /><div className="h-5 rounded bg-success" style={{ width: `${segment.contacted / maximum * 100}%` }} /></div></div>)}</div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold">Total cotizado</h2><p className="mt-4 break-words text-3xl font-bold">{money(counts.total_cotizado)}</p><p className="mt-2 text-sm text-slate-600">{counts.total_cotizaciones} cotizaciones vinculadas a esta selección. Incluye todos los estados; no representa ingresos cobrados.</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold">Motivos de descarte</h2>{summary.motivos_descarte.length ? <ul className="mt-4 max-h-48 space-y-3 overflow-y-auto">{summary.motivos_descarte.map((item) => <li key={item.motivo} className="flex justify-between gap-4 text-sm"><span className="break-words">{item.motivo}</span><strong>{item.total}</strong></li>)}</ul> : <p className="mt-4 text-sm text-slate-500">No hay descartes en esta selección.</p>}</section>
    </div>
  </>;
}
