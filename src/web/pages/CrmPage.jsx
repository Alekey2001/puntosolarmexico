import { useCallback, useEffect, useRef, useState } from 'react';
import logo from '../../assets/media/logo.webp';
import { navigateLink } from '../navigation.js';
import { authRequest } from '../data/auth.js';
import CrmDashboard from '../components/crm/CrmDashboard.jsx';

const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-primary focus:outline-accent';
const primaryClass = 'rounded-lg bg-primary px-5 py-3 font-bold text-white transition-colors hover:bg-primary/90';
const fieldClass = 'block text-sm font-bold';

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
  const expire = useCallback(() => { ++generation.current; setUsuario(null); setError('Tu sesión venció. Inicia sesión nuevamente.'); }, []);
  async function logout() {
    if (loggingOut.current) return;
    loggingOut.current = true;
    ++generation.current;
    try { await authRequest('logout', {}); ++generation.current; setUsuario(null); setError(''); }
    catch (error) { setError(error.message); }
    finally { loggingOut.current = false; }
  }
  if (checking) return <div role="status" className="min-h-screen bg-slate-50 p-8 font-sans text-primary">Verificando sesión…</div>;
  return <>{error && <p role="alert" className="bg-accent/10 p-4 text-primary">{error}</p>}{usuario ? <CrmDashboard usuario={usuario} onLogout={logout} onExpire={expire} /> : <Login onLogin={(user) => { ++generation.current; setUsuario(user); setChecking(false); setError(''); }} />}</>;
}
