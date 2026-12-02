import { useRef, useState } from 'react';
import CrmModal from './CrmModal.jsx';
import { inputClass, orangeClass, projectTypes, stages, quoteStates } from '../../data/crm.js';

function SaveForm({ onSave, children, label = 'Guardar', onDone }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const submitting = useRef(false);
  async function submit(event) {
    event.preventDefault(); if (submitting.current) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    submitting.current = true; setBusy(true); setError('');
    try { await onSave(data); onDone?.(); }
    catch (error) { setError(error.message || 'No se pudo conectar. Intenta nuevamente.'); }
    finally { submitting.current = false; setBusy(false); }
  }
  return <form onSubmit={submit} aria-busy={busy} className="space-y-4"><fieldset disabled={busy} className="space-y-4">{children}<button type="submit" className={`${orangeClass} w-full`}>{busy ? 'Guardando…' : label}</button></fieldset>{error && <p role="alert" className="rounded-lg bg-accent/10 p-3 text-sm">{error}</p>}</form>;
}
export function NewProspectModal({ onClose, save }) {
  return <CrmModal title="Nuevo Prospecto" onClose={onClose}><SaveForm onSave={save} onDone={onClose} label="Guardar prospecto">
    {[['nombre', 'Nombre', 'text', 150, true], ['empresa', 'Empresa', 'text', 150], ['correo', 'Correo electrónico', 'email', 160, true], ['telefono', 'Teléfono', 'tel', 25], ['ciudad_estado', 'Ciudad y estado', 'text', 120]].map(([name, label, type, max, required]) => <label key={name} className="block text-sm font-bold">{label}<input name={name} type={type} maxLength={max} required={required} className={inputClass} /></label>)}
    <label className="block text-sm font-bold">Tipo de proyecto<select name="tipo_proyecto" defaultValue="residencial" className={inputClass}>{Object.entries(projectTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    <label className="block text-sm font-bold">Consumo (kWh)<input name="consumo_kwh" type="number" min="0" step="0.01" max="99999999.99" className={inputClass} /></label>
    <label className="block text-sm font-bold">Importe del recibo CFE (MXN)<input name="recibo_cfe_mxn" type="number" min="0" step="0.01" max="99999999.99" className={inputClass} /></label>
    <label className="block text-sm font-bold">Notas<textarea name="notas" rows={3} maxLength={4000} className={inputClass} /></label>
  </SaveForm></CrmModal>;
}
export function ProspectUpdateForm({ prospect, save, onDone }) {
  const [stage, setStage] = useState(prospect.etapa);
  return <SaveForm onSave={(data) => save({ ...data, id: prospect.id })} onDone={onDone} label="Guardar etapa y nota">
    <label className="block text-sm font-bold">Etapa<select name="etapa" value={stage} onChange={(event) => setStage(event.target.value)} className={inputClass}>{Object.entries(stages).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    {stage === 'descartado' && <label className="block text-sm font-bold">Motivo de descarte<textarea name="motivo_descarte" defaultValue={prospect.motivo_descarte || ''} required maxLength={500} rows={2} className={inputClass} /></label>}
    <label className="block text-sm font-bold">Agregar nota<textarea name="nota" maxLength={4000} rows={3} className={inputClass} /></label>
  </SaveForm>;
}
export function NewQuoteModal({ prospect, onClose, save }) {
  return <CrmModal title={`Cotizar · ${prospect.folio}`} onClose={onClose}><SaveForm onSave={({ descripcion, ...data }) => save({ ...data, prospecto_id: prospect.id, detalles_json: { descripcion } })} onDone={onClose} label="Crear cotización">
    <p className="text-sm">Vinculada a {prospect.nombre} · {prospect.correo}</p>
    <label className="block text-sm font-bold">Nombre del cliente<input name="cliente_nombre" defaultValue={prospect.nombre} required maxLength={150} className={inputClass} /></label>
    {[['sistema_kwp', 'Sistema (kWp)', '0.01', '999999.99'], ['num_paneles', 'Número de paneles', '1', '1000000'], ['monto_total_mxn', 'Monto total (MXN)', '0.01', '9999999999.99']].map(([name, label, step, max]) => <label key={name} className="block text-sm font-bold">{label}<input name={name} type="number" min={step} step={step} max={max} required className={inputClass} /></label>)}
    <label className="block text-sm font-bold">Estado<select name="estado" defaultValue="borrador" className={inputClass}>{Object.entries(quoteStates).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    <label className="block text-sm font-bold">Descripción y alcance<textarea name="descripcion" rows={4} maxLength={2000} className={inputClass} /></label>
  </SaveForm></CrmModal>;
}
export function QuoteUpdateForm({ quote, save, onDone }) {
  return <SaveForm onSave={(data) => save({ ...data, id: quote.id })} onDone={onDone} label="Guardar estado"><label className="block text-sm font-bold">Estado<select name="estado" defaultValue={quote.estado} className={inputClass}>{Object.entries(quoteStates).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><p className="text-sm text-slate-500">El estado registra la gestión comercial. Guardarlo no envía un correo ni modifica la etapa del prospecto.</p></SaveForm>;
}
