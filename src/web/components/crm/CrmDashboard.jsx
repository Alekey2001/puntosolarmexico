import { useEffect, useRef, useState } from 'react';
import logo from '../../../assets/media/logo.webp';
import { navigateLink } from '../../navigation.js';
import { canEditTechnical } from '../../data/auth.js';
import { crmRequest, stages, projectTypes, quoteStates, money, dateLabel, prospectCsv, orangeClass, inputClass } from '../../data/crm.js';
import QrCard from './QrCard.jsx';
import InviteUserCard from './InviteUserCard.jsx';
import CrmAnalytics from './CrmAnalytics.jsx';
import CrmAssistant from './CrmAssistant.jsx';
import CrmModal from './CrmModal.jsx';
import ProspectDetail, { ActivityList } from './ProspectDetail.jsx';
import { NewProspectModal, NewQuoteModal, QuoteUpdateForm } from './CrmForms.jsx';

function Pagination({ result, page, setPage }) {
  const pages = Math.max(1, Math.ceil(result.total / result.por_pagina));
  return <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4 text-sm"><span>{result.total} registros · Página {page} de {pages}</span><div className="flex gap-3"><button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded border border-slate-300 px-3 py-2 disabled:opacity-40">Anterior</button><button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)} className="rounded border border-slate-300 px-3 py-2 disabled:opacity-40">Siguiente</button></div></div>;
}
function Details({ value }) {
  let data = value;
  if (typeof data === 'string') { try { data = JSON.parse(data); } catch { return <p className="whitespace-pre-wrap break-words">{data}</p>; } }
  if (data === null || data === undefined) return <p>Sin detalles registrados.</p>;
  if (typeof data !== 'object') return <span>{String(data)}</span>;
  return Object.keys(data).length ? <dl className="space-y-3">{Object.entries(data).map(([key, item]) => <div key={key}><dt className="font-bold">{key.replaceAll('_', ' ')}</dt><dd className="mt-1 whitespace-pre-wrap break-words"><Details value={item} /></dd></div>)}</dl> : <p>Sin detalles registrados.</p>;
}
export default function CrmDashboard({ usuario, onLogout, onExpire }) {
  const [filters, setFilters] = useState({ periodo: 'all', tipo_proyecto: 'all', etapa: 'all', q: '' });
  const [search, setSearch] = useState(''), [page, setPage] = useState(1), [quotePage, setQuotePage] = useState(1), [quoteState, setQuoteState] = useState('all');
  const [data, setData] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState(''), [notice, setNotice] = useState('');
  const [refresh, setRefresh] = useState(0), [newProspect, setNewProspect] = useState(false), [selectedId, setSelectedId] = useState(null), [quoteProspect, setQuoteProspect] = useState(null), [selectedQuote, setSelectedQuote] = useState(null);
  const [exporting, setExporting] = useState(false);
  const exportLock = useRef(false);
  const queryKey = JSON.stringify([filters, page, quotePage, quoteState, refresh]);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    Promise.all([
      crmRequest('resumen', { params: filters, signal: controller.signal }),
      crmRequest('prospectos', { params: { ...filters, pagina: page }, signal: controller.signal }),
      crmRequest('cotizaciones', { params: { ...filters, pagina: quotePage, estado: quoteState }, signal: controller.signal }),
    ]).then(([summary, prospects, quotes]) => {
      if (controller.signal.aborted) return;
      if (page > 1 && !prospects.prospectos.length) { setPage(1); return; }
      if (quotePage > 1 && !quotes.cotizaciones.length) { setQuotePage(1); return; }
      setData({ summary, prospects, quotes, key: queryKey });
    }).catch((error) => {
      if (controller.signal.aborted) return;
      if (error.status === 401) onExpire(); else setError(error.message || 'No se pudo conectar con el CRM.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filters, page, quotePage, quoteState, refresh, onExpire, queryKey]);
  function filter(key, value) { setFilters((previous) => ({ ...previous, [key]: value })); setPage(1); setQuotePage(1); setNotice(''); }
  async function save(endpoint, method, payload) {
    try {
      const result = await crmRequest(endpoint, { method, data: payload });
      setNotice(result.prospecto?.folio ? `Prospecto ${result.prospecto.folio} registrado.` : result.cotizacion?.folio ? `Cotización ${result.cotizacion.folio} registrada.` : 'Cambios guardados.');
      setRefresh((value) => value + 1);
      return result;
    } catch (error) { if (error.status === 401) onExpire(); throw error; }
  }
  async function exportReport() {
    if (exportLock.current) return;
    exportLock.current = true; setExporting(true); setNotice('');
    try {
      const rows = [];
      let next = 1, result;
      do {
        result = await crmRequest('prospectos', { params: { ...filters, pagina: next++ } });
        rows.push(...result.prospectos);
      } while ((next - 1) * result.por_pagina < result.total);
      const url = URL.createObjectURL(new Blob([prospectCsv(rows)], { type: 'text/csv;charset=utf-8;' }));
      const link = document.createElement('a'); link.href = url; link.download = 'punto-solar-prospectos.csv'; document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000); setNotice(`${rows.length} prospectos exportados con los filtros seleccionados.`);
    } catch (error) { if (error.status === 401) onExpire(); else setNotice(error.message); }
    finally { exportLock.current = false; setExporting(false); }
  }
  const ready = !loading && !error && data?.key === queryKey;
  return <div className="min-h-screen bg-slate-50 font-sans text-primary">
    <header className="border-b border-slate-200 bg-white px-5 py-5"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">
      <div className="flex items-center gap-3"><a href="/" onClick={navigateLink} aria-label="Volver al sitio web principal"><img src={logo} alt="Punto Solar México" className="h-14 w-auto object-contain" /></a><h1 className="text-lg font-bold">CRM · Prospectos y cotizaciones</h1></div>
      <div className="flex flex-wrap items-center gap-3"><button type="button" onClick={exportReport} disabled={!ready || exporting} className={orangeClass}>{exporting ? 'Exportando…' : 'Exportar Reporte'}</button><button type="button" onClick={onLogout} className="rounded px-2 py-2 text-sm underline underline-offset-4">Cerrar Sesión</button><span className="text-sm">{canEditTechnical(usuario) ? 'TI / Editor' : 'Operación CRM'}</span></div>
    </div></header>
    <main className="mx-auto max-w-7xl px-5 py-8 pb-28">
      <QrCard />
      {canEditTechnical(usuario) && <InviteUserCard />}
      <section aria-label="Filtros del CRM" className="mb-6 rounded-2xl border border-slate-200 bg-white p-5"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <label className="text-sm font-bold">Periodo de alta<select value={filters.periodo} onChange={(event) => filter('periodo', event.target.value)} className={inputClass}><option value="all">Todo el historial</option><option value="today">Hoy</option><option value="week">Esta semana</option><option value="month">Últimos 30 días</option></select></label>
        <label className="text-sm font-bold">Tipo de cliente<select value={filters.tipo_proyecto} onChange={(event) => filter('tipo_proyecto', event.target.value)} className={inputClass}><option value="all">Todos los clientes</option>{Object.entries(projectTypes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        <form onSubmit={(event) => { event.preventDefault(); filter('q', search.trim()); }} className="sm:col-span-2"><label htmlFor="crm-search" className="text-sm font-bold">Buscar por nombre, empresa, correo, teléfono o folio</label><div className="flex items-end gap-2"><input id="crm-search" value={search} onChange={(event) => setSearch(event.target.value)} maxLength={150} className={inputClass} type="search" /><button type="submit" className={orangeClass}>Buscar</button></div></form>
      </div><div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filtrar por etapa">{Object.entries({ all: 'Todas las etapas', ...stages }).map(([key, label]) => <button key={key} type="button" aria-pressed={filters.etapa === key} onClick={() => filter('etapa', key)} className={`rounded-full border px-3 py-2 text-sm font-bold ${filters.etapa === key ? 'border-primary bg-primary text-white' : 'border-slate-200 bg-white text-primary hover:bg-slate-50'}`}>{label}</button>)}</div>
      <p className="mt-4 text-sm text-slate-500">Los filtros se aplican al resumen, prospectos y cotizaciones vinculadas. El periodo corresponde al alta del prospecto.</p></section>
      <div className="mb-4 flex items-center justify-between gap-4"><p role="status" className="text-sm text-success">{notice}</p><button type="button" disabled={loading} onClick={() => setRefresh(refresh + 1)} className="rounded border border-slate-300 px-3 py-2 text-sm disabled:opacity-50">Actualizar</button></div>
      {loading && <p role="status" className="rounded-2xl bg-white p-8">Consultando datos del CRM…</p>}
      {error && <div role="alert" className="rounded-2xl border border-accent/40 bg-accent/10 p-6"><p>{error}</p><button type="button" className={`${orangeClass} mt-4`} onClick={() => setRefresh(refresh + 1)}>Reintentar consulta</button></div>}
      {ready && <>
        <CrmAnalytics summary={data.summary} />
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5"><div><h2 className="font-bold">Prospectos Recientes</h2><span className="mt-2 inline-block rounded-full bg-success/10 px-3 py-1 text-sm font-bold text-success">{data.prospects.total} prospectos encontrados</span></div><button type="button" onClick={() => setNewProspect(true)} className={orangeClass}>+ Nuevo Prospecto</button></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><caption className="sr-only">Prospectos filtrados por periodo, tipo, etapa y búsqueda</caption><thead className="text-slate-500"><tr>{['PROSPECTO', 'TIPO DE CLIENTE', 'ORIGEN', 'CONTACTO', 'ETAPA', 'FECHA', 'ACCIÓN'].map((heading) => <th key={heading} scope="col" className="px-5 py-4">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{data.prospects.prospectos.map((p) => <tr key={p.id} className="hover:bg-slate-50"><td className="px-5 py-4"><button type="button" onClick={() => setSelectedId(p.id)} className="font-bold underline underline-offset-4">{p.nombre}</button><span className="mt-1 block text-slate-500">{p.folio} · {p.ciudad_estado || 'Ubicación pendiente'}</span></td><td className="px-5 py-4">{projectTypes[p.tipo_proyecto]}</td><td className="px-5 py-4">{p.origen}</td><td className="px-5 py-4"><span className="block">{p.correo}</span><span className="text-slate-500">{p.telefono || 'Sin teléfono'}</span></td><td className="px-5 py-4"><span className={`rounded-full px-3 py-1 ${p.etapa === 'ganado' ? 'bg-success/10 text-success' : p.etapa === 'descartado' ? 'bg-slate-100' : 'bg-accent/10'}`}>{stages[p.etapa]}</span></td><td className="whitespace-nowrap px-5 py-4 text-slate-500">{dateLabel(p.creado_en)}</td><td className="px-5 py-4"><button type="button" onClick={() => setSelectedId(p.id)} className={orangeClass}>Atender</button></td></tr>)}</tbody></table></div>
          {!data.prospects.prospectos.length && <p className="p-8 text-center text-slate-500">No hay prospectos con estos filtros. Registra uno o espera nuevas solicitudes del sitio.</p>}
          <Pagination result={data.prospects} page={page} setPage={setPage} />
        </section>
        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5"><div><h2 className="font-bold">Cotizaciones</h2><p className="mt-2 text-sm text-slate-500">Crea una cotización desde el detalle de un prospecto.</p></div><label className="text-sm font-bold">Estado<select value={quoteState} onChange={(event) => { setQuoteState(event.target.value); setQuotePage(1); }} className={inputClass}><option value="all">Todos los estados</option>{Object.entries(quoteStates).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><caption className="sr-only">Cotizaciones vinculadas a los prospectos seleccionados</caption><thead className="text-slate-500"><tr>{['FOLIO / CLIENTE', 'SISTEMA', 'MONTO TOTAL', 'ESTADO', 'ACCIÓN'].map((label) => <th scope="col" key={label} className="px-5 py-4">{label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{data.quotes.cotizaciones.map((quote) => <tr key={quote.id}><td className="px-5 py-4"><strong>{quote.folio}</strong><p>{quote.cliente_nombre}</p><button type="button" onClick={() => setSelectedId(quote.prospecto_id)} className="mt-1 underline">{quote.prospecto_folio}</button></td><td className="px-5 py-4">{quote.sistema_kwp} kWp · {quote.num_paneles} paneles</td><td className="px-5 py-4 font-bold">{money(quote.monto_total_mxn)}</td><td className="px-5 py-4">{quoteStates[quote.estado]}</td><td className="px-5 py-4"><button type="button" onClick={() => setSelectedQuote(quote)} className={orangeClass}>Ver / editar</button></td></tr>)}</tbody></table></div>
          {!data.quotes.cotizaciones.length && <p className="p-8 text-center text-slate-500">No hay cotizaciones con estos filtros.</p>}<Pagination result={data.quotes} page={quotePage} setPage={setQuotePage} />
        </section>
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold">Actividad reciente</h2><p className="mt-2 text-sm text-slate-500">Últimos 20 movimientos de los prospectos seleccionados.</p><ActivityList items={data.summary.actividad} onSelect={setSelectedId} /></section>
        <CrmAssistant key={queryKey} summary={data.summary} />
      </>}
    </main>
    {newProspect && <NewProspectModal onClose={() => setNewProspect(false)} save={(payload) => save('prospectos', 'POST', payload)} />}
    {selectedId && <ProspectDetail id={selectedId} refresh={refresh} onExpire={onExpire} onClose={() => setSelectedId(null)} save={(payload) => save('prospectos', 'PATCH', payload)} onQuote={(p) => { setSelectedId(null); setQuoteProspect(p); }} />}
    {quoteProspect && <NewQuoteModal prospect={quoteProspect} onClose={() => setQuoteProspect(null)} save={(payload) => save('cotizaciones', 'POST', payload)} />}
    {selectedQuote && <CrmModal title={selectedQuote.folio} onClose={() => setSelectedQuote(null)}><p className="mb-4">{selectedQuote.cliente_nombre} · {money(selectedQuote.monto_total_mxn)}</p><div className="mb-6 rounded-lg bg-slate-50 p-4 text-sm"><Details value={selectedQuote.detalles_json} /></div><QuoteUpdateForm quote={selectedQuote} save={(payload) => save('cotizaciones', 'PATCH', payload)} onDone={() => setSelectedQuote(null)} /></CrmModal>}
  </div>;
}
