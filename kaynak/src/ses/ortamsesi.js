// Ortam döngüleri, araba motoru, yankı odaları ve oyuna özel ek efektler. Hepsi saf JS.
import { rast, yeni, gurultu, kahve, pembe, suz, ekle, carp, zarf, uclar, esitle, modlar, tablo, donguBoyu, oku, tekrarla, dikis, govde, tepe, TAU } from './dsp.js';

const us = (t, s) => Math.exp(-t / s);
const yum = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// Döngü boyunca kapanan yavaş dalgalanma (0..1)
function nefes(L, r, kat = [1, 2, 3, 5]) { const p = kat.map(() => r() * TAU); const n = Math.ceil(L / 64), T = new Float32Array(n + 2); // seyrek tablo
  for (let j = 0; j < n + 2; j++) { let s = 0, w = 0; for (let k = 0; k < kat.length; k++) { const g = 1 / (k + 1); s += g * Math.sin((TAU * kat[k] * j * 64) / L + p[k]); w += g; } T[j] = 0.5 + (0.5 * s) / w; }
  return (i) => { const j = i >> 6; return T[j] + ((T[j + 1] - T[j]) * (i & 63)) / 64; }; }
// Kesim frekansı gezen süzgeç (SVF), dikişsiz
function gezen(x, fc, q, sr, tur = 'bant') {
  let lo = 0, ba = 0; const y = yeni(x.length), k = 1 / q, n = x.length;
  // Katsayılar 32 örnekte bir hesaplanır, arada doğrusal geçer.
  const G = new Float64Array(Math.ceil(n / 32) + 2); for (let i = 0; i < G.length; i++) G[i] = Math.tan((Math.PI * Math.min(fc(Math.min(i * 32, n)), sr * 0.4)) / sr);
  for (let t = 0; t < 2; t++) for (let i = 0; i < n; i++) { const j = i >> 5, g = G[j] + ((G[j + 1] - G[j]) * (i & 31)) / 32, a = 1 / (1 + g * (g + k)), v3 = x[i] - lo, v1 = a * ba + g * a * v3, v2 = lo + g * a * ba + g * g * a * v3; ba = 2 * v1 - ba; lo = 2 * v2 - lo; if (t) y[i] = tur === 'bant' ? v1 * k : v2; }
  return y;
}
const ds = { dairesel: true };
const cift = (sr, sn, r, fn, hedef = 0.1) => { const L = Math.round(sn * sr), ks = [fn(L, r, 0), fn(L, r, 1)]; for (const k of ks) suz(suz(k, 'yuksek', 48, sr, ds), 'yuksek', 48, sr, ds); return { k: esitle(ks, sr, hedef), dongu: [0, L] }; };
// Dairesel ekleme: taşan kısım başa sarar
const sar = (a, b, g, kay) => { const L = a.length; for (let i = 0; i < b.length; i++) a[(kay + i) % L] += b[i] * g; };
function damlalar(L, r, sr, sikl, f0, f1, s0, s1, g) { // sık, minik rezonanslı damlalar
  const x = yeni(L), n = Math.round((sikl * L) / sr);
  for (let i = 0; i < n; i++) { const f = f0 * (f1 / f0) ** r(), s = s0 + (s1 - s0) * r(), m = Math.round(s * 5 * sr), a = g * (0.2 + r() ** 3), k0 = Math.floor(r() * L), w = (TAU * f) / sr, uz = 1 / (s * sr), gl = 1 + r() * 0.25; for (let j = 0; j < m; j++) x[(k0 + j) % L] += a * Math.sin(w * j * (1 + ((gl - 1) * j) / m)) * Math.exp(-j * uz) * Math.min(1, j / 12); }
  return x;
}
const cizirti = (n, sr, r, f, s) => zarf(suz(gurultu(n * sr, r), 'bant', f, sr, { q: 0.9 }), (t) => us(t, s), sr);

