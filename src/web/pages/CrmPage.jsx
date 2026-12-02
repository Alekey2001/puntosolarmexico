import { useEffect, useRef, useState } from 'react';
import logo from '../../assets/media/logo.webp';
import { navigateLink } from '../navigation.js';
import { LEADS_KEY, clientTypes, leadStates, seedLeads, filterLeads, leadsCsv, readStored } from '../data/crmDemo.js';
import { authRequest, canEditTechnical } from '../data/auth.js';
import InviteUserCard from '../components/crm/InviteUserCard.jsx';
import CrmAnalytics from '../components/crm/CrmAnalytics.jsx';
import CrmModal from '../components/crm/CrmModal.jsx';

const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-primary focus:outline-accent';
const primaryClass = 'rounded-lg bg-primary px-5 py-3 font-bold text-white transition-colors hover:bg-primary/90';
const orangeClass = 'rounded-lg bg-accent px-4 py-2.5 font-bold text-white transition-colors hover:bg-[#e07015]';
const fieldClass = 'block text-sm font-bold';

const temperatures = {
  caliente: { label: '🔥 Caliente', plural: '🔥 Calientes', style: 'bg-orange-50 text-[#f48020] border-orange-200' },
  mediano: { label: '☀️ Mediano', plural: '☀️ Medianos', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  frio: { label: '❄️ Frío', plural: '❄️ Fríos', style: 'bg-slate-100 text-slate-600 border-slate-200' },
};

function normalizeTemperature(lead) {
  if (Object.hasOwn(temperatures, lead.temperatura)) return lead;
  const temperatura = lead.status === 'Cotizando' || lead.mailStatus === 'Respondió' ? 'caliente' : lead.status === 'Contactado' ? 'mediano' : 'frio';
  return { ...lead, temperatura };
}

function PriorityBadge({ temperature }) {
  const badge = temperatures[temperature];
  return <span className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-bold ${badge.style}`}>{badge.label}</span>;
}

function SolarAssistantIcon() {
  return <svg aria-hidden="true" viewBox="0 0 40 40" className="size-9 shrink-0" fill="none">
    <path d="m20 1 4 6 7-1 1 7 6 4-4 6 1 7-7 1-5 6-5-5-7 1-1-7-6-5 5-5-1-7 7-1Z" fill="#f48020" />
    <circle cx="20" cy="19" r="10" fill="#172d5b" stroke="#fff" strokeWidth="1.5" />
    <path d="M20 12v7l5 3" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="32" cy="32" r="5" fill="#4a8b2c" stroke="#172d5b" strokeWidth="2" />
  </svg>;
}

function assistantReply(question, leads, period, type) {
  const query = question.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const today = /\b(hoy|dia|diario)\b/.test(query);
  const records = filterLeads(leads, today ? 'today' : period, type);
  const scope = today ? 'Hoy' : ({ today: 'Hoy', week: 'Esta semana', month: 'Últimos 30 días' })[period];
  const sent = records.filter((lead) => ['Enviado', 'Abierto', 'Respondió'].includes(lead.mailStatus)).length;
  const answered = records.filter((lead) => lead.mailStatus === 'Respondió').length;
  const rate = sent ? `${Math.round(answered / sent * 100)}%` : 'sin datos';
  const requestedTemperatures = Object.keys(temperatures).filter((key) => query.includes(key));
  const parts = [];
  for (const key of requestedTemperatures) {
    const matches = records.filter((lead) => lead.temperatura === key);
    parts.push(`${temperatures[key].plural}: ${matches.length}.${matches.length ? ` ${matches.map((lead) => `${lead.name} (${lead.status})`).join('; ')}.` : ''}`);
  }
  if (/correo|email|enviad|respuesta|respond|apertura/.test(query)) {
    parts.push(`${sent} prospectos con correo enviado, abierto o respondido; ${records.filter((lead) => lead.mailStatus === 'Pendiente').length} pendientes. ${answered} respondieron: tasa de respuesta ${rate} sobre prospectos con envío registrado. El CRM no registra el total de mensajes de cada secuencia.`);
  }
  if (/meta|ads|campana|rendimiento/.test(query)) {
    const campaigns = [...new Set(records.map((lead) => lead.campaign).filter((campaign) => campaign && campaign !== 'Alta manual'))];
    parts.push(campaigns.length ? campaigns.map((campaign) => {
      const group = records.filter((lead) => lead.campaign === campaign);
      const closed = group.filter((lead) => lead.status === 'Cerrado').length;
      return `${campaign}: ${group.length} prospectos, ${closed} cerrados (${Math.round(closed / group.length * 100)}% de conversión).`;
    }).join('\n') : 'No hay prospectos atribuidos a campañas en esta selección.');
    parts.push('No hay datos de inversión, clics ni conexión activa con Meta Ads para calcular CPL o ROAS.');
  }
  if (today || /resumen|balance/.test(query)) {
    parts.unshift(`${records.length} prospectos registrados: ${records.filter((lead) => lead.temperatura === 'caliente').length} calientes, ${records.filter((lead) => lead.temperatura === 'mediano').length} medianos y ${records.filter((lead) => lead.temperatura === 'frio').length} fríos. ${sent} con envío registrado; ${answered} respondieron (tasa ${rate}).`);
  }
  return {
    text: parts.length ? `${scope} · ${type === 'all' ? 'Todos los clientes' : type}\n${parts.join('\n\n')}\n\nDatos del estado local del CRM; los envíos son simulados. El periodo corresponde a la fecha de alta del prospecto.` : 'Puedo resumir el día, listar prospectos calientes, medianos o fríos, consultar correos y tasa de respuesta, o revisar campañas Meta Ads. Prueba: «¿Cuántos prospectos fríos hay?»',
    temperature: requestedTemperatures.length === 1 ? requestedTemperatures[0] : null,
  };
}

function VirtualAssistant({ leads, period, type, onTemperature }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Hola, soy tu secretaria virtual. Consulta tus prospectos y correos del CRM local con los botones rápidos o escribe una pregunta.' }]);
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
    const reply = assistantReply(text, leads, period, type);
    if (reply.temperature) onTemperature(reply.temperature);
    setMessages((previous) => [...previous, { role: 'user', text }, { role: 'assistant', text: reply.text }]);
    setQuestion('');
    input.current?.focus();
  }
  return <>
    {open && <section id="crm-assistant" role="dialog" aria-labelledby="crm-assistant-title" onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); close(); } }} className="fixed bottom-20 right-6 z-40 flex max-h-[calc(100dvh-6rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-96 max-sm:right-4">
      <header className="flex shrink-0 items-center gap-2 bg-[#172d5b] p-4 text-white"><SolarAssistantIcon /><div className="min-w-0 flex-1"><h2 id="crm-assistant-title" className="text-sm font-bold">Secretaria Virtual • Punto Solar IA</h2><p className="mt-1 text-xs">● Conectada al CRM en tiempo real</p></div><button type="button" aria-label="Cerrar secretaria virtual" onClick={close} className="size-9 shrink-0 rounded-lg text-2xl hover:bg-white/10">×</button></header>
      <div ref={history} role="log" aria-label="Conversación con la secretaria" aria-live="polite" aria-relevant="additions" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:max-h-72">{messages.map((message, index) => <div key={index} className={`whitespace-pre-wrap break-words rounded-xl p-3 text-sm ${message.role === 'user' ? 'ml-5 bg-[#172d5b] text-white' : 'mr-2 bg-slate-100 text-[#172d5b]'}`}><span className="sr-only">{message.role === 'user' ? 'Tú: ' : 'Secretaria: '}</span>{message.text}</div>)}</div>
      <div className="shrink-0 border-t border-slate-200 p-3"><div className="mb-3 flex flex-wrap gap-2">{['📊 ¿Cómo estuvo el día hoy?', '✉️ Correos enviados por la IA', '🔥 Ver prospectos calientes', '📈 Rendimiento Meta Ads'].map((label) => <button type="button" key={label} onClick={() => ask(label)} className="rounded-full border border-slate-200 px-3 py-2 text-xs font-bold text-[#172d5b] hover:bg-orange-50 focus-visible:outline-[#f48020]">{label}</button>)}</div>
        <form onSubmit={(event) => { event.preventDefault(); ask(question); }} className="flex gap-2"><label htmlFor="crm-assistant-question" className="sr-only">Pregunta a la secretaria del CRM</label><input ref={input} id="crm-assistant-question" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={1000} placeholder="Pregúntale algo a tu secretaria del CRM..." className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-[#f48020]" /><button type="submit" disabled={!question.trim()} className="rounded-lg bg-[#f48020] px-3 py-2 text-sm font-bold text-white disabled:opacity-50">Enviar</button></form>
      </div>
    </section>}
    <button ref={trigger} type="button" aria-label="Abrir secretaria virtual IA" aria-expanded={open} aria-controls="crm-assistant" onClick={() => open ? close() : setOpen(true)} className="fixed bottom-6 right-6 z-40 flex cursor-pointer items-center gap-2.5 rounded-full border border-white/15 bg-[#172d5b] px-4 py-2.5 text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#1e3a75]"><SolarAssistantIcon /><span className="text-sm font-extrabold tracking-wide">IA</span></button>
  </>;
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);
  useEffect(() => { try { setEmail(localStorage.getItem('puntosolar.login.correo') || ''); } catch {} }, []);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setError('');
    try {
      const usuario = await authRequest('login', { correo: email.trim(), password });
      try {
        if (remember) localStorage.setItem('puntosolar.login.correo', email.trim());
        else localStorage.removeItem('puntosolar.login.correo');
      } catch {}
      setPassword('');
      onLogin(usuario);
    } catch (error) { setError(error.message || 'No se pudo conectar. Intenta nuevamente.'); }
    finally { submitting.current = false; setLoading(false); }
  }

  return <div className="min-h-screen bg-gradient-to-b from-[#172d5b] to-[#f8fafc] px-5 py-6 font-sans text-primary">
    <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-sm text-white"><a href="/" onClick={navigateLink} className="rounded p-2 hover:bg-white/10">← Volver al sitio web principal</a><span>● {window.location.protocol === 'https:' ? 'Conexión HTTPS' : 'Entorno local'}</span></header>
    <main className="mx-auto my-12 max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
      <div className="h-1.5 bg-gradient-to-r from-[#172d5b] via-[#f48020] to-[#4a8b2c]" />
      <div className="p-6 sm:p-8">
        <img src={logo} alt="Punto Solar México" className="mx-auto h-20 w-auto object-contain" />
        <p className="mt-5 text-center text-xs font-bold tracking-wider text-success">ACCESO RESTRINGIDO • CRM INTERNO</p>
        <h1 className="mt-3 text-center text-3xl font-bold">Iniciar Sesión</h1>
        <p className="mt-2 text-center text-sm text-slate-500">Ingresa tus credenciales asignadas por invitación.</p>
        <form onSubmit={submit} aria-busy={loading} className="mt-7 space-y-5">
          <label className={fieldClass}>Correo electrónico<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} /></label>
          <label className={fieldClass} htmlFor="crm-password">Contraseña</label>
          <div className="relative !mt-1"><input id="crm-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className={`${inputClass} pr-12`} /><button type="button" aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-5"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>{showPassword && <path d="m3 3 18 18" />}</svg></button></div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs"><label className="flex items-center gap-2"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="accent-[#172d5b]" />Recordar correo</label><span className="rounded-full bg-slate-100 px-2 py-1">Sesión Única</span></div>
          {error && <p role="alert" className="rounded-lg border border-accent/40 bg-accent/10 p-3 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className={`${primaryClass} w-full disabled:opacity-60`}>{loading ? 'Verificando…' : 'Ingresar al Panel →'}</button>
        </form>
        <p className="mt-6 text-center text-xs leading-relaxed text-slate-500">Acceso exclusivo para personal autorizado mediante invitación.</p>
        <p className="mt-3 text-center text-xs text-slate-500">Sesión protegida. Tu contraseña no se guarda en este navegador.</p>
      </div>
    </main>
  </div>;
}

function NewLead({ onSave, onClose }) {
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (!data.name.trim()) { form.elements.name.setCustomValidity('Escribe el nombre del prospecto.'); form.elements.name.reportValidity(); return; }
    onSave({ ...data, name: data.name.trim(), id: crypto.randomUUID(), createdAt: new Date().toISOString(), campaign: 'Alta manual', mailStatus: 'Pendiente', status: 'Nuevo' });
  }
  return <CrmModal title="Nuevo Prospecto" onClose={onClose}><form onSubmit={submit} className="space-y-4">
    <label className={fieldClass}>Nombre o razón social<input name="name" autoComplete="name" required maxLength={150} onInput={(event) => event.currentTarget.setCustomValidity('')} className={inputClass} /></label>
    <label className={fieldClass}>Correo electrónico<input name="email" type="email" autoComplete="email" required maxLength={254} className={inputClass} /></label>
    <label className={fieldClass}>Teléfono<input name="phone" type="tel" autoComplete="tel" maxLength={25} className={inputClass} /></label>
    <label className={fieldClass}>Ciudad y estado<input name="location" required maxLength={120} placeholder="Guadalajara, Jalisco" className={inputClass} /></label>
    <label className={fieldClass}>Tipo de cliente<select name="type" className={inputClass}>{clientTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
    <label className={fieldClass}>Prioridad<select name="temperatura" defaultValue="mediano" className={inputClass}>{Object.entries(temperatures).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}</select></label>
    <label className={fieldClass}>Notas<textarea name="notes" rows={3} maxLength={2000} className={inputClass} /></label>
    <button type="submit" className={`${orangeClass} w-full`}>Guardar prospecto</button>
  </form></CrmModal>;
}

function Dashboard({ onLogout, usuario }) {
  const [leads, setLeads] = useState(() => {
    const stored = readStored(LEADS_KEY, null);
    const initial = Array.isArray(stored) && stored.every((lead) => lead && typeof lead.id === 'string' && typeof lead.name === 'string' && clientTypes.includes(lead.type) && leadStates.includes(lead.status) && Number.isFinite(Date.parse(lead.createdAt))) ? stored : seedLeads();
    return initial.map(normalizeTemperature);
  });
  const [period, setPeriod] = useState('month');
  const [type, setType] = useState('all');
  const [temperature, setTemperature] = useState('all');
  const [newLead, setNewLead] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [notice, setNotice] = useState('');
  const filtered = filterLeads(leads, period, type);
  const counts = Object.fromEntries(Object.keys(temperatures).map((key) => [key, filtered.filter((lead) => lead.temperatura === key).length]));
  const visible = filtered.filter((lead) => temperature === 'all' || lead.temperatura === temperature).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const selected = leads.find((lead) => lead.id === selectedId);

  function save(updated) {
    setLeads(updated);
    try { localStorage.setItem(LEADS_KEY, JSON.stringify(updated)); setNotice('Cambios guardados en este navegador.'); }
    catch { setNotice('No se pudo guardar en el navegador. Los cambios se conservarán solo mientras el panel permanezca abierto.'); }
  }
  function exportReport() {
    const url = URL.createObjectURL(new Blob([leadsCsv(visible)], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `punto-solar-prospectos-${period}.csv`;
    document.body.appendChild(link);
    link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="min-h-screen bg-slate-50 font-sans text-primary">
    <header className="border-b border-slate-200 bg-white px-5 py-5"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">
      <div className="flex items-center gap-3"><a href="/" onClick={navigateLink} aria-label="Volver al sitio web principal"><img src={logo} alt="Punto Solar México" className="h-14 w-auto object-contain" /></a><div><h1 className="text-lg font-bold">CRM • Flujo Meta Ads &amp; IA</h1></div></div>
      <div className="flex flex-wrap items-center gap-3"><label className="text-xs text-slate-500">Periodo de prospectos<select aria-label="Periodo de prospectos" value={period} onChange={(event) => setPeriod(event.target.value)} className="ml-2 rounded-lg border border-slate-200 bg-white p-2 text-sm text-primary"><option value="today">Hoy</option><option value="week">Esta semana</option><option value="month">Últimos 30 días</option></select></label><button type="button" onClick={exportReport} className={orangeClass}>+ Exportar Reporte</button><button type="button" onClick={onLogout} className="rounded px-2 py-2 text-sm underline underline-offset-4">Cerrar Sesión</button><span className="text-xs text-primary">{canEditTechnical(usuario) ? 'TI / Editor' : 'Operación CRM'}</span></div>
    </div></header>
    <main className="mx-auto max-w-7xl px-5 py-8 pb-28">
      {canEditTechnical(usuario) && <InviteUserCard />}
      <CrmAnalytics />
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5"><div><h2 className="font-bold">Actividad de Correos de la IA y Prospectos Recientes</h2><span className="mt-2 inline-block rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success">● Agente IA Activo · Simulación</span></div><div className="flex flex-wrap gap-3"><label className="sr-only" htmlFor="crm-type-filter">Filtrar por tipo de cliente</label><select id="crm-type-filter" value={type} onChange={(event) => setType(event.target.value)} className="rounded-lg border border-slate-200 p-2 text-sm"><option value="all">Todos los clientes</option>{clientTypes.map((item) => <option key={item}>{item}</option>)}</select><button type="button" onClick={() => setNewLead(true)} className={orangeClass}>+ Nuevo Prospecto</button></div></div>
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-4" role="group" aria-label="Filtrar por temperatura">
          <span className="mr-2 text-xs font-bold text-[#172d5b]">FILTRAR POR TEMPERATURA:</span>
          {[['all', { plural: 'Todos', style: 'border-slate-200 bg-white text-[#172d5b]' }], ...Object.entries(temperatures)].map(([key, item]) => <button key={key} type="button" aria-pressed={temperature === key} onClick={() => setTemperature(key)} className={`rounded-full border px-3 py-2 text-sm font-bold transition-shadow ${item.style} ${temperature === key ? 'ring-2 ring-[#172d5b] ring-offset-2' : 'hover:shadow-sm'}`}>{item.plural} <span className="ml-1">({key === 'all' ? filtered.length : counts[key]})</span></button>)}
        </div>
        <p role="status" className="px-5 pt-4 text-sm text-slate-500">{visible.length} prospectos visibles. {notice}</p>
        <div className="overflow-x-auto"><table className="w-full min-w-[1000px] text-left text-sm"><caption className="sr-only">Prospectos filtrados por periodo, tipo de cliente y temperatura</caption><thead className="text-xs text-slate-500"><tr>{['PROSPECTO', 'TIPO DE CLIENTE', 'CAMPAÑA META ADS', 'ESTADO CORREO IA', 'ESTADO', 'HORA', 'PRIORIDAD', 'ACCIÓN'].map((heading) => <th key={heading} scope="col" className="px-5 py-4">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{visible.map((lead) => <tr key={lead.id} className="hover:bg-slate-50"><td className="px-5 py-4"><button type="button" onClick={() => setSelectedId(lead.id)} className="font-bold underline decoration-primary/20 underline-offset-4">{lead.name}</button><span className="mt-1 block text-xs text-slate-500">{lead.location}</span></td><td className="px-5 py-4">{lead.type}</td><td className="px-5 py-4">{lead.campaign}</td><td className="px-5 py-4"><span className="rounded-full bg-success/10 px-2 py-1 text-xs text-success">{lead.mailStatus}</span></td><td className="px-5 py-4"><select aria-label={`Estado de ${lead.name}`} value={lead.status} onChange={(event) => save(leads.map((item) => item.id === lead.id ? { ...item, status: event.target.value } : item))} className="rounded border border-slate-200 bg-white p-2">{leadStates.map((state) => <option key={state}>{state}</option>)}</select></td><td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500"><time dateTime={lead.createdAt}>{new Date(lead.createdAt).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}</time></td><td className="px-5 py-4"><PriorityBadge temperature={lead.temperatura} /></td><td className="px-5 py-4"><button type="button" onClick={() => setSelectedId(lead.id)} aria-label={`Atender a ${lead.name}`} className={`whitespace-nowrap rounded-lg border px-3 py-2 font-bold ${lead.temperatura === 'caliente' ? 'border-[#f48020] bg-[#f48020] text-white' : 'border-slate-200 text-[#172d5b] hover:bg-slate-50'}`}>Atender →</button></td></tr>)}</tbody></table></div>
        {!visible.length && <p className="p-8 text-center text-slate-500">No hay prospectos para estos filtros.</p>}
        <p className="border-t border-slate-100 p-4 text-xs text-slate-500">Demo local · Los prospectos se guardan en este navegador. No hay conexión activa con Meta Ads ni envío de correos.</p>
      </section>
    </main>
    {newLead && <NewLead onClose={() => setNewLead(false)} onSave={(lead) => { save([lead, ...leads]); setType('all'); setTemperature('all'); setNewLead(false); }} />}
    {selected && <CrmModal title={selected.name} onClose={() => setSelectedId(null)}><dl className="space-y-4 text-sm">{[['Correo', selected.email], ['Teléfono', selected.phone || 'Sin registrar'], ['Ubicación', selected.location], ['Tipo de cliente', selected.type], ['Estado', selected.status], ['Prioridad', temperatures[selected.temperatura].label], ['Atendido', selected.attendedAt ? new Date(selected.attendedAt).toLocaleString('es-MX') : 'Pendiente'], ['Notas', selected.notes || 'Sin notas']].map(([label, value]) => <div key={label}><dt className="font-bold">{label}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-slate-600">{value}</dd></div>)}</dl><button type="button" disabled={Boolean(selected.attendedAt)} onClick={() => save(leads.map((lead) => lead.id === selected.id ? { ...lead, attendedAt: new Date().toISOString(), status: lead.status === 'Nuevo' ? 'Contactado' : lead.status } : lead))} className={`${orangeClass} mt-6 w-full disabled:opacity-50`}>{selected.attendedAt ? 'Prospecto atendido' : 'Marcar como atendido'}</button></CrmModal>}
    <VirtualAssistant leads={leads} period={period} type={type} onTemperature={setTemperature} />
  </div>;
}

export default function CrmPage() {
  const [usuario, setUsuario] = useState(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const generation = useRef(0);
  const loggingOut = useRef(false);
  useEffect(() => {
    let active = true;
    const sync = async () => {
      const request = ++generation.current;
      try {
        const user = await authRequest('me');
        if (active && request === generation.current) { setUsuario(user); setError(''); }
      } catch (error) {
        if (active && request === generation.current) { setUsuario(null); setError(error.message); }
      } finally { if (active && request === generation.current) setChecking(false); }
    };
    sync();
    window.addEventListener('focus', sync);
    const timer = window.setInterval(sync, 60000);
    return () => { active = false; window.removeEventListener('focus', sync); window.clearInterval(timer); };
  }, []);
  async function logout() {
    if (loggingOut.current) return;
    loggingOut.current = true;
    ++generation.current;
    try { await authRequest('logout', {}); ++generation.current; setUsuario(null); setError(''); }
    catch (error) { setError(error.message); }
    finally { loggingOut.current = false; }
  }
  if (checking) return <div role="status" className="min-h-screen bg-slate-50 p-8 font-sans text-primary">Verificando sesión…</div>;
  return <>{error && <p role="alert" className="bg-accent/10 p-4 text-primary">{error}</p>}{usuario ? <Dashboard usuario={usuario} onLogout={logout} /> : <Login onLogin={(user) => { ++generation.current; setUsuario(user); setChecking(false); setError(''); }} />}</>;
}
