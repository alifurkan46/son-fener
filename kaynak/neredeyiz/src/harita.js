// Tahmin ve sonuç haritası: MapLibre + OpenFreeMap (anahtarsız). Yer adları Türkçe; ülke sınırları dosyanın içinde.
import * as ml from 'maplibre-gl/dist/maplibre-gl.mjs';
import 'maplibre-gl/dist/maplibre-gl.css';
import isciKodu from 'isci:maplibre';
import { ULKELER } from './ulke.js';

ml.setWorkerUrl(URL.createObjectURL(new Blob([isciKodu], { type: 'text/javascript' })));
const GEO = { type: 'FeatureCollection', features: ULKELER.map((u, i) => ({ type: 'Feature', id: i, properties: { k: u.k, ad: u.a }, geometry: { type: 'MultiPolygon', coordinates: u.g } })) };
const YEDEK = { version: 8, sources: {}, layers: [{ id: 'zemin', type: 'background', paint: { 'background-color': '#a9cfe0' } }] };
let stilSozu = null;
const stilAl = () => (stilSozu ||= (async () => {
  for (let i = 0; i < 3; i++) try {
    const k = new AbortController(), z = setTimeout(() => k.abort(), 9000); const r = await fetch('https://tiles.openfreemap.org/styles/bright', { signal: k.signal, credentials: 'omit' }); if (!r.ok) throw new Error(r.status); const s = await r.json(); clearTimeout(z); const ad = ['match', ['coalesce', ['get', 'name:latin'], ['get', 'name'], ''], 'North Pacific Ocean', 'Kuzey Pasifik Okyanusu', 'South Pacific Ocean', 'Güney Pasifik Okyanusu', 'Pacific Ocean', 'Pasifik Okyanusu', 'North Atlantic Ocean', 'Kuzey Atlantik Okyanusu', 'South Atlantic Ocean', 'Güney Atlantik Okyanusu', 'Atlantic Ocean', 'Atlantik Okyanusu', 'Indian Ocean', 'Hint Okyanusu', 'Arctic Ocean', 'Arktik Okyanusu', 'Southern Ocean', 'Güney Okyanusu', ['coalesce', ['get', 'name:tr'], ['get', 'name:latin'], ['get', 'name'], '']];
    for (const l of s.layers) { if (l.type === 'symbol' && JSON.stringify(l.layout?.['text-field'] || '').includes('name')) l.layout['text-field'] = ad; if (l.id === 'background') l.paint['background-color'] = '#f6f2e6'; if (l.id === 'water') l.paint['fill-color'] = '#a9cfe0'; }
    return s;
  } catch (e) { if (i === 2) { stilSozu = null; console.warn('harita stili gelmedi', e.message); return null; } await new Promise((c) => setTimeout(c, 900)); }
})());
stilAl();
const GORUS = { dunya: [[-165, -56], [178, 74]], unlu: [[-165, -56], [178, 74]], turkiye: [[25.4, 35.6], [45, 42.4]], avrupa: [[-24, 34], [42, 71]], amerika: [[-168, -56], [-32, 72]] };
const pimSvg = (renk) => `<svg viewBox="0 0 40 52" aria-hidden="true"><path d="M20 51C16 41 3 33 3 19a17 17 0 0 1 34 0c0 14-13 22-17 32z" fill="${renk}" stroke="#fff" stroke-width="3"/></svg>`;
export const pimOlustur = (renk, ic, ek = '') => { const e = document.createElement('div'); e.className = 'pim ' + ek; e.innerHTML = pimSvg(renk); const s = document.createElement('span'); s.textContent = ic; e.append(s); return e; };

