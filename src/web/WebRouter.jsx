import { lazy, Suspense, useEffect, useState } from 'react';
import Home from './pages/Home.jsx';
import { scrollToLocation } from './navigation.js';
const CrmPage = lazy(() => import('./pages/CrmPage.jsx'));
const PrivacyNoticePage = lazy(() => import('./pages/PrivacyNoticePage.jsx'));
const TermsOfServicePage = lazy(() => import('./pages/TermsOfServicePage.jsx'));
const pages = { '/crm': CrmPage, '/aviso-de-privacidad': PrivacyNoticePage, '/terminos-de-servicio': TermsOfServicePage };

export default function WebRouter() {
  const [location, setLocation] = useState(() => ({ path: window.location.pathname }));
  useEffect(() => {
    const update = () => setLocation({ path: window.location.pathname });
    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);
    return () => { window.removeEventListener('popstate', update); window.removeEventListener('hashchange', update); };
  }, []);
  const Page = pages[location.path.replace(/\/$/, '')] || Home;
  useEffect(() => {
    const frame = requestAnimationFrame(scrollToLocation);
    return () => cancelAnimationFrame(frame);
  }, [location]);
  return <Suspense fallback={<p role="status" className="min-h-screen bg-slate-50 p-8 font-sans text-primary">Cargando…</p>}><Page /></Suspense>;
}
