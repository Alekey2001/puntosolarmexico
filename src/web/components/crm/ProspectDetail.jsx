import { useEffect, useState } from 'react';
import CrmModal from './CrmModal.jsx';
import { ProspectUpdateForm } from './CrmForms.jsx';
import { crmRequest, projectTypes, dateLabel, money, orangeClass } from '../../data/crm.js';

export function ActivityList({ items, onSelect }) {
  return items.length ? <ol className="mt-4 space-y-4">{items.map((item) => <li key={item.id} className="border-l-2 border-accent pl-4 text-sm">
    {item.prospecto_folio && <button type="button" onClick={() => onSelect?.(item.prospecto_id)} className="font-bold underline">{item.prospecto_folio} · {item.prospecto_nombre}</button>}
    <p className="whitespace-pre-wrap break-words">{item.descripcion}</p><p className="mt-1 text-slate-500">{dateLabel(item.creado_en)} · {item.usuario_nombre || 'Sitio web'}</p>
  </li>)}</ol> : <p className="mt-4 text-sm text-slate-500">Aún no hay actividad registrada.</p>;
}
export default function ProspectDetail({ id, onClose, save, onQuote, onExpire, refresh }) {
  const [result, setResult] = useState(null), [error, setError] = useState(''), [retry, setRetry] = useState(0), [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    crmRequest('prospectos', { params: { id }, signal: controller.signal }).then((value) => { if (!controller.signal.aborted) setResult(value); }).catch((error) => {
      if (controller.signal.aborted) return;
      if (error.status === 401) onExpire(); else setError(error.message);
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, retry, refresh, onExpire]);
  const p = result?.prospecto;
  return <CrmModal title={p ? `${p.folio} · ${p.nombre}` : 'Detalle del prospecto'} onClose={onClose}>
    {loading ? <p role="status">Cargando prospecto…</p> : error ? <div role="alert"><p>{error}</p><button type="button" className={`${orangeClass} mt-4`} onClick={() => setRetry(retry + 1)}>Reintentar</button></div> : p && <>
      <dl className="grid gap-4 text-sm sm:grid-cols-2">{[['Empresa', p.empresa], ['Correo', p.correo], ['Teléfono', p.telefono], ['Ubicación', p.ciudad_estado], ['Tipo', projectTypes[p.tipo_proyecto]], ['Origen', p.origen], ['Consumo kWh', p.consumo_kwh], ['Recibo CFE', p.recibo_cfe_mxn === null ? null : money(p.recibo_cfe_mxn)], ['Alta', dateLabel(p.creado_en)]].map(([label, value]) => <div key={label}><dt className="font-bold">{label}</dt><dd className="mt-1 break-words text-slate-600">{value || 'Sin registrar'}</dd></div>)}</dl>
      <div className="my-5 rounded-lg bg-slate-50 p-4"><h3 className="text-sm font-bold">Notas guardadas</h3><p className="mt-2 whitespace-pre-wrap break-words text-sm">{p.notas || 'Sin notas todavía.'}</p></div>
      <ProspectUpdateForm key={`${p.id}-${refresh}-${retry}`} prospect={p} save={save} onDone={() => setRetry(retry + 1)} />
      <button type="button" className={`${orangeClass} my-6 w-full`} onClick={() => onQuote(p)}>Crear cotización</button>
      <h3 className="font-bold">Historial del prospecto</h3><ActivityList items={result.actividad} />
    </>}
  </CrmModal>;
}
