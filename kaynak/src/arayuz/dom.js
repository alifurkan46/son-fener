// Küçük DOM yardımcısı. Metinler her zaman metin düğümü olur (ağdan gelen ad/sohbet güvenle yazılır).
import { ikon } from './ikon.js';
// el('button.dugme.ana#id', { onclick, 'aria-label':'..' }, 'metin', çocuk, [..])
export function el(tanim, ozellik, ...cocuk) {
  const [, etiket = 'div', kalan = ''] = /^([a-z0-9]*)(.*)$/i.exec(tanim); const n = document.createElement(etiket || 'div');
  for (const p of kalan.match(/[.#][^.#]+/g) || []) if (p[0] === '.') n.classList.add(p.slice(1)); else n.id = p.slice(1);
  if (ozellik && (typeof ozellik !== 'object' || ozellik.nodeType || Array.isArray(ozellik))) { cocuk.unshift(ozellik); ozellik = null; }
  for (const k in ozellik || {}) {
    const v = ozellik[k]; if (v === undefined || v === null || v === false) continue;
    if (k === 'svg') n.insertAdjacentHTML('beforeend', v); // yalnız kendi çizimlerimiz
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'style' && typeof v === 'object') for (const s in v) n.style.setProperty(s, v[s]);
    else if (k in n && typeof v !== 'string') n[k] = v; else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...cocuk.flat(4).filter((c) => c !== null && c !== undefined && c !== false)); return n;
}
export const simge = (ad, sinif) => { const s = document.createElement('span'); s.className = 'simge ' + (sinif || ''); s.innerHTML = ikon(ad); return s; };
export const dugme = (metin, onclick, { sinif = '', ikonu, baslik, kapali, ...ek } = {}) => el('button' + (sinif ? '.' + sinif.split(' ').join('.') : ''), { type: 'button', onclick, title: baslik, 'aria-label': baslik, disabled: !!kapali, ...ek }, ikonu ? simge(ikonu) : null, metin ? el('span', metin) : null);
export const ayir = (s) => s.toLocaleString('tr-TR');
export async function panoyaKopyala(metin) {
  try { await navigator.clipboard.writeText(metin); return true; } catch { /* file:// ya da odak yok: eski yol */ }
  const t = el('textarea', { style: { position: 'fixed', left: '-999px' } }); t.value = metin; document.body.append(t); t.select(); let o = false; try { o = document.execCommand('copy'); } catch { /* kapalı */ } t.remove(); return o;
}
