import { useEffect, useRef, useState } from 'react';
import { money } from '../../data/crm.js';

function SolarAssistantIcon() {
  return <svg aria-hidden="true" viewBox="0 0 40 40" className="size-9 shrink-0" fill="none">
    <path d="m20 1 4 6 7-1 1 7 6 4-4 6 1 7-7 1-5 6-5-5-7 1-1-7-6-5 5-5-1-7 7-1Z" fill="#f48020" />
    <circle cx="20" cy="19" r="10" fill="#172d5b" stroke="#fff" strokeWidth="1.5" />
    <path d="M20 12v7l5 3" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="32" cy="32" r="5" fill="#4a8b2c" stroke="#172d5b" strokeWidth="2" />
  </svg>;
}

function assistantReply(question, summary) {
  const query = question.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const c = summary.contadores;
  let text = `${c.total} prospectos en los filtros actuales: ${c.nuevas} nuevos, ${c.seguimiento} en seguimiento, ${c.ganadas} ganados y ${c.descartadas} descartados.`;
  if (/cotiz|monto/.test(query)) text = `${c.total_cotizaciones} cotizaciones vinculadas por ${money(c.total_cotizado)} MXN en todos los estados.`;
  if (/descart|motivo/.test(query)) text = summary.motivos_descarte.length ? summary.motivos_descarte.map((item) => `${item.motivo}: ${item.total}`).join('\n') : 'No hay descartes en los filtros actuales.';
  if (/correo|meta|campana|ia/.test(query)) text = 'El CRM registra prospectos, cotizaciones y actividad. No dispone de métricas de campañas ni de apertura de correos.';
  return { text: text + '\n\nResumen de los datos consultados con los filtros actuales.' };
}

export default function CrmAssistant({ summary }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Consulta el resumen de prospectos, cotizaciones y motivos de descarte de la selección actual.' }]);
  const input = useRef(null);
  const trigger = useRef(null);
  const history = useRef(null);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => {
    if (history.current) history.current.scrollTop = history.current.scrollHeight;
  }, [messages, open]);
  function close() { setOpen(false); trigger.current?.focus(); }
  function ask(value) {
    const text = value.trim();
    if (!text) return;
    const reply = assistantReply(text, summary);
    setMessages((previous) => [...previous, { role: 'user', text }, { role: 'assistant', text: reply.text }]);
    setQuestion('');
    input.current?.focus();
  }
  return <>
    {open && <section id="crm-assistant" role="dialog" aria-labelledby="crm-assistant-title" onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); close(); } }} className="fixed bottom-20 right-6 z-40 flex max-h-[calc(100dvh-6rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-96 max-sm:right-4">
      <header className="flex shrink-0 items-center gap-2 bg-[#172d5b] p-4 text-white"><SolarAssistantIcon /><div className="min-w-0 flex-1"><h2 id="crm-assistant-title" className="text-sm font-bold">Asistente de Punto Solar</h2><p className="mt-1 text-xs">Resumen de la última consulta</p></div><button type="button" aria-label="Cerrar secretaria virtual" onClick={close} className="size-9 shrink-0 rounded-lg text-2xl hover:bg-white/10">×</button></header>
      <div ref={history} role="log" aria-label="Conversación con la secretaria" aria-live="polite" aria-relevant="additions" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:max-h-72">{messages.map((message, index) => <div key={index} className={`whitespace-pre-wrap break-words rounded-xl p-3 text-sm ${message.role === 'user' ? 'ml-5 bg-[#172d5b] text-white' : 'mr-2 bg-slate-100 text-[#172d5b]'}`}><span className="sr-only">{message.role === 'user' ? 'Tú: ' : 'Secretaria: '}</span>{message.text}</div>)}</div>
      <div className="shrink-0 border-t border-slate-200 p-3"><div className="mb-3 flex flex-wrap gap-2">{['Resumen de prospectos', 'Total cotizado', 'Motivos de descarte'].map((label) => <button type="button" key={label} onClick={() => ask(label)} className="rounded-full border border-slate-200 px-3 py-2 text-xs font-bold text-[#172d5b] hover:bg-orange-50 focus-visible:outline-[#f48020]">{label}</button>)}</div>
        <form onSubmit={(event) => { event.preventDefault(); ask(question); }} className="flex gap-2"><label htmlFor="crm-assistant-question" className="sr-only">Pregunta a la secretaria del CRM</label><input ref={input} id="crm-assistant-question" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={1000} placeholder="Pregúntale algo a tu secretaria del CRM..." className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-[#f48020]" /><button type="submit" disabled={!question.trim()} className="rounded-lg bg-[#f48020] px-3 py-2 text-sm font-bold text-white disabled:opacity-50">Enviar</button></form>
      </div>
    </section>}
    <button ref={trigger} type="button" aria-label="Abrir asistente del CRM" aria-expanded={open} aria-controls="crm-assistant" onClick={() => open ? close() : setOpen(true)} className="fixed bottom-6 right-6 z-40 flex cursor-pointer items-center gap-2.5 rounded-full border border-white/15 bg-[#172d5b] px-4 py-2.5 text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#1e3a75]"><SolarAssistantIcon /><span className="text-sm font-extrabold tracking-wide">CRM</span></button>
  </>;
}

