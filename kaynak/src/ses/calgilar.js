// Çalgı kütüphanesi: her çalgı bir perdeyi örneklere çevirir. Sonuç: { k:[kanal...], dongu:[bas, son] | null } (örnek cinsinden)
import { rast, yeni, gurultu, suz, ekle, carp, zarf, doyur, uclar, esitle, modlar, tel, tablo, donguBoyu, oku, tekrarla, govde, TAU } from './dsp.js';

const db = (x) => 10 ** (x / 20);
const us = (t, s) => Math.exp(-t / s);
const tikirti = (n, sr, r, f, q, s) => zarf(suz(gurultu(n, r), 'bant', f, sr, { q }), (t) => us(t, s), sr);

// ---- sürekli sesler için ortak iskelet ----
function surekli(f, sr, r, { sn = 2.6, atak = 0.08, genlik, ust = 9000, sesler = [{}], stereo = false, nefes = null, hedef = 0.16, atakGenlik = null, atakSn = 0.12, dalgali = 0, egri = 1 }) {
  const { cev, L } = donguBoyu(f, sr, sn), A = Math.round(Math.max(atak, atakSn) * 1.6 * sr), N = A + L;
  const tb = tablo(f, sr, genlik, ust, stereo ? r : null), tb2 = atakGenlik ? tablo(f, sr, atakGenlik, ust) : null;
  const ks = stereo ? [yeni(N), yeni(N)] : [yeni(N)];
  sesler.forEach((s, i) => {
    const c = Math.max(1, Math.round(cev * 2 ** ((s.cent || 0) / 1200) * (s.kat || 1)) + (s.kay || 0));
    const o = { faz: s.faz ?? (sesler.length > 1 ? r() : 0), vib: s.vib || 0, vibCev: Math.round((s.vibHz || 0) * L / sr), vibFaz: r() * TAU, sr };
    const y = oku(yeni(N), tb, c, L, o);
    if (tb2) { const z = oku(yeni(N), tb2, c, L, o); for (let j = 0; j < N; j++) { const u = Math.min(1, j / (atakSn * sr)); y[j] = y[j] * u + z[j] * (1 - u); } }
    const g = s.g ?? 1, pan = s.pan ?? (stereo ? (sesler.length > 1 ? (i / (sesler.length - 1)) * 1.6 - 0.8 : 0) : 0);
    if (stereo) { ekle(ks[0], y, g * Math.cos((pan + 1) * Math.PI / 4)); ekle(ks[1], y, g * Math.sin((pan + 1) * Math.PI / 4)); } else ekle(ks[0], y, g);
  });
  const w1 = (TAU * Math.max(1, Math.round((0.7 * L) / sr))) / L, w2 = (TAU * Math.max(1, Math.round((3.1 * L) / sr))) / L, p1 = r() * TAU, p2 = r() * TAU;
  if (dalgali) for (const k of ks) for (let j = 0; j < N; j++) k[j] *= 1 + dalgali * (0.65 * Math.sin(w1 * j + p1) + 0.35 * Math.sin(w2 * j + p2));
  if (nefes) for (const k of ks) for (const [m, q, g] of nefes(f)) { const z = suz(gurultu(L, r), 'bant', m, sr, { q, dairesel: true }); ekle(k, tekrarla(z, L, N), g * Math.sqrt(q)); }
  const a = atak * sr;
  for (const k of ks) for (let j = 0; j < N; j++) { const u = Math.min(1, j / a); if (u < 1) k[j] *= Math.sin((u ** egri * Math.PI) / 2) ** 2; }
  esitle(ks, sr, hedef);
  return { k: ks, dongu: [A, N] };
}
const vur = (x, sr, hedef = 0.16, cik = 0.05) => ({ k: esitle([uclar(x, sr, 0.0006, cik)], sr, hedef), dongu: null });