export class Harita {
  constructor(kok, { tikla } = {}) {
    this.kok = kok; this.pimler = []; this.cizgiler = []; this.tikla = tikla; this.hazir = new Promise((r) => { this._hazir = r; }); this._kur().catch((e) => console.error('harita kurulamadı', e));
  }
  async _kur() {
    const s = await stilAl(); if (this.bitti) return; this.yedek = !s;
    const m = (this.m = new ml.Map({ container: this.kok, style: s ? structuredClone(s) : YEDEK, center: [15, 25], zoom: 0.6, minZoom: 0, maxZoom: 17, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, renderWorldCopies: true, fadeDuration: 120, locale: { 'AttributionControl.ToggleAttribution': 'Harita kaynağı', 'Map.Title': 'Harita' } }));
    m.touchZoomRotate.disableRotation(); m.keyboard.disable(); m.addControl(new ml.AttributionControl({ compact: true, customAttribution: s ? undefined : 'Natural Earth' }), 'bottom-left');
    m.on('click', (e) => this.tikla?.([((e.lngLat.lng % 360) + 540) % 360 - 180, e.lngLat.lat])); m.on('error', (e) => { this.hata = (this.hata || 0) + 1; if (this.hata < 3) console.warn('harita', e.error?.message); });
    m.on('load', () => {
      const ilk = m.getStyle().layers.find((l) => l.type === 'symbol')?.id;
      m.addSource('ulkeler', { type: 'geojson', data: GEO }); m.addLayer({ id: 'u-dolgu', type: 'fill', source: 'ulkeler', paint: { 'fill-color': ['case', ['boolean', ['feature-state', 'dogru'], false], '#2fa36b', ['boolean', ['feature-state', 'sec'], false], '#ff6a3d', '#f6f2e6'], 'fill-opacity': ['case', ['any', ['boolean', ['feature-state', 'sec'], false], ['boolean', ['feature-state', 'dogru'], false]], this.yedek ? 0.7 : 0.38, this.yedek ? 1 : 0] } }, ilk);
      m.addLayer({ id: 'u-cizgi', type: 'line', source: 'ulkeler', paint: { 'line-color': '#0c4a3e', 'line-width': ['case', ['boolean', ['feature-state', 'sec'], false], 2.5, this.yedek ? 0.7 : 0] } }, ilk);
      m.addSource('hatlar', { type: 'geojson', data: this._hat() }); m.addLayer({ id: 'hatlar', type: 'line', source: 'hatlar', layout: { 'line-cap': 'round' }, paint: { 'line-color': ['get', 'renk'], 'line-width': 3, 'line-dasharray': [0.2, 2] } });
      this.kok.querySelector('.maplibregl-compact-show')?.classList.remove('maplibregl-compact-show'); this.kok.querySelector('.maplibregl-ctrl-attrib')?.removeAttribute('open');
      this.yuklu = true; if (this._gor) this.gorus(this._gor); this._ciz(); this._hazir(); });
  }
  gorus(ad) { this._gor = ad; if (this.m) { this.m.resize(); this.m.fitBounds(GORUS[ad] || GORUS.dunya, { animate: false, padding: 4 }); } }
  boyut() { this.m?.resize(); }
  ulkeSec(k, durum = 'sec') { if (!this.yuklu) { this.hazir.then(() => this.ulkeSec(k, durum)); return; } for (const [i, d] of this._sec || []) if (d === durum) this.m.setFeatureState({ source: 'ulkeler', id: i }, { [durum]: false }); this._sec = (this._sec || []).filter((x) => x[1] !== durum); ULKELER.forEach((u, i) => { if (k && u.k === k) { this.m.setFeatureState({ source: 'ulkeler', id: i }, { [durum]: true }); this._sec.push([i, durum]); } }); }
  _hat() { return { type: 'FeatureCollection', features: this.cizgiler.map(([a, b, renk]) => { const dx = b[0] - a[0], x2 = dx > 180 ? b[0] - 360 : dx < -180 ? b[0] + 360 : b[0]; return { type: 'Feature', properties: { renk }, geometry: { type: 'LineString', coordinates: [a, [x2, b[1]]] } }; }) }; }
  // pimler: [{ p, renk, ic, ek, ustte }] ; cizgiler: [[a, b, renk]]
  goster(pimler, cizgiler = []) { this.istenen = pimler; this.cizgiler = cizgiler; if (this.yuklu) this._ciz(); }
  _ciz() { for (const x of this.pimler) x.remove(); this.pimler = (this.istenen || []).map((x) => { const e = pimOlustur(x.renk, x.ic, x.ek); if (x.ustte) e.style.zIndex = 5; return new ml.Marker({ element: e, anchor: 'bottom' }).setLngLat(x.p).addTo(this.m); }); this.m.getSource('hatlar')?.setData(this._hat()); }
  // Bütün noktaları sığdır; tarih çizgisini geçen en kısa açılımı kullan.
  sigdir(noktalar, { sure = 900, bosluk = 70, enYakin = 13, yan = true } = {}) {
    if (!noktalar.length) return; if (!this.yuklu) { this.hazir.then(() => !this.bitti && this.sigdir(noktalar, { sure, bosluk, enYakin, yan })); return; } const o = noktalar[0]; let a = o[0], b = o[0], c = o[1], d = o[1]; for (const [x, y] of noktalar) { const u = x - o[0] > 180 ? x - 360 : x - o[0] < -180 ? x + 360 : x; a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, y); d = Math.max(d, y); }
    this.m.resize(); const w = this.kok.clientWidth, h = this.kok.clientHeight, genis = w > 860 || (w > h && h <= 480), sag = yan && genis ? Math.min(470, w * 0.38) : 0, alt = yan && !genis ? h * 0.46 : 0; const p = Math.min(bosluk, w / 9, h / 9); this.m.fitBounds([[a, c], [b, d]], { padding: { left: p, right: p + sag, top: p + 30, bottom: p + alt }, maxZoom: enYakin, duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : sure });
  }
  kapat() { this.bitti = true; this.m?.remove(); }
}