export const DONGU = {
  yagmur: (sr, r) => cift(sr, 9, r, (L) => { const x = suz(suz(pembe(L, r), 'yuksek', 500, sr, ds), 'alcak', 7500, sr, ds); const n = nefes(L, r); for (let i = 0; i < L; i++) x[i] *= 0.8 + 0.35 * n(i); ekle(x, damlalar(L, r, sr, 170, 1500, 6500, 0.0015, 0.006, 0.42)); return ekle(x, suz(kahve(L, r), 'yuksek', 90, sr, ds), 0.25); }, 0.09),
  yagmur_ic: (sr, r) => cift(sr, 9, r, (L) => { const x = suz(pembe(L, r), 'alcak', 900, sr, ds); ekle(x, damlalar(L, r, sr, 60, 260, 1300, 0.006, 0.02, 0.35)); return ekle(x, damlalar(L, r, sr, 25, 1500, 3200, 0.002, 0.006, 0.14)); }, 0.09),
  ruzgar: (sr, r) => cift(sr, 13, r, (L) => {
    const n1 = nefes(L, r), n2 = nefes(L, r, [2, 3, 5, 7]), g = pembe(L, r), a = gezen(g, (i) => 240 + 520 * n1(i), 1.1, sr), b = gezen(g, (i) => 620 + 900 * n2(i), 9, sr), c = suz(kahve(L, r), 'alcak', 180, sr, ds);
    for (let i = 0; i < L; i++) { const u = n1(i); a[i] = a[i] * (0.35 + u) + b[i] * 0.5 * n2(i) ** 2 * u + c[i] * 0.5 * (0.4 + u); } return a;
  }, 0.1),
  dalga: (sr, r) => cift(sr, 15, r, (L, _r, kn) => {
    const g = pembe(L, r), zs = [[0.04, 1], [0.37, 0.75], [0.69, 0.92]], gc = (i) => { let s = 0; for (const [m, a] of zs) { let u = i / L - m - kn * 0.012; u -= Math.floor(u); s += a * (u < 0.11 ? yum(u / 0.11) ** 2 : Math.exp(-(u - 0.11) / 0.075)); } return s; };
    const x = gezen(g, (i) => 260 + 3600 * gc(i) ** 1.4, 0.7, sr, 'alcak'), d = suz(kahve(L, r), 'alcak', 220, sr, ds);
    for (let i = 0; i < L; i++) x[i] = x[i] * (0.1 + 0.95 * gc(i)) + d[i] * (0.3 + 0.4 * gc(i)); return x;
  }, 0.12),
  ates: (sr, r) => cift(sr, 8, r, (L) => {
    const n = nefes(L, r, [3, 7, 13, 19]), x = suz(kahve(L, r), 'yuksek', 45, sr, ds); suz(x, 'alcak', 520, sr, ds); for (let i = 0; i < L; i++) x[i] *= 0.5 + 0.8 * n(i); carp(x, 1.1);
    const h = suz(pembe(L, r), 'bant', 1700, sr, { q: 0.6, dairesel: true }); for (let i = 0; i < L; i++) x[i] += h[i] * 0.16 * (0.4 + n(i));
    for (let i = 0; i < 75; i++) sar(x, cizirti(0.03, sr, r, 1200 + 4500 * r(), 0.0015 + 0.004 * r()), 1.6 * r() ** 2.5, Math.floor(r() * L));
    for (let i = 0; i < 6; i++) sar(x, cizirti(0.12, sr, r, 700 + 900 * r(), 0.014), 0.9 * r(), Math.floor(r() * L)); return x;
  }, 0.1),
  makine: (sr, r) => cift(sr, 6, r, (L) => {
    const x = yeni(L), w = (f) => (TAU * Math.round((f * L) / sr)) / L, h = [[50, 0.5], [100, 1], [150, 0.25], [200, 0.45], [300, 0.22], [400, 0.12], [600, 0.06]], p = h.map(() => r() * TAU), n = nefes(L, r, [1, 4, 6]);
    h.forEach(([f, a], k) => { const q = w(f); for (let i = 0; i < L; i++) x[i] += a * Math.sin(q * i + p[k]) * (0.85 + 0.2 * n(i)); });
    const g = suz(suz(pembe(L, r), 'bant', 640, sr, { q: 0.7, dairesel: true }), 'alcak', 2200, sr, ds), q = w(8); for (let i = 0; i < L; i++) x[i] = x[i] * 0.5 + g[i] * (1.1 + 0.35 * Math.sin(q * i)); return x;
  }, 0.09),
  istasyon: (sr, r) => cift(sr, 12, r, (L) => {
    const x = suz(kahve(L, r), 'alcak', 300, sr, ds), n = nefes(L, r), v = suz(pembe(L, r), 'bant', 850, sr, { q: 1.4, dairesel: true }); for (let i = 0; i < L; i++) x[i] = x[i] * 0.7 + v[i] * (0.5 + 0.3 * n(i));
    [[60, 0.14], [120, 0.09], [181, 0.035], [242, 0.03]].forEach(([f, a]) => { const w = (TAU * Math.round((f * L) / sr)) / L; for (let i = 0; i < L; i++) x[i] += a * Math.sin(w * i) * (0.7 + 0.3 * n(i)); });
    for (let i = 0; i < 3; i++) sar(x, modlar(0.8 * sr, sr, [[230 + 200 * r(), 0.12, 0.7], [610 + 300 * r(), 0.05, 0.4]]), 0.5, Math.floor(r() * L)); return x;
  }, 0.08),
  magara: (sr, r) => cift(sr, 14, r, (L, _r, kn) => {
    const n = nefes(L, r), x = gezen(kahve(L, r), (i) => 130 + 160 * n(i), 1.5, sr); carp(x, 0.8);
    const d = rast(99); for (let i = 0; i < 9; i++) { const f = 900 + 1500 * d(), k = Math.floor(d() * L), p = d(); for (let e = 0; e < 5; e++) sar(x, zarf(modlar(0.16 * sr, sr, [[f, 1, 0.07], [f * 1.62, 0.4, 0.04]]), (t) => 1 - us(t, 0.0008), sr), 0.3 * 0.5 ** e * (kn ? p : 1 - p), k + Math.round((0.13 + 0.05 * p) * e * sr)); } return x;
  }, 0.07),
  su: (sr, r) => cift(sr, 10, r, (L) => {
    const n = nefes(L, r), x = gezen(kahve(L, r), (i) => 170 + 210 * n(i), 1, sr, 'alcak');
    for (let i = 0; i < 22; i++) { const f = 220 + 520 * r(), m = Math.round(0.09 * sr), b = yeni(m); let fz = 0; for (let j = 0; j < m; j++) { fz += (TAU * f * (1 + (1.1 * j) / m)) / sr; b[j] = Math.sin(fz) * Math.sin((Math.PI * j) / m) ** 2; } sar(x, b, 0.3 * r(), Math.floor(r() * L)); } return x;
  }, 0.09),
  sehir: (sr, r) => cift(sr, 16, r, (L, _r, kn) => {
    const x = suz(kahve(L, r), 'alcak', 420, sr, ds), g = pembe(L, r), d = rast(7); suz(g, 'alcak', 1600, sr, ds);
    const gec = Array.from({ length: 5 }, () => [d(), 0.03 + 0.05 * d(), d()]); // uzaktan geçen arabalar
    for (let i = 0; i < L; i++) { let s = 0.12; for (const [m, w, p] of gec) { let u = i / L - m; u -= Math.round(u); s += Math.exp(-((u / w) ** 2)) * (kn ? p : 1 - p); } x[i] = x[i] * 0.6 + g[i] * s * 0.7; } return x;
  }, 0.075),
  gece: (sr, r) => cift(sr, 10, r, (L, _r, kn) => { // cırcır böcekleri
    const x = carp(suz(pembe(L, r), 'alcak', 700, sr, ds), 0.12), d = rast(31);
    for (let c = 0; c < 4; c++) { const f = 3900 + 700 * d(), p = d(), ar = 0.55 + 0.5 * d(), n = Math.floor(L / sr / ar), g = (kn ? p : 1 - p) * 0.22; for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) { const m = Math.round(0.02 * sr), b = yeni(m); for (let j = 0; j < m; j++) b[j] = Math.sin((TAU * f * j) / sr) * Math.sin((Math.PI * j) / m) ** 2; sar(x, b, g, Math.round((i / n) * L + (q * 0.031 + c * 0.17 + 0.02 * d()) * sr)); } } return x;
  }, 0.05),
  fisilti: (sr, r) => cift(sr, 11, r, (L) => { // gölge pazarının anlaşılmaz mırıltısı
    const x = carp(suz(kahve(L, r), 'alcak', 260, sr, ds), 0.12);
    for (let s = 0; s < 5; s++) { const g = gurultu(L, r), n = nefes(L, r, [17, 29, 41, 53]), k = nefes(L, r, [1, 2, 4]), f = nefes(L, r, [11, 19, 23]), a = gezen(g, (i) => 480 + 900 * f(i), 5, sr), b = gezen(g, (i) => 1700 + 1200 * f(i), 6, sr); for (let i = 0; i < L; i++) x[i] += (a[i] + 0.55 * b[i]) * Math.max(0, n(i) - 0.38) * 2 * k(i) ** 2; } return x;
  }, 0.07),
  gicirti: (sr, r) => cift(sr, 12, r, (L, _r, kn) => { // ahşap tekne
    const x = carp(suz(kahve(L, r), 'alcak', 200, sr, ds), 0.12), d = rast(12);
    for (let i = 0; i < 7; i++) { const sn = 0.35 + 0.5 * d(), m = Math.round(sn * sr), b = yeni(m), h0 = 34 + 40 * d(), p = d(); let fz = 0; for (let j = 0; j < m; j++) { const u = j / m; fz += (h0 * (1 + 0.8 * Math.sin(Math.PI * u) + 0.1 * r())) / sr; if (fz >= 1) { fz -= 1; b[j] = 1; } } suz(b, 'bant', 420 + 380 * d(), sr, { q: 5 }); zarf(b, (t) => Math.sin((Math.PI * t) / sn) ** 1.5, sr); sar(x, b, 2.6 * (kn ? p : 1 - p), Math.floor(d() * L)); } return x;
  }, 0.06),
  bant: (sr, r) => cift(sr, 6, r, (L) => {
    const x = suz(pembe(L, r), 'bant', 380, sr, { q: 0.8, dairesel: true }), n = 36; carp(x, 0.8);
    for (let i = 0; i < n; i++) sar(x, modlar(0.07 * sr, sr, [[(i % 3 ? 510 : 430) + 20 * r(), 0.3, 0.05], [1290, 0.12, 0.03]]), 0.5 + 0.2 * r(), Math.round(((i + 0.06 * r()) * L) / n)); const w = (TAU * Math.round((50 * L) / sr)) / L; for (let i = 0; i < L; i++) x[i] += 0.16 * Math.sin(w * i) + 0.1 * Math.sin(2 * w * i); return x;
  }, 0.08),
  firin: (sr, r) => cift(sr, 8, r, (L) => { const n = nefes(L, r, [5, 11, 17]), x = suz(kahve(L, r), 'alcak', 340, sr, ds), h = suz(pembe(L, r), 'bant', 1100, sr, { q: 0.5, dairesel: true }); for (let i = 0; i < L; i++) x[i] = x[i] * (0.8 + 0.5 * n(i)) + h[i] * 0.28 * (0.6 + 0.6 * n(i)); return x; }, 0.11),
  lastik: (sr, r) => cift(sr, 3, r, (L) => { const n = nefes(L, r, [7, 13, 23]), g = gurultu(L, r), a = gezen(g, (i) => 880 + 130 * n(i), 16, sr), b = gezen(g, (i) => 1420 + 190 * n(i), 14, sr), c = suz(pembe(L, r), 'bant', 2600, sr, { q: 0.6, dairesel: true }); for (let i = 0; i < L; i++) a[i] = a[i] * 4 + b[i] * 2.6 + c[i] * 0.35; return a; }, 0.1),
  yol: (sr, r) => cift(sr, 6, r, (L) => { const x = suz(kahve(L, r), 'yuksek', 60, sr, ds); suz(x, 'alcak', 480, sr, ds); return ekle(x, suz(pembe(L, r), 'bant', 1250, sr, { q: 0.6, dairesel: true }), 0.3); }, 0.1),
};
// Dört silindirli motor: beş devir bandı; çalarken komşu bantlar arasında geçilir.
export const MOTOR_DEVIR = [900, 1650, 2900, 4600, 6700];
export function motorUret(b, sr, tohum) {
  const r = rast(tohum + b), rpm = MOTOR_DEVIR[b], f = rpm / 120, { cev, L } = donguBoyu(f, sr, 2.2), rs = Array.from({ length: 400 }, () => 0.6 + 0.8 * r());
  const agir = (n) => (n % 4 === 0 ? 1 : n % 2 === 0 ? 0.42 : 0.16) * rs[n % 400];
  const tb = tablo(f, sr, (n, h) => agir(n) * n ** -0.35 * govde(h, [[95, 50, 1.2], [210, 80, 1], [430, 150, 0.6], [1050, 380, 0.3], [2300, 700, 0.14]], 0.05) / (1 + (h / (1500 + rpm * 0.35)) ** 2), 6500, r);
  const x = oku(yeni(L), tb, cev, L, { sr, vib: 9, vibCev: 5, vibFaz: 1 }); ekle(x, oku(yeni(L), tb, cev, L, { sr, faz: 0.31, vib: 14, vibCev: 9, vibFaz: 3 }), 0.4);
  esitle([x], sr, 0.16);
  const g = suz(gurultu(L, r), 'bant', 700 + rpm * 0.18, sr, { q: 0.7, dairesel: true }), w = (TAU * cev * 4) / L; // yanma vuruşuyla nefes alan gürültü
  for (let i = 0; i < L; i++) x[i] += g[i] * 0.16 * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(w * i)) ** 3);
  return { k: esitle([x], sr, 0.15), dongu: [0, L] };
}
// Yankı odaları: enerji 1'e eşitlenir, düzey dışarıda ayarlanır.
export const ODA = {
  salon: { sn: 2.7, t: 2.3, on: 0.022, tiz: 5200, bas: 1.15, erken: 9 },
  acik: { sn: 1.7, t: 1.1, on: 0.09, tiz: 2300, bas: 0.7, erken: 5, seyrek: true },
  magara: { sn: 3.2, t: 2.9, on: 0.03, tiz: 2700, bas: 1.25, erken: 10 },
  oda: { sn: 0.6, t: 0.42, on: 0.004, tiz: 5000, bas: 0.8, erken: 12 },
  metal: { sn: 1.7, t: 1.35, on: 0.008, tiz: 7500, bas: 0.7, erken: 12, tin: [[212, 1.2], [347, 1], [561, 0.9], [903, 0.7], [1477, 0.5], [2390, 0.3]] },
};
export function odaUret(ad, sr, tohum) {
  const o = ODA[ad], r = rast(tohum + ad.length * 31), n = Math.round(o.sn * sr), ks = [];
  for (let c = 0; c < 2; c++) {
    const x = yeni(n), a = Math.round(o.on * sr), bantlar = [[200, o.bas, 1.0], [900, 1, 1], [o.tiz * 0.7, 0.55, 0.9]];
    bantlar.forEach(([f, tk, g], i) => { const y = gurultu(n, r); if (i === 0) suz(y, 'alcak', 350, sr); else if (i === 1) suz(suz(y, 'yuksek', 350, sr), 'alcak', 1800, sr); else suz(suz(y, 'yuksek', 1800, sr), 'alcak', o.tiz, sr); const t60 = o.t * tk; for (let j = a; j < n; j++) { const t = (j - a) / sr; x[j] += y[j] * g * 10 ** ((-3 * t) / t60) * Math.min(1, t / 0.02); } });
    if (o.seyrek) carp(x, 0.35);
    for (let e = 0; e < o.erken; e++) { const t = o.on * (0.4 + r() * (o.seyrek ? 5 : 2.4)), y = zarf(suz(gurultu(0.012 * sr, r), 'alcak', o.tiz, sr), (u) => us(u, 0.002), sr); ekle(x, y, (o.seyrek ? 2.2 : 0.9) * (1 - e / o.erken / 1.4) * (r() < 0.5 ? -1 : 1), Math.round(t * sr)); }
    if (o.tin) ekle(x, modlar(n, sr, o.tin.map(([f, g]) => [f * (1 + 0.012 * (c - 0.5)), 0.12 * g, o.t, r() * TAU])), 1);
    suz(x, 'yuksek', 110, sr); uclar(x, sr, 0, 0.12); ks.push(x);
  }
  let en = 0; for (const x of ks) for (const v of x) en += v * v; for (const x of ks) carp(x, 1 / Math.sqrt(en / 2)); return { k: ks, dongu: null };
}
// plinkfx'te olmayan, hikâyelere özel kısa sesler
const bitir = (x, sr, h = 0.15) => ({ k: esitle([uclar(x, sr, 0.001, 0.06)], sr, h), dongu: null });
const kaydir = (sn, sr, fFn, gFn) => { const x = yeni(sn * sr); let fz = 0; for (let i = 0; i < x.length; i++) { const t = i / sr; fz += (TAU * fFn(t)) / sr; x[i] = Math.sin(fz) * gFn(t); } return x; };
export const EK = {
  can: (sr, r) => bitir(ekle(modlar(4.5 * sr, sr, [[262, 0.55, 4.6], [523, 1, 3.6], [627, 0.7, 2.8], [784, 0.5, 2.2], [1046, 0.6, 1.8], [1319, 0.3, 1.2], [1570, 0.25, 0.9], [2093, 0.2, 0.6], [2794, 0.12, 0.35], [525.4, 0.5, 3.4]]), cizirti(0.05, sr, r, 2600, 0.006), 0.7), sr, 0.17),
  canKucuk: (sr, r) => bitir(ekle(modlar(2.6 * sr, sr, [[1046, 1, 2.4], [2093, 0.45, 1.5], [2510, 0.35, 1.1], [3136, 0.2, 0.7], [4190, 0.12, 0.4]]), cizirti(0.03, sr, r, 4500, 0.003), 0.5), sr, 0.12),
  sisDudugu: (sr) => { const n = 3.4 * sr, f = 87, tb = tablo(f, sr, (k, h) => k ** -0.6 / (1 + (h / 520) ** 2), 3000), { cev, L } = donguBoyu(f, sr, 3), x = oku(yeni(n), tb, cev, L, { sr }); ekle(x, oku(yeni(n), tb, Math.round(cev * 1.334), L, { sr, faz: 0.3 }), 0.6); return bitir(zarf(x, (t) => yum(t / 0.3) * (1 - yum((t - 2.3) / 1)), sr), sr); },
  yanki: (sr, r) => { const x = kaydir(1.5, sr, (t) => 190 + 330 * us(t, 0.13), (t) => (1 - us(t, 0.008)) * us(t, 0.36)); ekle(x, kaydir(1.5, sr, (t) => 285 + 495 * us(t, 0.13), (t) => (1 - us(t, 0.02)) * us(t, 0.3)), 0.45); const g = gurultu(1.5 * sr, r), h = gezen(g, (i) => 500 + 2600 * us(i / sr, 0.28), 2.5, sr); zarf(h, (t) => (1 - us(t, 0.03)) * us(t, 0.22), sr); return bitir(ekle(x, h, 0.9), sr, 0.17); },
  fenerAc: (sr, r) => { const x = yeni(1.1 * sr); ekle(x, cizirti(0.04, sr, r, 1800, 0.004), 1.4); const y = kaydir(1.1, sr, (t) => 440 + 220 * yum(t / 0.3), (t) => yum(t / 0.12) * us(t, 0.32)); ekle(x, y, 0.4); ekle(x, modlar(1.05 * sr, sr, [[1320, 0.18, 0.9], [1980, 0.1, 0.7]]), 1, Math.round(0.05 * sr)); return bitir(x, sr, 0.11); },
  fenerKapa: (sr, r) => { const x = yeni(0.5 * sr); ekle(x, cizirti(0.04, sr, r, 1300, 0.005), 1.4); ekle(x, kaydir(0.5, sr, (t) => 500 - 260 * yum(t / 0.25), (t) => us(t, 0.09)), 0.4); return bitir(x, sr, 0.1); },
  kopru: (sr) => { const x = yeni(2 * sr); [392, 523.3, 587.3, 784, 1046.5].forEach((f, i) => ekle(x, zarf(modlar(1.5 * sr, sr, [[f, 1, 1.5], [f * 2, 0.35, 1], [f * 3.01, 0.12, 0.5]]), (t) => 1 - us(t, 0.01), sr), 0.6, Math.round(i * 0.075 * sr))); return bitir(x, sr, 0.14); },
  marti: (sr, r) => { const x = yeni(1.7 * sr); [0, 0.42, 0.78, 1.08].forEach((b, k) => { const sn = 0.3 - k * 0.025, m = Math.round(sn * sr), y = yeni(m); let fz = 0; for (let i = 0; i < m; i++) { const u = i / m, f = (820 + 480 * Math.sin(Math.PI * Math.min(1, u * 1.35)) - 200 * u) * (1 + 0.012 * Math.sin(TAU * 38 * (i / sr))); fz += f / sr; const p = fz % 1; y[i] = (Math.sin(TAU * p) + 0.7 * Math.sin(2 * TAU * p) + 0.5 * Math.sin(3 * TAU * p) + 0.22 * Math.sin(4 * TAU * p) + 0.12 * (r() - 0.5)) * Math.sin(Math.PI * u) ** 0.7; } ekle(x, y, 1 - k * 0.17, Math.round(b * sr)); }); return bitir(suz(x, 'bant', 1700, sr, { q: 0.6 }), sr, 0.12); },
  kurek: (sr, r) => { const n = 0.95 * sr, g = gurultu(n, r), x = gezen(g, (i) => 380 + 1500 * Math.sin(Math.PI * Math.min(1, i / n)) ** 2, 1.1, sr); zarf(x, (t) => yum(t / 0.07) * (us(t, 0.2) + 0.4 * Math.exp(-(((t - 0.42) / 0.16) ** 2))), sr); ekle(x, damlalar(Math.round(n), r, sr, 45, 500, 1900, 0.008, 0.02, 0.09)); return bitir(x, sr, 0.14); },
  telsiz: (sr, r) => { const x = yeni(0.5 * sr); ekle(x, zarf(suz(gurultu(0.36 * sr, r), 'bant', 1900, sr, { q: 0.9 }), (t) => (t < 0.3 ? 0.5 : 0.5 * us(t - 0.3, 0.008)), sr)); ekle(x, kaydir(0.07, sr, () => 1250, (t) => Math.sin((Math.PI * t) / 0.07)), 0.5, Math.round(0.33 * sr)); return bitir(x, sr, 0.09); },
  golge: (sr, r) => { const n = 1.3 * sr, x = gezen(gurultu(n, r), (i) => 260 + 700 * Math.sin((Math.PI * i) / n), 4, sr); zarf(x, (t) => Math.sin((Math.PI * t) / 1.3) ** 1.5, sr); ekle(x, kaydir(1.3, sr, (t) => 92 - 26 * t, (t) => Math.sin((Math.PI * t) / 1.3) ** 2), 0.35); return bitir(x, sr, 0.14); },
  buyukDalga: (sr, r) => { const n = 4 * sr, x = gezen(pembe(n, r), (i) => 160 + 4200 * Math.exp(-(((i / sr - 1.7) / 0.6) ** 2)), 0.7, sr, 'alcak'); zarf(x, (t) => (t < 1.7 ? (t / 1.7) ** 2.4 : us(t - 1.7, 0.75)), sr); ekle(x, kaydir(3.9, sr, (t) => 44 + 10 * Math.sin(t), (t) => (t < 1.7 ? (t / 1.7) ** 2 : us(t - 1.7, 0.5))), 0.3); return bitir(x, sr, 0.2); },
  radyoAra: (sr, r) => { const n = 1.3 * sr, x = gezen(gurultu(n, r), (i) => 900 + 700 * Math.sin((i / n) * 19), 2, sr); ekle(x, kaydir(1.3, sr, (t) => 700 + 900 * Math.abs(Math.sin(t * 5.1)), (t) => 0.18 * (0.5 + 0.5 * Math.sin(t * 31))), 1); return bitir(zarf(x, (t) => yum(t / 0.06) * (1 - yum((t - 1.05) / 0.25)), sr), sr, 0.045); },
};
void tekrarla; void tepe;
export { dikis };
