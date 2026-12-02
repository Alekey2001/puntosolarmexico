import { useEffect, useRef, useState } from 'react';
import { qrDestination, qrStyles, qrSvg } from '../../data/qr.js';
import { inputClass, orangeClass } from '../../data/crm.js';

const presets = { inicio: 'https://puntosolarmexico.com', residencial: 'https://puntosolarmexico.com/residencial' };
function imageFrom(url) { return new Promise((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error('No se pudo renderizar el QR.')); image.src = url; }); }
export default function QrGenerator() {
  const [preset, setPreset] = useState('inicio'), [custom, setCustom] = useState(''), [campaign, setCampaign] = useState(false), [style, setStyle] = useState('principal');
  const [logo, setLogo] = useState(''), [logoError, setLogoError] = useState(''), [output, setOutput] = useState(null), [error, setError] = useState(''), [notice, setNotice] = useState('');
  const canvas = useRef(null);
  const key = JSON.stringify([preset, custom, campaign, style, logo]);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/brand/punto-solar-mexico.webp', { signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error('No se pudo cargar el logotipo. Recarga la página.');
      const blob = await response.blob();
      const data = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob); });
      if (!controller.signal.aborted) setLogo(data);
    }).catch((error) => { if (!controller.signal.aborted) setLogoError(error.message || 'No se pudo cargar el logotipo.'); });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    let active = true;
    setOutput(null); setError(''); setNotice('');
    if (!logo) return;
    const timer = setTimeout(async () => {
      let url;
      try {
        const destination = qrDestination(preset === 'custom' ? custom : presets[preset], campaign);
        const svg = qrSvg(destination, style, logo);
        url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        const image = await imageFrom(url);
        if (!active) return;
        const context = canvas.current.getContext('2d');
        context.clearRect(0, 0, 1200, 1200); context.drawImage(image, 0, 0, 1200, 1200);
        const png = await new Promise((resolve) => canvas.current.toBlob(resolve, 'image/png'));
        if (!png) throw new Error('No se pudo preparar la descarga PNG.');
        if (active) setOutput({ key, svg, png, destination });
      } catch (error) { if (active) setError(error.message || 'No se pudo generar el QR.'); }
      finally { if (url) URL.revokeObjectURL(url); }
    }, 200);
    return () => { active = false; clearTimeout(timer); };
  }, [key, logo, preset, custom, campaign, style]);
  const ready = output?.key === key;
  function download(format) {
    if (!ready) return;
    const blob = format === 'svg' ? new Blob([output.svg], { type: 'image/svg+xml;charset=utf-8' }) : output.png;
    const url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = `punto-solar-qr-${preset}-${style}.${format}`; document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000); setNotice(`Descarga ${format.toUpperCase()} preparada.`);
  }
  return <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
    <div className="space-y-5">
      <label className="block text-sm font-bold">Destino<select value={preset} onChange={(event) => setPreset(event.target.value)} className={inputClass}><option value="inicio">Inicio</option><option value="residencial">Cotizador Residencial</option><option value="custom">URL personalizada</option></select></label>
      {preset === 'custom' && <label className="block text-sm font-bold">URL personalizada<input type="url" value={custom} onChange={(event) => setCustom(event.target.value)} maxLength={1000} placeholder="https://ejemplo.com" className={inputClass} /></label>}
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={campaign} onChange={(event) => setCampaign(event.target.checked)} className="mt-1 accent-[#172d5b]" /><span><strong>Identificar visitas desde material impreso</strong><span className="mt-1 block text-slate-600">Añade utm_source=qr y utm_medium=impreso. Las solicitudes del sitio se registrarán con origen qr_impreso en el CRM.</span></span></label>
      <fieldset><legend className="text-sm font-bold">Estilo de marca</legend><div className="mt-3 flex flex-wrap gap-3">{Object.entries(qrStyles).map(([value, item]) => <label key={value} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"><input type="radio" name="qr-style" value={value} checked={style === value} onChange={() => setStyle(value)} className="accent-[#172d5b]" /><span aria-hidden="true" className="size-3 rounded-full" style={{ backgroundColor: item.accent }} />{item.label}</label>)}</div></fieldset>
      <div className="flex flex-wrap gap-3"><button type="button" disabled={!ready} onClick={() => download('png')} className={orangeClass}>Descargar PNG (Alta Resolución 1200x1200 px)</button><button type="button" disabled={!ready} onClick={() => download('svg')} className="rounded-lg border border-primary px-4 py-2.5 font-bold disabled:opacity-50">Descargar SVG (Vectorial)</button></div>
      <p className="text-sm text-slate-600">QR vectorial con isotipo oficial incrustado como imagen. Conserva el margen blanco y prueba el código al tamaño de impresión.</p>
      {notice && <p role="status" className="text-sm text-success">{notice}</p>}
    </div>
    <div className="min-w-0 text-center"><canvas ref={canvas} width={1200} height={1200} aria-label="Vista previa del código QR corporativo" className={`mx-auto h-auto w-full max-w-[320px] rounded-xl border border-slate-200 ${ready ? '' : 'hidden'}`} />
      {!ready && <p role={error || logoError ? 'alert' : 'status'} className="rounded-xl bg-slate-50 p-8">{error || logoError || 'Preparando tu código QR…'}</p>}
      {ready && <><p className="mt-3 text-sm font-bold text-success">Corrección H · Listo para descargar</p><p className="mt-2 break-all text-sm text-slate-600">{output.destination}</p></>}
    </div>
  </div>;
}
