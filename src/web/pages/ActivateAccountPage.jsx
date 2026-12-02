import { useEffect, useRef, useState } from 'react';
import logo from '../../assets/media/logo.webp';
import { invitationRequest } from '../data/invitations.js';
import { navigateLink } from '../navigation.js';

const buttonClass = 'block w-full rounded-lg bg-accent px-5 py-3 text-center font-bold text-primary hover:bg-accent/90 focus-visible:outline-primary disabled:opacity-60';

export default function ActivateAccountPage() {
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token') || '');
  const [state, setState] = useState('loading');
  const [user, setUser] = useState(null);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const submitting = useRef(false);
  const heading = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    setState('loading'); setError(''); setPassword(''); setConfirmation('');
    if (!/^[a-f0-9]{64}$/.test(token)) { setState('invalid'); return; }
    invitationRequest('activar-cuenta', { token, signal: controller.signal })
      .then((result) => { if (!controller.signal.aborted) { setUser(result); setState('ready'); } })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState(error.status === 400 ? 'invalid' : 'error');
        setError(error.message || 'No se pudo conectar. Intenta nuevamente.');
      });
    return () => controller.abort();
  }, [token, attempt]);
  useEffect(() => { if (state !== 'loading') heading.current?.focus(); }, [state]);
  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    if (password !== confirmation) { setError('Las contraseñas no coinciden.'); return; }
    if ([...password].length < 8 || new TextEncoder().encode(password).length > 72) {
      setError('Usa al menos 8 caracteres y un máximo de 72 bytes en la contraseña.'); return;
    }
    submitting.current = true; setBusy(true); setError('');
    try {
      await invitationRequest('activar-cuenta', { data: { token, password } });
      setPassword(''); setConfirmation(''); setState('success');
      window.history.replaceState(window.history.state, '', '/crm/activar');
    } catch (error) {
      if (error.status === 400) setState('invalid');
      else setError(error.message || 'No se pudo conectar. Intenta nuevamente.');
    } finally { submitting.current = false; setBusy(false); }
  }
  const title = { loading: 'Validando tu invitación…', ready: 'Crea tu acceso al CRM', success: '¡Se creó tu acceso correctamente!', invalid: 'Tu enlace ya no está disponible', error: 'No pudimos validar tu enlace' }[state];
  return <main className="min-h-screen bg-gradient-to-b from-[#172d5b] to-[#f8fafc] px-5 py-12 font-sans text-primary">
    <section className="mx-auto max-w-md overflow-hidden rounded-2xl bg-white shadow-xl" aria-busy={state === 'loading' || busy}>
      <div className="h-1.5 bg-gradient-to-r from-[#172d5b] via-[#f48020] to-[#4a8b2c]" />
      <div className="p-6 sm:p-8">
        <img src={logo} alt="Punto Solar México" className="mx-auto h-20 w-auto object-contain" />
        <p className="mt-5 text-center text-sm font-bold text-success">ACTIVACIÓN DE CUENTA</p>
        {state === 'success' && <div aria-hidden="true" className="mx-auto mt-6 flex size-16 items-center justify-center rounded-full bg-success/10 text-4xl text-[#4a8b2c]">✓</div>}
        <h1 ref={heading} tabIndex={-1} className="mt-4 text-center text-2xl font-bold outline-none">{title}</h1>
        {state === 'loading' && <p role="status" className="mt-4 text-center">Estamos verificando el enlace de invitación.</p>}
        {state === 'success' && <div role="status" className="mt-5 space-y-6"><p className="text-center text-slate-600">Tu cuenta ya está activa. Puedes ingresar al CRM con tu correo y la contraseña que acabas de crear.</p><a href="/crm" onClick={navigateLink} className={buttonClass}>Iniciar sesión en el CRM</a></div>}
        {state === 'invalid' && <div className="mt-5 space-y-6"><p className="text-center text-slate-600">El enlace caducó, no es válido o ya fue utilizado. Solicita una nueva invitación al área de TI.</p><a href="/crm" onClick={navigateLink} className={buttonClass}>Ir al CRM</a></div>}
        {state === 'error' && <div className="mt-5 space-y-6"><p role="alert">{error}</p><button type="button" onClick={() => setAttempt(attempt + 1)} className={buttonClass}>Intentar nuevamente</button></div>}
        {state === 'ready' && <>
          <div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="font-bold">{user.nombre}</p><p className="break-words">{user.correo}</p><p className="mt-2 text-sm text-slate-600">{user.rol === 'ti_editor' ? 'TI / Editor' : 'Admin · Operación CRM'}</p></div>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <p id="password-help" className="text-sm text-slate-600">Crea una contraseña de al menos 8 caracteres (máximo 72 bytes).</p>
            {[[password, setPassword, 'Nueva contraseña', 'new-password'], [confirmation, setConfirmation, 'Confirmar contraseña', 'confirm-password']].map(([value, setter, label, id]) => <label key={id} htmlFor={id} className="block text-sm font-bold">{label}<input id={id} type={visible ? 'text' : 'password'} value={value} onChange={(event) => setter(event.target.value)} required minLength={8} maxLength={72} autoComplete="new-password" aria-describedby="password-help" disabled={busy} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-3 focus:outline-accent" /></label>)}
            <button type="button" aria-pressed={visible} onClick={() => setVisible(!visible)} className="rounded py-2 text-sm font-bold underline focus-visible:outline-accent">{visible ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}</button>
            {error && <p role="alert" className="rounded-lg border border-accent/40 bg-accent/10 p-3">{error}</p>}
            <button type="submit" disabled={busy} className={buttonClass}>{busy ? 'Activando…' : 'Crear mi acceso'}</button>
          </form>
        </>}
      </div>
    </section>
  </main>;
}