// ---- telli çalgılar ----
function bagla(f, sr, r, { sn = 2.6, t60 = 2.4, parlak = 7500, kayip = 0.28, mizrap = 0.5, alt = 0.32 }) {
  const n = sn * sr, x = yeni(n);
  ekle(x, tel(n, f * 2 ** (-2.5 / 1200), sr, { t60, kayip, parlak, konum: 0.13, puruz: 0.3 }, r));
  ekle(x, tel(n, f * 2 ** (2.8 / 1200), sr, { t60: t60 * 0.9, kayip, parlak, konum: 0.15, puruz: 0.3 }, r), 0.8, Math.round(0.0022 * sr)); // çift tel
  if (f > 150) ekle(x, tel(n, f / 2, sr, { t60: t60 * 0.8, kayip, parlak: parlak * 0.6, konum: 0.13, puruz: 0.2 }, r), alt, Math.round(0.004 * sr)); // bam teli
  ekle(x, tikirti(0.05 * sr, sr, r, 3200, 1.1, 0.006), mizrap * 3);
  ekle(x, tikirti(0.09 * sr, sr, r, 330, 2.5, 0.022), mizrap * 1.6); // kapak vuruşu
  suz(x, 'yuksek', 85, sr); suz(x, 'tepe', 420, sr, { q: 1.6, db: 4 }); suz(x, 'tepe', 1150, sr, { q: 1.4, db: 2.5 }); suz(x, 'tepe', 2700, sr, { q: 1.2, db: 2 }); suz(x, 'alcak', 8200, sr);
  return x;
}
export const CALGI = {
  saz: { adim: 3, birak: 0.16, f: (f, sr, r) => vur(bagla(f, sr, r, {}), sr, 0.17, 0.3) },
  elsaz: { adim: 3, birak: 0.1, f: (f, sr, r) => { const x = bagla(f, sr, r, { sn: 2.2, t60: 3, parlak: 5000, mizrap: 0.3, alt: 0.12 }); esitle([x], sr, 0.3); doyur(x, 2.6); suz(x, 'alcak', 3800, sr); suz(x, 'tepe', 900, sr, { q: 1, db: 3 }); return vur(x, sr, 0.16, 0.25); } },
  ud: { adim: 3, birak: 0.25, f: (f, sr, r) => {
    const n = 2.6 * sr, x = tel(n, f, sr, { t60: 1.9, kayip: 0.47, parlak: 2600, konum: 0.2, puruz: 0.25 }, r);
    ekle(x, tel(n, f * 1.0016, sr, { t60: 1.6, kayip: 0.46, parlak: 2400, konum: 0.22, puruz: 0.25 }, r), 0.8, Math.round(0.003 * sr));
    ekle(x, tikirti(0.12 * sr, sr, r, 190, 2, 0.03), 4); ekle(x, tikirti(0.03 * sr, sr, r, 1900, 1, 0.006), 1.2);
    suz(x, 'yuksek', 60, sr); suz(x, 'tepe', 220, sr, { q: 1.3, db: 4 }); suz(x, 'tepe', 640, sr, { q: 1.5, db: 2 }); return vur(x, sr, 0.17, 0.3);
  } },
  gitar: { adim: 3, birak: 0.2, f: (f, sr, r) => { const n = 2.8 * sr, x = tel(n, f, sr, { t60: 2.8, kayip: 0.4, parlak: 3800, konum: 0.24, puruz: 0.15 }, r); ekle(x, tikirti(0.02 * sr, sr, r, 1500, 1, 0.005), 0.8); suz(x, 'yuksek', 70, sr); suz(x, 'tepe', 200, sr, { q: 1.2, db: 3 }); suz(x, 'alcak', 5200, sr); return vur(x, sr, 0.16, 0.3); } },
  pizz: { adim: 3, birak: 0.3, f: (f, sr, r) => { const n = 0.9 * sr, x = tel(n, f, sr, { t60: 0.55, kayip: 0.5, parlak: 1900, konum: 0.3, puruz: 0.2 }, r); suz(x, 'tepe', 300, sr, { q: 1, db: 4 }); return vur(x, sr, 0.17, 0.2); } },
  // ---- tuşlular ----
  piyano: { adim: 3, birak: 0.35, f: (f, sr, r) => {
    const n = 4.2 * sr, B = 0.00028 * (f / 220) ** 1.1, T = Math.min(9, 7.5 * (220 / f) ** 0.55), l = [];
    for (let k = 1; k <= 26; k++) {
      const fk = k * f * Math.sqrt(1 + B * k * k); if (fk > 7500) break;
      const a = (0.25 + Math.abs(Math.sin((Math.PI * k) / 8.3))) * k ** -0.75 * Math.exp(-fk / 1500), t = T / (1 + 0.32 * (k - 1)), z = r() * TAU;
      l.push([fk * 0.9998, a * 0.72, t * 0.42, z], [fk * 1.0004, a * 0.36, t * 1.15, z + 0.6]);
    }
    const x = zarf(modlar(n, sr, l), (t) => 1 - us(t, 0.0022), sr);
    ekle(x, suz(tikirti(0.08 * sr, sr, r, 420, 0.8, 0.014), 'alcak', 1400, sr), 0.35); return vur(x, sr, 0.17, 0.7);
  } },
  ep: { adim: 3, birak: 0.25, f: (f, sr, r) => { // elektrikli piyano
    const n = 3.2 * sr, x = yeni(n), w = (TAU * f) / sr; for (let i = 0; i < x.length; i++) { const t = i / sr; x[i] = Math.sin(w * i + 1.15 * us(t, 0.5) * Math.sin(w * i) + 0.28 * us(t, 0.06) * Math.sin(w * 11 * i)) * (0.75 * us(t, 1.1) + 0.25 * us(t, 0.25)) * (1 - us(t, 0.002)); }
    return vur(x, sr, 0.16, 0.6);
  } },
  kutu: { adim: 4, birak: 1, f: (f, sr, r) => { const n = 2.6 * sr, x = modlar(n, sr, [[f, 1, 2.6], [f * 2.003, 0.22, 1.4], [f * 4.02, 0.16, 0.7], [f * 6.8, 0.1, 0.18], [f * 10.9, 0.04, 0.08]]); ekle(x, tikirti(0.015 * sr, sr, r, 4200, 1.5, 0.003), 0.25); return vur(zarf(x, (t) => 1 - us(t, 0.0012), sr), sr, 0.13, 0.6); } },
  cam: { adim: 4, birak: 1.2, f: (f, sr) => vur(zarf(modlar(3.6 * sr, sr, [[f, 1, 3.6], [f * 2.0, 0.3, 2.8], [f * 3.01, 0.22, 1.8], [f * 1.003, 0.6, 3.2], [f * 5.2, 0.05, 0.6]]), (t) => 1 - us(t, 0.012), sr), sr, 0.13, 0.9) },
  // ---- üflemeliler / yaylılar ----
  ney: { adim: 3, surekli: true, birak: 0.16, vib: [5.1, 13], f: (f, sr, r) => surekli(f, sr, r, { sn: 2.6, atak: 0.075, genlik: (n) => [0, 1, 0.62, 0.42, 0.13, 0.09, 0.05, 0.025, 0.012][n] || 0, atakGenlik: (n) => [0, 0.55, 1.05, 0.5, 0.25, 0.1][n] || 0, atakSn: 0.07, dalgali: 0.07, nefes: (q) => [[q, 6, 0.55], [q * 2, 6, 0.4], [q * 3.05, 5, 0.25], [Math.max(2300, q * 4), 0.7, 0.24]], hedef: 0.115 }) },
  kemence: { adim: 3, surekli: true, birak: 0.07, vib: [6.2, 11], f: (f, sr, r) => surekli(f, sr, r, { sn: 2, atak: 0.028, ust: 8500, genlik: (n, h) => n ** -0.72 * govde(h, [[480, 160, 0.9], [980, 260, 1], [1750, 420, 0.75], [3100, 700, 0.4]], 0.12) / (1 + (h / 5200) ** 4), sesler: [{ faz: 0, vib: 4, vibHz: 4.6 }], dalgali: 0.09, nefes: () => [[2600, 0.8, 0.09], [900, 1, 0.05]], hedef: 0.15 }) },
  klarnet: { adim: 3, surekli: true, birak: 0.07, vib: [5.6, 15], f: (f, sr, r) => surekli(f, sr, r, { sn: 2, atak: 0.035, ust: 7000, genlik: (n, h) => (n % 2 ? 1 : n < 6 ? 0.1 : 0.4) * n ** -0.85 / (1 + (h / 2600) ** 3), atakGenlik: (n) => (n % 2 ? n ** -1.7 : 0), atakSn: 0.06, dalgali: 0.05, nefes: () => [[1900, 0.7, 0.05]] }) },
  islik: { adim: 4, surekli: true, birak: 0.08, vib: [5.8, 22], f: (f, sr, r) => surekli(f, sr, r, { sn: 2, atak: 0.05, genlik: (n) => [0, 1, 0.07, 0.02][n] || 0, nefes: (q) => [[q, 8, 0.4]], dalgali: 0.05, hedef: 0.13 }) },
  akordeon: { adim: 3, surekli: true, birak: 0.06, f: (f, sr, r) => surekli(f, sr, r, { sn: 2.4, atak: 0.03, ust: 7000, genlik: (n, h) => n ** -0.7 / (1 + (h / 2300) ** 2), sesler: [{ faz: 0 }, { faz: 0.3, kay: 9, g: 0.8 }, { faz: 0.1, kat: 0.5, g: 0.35 }], dalgali: 0.04 }) },
  org: { adim: 3, surekli: true, birak: 0.04, f: (f, sr, r) => surekli(f, sr, r, { sn: 2, atak: 0.008, atakSn: 0.02, ust: 6000, genlik: (n) => ({ 1: 1, 2: 0.7, 3: 0.55, 4: 0.5, 5: 0.12, 6: 0.3, 8: 0.35, 10: 0.08, 12: 0.12 })[n] || 0, sesler: [{ faz: 0, vib: 12, vibHz: 6.4 }] }) },
  boru: { adim: 3, surekli: true, birak: 0.14, f: (f, sr, r) => surekli(f, sr, r, { sn: 2.6, atak: 0.045, atakSn: 0.13, stereo: true, ust: 7000, genlik: (n, h) => n ** -0.55 / (1 + (h / 1500) ** 2.4), atakGenlik: (n, h) => n ** -1.2 / (1 + (h / 700) ** 2), sesler: [{ cent: 0, pan: 0, vib: 5, vibHz: 4.7 }, { cent: -5, pan: -0.5, vib: 5, vibHz: 5.2 }, { cent: 6, pan: 0.5, vib: 6, vibHz: 4.3 }], hedef: 0.15 }) },
  yayli: { adim: 4, surekli: true, birak: 0.55, f: (f, sr, r) => surekli(f, sr, r, { sn: 4.4, atak: 0.34, atakSn: 0.01, stereo: true, ust: 7000, genlik: (n, h) => n ** -0.95 * govde(h, [[420, 220, 0.8], [1100, 500, 0.5], [2600, 900, 0.35]], 0.25) / (1 + (h / 4200) ** 3), sesler: [-9, 5, -3, 9, 0, -6, 7].map((c, i) => ({ cent: c, vib: 9 + i, vibHz: 4.4 + i * 0.27 })), dalgali: 0.05, hedef: 0.13 }) },
  staka: { adim: 3, birak: 0.09, f: (f, sr, r) => { // kısa yay
    const n = 0.75 * sr, { cev, L } = donguBoyu(f, sr, 1.5), tb = tablo(f, sr, (k, h) => k ** -0.75 * govde(h, [[380, 200, 0.9], [1000, 400, 0.6], [2700, 800, 0.4]], 0.2) / (1 + (h / 4500) ** 3), 8000), ks = [yeni(n), yeni(n)];
    [-8, 6, -2, 9].forEach((c, i) => { const y = oku(yeni(n), tb, Math.round(cev * 2 ** (c / 1200)), L, { faz: r(), sr }); ekle(ks[i % 2], y, 1); ekle(ks[1 - (i % 2)], y, 0.45); });
    for (const k of ks) { ekle(k, tikirti(n, sr, r, 2400, 0.8, 0.02), 0.5); zarf(k, (t) => (1 - us(t, 0.007)) * (0.75 * us(t, 0.11) + 0.25 * us(t, 0.3)), sr); uclar(k, sr, 0.001, 0.1); }
    return { k: esitle(ks, sr, 0.17), dongu: null };
  } },
  koro: { adim: 4, surekli: true, birak: 0.7, f: (f, sr, r) => surekli(f, sr, r, { sn: 4.6, atak: 0.4, atakSn: 0.01, stereo: true, ust: 5200, genlik: (n, h) => n ** -0.8 * govde(h, f < 230 ? [[480, 110, 1], [860, 130, 0.7], [2500, 280, 0.22], [3100, 300, 0.12]] : [[640, 130, 1], [1080, 150, 0.6], [2700, 300, 0.2], [3500, 350, 0.1]], 0.05), sesler: [-13, 7, -5, 12, 0, -9, 4, 15].map((c, i) => ({ cent: c, vib: 14 + (i % 3) * 5, vibHz: 4.5 + i * 0.21 })), dalgali: 0.07, nefes: () => [[2600, 0.7, 0.05]], hedef: 0.13 }) },
  // ---- synth ----
  pad: { adim: 4, surekli: true, birak: 0.9, f: (f, sr, r) => surekli(f, sr, r, { sn: 5, atak: 0.55, atakSn: 0.01, stereo: true, ust: 4200, genlik: (n, h) => n ** -1.05 / (1 + (h / 950) ** 2), sesler: [-11, 6, 0, -5, 12].map((c, i) => ({ cent: c, vib: 5, vibHz: 0.4 + i * 0.2 })), dalgali: 0.06, hedef: 0.12 }) },
  hava: { adim: 4, surekli: true, birak: 1.4, f: (f, sr, r) => surekli(f, sr, r, { sn: 6, atak: 1.1, atakSn: 0.01, stereo: true, ust: 6000, genlik: (n) => [0, 1, 0.5, 0.16, 0.2, 0.03, 0.06, 0, 0.05][n] || 0, sesler: [{ cent: -4 }, { cent: 4 }, { cent: 0, kat: 2, g: 0.2, vib: 6, vibHz: 0.5 }], dalgali: 0.16, nefes: (q) => [[q * 2, 9, 0.35], [q * 4, 7, 0.18]], hedef: 0.11 }) },
  uclu: { adim: 3, surekli: true, birak: 0.12, vib: [5.4, 12], f: (f, sr, r) => surekli(f, sr, r, { sn: 3, atak: 0.018, atakSn: 0.02, stereo: true, ust: 8500, genlik: (n, h) => (n % 2 ? 1 : 0.72) / n / (1 + (h / 4200) ** 2), sesler: [{ cent: -8, pan: -0.45 }, { cent: 0, pan: 0 }, { cent: 8, pan: 0.45 }], hedef: 0.14 }) },
  tus: { adim: 4, birak: 0.25, f: (f, sr) => { const l = []; for (let k = 1; k * f < 9000 && k < 40; k++) l.push([k * f * 0.9985, 0.6 / k, 1.5 / (1 + 0.42 * k)], [k * f * 1.0015, 0.6 / k, 1.4 / (1 + 0.42 * k)]); return vur(zarf(modlar(1.5 * sr, sr, l), (t) => 1 - us(t, 0.0015), sr), sr, 0.15, 0.3); } },
  bas: { adim: 4, birak: 0.09, f: (f, sr, r) => { const l = []; for (let k = 1; k <= 14; k++) l.push([k * f * (1 + 0.00012 * k * k), Math.abs(Math.sin(k * 0.62)) * k ** -0.9 * Math.exp((-k * f) / 900), 3.2 / (1 + 0.45 * (k - 1)), 0]); const x = modlar(2.6 * sr, sr, l); ekle(x, tikirti(0.03 * sr, sr, r, 900, 1, 0.006), 0.22); return vur(zarf(x, (t) => 1 - us(t, 0.0035), sr), sr, 0.165, 0.3); } },
  synbas: { adim: 4, surekli: true, birak: 0.05, f: (f, sr, r) => surekli(f, sr, r, { sn: 2, atak: 0.006, atakSn: 0.05, ust: 3200, genlik: (n, h) => (n === 1 ? 1.25 : 1) / n / (1 + (h / 620) ** 2), atakGenlik: (n, h) => 1 / n / (1 + (h / 1900) ** 2), sesler: [{ faz: 0 }, { faz: 0, cent: 6, g: 0.4 }], hedef: 0.2 }) },
  derin: { adim: 5, surekli: true, birak: 0.4, f: (f, sr, r) => surekli(f, sr, r, { sn: 3, atak: 0.12, atakSn: 0.01, genlik: (n) => [0, 1, 0.34, 0.16, 0.06, 0.03][n] || 0, sesler: [{ faz: 0 }, { faz: 0.2, kay: 1, g: 0.5 }], hedef: 0.2 }) },
  // ---- vurmalılar (perde yok) ----
  davul: V((sr, r) => { const x = perdeDus(1.1, sr, 104, 62, 0.045, 0.26); ekle(x, tikirti(0.1 * sr, sr, r, 380, 0.9, 0.018), 1.1); ekle(x, modlar(0.6 * sr, sr, [[104, 0.25, 0.5], [147, 0.12, 0.3]])); return doyur(x, 1.6); }, 0.2),
  cubuk: V((sr, r) => { const x = tikirti(0.22 * sr, sr, r, 2100, 0.7, 0.028); ekle(x, modlar(0.22 * sr, sr, [[310, 0.5, 0.12], [520, 0.3, 0.08]])); return x; }, 0.11),
  bendir: V((sr, r) => { const x = perdeDus(0.9, sr, 118, 84, 0.03, 0.22); ekle(x, modlar(0.8 * sr, sr, [[134, 0.3, 0.5], [181, 0.16, 0.35]])); const z = suz(gurultu(0.9 * sr, r), 'bant', 1300, sr, { q: 0.8 }); zarf(z, (t) => us(t, 0.16) * (0.5 + 0.5 * Math.sin(TAU * 84 * t)), sr); return ekle(x, z, 0.3); }, 0.2),
  bendirtek: V((sr, r) => { const x = modlar(0.35 * sr, sr, [[390, 0.5, 0.14], [610, 0.35, 0.1], [930, 0.22, 0.07]]); return ekle(x, tikirti(0.2 * sr, sr, r, 1700, 0.8, 0.022), 1.4); }, 0.11),
  dum: V((sr, r) => { const x = perdeDus(0.5, sr, 150, 104, 0.02, 0.13); return ekle(x, tikirti(0.05 * sr, sr, r, 700, 0.9, 0.008), 1.1); }, 0.2),
  tek: V((sr, r) => { const x = modlar(0.3 * sr, sr, [[840, 0.6, 0.13], [1320, 0.45, 0.1], [2180, 0.3, 0.06], [3300, 0.14, 0.04]]); return ekle(x, tikirti(0.12 * sr, sr, r, 3600, 0.7, 0.012), 1.3); }, 0.11),
  ka: V((sr, r) => { const x = modlar(0.2 * sr, sr, [[720, 0.4, 0.07], [1180, 0.35, 0.05]]); return ekle(x, tikirti(0.1 * sr, sr, r, 2500, 0.7, 0.01), 1.3); }, 0.08),
  zil: V((sr) => modlar(1.6 * sr, sr, [[2960, 0.5, 1.5], [2975, 0.4, 1.3], [5130, 0.25, 0.9], [7420, 0.16, 0.5], [8890, 0.1, 0.3]]), 0.1),
  mars: V((sr, r) => zarf(suz(suz(gurultu(0.12 * sr, r), 'yuksek', 5200, sr), 'alcak', 11000, sr), (t) => Math.min(1, t / 0.012) * us(t, 0.025), sr), 0.09), // marakas
  tef: V((sr, r) => { const x = zarf(suz(gurultu(0.35 * sr, r), 'yuksek', 6000, sr), (t) => us(t, 0.06), sr); return ekle(x, modlar(0.35 * sr, sr, [[6100, 0.12, 0.25], [7350, 0.1, 0.2], [8800, 0.08, 0.2]])); }, 0.12),
  kick: V((sr, r) => doyur(ekle(perdeDus(0.42, sr, 175, 55, 0.026, 0.135), tikirti(0.02 * sr, sr, r, 2600, 0.7, 0.003), 0.6), 1.8), 0.21),
  yumkick: V((sr) => suz(perdeDus(0.4, sr, 110, 52, 0.03, 0.13), 'alcak', 500, sr), 0.22),
  trampet: V((sr, r) => { const x = modlar(0.35 * sr, sr, [[186, 0.8, 0.16], [331, 0.45, 0.11]]); return ekle(x, zarf(suz(suz(gurultu(0.35 * sr, r), 'yuksek', 1100, sr), 'alcak', 8500, sr), (t) => us(t, 0.055), sr), 0.62); }, 0.15),
  kapali: V((sr, r) => { // 80'ler: kapılı yankılı trampet
    const x = modlar(0.5 * sr, sr, [[178, 0.9, 0.2], [270, 0.3, 0.14]]); const z = suz(suz(gurultu(0.5 * sr, r), 'yuksek', 700, sr), 'alcak', 6500, sr); zarf(z, (t) => (0.6 * us(t, 0.05) + 0.4 * us(t, 0.4)) * (t < 0.2 ? 1 : us(t - 0.2, 0.025)), sr); return ekle(x, z, 0.7);
  }, 0.16),
  firca: V((sr, r) => zarf(suz(suz(gurultu(0.3 * sr, r), 'yuksek', 1800, sr), 'alcak', 7000, sr), (t) => Math.min(1, t / 0.008) * us(t, 0.06), sr), 0.08),
  alkis: V((sr, r) => zarf(suz(gurultu(0.35 * sr, r), 'bant', 1500, sr, { q: 0.9 }), (t) => (t < 0.03 ? us(t % 0.01, 0.004) : us(t - 0.03, 0.06)), sr), 0.12),
  hat: V((sr, r) => zarf(suz(gurultu(0.09 * sr, r), 'yuksek', 7000, sr), (t) => us(t, 0.018), sr), 0.065),
  acikhat: V((sr, r) => zarf(suz(gurultu(0.45 * sr, r), 'yuksek', 6500, sr), (t) => us(t, 0.11), sr), 0.055),
  zilvur: V((sr, r) => { const x = zarf(suz(gurultu(2.6 * sr, r), 'yuksek', 3000, sr), (t) => 0.4 * us(t, 0.08) + 0.6 * us(t, 0.65), sr); return ekle(suz(x, 'alcak', 11000, sr), modlar(2.6 * sr, sr, [[3130, 0.05, 1.8], [4210, 0.05, 1.5], [5870, 0.04, 1.2]])); }, 0.09, 0.8),
  zilkabar: V((sr, r) => zarf(suz(suz(gurultu(2.2 * sr, r), 'yuksek', 2600, sr), 'alcak', 10000, sr), (t) => (t < 1.9 ? (t / 1.9) ** 2.6 : us(t - 1.9, 0.09)), sr), 0.09, 0.15),
  tom: V((sr, r) => ekle(perdeDus(0.7, sr, 150, 92, 0.05, 0.2), tikirti(0.04 * sr, sr, r, 900, 0.8, 0.008), 0.6), 0.2),
  taiko: V((sr, r) => { const x = perdeDus(1.8, sr, 124, 72, 0.04, 0.34); ekle(x, tikirti(0.3 * sr, sr, r, 240, 0.8, 0.05), 1.4); ekle(x, modlar(1.2 * sr, sr, [[113, 0.3, 0.8], [168, 0.2, 0.45]])); return doyur(x, 1.7); }, 0.18, 0.5),
  demir: V((sr, r) => { const x = modlar(1.1 * sr, sr, [[412, 0.4, 0.5], [667, 0.35, 0.7], [1108, 0.3, 0.45], [1893, 0.2, 0.3], [2750, 0.1, 0.2]]); return ekle(x, tikirti(0.1 * sr, sr, r, 1500, 0.7, 0.012), 1); }, 0.1),
  nabiz: V((sr) => suz(perdeDus(0.6, sr, 72, 44, 0.05, 0.14), 'alcak', 260, sr), 0.2),
  gurle: V((sr, r) => { const x = perdeDus(3.2, sr, 62, 33, 0.3, 0.9); ekle(x, zarf(suz(gurultu(3.2 * sr, r), 'alcak', 190, sr), (t) => us(t, 0.7), sr), 1.6); return x; }, 0.22, 1),
};
function V(fn, hedef, cik = 0.03) { return { vurmali: true, f: (_f, sr, r) => vur(fn(sr, r), sr, hedef, cik) }; }
function perdeDus(sn, sr, f0, f1, hiz, sonum) {
  const x = yeni(sn * sr); let faz = 0;
  for (let i = 0; i < x.length; i++) { const t = i / sr; faz += (TAU * (f1 + (f0 - f1) * us(t, hiz))) / sr; x[i] = Math.sin(faz) * us(t, sonum) * (1 - us(t, 0.0012)); }
  return x;
}
export const calgiUret = (ad, f, sr, tohum = 1) => CALGI[ad].f(f, sr, rast(tohum + Math.round(f * 7)));
void carp; void db;
