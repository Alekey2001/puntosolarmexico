import { lazy, Suspense, useState } from 'react';
const QrGenerator = lazy(() => import('./QrGenerator.jsx'));
export default function QrCard() {
  const [open, setOpen] = useState(false);
  return <section className="mb-8 rounded-2xl border border-slate-200 border-t-4 border-t-accent bg-white p-6" aria-labelledby="qr-title"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 id="qr-title" className="text-xl font-bold">Código QR del Sitio</h2><p className="mt-2 text-slate-600">Prepara un QR con la marca Punto Solar México para tus materiales impresos.</p></div><button type="button" aria-expanded={open} aria-controls="qr-generator" onClick={() => setOpen(!open)} className="rounded-lg bg-primary px-4 py-3 font-bold text-white">{open ? 'Cerrar generador' : 'Abrir generador QR'}</button></div>{open && <div id="qr-generator"><Suspense fallback={<p role="status" className="mt-5">Cargando generador…</p>}><QrGenerator /></Suspense></div>}</section>;
}
