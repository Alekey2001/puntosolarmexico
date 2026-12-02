import { lazy, Suspense, useEffect, useState } from 'react';
import Home from './pages/Home.jsx';
import { scrollToLocation } from './navigation.js';
const ActivateAccountPage = lazy(() => import('./pages/ActivateAccountPage.jsx'));
const CrmPage = lazy(() => import('./pages/CrmPage.jsx'));
const PrivacyNoticePage = lazy(() => import('./pages/PrivacyNoticePage.jsx'));
const TermsOfServicePage = lazy(() => import('./pages/TermsOfServicePage.jsx'));
const ResidentialPage = lazy(() => import('./pages/ResidentialPage.jsx'));
const pages = { '/crm/activar': ActivateAccountPage, '/residencial': ResidentialPage, '/crm': CrmPage, '/aviso-de-privacidad': PrivacyNoticePage, '/terminos-de-servicio': TermsOfServicePage };

function RouteContent({ Page, location }) {
  // El efecto se ejecuta al montar el contenido, incluso tras una carga diferida.
  useEffect(() => {
    const frame = requestAnimationFrame(scrollToLocation);
    return () => cancelAnimationFrame(frame);
  }, [location]);
  return <Page />;
}

export default function WebRouter() {
  const [location, setLocation] = useState(() => ({ path: window.location.pathname }));
  useEffect(() => {
    const update = () => setLocation({ path: window.location.pathname });
    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);
    return () => { window.removeEventListener('popstate', update); window.removeEventListener('hashchange', update); };
  }, []);
  const Page = pages[location.path.replace(/\/$/, '')] || Home;
  return <Suspense fallback={<p role="status" className="min-h-screen bg-slate-50 p-8 font-sans text-primary">Cargando…</p>}><RouteContent Page={Page} location={location} /></Suspense>;
}
