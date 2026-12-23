// Oyuncu ayarları: tek nesne (motor, girdi, ses aynı nesneyi okur) + ayar paneli.
import { el, simge } from './dom.js';
const ANAHTAR = 'sonfener-ayar';
export const VARSAYILAN_AYAR = { kalite: 'yuksek', olcek: 1, uyarlamali: true, fov: 70, hassasiyet: 1, tersY: false, ana: 0.8, muzik: 0.55, efekt: 0.9, seslendirme: 1, konusma: 1, sarsinti: 1, cakmaAz: false, altyazi: 1, fpsGoster: false };
const SINIR = { olcek: [0.5, 1], fov: [55, 100], hassasiyet: [0.2, 3], ana: [0, 1], muzik: [0, 1], efekt: [0, 1], seslendirme: [0, 1], konusma: [0, 1], sarsinti: [0, 1], altyazi: [0.8, 1.6] };
export const ayar = { ...VARSAYILAN_AYAR };
const dinleyen = [];
export const ayarDinle = (f) => { dinleyen.push(f); f(ayar, null); };
export function ayarOku() {
  try {
    const h = JSON.parse(localStorage.getItem(ANAHTAR) || '{}');
    for (const k in VARSAYILAN_AYAR) { const v = h?.[k]; if (typeof v !== typeof VARSAYILAN_AYAR[k]) continue; if (typeof v === 'number') { if (Number.isFinite(v)) ayar[k] = Math.min(SINIR[k][1], Math.max(SINIR[k][0], v)); } else if (k !== 'kalite' || ['dusuk', 'orta', 'yuksek', 'ultra'].includes(v)) ayar[k] = v; }
  } catch { /* varsayılanla devam */ }
  return ayar;
}
let z; export function ayarla(k, v) { ayar[k] = v; for (const f of dinleyen) f(ayar, k); clearTimeout(z); z = setTimeout(() => { try { localStorage.setItem(ANAHTAR, JSON.stringify(ayar)); } catch { /* depo kapalı */ } }, 250); }

const yuzde = (v) => '%' + Math.round(v * 100);
const kaydirgac = (k, ad, adim, yaz = yuzde, alt) => {
  const y = el('output.sayi', yaz(ayar[k])); const g = el('input', { type: 'range', min: String(SINIR[k][0]), max: String(SINIR[k][1]), step: String(adim), 'aria-label': ad, oninput: () => { ayarla(k, +g.value); y.textContent = yaz(ayar[k]); dol(); } }); g.value = String(ayar[k]);
  const dol = () => g.style.setProperty('--d', ((ayar[k] - SINIR[k][0]) / (SINIR[k][1] - SINIR[k][0])) * 100 + '%'); dol(); return el('label.ayar', el('span', ad, alt ? el('small', alt) : null), g, y);
};
const anahtar = (k, ad, alt) => { const b = el('button.anahtar', { type: 'button', role: 'switch', 'aria-label': ad, onclick: () => { ayarla(k, !ayar[k]); yap(); } }, el('i')); const yaz = el('output'); const yap = () => { b.setAttribute('aria-checked', String(ayar[k])); yaz.textContent = ayar[k] ? 'Açık' : 'Kapalı'; }; yap(); return el('div.ayar', el('span', ad, alt ? el('small', alt) : null), b, yaz); };
const secmeli = (k, ad, l, alt) => { const kap = el('div.secmeli', { role: 'radiogroup', 'aria-label': ad }); const ciz = () => { for (const b of kap.children) b.setAttribute('aria-checked', String(b.dataset.v === String(ayar[k]))); }; for (const [v, m] of l) kap.append(el('button', { type: 'button', role: 'radio', 'data-v': String(v), onclick: () => { ayarla(k, v); ciz(); } }, m)); ciz(); return el('div.ayar.genis', el('span', ad, alt ? el('small', alt) : null), kap); };

export function ayarPaneli() {
  const sayfa = {
    Görüntü: ['fener', () => [
      secmeli('kalite', 'Kalite', [['dusuk', 'Düşük'], ['orta', 'Orta'], ['yuksek', 'Yüksek'], ['ultra', 'Ultra']], 'Takılma olursa bir basamak düşür.'),
      anahtar('uyarlamali', 'Uyarlamalı çözünürlük', 'Kare hızı düşünce görüntüyü kendiliğinden hafifletir.'), kaydirgac('olcek', 'En yüksek çözünürlük', 0.05), kaydirgac('fov', 'Görüş açısı', 1, (v) => v + '°'), anahtar('fpsGoster', 'Kare hızını göster')]],
    Ses: ['hoparlor', () => [kaydirgac('ana', 'Ana ses', 0.05), kaydirgac('muzik', 'Müzik', 0.05), kaydirgac('efekt', 'Efektler', 0.05), kaydirgac('seslendirme', 'Karakter sesleri', 0.05, yuzde, 'Sesler yapay zekâ ile üretildi.'), kaydirgac('konusma', 'Arkadaşının sesi', 0.05)]],
    Kontroller: ['klavye', () => [kaydirgac('hassasiyet', 'Fare hassasiyeti', 0.05, (v) => v.toFixed(2)), anahtar('tersY', 'Dikey bakışı ters çevir'), tusTablosu()]],
    Rahatlık: ['can', () => [kaydirgac('altyazi', 'Altyazı boyu', 0.1), kaydirgac('sarsinti', 'Ekran sarsıntısı', 0.1), anahtar('cakmaAz', 'Parlak çakmaları azalt', 'Işığa duyarlıysan aç: şimşek ve patlama parlamaları yumuşar.')]],
  };
  const govde = el('div.ayar-govde.kaydir'); const sekme = el('div.sekmeler', { role: 'tablist' });
  const ac = (ad) => { for (const b of sekme.children) b.setAttribute('aria-selected', String(b.dataset.ad === ad)); govde.replaceChildren(...sayfa[ad][1]()); };
  for (const ad in sayfa) sekme.append(el('button.sekme', { type: 'button', role: 'tab', 'data-ad': ad, onclick: () => ac(ad) }, simge(sayfa[ad][0]), ad)); ac('Görüntü');
  return el('div.ayarlar', el('h2', 'Ayarlar'), sekme, govde);
}
export function tusTablosu() {
  const l = [['W A S D', 'Yürü', 'Sol çubuk'], ['Fare', 'Bak', 'Sağ çubuk'], ['Boşluk', 'Zıpla', 'A'], ['Shift', 'Koş', 'L3'], ['C', 'Eğil', 'B'], ['E', 'Etkileş', 'X'], ['Q  R  F', 'Yetenekler', 'Y  LB  RB'], ['Sol tık', 'Ateş / vur', 'RT'], ['Sağ tık', 'Nişan al', 'LT'], ['G', 'Yer işaretle', 'R3'], ['T', 'İfade çarkı', 'Yön aşağı'], ['Enter', 'Yaz', '-'], ['Tab', 'Çanta', 'View'], ['Esc', 'Duraklat', 'Menü']];
  return el('div.tuslar', el('div.tus-bas', el('span', 'Klavye ve fare'), el('span'), el('span', 'Oyun kolu')), l.map(([t, a, k]) => el('div', el('span', t.split('  ').map((x) => el('span.tus', x))), el('b', a), el('span.soluk', k))));
}
