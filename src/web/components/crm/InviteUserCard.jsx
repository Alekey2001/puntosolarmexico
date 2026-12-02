import { useRef, useState } from 'react';
import { invitationRequest } from '../../data/invitations.js';

const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-primary focus:outline-accent';

export default function InviteUserCard() {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const submitting = useRef(false);
  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    data.nombre = data.nombre.trim();
    data.correo = data.correo.trim();
    if (!data.nombre) { setNotice({ error: true, text: 'Escribe el nombre de la persona invitada.' }); return; }
    submitting.current = true;
    setBusy(true); setNotice(null);
    try {
      await invitationRequest('invitar-usuario', { data });
      setNotice({ text: `Invitación enviada a ${data.correo}. El enlace vence en 48 horas.` });
      form.reset();
    } catch (error) { setNotice({ error: true, text: error.message || 'No se pudo conectar. Intenta nuevamente.' }); }
    finally { submitting.current = false; setBusy(false); }
  }
  return <section aria-labelledby="invite-title" className="mb-8 rounded-2xl border border-slate-200 border-t-4 border-t-accent bg-white p-6">
    <h2 id="invite-title" className="text-xl font-bold">Invitar usuarios al CRM</h2>
    <p className="mt-2 text-slate-600">Envía un acceso personal por correo. Si la invitación sigue pendiente, se enviará un nuevo enlace.</p>
    <form onSubmit={submit} aria-busy={busy} className="mt-5">
      <fieldset disabled={busy} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <legend className="sr-only">Datos de la invitación</legend>
        <label className="block text-sm font-bold">Nombre<input name="nombre" required maxLength={150} autoComplete="off" className={inputClass} /></label>
        <label className="block text-sm font-bold">Correo<input name="correo" type="email" required maxLength={160} autoComplete="off" className={inputClass} /></label>
        <label className="block text-sm font-bold">Rol<select name="rol" defaultValue="admin" className={inputClass}><option value="admin">Admin · Operación CRM</option><option value="ti_editor">TI / Editor · Gestión de accesos</option></select></label>
        <button type="submit" className="self-end rounded-lg bg-accent px-4 py-2.5 font-bold text-primary hover:bg-accent/90 disabled:opacity-60">{busy ? 'Enviando…' : 'Enviar invitación'}</button>
      </fieldset>
    </form>
    {notice && <p role={notice.error ? 'alert' : 'status'} className={`mt-4 rounded-lg border p-4 ${notice.error ? 'border-accent/40 bg-accent/10' : 'border-success/30 bg-success/10 text-success'}`}>{!notice.error && <span aria-hidden="true">✓ </span>}{notice.text}</p>}
  </section>;
}
