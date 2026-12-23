// Robotların aklı, KALE, taretler, hasar ve gerilim yönetmeni. Yalnız host'ta çalışır.
import { DUSMAN, YETENEK, KALE_EVRE, OYUNCU } from './veri.js';
import { gorus, isinDunya } from './fizik.js';
import { kis } from '../../cekirdek/geo.js';

const y2 = (x) => Math.round(x * 100) / 100, yp = (p) => [y2(p[0]), y2(p[1]), y2(p[2])];
// Hareketin önüne nişan: ustalaşan ikiliye daha isabetli
const onune = (sim, k, T, p, hiz) => { const f = Math.random() * 0.75 * kat(sim) * (Math.hypot(T[0] - p[0], T[2] - p[2]) / hiz), v = sim.oh[k].hz; return [T[0] + v[0] * f, T[1], T[2] + v[1] * f]; };
const uz = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), uz3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const yaw = (a, b) => Math.atan2(-(b[0] - a[0]), -(b[2] - a[2]));
const donme = (a, h, en) => { const f = Math.atan2(Math.sin(h - a), Math.cos(h - a)); return a + kis(f, -en, en); };
const YER = [1, 0, 1, 0], TIRTIL = [1, 1, 1, 0];

// ---- Gerilim yönetmeni: zorlanan ikiliye soluk aldırır, iyi gidene biraz daha verir ----
export const kat = (sim) => kis(sim.yon.zor * (1 - 0.38 * Math.min(1, sim.yon.stres)), 0.45, 1.4);
export const hasarKat = (sim) => kis(0.5 + 0.5 * kat(sim), 0.7, 1.25);
export function yonetmen(sim, dt) {
  const y = sim.yon; y.stres = Math.max(0, y.stres - dt * 0.05); let en = 1; for (const k of [0, 1]) { const v = sim.ov(k); en = Math.min(en, (v.can + v.zir * 0.6) / (OYUNCU.can + v.zm * 0.6)); }
  if (en < 0.35) y.stres = Math.min(1.6, y.stres + dt * 0.12);
}

// ---- doğurma ----
export function dogur(sim, tur, p, ek = {}) {
  const D = DUSMAN[tur], q = [...p]; if (D.ucar && !ek.tam) q[1] += 3;
  const can = Math.round(D.can * (D.buyuk ? 0.75 + 0.25 * kat(sim) : 1)), a = yaw(q, sim.oy[0].p);
  const e = sim.ekle({ t: 'dusman', tur, p: yp(q), a: y2(a), can, mak: can, kal: D.kal || 0, d: 'cik', h: 0, ...(ek.veri || {}) });
  sim.beyin.set(e.id, { p: q, a, d: 'cik', sn: 0.9, bek: 0.8 + Math.random() * 1.5, yayT: Math.random() * 0.1, hedefT: 0, faz: Math.random() * 6.28, hasT: 0, has: 0, vuran: [-9, -9], gorT: sim.t, ...(ek.beyin || {}) });
  sim.yay('dogdu', { id: e.id, tur, p: e.p }); return e;
}
export function sayDusman(sim) { let n = 0; for (const v of sim.v.values()) if (v.t === 'dusman' && v.can > 0 && v.tur !== 'kale') n++; return n; }
export function hepsiniKapat(sim, sebep = 'kapandi') { for (const e of [...sim.v.values()]) if (e.t === 'dusman' && e.tur !== 'kale') oldur(sim, e, null, 'govde', sebep); }

// ---- hasar ----
export const bolgeAcik = (e, b) => (b === 'zayif' ? !DUSMAN[e.tur].zirhli || !!e.acik?.includes('zayif') : !!e.acik?.includes(b));
export function sersemlet(sim, e, sn) {
  const b = sim.beyin.get(e.id); if (!b || e.kub || e.d === 'diz') return; if (e.tur === 'kale') sn *= 0.35; else if (e.tur === 'dev') sn *= 0.5;
  if (b.d === 'sersem' && b.sn > sn) return; durum(sim, e, b, 'sersem', sn); if (e.tur === 'dev') sim.degis(e, { acik: ['zayif'] });
}
export function hasarVer(sim, e, bolge, h, kim) {
  const b = sim.beyin.get(e.id); if (!b || e.can <= 0 || !(h > 0) || e.kub || e.d === 'diz') return;
  if (kim !== null) { b.vuran[kim] = sim.t; if (sim.t - b.vuran[1 - kim] < 1.2) { h *= 1.2; if (!b.capraz) { b.capraz = true; sim.yay('capraz', { id: e.id, p: e.p }); } } if (sim.t - sim.takH > 1) { sim.takH = sim.t; sim.ilerle(); } }
  b.has += h; b.hasT = sim.t;
  if (bolge === 'kalkan') { const k = Math.max(0, e.kal - h); sim.degis(e, { kal: Math.round(k) }); if (k <= 0.5) { sim.degis(e, { kal: 0 }); b.kalT = sim.t + 10; sim.yay('kalkanKirildi', { id: e.id, p: e.p }); sersemlet(sim, e, 3); } return; }
  if (e.tur === 'kale' && b.evre === 1) { if (bolge !== 'sol' && bolge !== 'sag') return; if (e[bolge] <= 0) return; const c = Math.max(0, Math.round(e[bolge] - h)); sim.degis(e, { [bolge]: c }); if (!c) { sim.degis(e, { acik: e.acik.filter((q) => q !== bolge) }); sim.yay('parcaKoptu', { id: e.id, bolge, p: e.p }); durum(sim, e, b, 'sersem', 1.6); } return; }
  const c = e.can - h; sim.degis(e, { can: Math.max(0, Math.round(c)) });
  if (c <= 0) oldur(sim, e, kim, bolge);
}
export function oldur(sim, e, kim, bolge, sebep) {
  const b = sim.beyin.get(e.id); if (!b) return;
  if (e.tur === 'kale') { b.evreBitti = true; sim.degis(e, { can: 0, acik: [] }); return; }
  const zayif = bolge === 'zayif' && kim !== null; sim.yay('dusmanOldu', { id: e.id, tur: e.tur, p: yp(b.p), a: y2(b.a), kim, zayif, sebep: sebep || 'vuruldu' });
  sim.beyin.delete(e.id); sim.sil(e.id); sim.bolumOldur++; if (!sebep || sebep === 'kapandi') sim.parcaVer(sebep ? Math.ceil(DUSMAN[e.tur].parca / 2) : DUSMAN[e.tur].parca);
  if (sebep) return; sim.ilerle();
  if (zayif && ++sim.say.nokta >= 40) sim.basarimVer('ist_nokta'); if (b.capraz && ++sim.say.capraz >= 30) sim.basarimVer('ist_capraz');
  // sağlık paketi: ikiliden biri zordaysa daha sık
  const az = Math.min(sim.ov(0).can, sim.ov(1).can), olas = az < 35 ? 0.45 : az < 65 ? 0.22 : 0.04; let var_ = 0; for (const v of sim.v.values()) if (v.t === 'esya') var_++;
  if (var_ < 3 && Math.random() < olas) { const n = sim.agAl().dugum(b.p, 3); if (n >= 0) sim.ekle({ t: 'esya', tur: 'can', p: yp(sim._ag.dug[n]), bit: y2(sim.t + 30) }); }
}
export function patlat(sim, tur, p, kim) {
  const bomba = tur === 'bomba', r = bomba ? YETENEK.bomba.r : 3.4; sim.yay('patlama', { tur, p: yp(p), r, kim });
  for (const e of [...sim.v.values()]) {
    if (e.t !== 'dusman') continue; const b = sim.beyin.get(e.id), D = DUSMAN[e.tur], c = [b.p[0], b.p[1] + (D.ucar ? 0 : D.boy * 0.5), b.p[2]], m = Math.max(0, uz3(p, c) - D.yaricap); if (m > r) continue;
    const u = [p[0], p[1] + 0.3, p[2]]; if (m > 1.2 && !sim.gorusVar(u, c)) continue;
    if (bomba) { if (e.kal) { sim.degis(e, { kal: 0 }); b.kalT = sim.t + 12; } hasarVer(sim, e, 'govde', YETENEK.bomba.hasar, kim); if (sim.v.has(e.id)) sersemlet(sim, e, YETENEK.bomba.sersem * (sim.gel(kim).ozel ? 2 : 1)); }
    else { const h = 70 * (1 - (m / r) * 0.6); if (e.kal > 0) hasarVer(sim, e, 'kalkan', h * 1.6, kim); let bolge = 'govde', k = 1; if (e.tur === 'kale') { const l = (e.acik || []).map((q) => ({ q, m: uz3(p, parcaYeri(e, b, q)) })).sort((x, y) => x.m - y.m)[0]; if (l && l.m < 3.4) bolge = l.q; else k = D.zirhli; } else if (D.zirhli) { if (e.acik?.includes('zayif')) k = 1.2; else k = D.zirhli; } hasarVer(sim, e, bolge, h * k, kim); }
  }
}
const parcaYeri = (e, b, q) => { const k = DUSMAN.kale.kure.find((x) => x.b === q).p, c = Math.cos(b.a), s = Math.sin(b.a); return [b.p[0] + k[0] * c + k[2] * s, b.p[1] + k[1], b.p[2] - k[0] * s + k[2] * c]; };

// Bütün saldırılar bir "tehlike" olarak iki ekrana gider; isabeti oyuncunun kendi ekranı belirler.
export function tehlike(sim, h) { h.id = 'h' + ++sim.sira; h.h = Math.round(h.h); if (h.p) h.p = yp(h.p); if (h.v) { h.v = yp(h.v); h.hz = y2(Math.hypot(...h.v)); } sim.tehKayit.set(h.id, { h: h.h, tur: h.tur, vuran: [false, false], t: (h.sn || 0) + (h.omur || 0) + (h.sure || 0) + 2.5 }); sim.yay('tehlike', h); return h; }
function mermiAt(sim, e, p, q, hiz, h, sac = 0) { const d = [0, 1, 2].map((i) => q[i] - p[i] + (Math.random() - 0.5) * sac), u = Math.hypot(...d); tehlike(sim, { tur: 'mermi', kim: e.id, p, v: d.map((x) => (x / u) * hiz), r: 0.16, h, omur: 45 / hiz }); }

// ---- ortak yardımcılar ----
function durum(sim, e, b, d, sn = 0) { b.d = d; b.sn = sn; b.ilk = true; if (e.d !== d) sim.degis(e, { d }); }
const gozu = (e, b) => [b.p[0], b.p[1] + (DUSMAN[e.tur].ucar ? 0 : DUSMAN[e.tur].boy * 0.85), b.p[2]];
const govdesi = (sim, k) => { const o = sim.oy[k]; return [o.p[0], o.p[1] + (o.egil ? 0.7 : 1), o.p[2]]; };
function hedefSec(sim, e, b) {
  let iyi = -1, m = 1e9; for (const k of [0, 1]) { if (sim.ov(k).yer) continue; const o = sim.oy[k]; let u = uz3(o.p, b.p); if (o.bag || (o.et && !String(o.et).startsWith('o'))) u *= 0.8; if (k === e.h) u *= 0.8; if (u < m) { m = u; iyi = k; } }
  if (iyi >= 0 && iyi !== e.h && e.tur !== 'kale') sim.degis(e, { h: iyi }); return iyi;
}
function yuru(sim, e, b, hiz, dt, k, izin = YER, genis = 0) { // oyuncu k'ye doğru ağ üzerinde
  const ag = sim._ag, al = sim.alan[k]; if (!al) return false; if (b.gec > 0) { b.gec -= dt; }
  if (!b.yol || b.yolT <= 0) { b.yolT = 0.25; const n = ag.dugum(b.p, 2); if (n < 0) return false; const s = ag.sonraki(n, al, izin, genis ? 3 : 6); b.yol = s; if (!s) return false; }
  b.yolT -= dt; return kay(sim, e, b, b.yol.p, hiz, dt);
}
function kay(sim, e, b, q, hiz, dt) { // noktaya doğru adım; yükseklik yumuşak
  const x = q[0] - b.p[0], z = q[2] - b.p[2], u = Math.hypot(x, z); if (u > 0.05) { const s = Math.min(u, hiz * dt); b.p[0] += (x / u) * s; b.p[2] += (z / u) * s; b.yon = Math.atan2(-x, -z); }
  yereOtur(sim, b, dt); return u < 0.35;
}
function yereOtur(sim, b, dt) { // bastığı düğümün yüksekliğine in/çık
  if (b.asn) { b.p[1] = sim.asansorY(b.asn); return; } const ag = sim._ag, i = Math.floor(b.p[0] - ag.x0), j = Math.floor(b.p[2] - ag.z0), l = ag.hucre[j * ag.nx + i]; let h = null, m = 1.6; if (l) for (const n of l) { const f = ag.dug[n][1] - b.p[1]; if (f < 1.6 && f > -8 && (h === null || Math.abs(f) < m)) { m = Math.abs(f); h = ag.dug[n][1]; } }
  if (h !== null) { const f = h - b.p[1]; b.p[1] += kis(f, -9 * dt, 7 * dt); }
}
function ayir(sim, dt) { // iç içe geçmesinler, oyuncunun içine girmesinler
  const l = [...sim.beyin]; for (let i = 0; i < l.length; i++) { const a = l[i][1], A = sim.v.get(l[i][0]); if (!A) continue; const ra = DUSMAN[A.tur].yaricap;
    for (let j = i + 1; j < l.length; j++) { const c = l[j][1], C = sim.v.get(l[j][0]); if (!C || Math.abs(a.p[1] - c.p[1]) > 1.5) continue; const r = ra + DUSMAN[C.tur].yaricap + 0.15, x = c.p[0] - a.p[0], z = c.p[2] - a.p[2], u = Math.hypot(x, z); if (u < r) { const f = Math.min(0.5, (r - u) * dt * 5), nx = u > 0.01 ? x / u : 1, nz = u > 0.01 ? z / u : 0; it(sim, a, -nx * f, -nz * f, A); it(sim, c, nx * f, nz * f, C); } }
    if (!DUSMAN[A.tur].ucar && A.tur !== 'kale') for (const k of [0, 1]) { const o = sim.oy[k].p, x = a.p[0] - o[0], z = a.p[2] - o[2], u = Math.hypot(x, z), r = ra + 0.4; if (u < r && u > 0.01 && Math.abs(o[1] - a.p[1]) < 1.5) it(sim, a, (x / u) * (r - u) * 0.3, (z / u) * (r - u) * 0.3, A); } }
}
function it(sim, b, x, z, e) { if (DUSMAN[e.tur].buyuk) return; const q = [b.p[0] + x, b.p[1], b.p[2] + z]; if (b.asn) { b.p = asnSik(sim, q); return; } if (DUSMAN[e.tur].ucar) { if (sim.gorusVar(b.p, [q[0] + x * 8, q[1], q[2] + z * 8])) { b.p = q; } return; } const n = sim._ag.dugum(q, 0); if (n >= 0 && Math.abs(sim._ag.dug[n][1] - q[1]) < 0.9 && !sim._ag.kapali[n]) b.p = q; }
function asnSik(sim, q) { const h = sim.harita.asansorler[0]; q[0] = kis(q[0], h.x0 + 0.5, h.x1 - 0.5); q[2] = kis(q[2], h.z0 + 0.5, h.z1 - 0.5); for (const s of h.siper) if (q[0] > s[0] - 0.4 && q[0] < s[3] + 0.4 && q[2] > s[2] - 0.4 && q[2] < s[5] + 0.4) { const l = [[q[0] - s[0] + 0.4, 0, -1], [s[3] + 0.4 - q[0], 0, 1], [q[2] - s[2] + 0.4, 2, -1], [s[5] + 0.4 - q[2], 2, 1]].sort((a, b) => a[0] - b[0])[0]; q[l[1]] += l[0] * l[2]; } return q; }
const SALDIRI = new Set(['cok', 'nisan', 'ates', 'kilit', 'vur', 'atla']);
function hakVar(sim) { let n = 0; for (const b of sim.beyin.values()) if (SALDIRI.has(b.d)) n++; return n < Math.round(2 + kat(sim) * 2.4); } // aynı anda saldıran sayısı sınırlı

// ---- davranışlar ----
const AKIL = {
  surunen(sim, e, b, dt, D) {
    const k = hedefSec(sim, e, b); if (k < 0) { durumTut(sim, e, b, 'bekle'); return; } const T = sim.oy[k].p, u = uz(T, b.p);
    if (b.d === 'cok') { b.a = donme(b.a, yaw(b.p, b.at), dt * 9); if ((b.sn -= dt) <= 0) { durum(sim, e, b, 'atla', 0.32); b.p0 = [...b.p]; } return; }
    if (b.d === 'atla') { b.sn -= dt; const f = kis(1 - b.sn / 0.32, 0, 1); b.p[0] = b.p0[0] + (b.at[0] - b.p0[0]) * f; b.p[2] = b.p0[2] + (b.at[2] - b.p0[2]) * f; const y0 = b.asn ? sim.asansorY(b.asn) : b.p0[1] + (b.at[1] - b.p0[1]) * f; b.p[1] = y0 + Math.sin(f * Math.PI) * 0.9; if (b.sn <= 0) { b.p[1] = y0; durum(sim, e, b, 'dinlen', 1 + Math.random() * 0.4); } return; }
    if (b.d === 'dinlen') { if (!b.asn) yereOtur(sim, b, dt); if ((b.sn -= dt) <= 0) { durum(sim, e, b, 'gel'); b.bek = 0.5 + Math.random(); } return; }
    durumTut(sim, e, b, 'gel'); b.bek -= dt;
    if (u < 4.2 && Math.abs(T[1] - b.p[1]) < 1.6 && b.bek <= 0 && hakVar(sim) && sim.gorusVar(gozu(e, b), govdesi(sim, k))) {
      const m = Math.max(0, u - 0.55), q = [b.p[0] + ((T[0] - b.p[0]) / (u || 1)) * m, T[1], b.p[2] + ((T[2] - b.p[2]) / (u || 1)) * m]; b.at = b.asn ? asnSik(sim, q) : q; durum(sim, e, b, 'cok', 0.58);
      tehlike(sim, { tur: 'alan', sekil: 'sicra', kim: e.id, p: [T[0], T[1], T[2]], r: 1.05, sn: 0.88, h: D.hasar, itme: 2 }); return;
    }
    if (u < 1.5) { b.a = donme(b.a, yaw(b.p, T), dt * 8); return; }
    if (b.asn) { const x = T[0] - b.p[0], z = T[2] - b.p[2]; b.p[0] += (x / u) * D.hiz * 0.7 * dt; b.p[2] += (z / u) * D.hiz * 0.7 * dt; asnSik(sim, b.p); b.p[1] = sim.asansorY(b.asn); b.yon = yaw(b.p, T); }
    else yuru(sim, e, b, D.hiz * (0.85 + 0.15 * kat(sim)) * (u < 7 && b.bek > 0 ? 0.55 : 1), dt, k, TIRTIL);
    b.a = donme(b.a, b.yon ?? b.a, dt * 9);
  },
  ucan(sim, e, b, dt, D) {
    const k = hedefSec(sim, e, b); b.faz += dt * 0.5; if (k < 0) return; const T = govdesi(sim, k), g = b.p, gor = sim.gorusVar(g, T); b.a = donme(b.a, yaw(g, T), dt * 5);
    if (!b.yer_ || b.yerT <= 0) { // hedefin çevresinde bir asılma noktası seç
      b.yerT = 1.6 + Math.random() * 1.6; for (let i = 0; i < 7; i++) { const a = b.faz + (Math.random() - 0.5) * 2.4, r = 6.5 + Math.random() * 4, q = [T[0] + Math.cos(a) * r, T[1] + 1.4 + Math.random() * 1.9, T[2] + Math.sin(a) * r]; if (sim.gorusVar([T[0], T[1] + 0.6, T[2]], q)) { b.yer_ = q; break; } b.yer_ = [T[0], T[1] + 2, T[2]]; } }
    b.yerT -= dt; b.bek -= dt;
    if (b.d === 'nisan') { if ((b.sn -= dt) <= 0) { b.at = 2; durum(sim, e, b, 'ates', 0); } return; }
    if (b.d === 'ates') { b.sn -= dt; if (b.sn <= 0) { mermiAt(sim, e, gozu(e, b), onune(sim, k, T, g, 14.5), 14.5, D.hasar, 1.1); b.sn = 0.24; if (--b.at <= 0) { durum(sim, e, b, 'gel'); b.bek = 1.9 + Math.random() * 1.4 - kat(sim) * 0.4; } } return; }
    durumTut(sim, e, b, 'gel');
    if (gor && b.bek <= 0 && uz(g, T) < 17 && hakVar(sim)) { durum(sim, e, b, 'nisan', 0.62); return; }
    let q = b.yer_; if (!sim.gorusVar(g, q)) { const s = !b.asn && sim.alan[k] && ((b.ucT = (b.ucT || 0) - dt) <= 0 || !b.uc) ? sim._ag.sonraki(sim._ag.dugum([g[0], T[1] - 1, g[2]], 3), sim.alan[k], YER, 3) : null; if (s) { b.uc = [s.p[0], s.p[1] + 1.8, s.p[2]]; b.ucT = 0.4; } if (b.uc) q = b.uc; } else b.uc = null;
    const d = [q[0] - g[0], q[1] - g[1], q[2] - g[2]], u = Math.hypot(...d); if (u > 0.2) { const h = Math.min(D.hiz, u * 2), v = (b.v ||= [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] += ((d[i] / u) * h - v[i]) * Math.min(1, dt * 3.5); const n = Math.hypot(...v); if (n > 0.05) { const w = isinDunya(g, v.map((x) => x / n), n * dt + 0.5, sim._tum); if (w) { const c = v[0] * w.n[0] + v[1] * w.n[1] + v[2] * w.n[2]; for (let i = 0; i < 3; i++) v[i] -= w.n[i] * c * 1.3; if (Math.random() < 0.05) b.yerT = 0; } else for (let i = 0; i < 3; i++) g[i] += v[i] * dt; } }
  },
  kalkanli(sim, e, b, dt, D) {
    if (e.kal <= 0 && sim.t > b.kalT) { sim.degis(e, { kal: Math.round(D.kal * 0.6) }); sim.yay('kalkanAcildi', { id: e.id, p: e.p }); }
    const k = hedefSec(sim, e, b); if (k < 0) { durumTut(sim, e, b, 'bekle'); return; } const T = govdesi(sim, k), u = uz(T, b.p), gor = sim.gorusVar(gozu(e, b), T); b.bek -= dt;
    if (b.d === 'nisan') { b.a = donme(b.a, yaw(b.p, T), dt * 0.9); if ((b.sn -= dt) <= 0) { b.at = 3; durum(sim, e, b, 'ates', 0); } return; }
    if (b.d === 'ates') { if ((b.sn -= dt) <= 0) { const c = Math.cos(b.a), s = Math.sin(b.a); mermiAt(sim, e, [b.p[0] + 0.55 * c - 0.9 * s, b.p[1] + 1.35, b.p[2] - 0.55 * s - 0.9 * c], onune(sim, k, T, b.p, 17), 17, D.hasar, 1); b.sn = 0.17; if (--b.at <= 0) { durum(sim, e, b, 'gel'); b.bek = 2.2 + Math.random(); } } return; }
    if (b.d === 'vur') { if ((b.sn -= dt) <= 0) { durum(sim, e, b, 'dinlen', 1.1); } return; } if (b.d === 'dinlen') { if ((b.sn -= dt) <= 0) durum(sim, e, b, 'gel'); return; }
    durumTut(sim, e, b, 'gel'); b.a = donme(b.a, gor ? yaw(b.p, T) : b.yon ?? b.a, dt * 1.7); // yavaş döner: arkası dolanılır
    if (gor && u < 2.7 && b.bek < 1.2 && hakVar(sim)) { const q = [b.p[0] - Math.sin(b.a) * 1.3, b.p[1], b.p[2] - Math.cos(b.a) * 1.3]; durum(sim, e, b, 'vur', 0.8); b.bek = 2; tehlike(sim, { tur: 'alan', sekil: 'kalkan', kim: e.id, p: q, r: 1.7, sn: 0.8, h: 17, itme: 7 }); return; }
    if (gor && u < 19 && b.bek <= 0 && Math.abs(Math.atan2(Math.sin(yaw(b.p, T) - b.a), Math.cos(yaw(b.p, T) - b.a))) < 0.4 && hakVar(sim)) { durum(sim, e, b, 'nisan', 0.75); return; }
    if (!gor || u > 6) yuru(sim, e, b, D.hiz, dt, k);
  },
  keskin(sim, e, b, dt, D) {
    const k = hedefSec(sim, e, b); if (k < 0) { durumTut(sim, e, b, 'bekle'); return; } const T = govdesi(sim, k), g = gozu(e, b);
    if (b.has > 40 && sim.t - b.hasT < 0.1 && b.d !== 'saklan') { b.has = 0; b.git = yerSec(sim, b, k, false); if (b.git) { durum(sim, e, b, 'saklan', 4); return; } } if (sim.t - b.hasT > 2) b.has = 0;
    if (b.d === 'nisan') { b.a = donme(b.a, yaw(b.p, T), dt * 6); b.nT = (b.nT || 0) - dt; if (b.nT <= 0) { b.nT = 0.1; sim.degis(e, { n: yp(T) }); }
      if (!sim.gorusVar(g, T)) { b.kor = (b.kor || 0) + dt; if (b.kor > 0.5) { b.kor = 0; durum(sim, e, b, 'gel'); b.bek = 0.6; } return; } b.kor = 0;
      if ((b.sn -= dt) <= 0) { const d = [T[0] - g[0], T[1] - g[1], T[2] - g[2]], u = Math.hypot(...d), w = isinDunya(g, d.map((x) => x / u), 70, sim._tum), m = w ? w.m : 70, q = yp([g[0] + (d[0] / u) * m, g[1] + (d[1] / u) * m, g[2] + (d[2] / u) * m]); sim.degis(e, { n: q }); durum(sim, e, b, 'kilit', 0.55); tehlike(sim, { tur: 'cizgi', kim: e.id, p: g, q, sn: 0.55, h: D.hasar }); } return; }
    if (b.d === 'kilit') { if ((b.sn -= dt) <= 0) { b.atis = (b.atis || 0) + 1; b.bek = 2.2 + Math.random() * 1.2; if (b.atis % 2 === 0) b.git = yerSec(sim, b, k, true); durum(sim, e, b, 'gel'); } return; }
    if (b.d === 'saklan' || b.git) { if (b.d !== 'saklan') durumTut(sim, e, b, 'gel'); b.sn -= dt; const v = nokYuru(sim, e, b, D.hiz * (b.d === 'saklan' ? 1.4 : 1), dt); if (v || (b.d === 'saklan' && b.sn <= 0)) { if (v && b.d === 'saklan' && b.sn > 0) { b.sn = Math.min(b.sn, 1.4); b.git = null; b.sak = true; return; } b.git = null; durum(sim, e, b, 'gel'); b.bek = 0.3; } b.a = donme(b.a, b.yon ?? b.a, dt * 8); return; }
    durumTut(sim, e, b, 'gel'); b.bek -= dt; b.a = donme(b.a, yaw(b.p, T), dt * 5);
    if (sim.gorusVar(g, T)) { if (b.bek <= 0 && hakVar(sim)) { sim.degis(e, { n: yp(T) }); durum(sim, e, b, 'nisan', 1.7 - 0.25 * kat(sim)); } } else if (b.bek <= 0) { b.git = yerSec(sim, b, k, true); b.bek = 1; if (!b.git) yuru(sim, e, b, D.hiz, dt, k); }
  },
  dev(sim, e, b, dt, D) {
    const k = hedefSec(sim, e, b); if (k < 0) { durumTut(sim, e, b, 'bekle'); return; } const T = sim.oy[k].p, u = uz(T, b.p), gor = sim.gorusVar(gozu(e, b), govdesi(sim, k)); b.bek -= dt;
    if (b.d === 'vur') { b.a = donme(b.a, yaw(b.p, T), dt * 1.2); if ((b.sn -= dt) <= 0) sogu(sim, e, b, 4.4); return; }
    if (b.d === 'roket') { if ((b.sn -= dt) <= 0) { roketler(sim, e, k, 4, D.hasar * 0.75); sogu(sim, e, b, 3.6); } return; }
    if (b.d === 'sogu') { if ((b.sn -= dt) <= 0) { sim.degis(e, { acik: [] }); durum(sim, e, b, 'gel'); b.bek = 1.6 + Math.random(); } return; }
    durumTut(sim, e, b, 'gel'); b.a = donme(b.a, gor && u < 9 ? yaw(b.p, T) : b.yon ?? b.a, dt * 1.6);
    if (b.bek <= 0 && u < 5.2) { durum(sim, e, b, 'vur', 1.25); tehlike(sim, { tur: 'alan', sekil: 'dalga', kim: e.id, p: b.p, r: 6, sn: 1.25, h: D.hasar, yerde: true, itme: 7 }); return; }
    if (b.bek <= -1.5 && gor && u < 30) { durum(sim, e, b, 'roket', 0.9); return; }
    if (u > 3.4) yuru(sim, e, b, D.hiz, dt, k, YER, 1);
  },
  kale(sim, e, b, dt, D) {
    if (e.d === 'diz' || b.evreBitti) return; if (e.kub) { b.a += dt * 0.2; durumTut(sim, e, b, 'kalkanda'); return; }
    let k = b.hedef ?? 0; b.hedefT -= dt; if (sim.ov(k).yer || b.hedefT <= 0) { const ob = 1 - k; if (!sim.ov(ob).yer && (b.hedefT <= 0 || sim.ov(k).yer)) k = ob; b.hedefT = b.evre === 3 ? 9 : 6; b.hedef = k; if (e.h !== k || b.ilkH) { b.ilkH = false; sim.degis(e, { h: k }); sim.yay('kaleHedef', { kim: k }); } }
    const T = sim.oy[k].p, u = uz(T, b.p), y = yaw(b.p, T); b.bek -= dt;
    if (b.d === 'acik' || b.d === 'dinlen') { if ((b.sn -= dt) <= 0) { if (b.evre === 2) sim.degis(e, { acik: [] }); durum(sim, e, b, 'gel'); b.bek = 0.7; } return; }
    if (b.d === 'roket') { b.a = donme(b.a, y, dt * 1.2); if ((b.sn -= dt) <= 0) { for (const q of [0, 1]) if (!sim.ov(q).yer) roketler(sim, e, q, b.evre === 1 ? 3 : 2, 20); dinlen(sim, e, b, 2.6); } return; }
    if (b.d === 'tarama') { if ((b.sn -= dt) <= 0) dinlen(sim, e, b, 1.6); return; }
    if (b.d === 'darbe') { if ((b.sn -= dt) <= 0) dinlen(sim, e, b, 3); return; }
    if (b.d === 'salvo') { b.a = donme(b.a, y, dt * 0.7); if ((b.sn -= dt) <= 0) { const g = [b.p[0], b.p[1] + 3, b.p[2]], t = govdesi(sim, k); for (let i = -3; i <= 3; i++) { const c = Math.cos(i * 0.13), s = Math.sin(i * 0.13), x = t[0] - g[0], z = t[2] - g[2]; mermiAt(sim, e, g, [g[0] + x * c + z * s, t[1], g[2] - x * s + z * c], 15, 9); } if (--b.at > 0) b.sn = 0.6; else dinlen(sim, e, b, 1.8); } return; }
    if (b.d === 'hazirlan') { b.sn -= dt; if (b.sn > 0.45) { b.a = donme(b.a, y, dt * 3); b.yone = b.a; } else if (b.sn <= 0) { durum(sim, e, b, 'hucum', 1.5); const d = [-Math.sin(b.a) * 21, 0, -Math.cos(b.a) * 21]; tehlike(sim, { tur: 'mermi', sekil: 'hucum', kim: e.id, p: [b.p[0], b.p[1] + 1.2, b.p[2]], v: d, r: 1.9, h: 28, omur: (b.yolB = hucumBoy(sim, b)) / 21, delme: true, itme: 9 }); b.gitti = 0; } return; }
    if (b.d === 'hucum') { const s = 21 * dt; b.p[0] -= Math.sin(b.a) * s; b.p[2] -= Math.cos(b.a) * s; b.gitti += s; if (b.gitti >= b.yolB) { const sutun = b.yolSutun; if (sutun) sim.yay('kaleCarpti', { p: yp(b.p) }); dinlen(sim, e, b, sutun ? 5.5 : 3.6, sutun); } return; }
    durumTut(sim, e, b, 'gel'); b.a = donme(b.a, y, dt * (b.evre === 3 ? 1 : 1.5));
    if (u > 5) yuru(sim, e, b, D.hiz * (b.evre === 3 ? 1.35 : 1), dt, k, YER, 2);
    if (b.bek > 0) return; const l = [];
    if (b.evre === 1) { if (e.sol > 0) l.push('roket'); if (e.sag > 0) l.push('tarama'); if (!(e.sol > 0) || !(e.sag > 0)) l.push('salvo'); } else if (b.evre === 2) { l.push('hazirlan', 'roket'); if (u < 8) l.push('darbe', 'darbe'); } else { l.push('salvo', 'tarama'); if (u < 8) l.push('darbe', 'darbe'); }
    let s = l[Math.floor(Math.random() * l.length)]; if (s === b.sonS && l.length > 1) s = l.find((q) => q !== b.sonS) || s; b.sonS = s;
    if (s === 'roket') durum(sim, e, b, s, 0.9); else if (s === 'salvo') { b.at = 2; durum(sim, e, b, s, 0.8); } else if (s === 'hazirlan') { sim.yay('kaleHazir', { kim: k }); durum(sim, e, b, s, 1.5); }
    else if (s === 'darbe') { durum(sim, e, b, s, 1.15); tehlike(sim, { tur: 'alan', sekil: 'dalga', kim: e.id, p: b.p, r: 9, sn: 1.15, h: 24, yerde: true, itme: 8 }); }
    else { const yn = Math.random() < 0.5 ? 1 : -1; durum(sim, e, b, 'tarama', 1.2 + 2.4); tehlike(sim, { tur: 'tarama', kim: e.id, p: [b.p[0], b.p[1] + 0.55, b.p[2]], a0: y2(y - yn * 1.9), don: y2(yn * 3.8), sn: 1.2, sure: 2.4, menzil: 30, h: 22 }); }
  },
};
function dinlen(sim, e, b, sn) { if (b.evre === 2) { sim.degis(e, { acik: ['cekirdek'] }); durum(sim, e, b, 'acik', sn + 0.8); } else durum(sim, e, b, 'dinlen', b.evre === 3 ? sn * 0.7 : sn * 0.8); }
function hucumBoy(sim, b) { const d = [-Math.sin(b.a), 0, -Math.cos(b.a)], s = [Math.cos(b.a), 0, -Math.sin(b.a)]; let m = 26; for (const k of [-1.6, 0, 1.6]) { const r = isinDunya([b.p[0] + s[0] * k, b.p[1] + 2.4, b.p[2] + s[2] * k], d, 30, sim._tum); if (r && r.m - 2.3 < m) { m = r.m - 2.3; b.yolSutun = Math.abs(r.p[0]) < 14 && r.p[2] < 6 && r.p[2] > -24; } } if (m >= 26) b.yolSutun = false; return Math.max(1, m); }
function sogu(sim, e, b, sn) { sim.degis(e, { acik: ['zayif'] }); durum(sim, e, b, 'sogu', sn); sim.yay('sogutma', { id: e.id, p: e.p }); }
function roketler(sim, e, k, n, h) { const T = sim.oy[k].p; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = i ? 2.4 + Math.random() * 2.6 : 0; const q = [T[0] + Math.cos(a) * r, T[1], T[2] + Math.sin(a) * r], w = isinDunya([q[0], q[1] + 0.8, q[2]], [0, -1, 0], 8, sim._tum); if (w) q[1] = w.p[1]; tehlike(sim, { tur: 'alan', sekil: 'roket', kim: e.id, p: q, r: 2.2, sn: 1.4 + i * 0.22, h, itme: 4 }); } }
function durumTut(sim, e, b, d) { if (b.d !== d) durum(sim, e, b, d); }
function yerSec(sim, b, k, gorsun) { // siper ya da atış yeri: ağdan rastgele örnekle, en iyisi
  const ag = sim._ag, T = govdesi(sim, k), al = sim.alan[k]; let iyi = null, m = -1e9; const n0 = ag.dugum(b.p, 2); if (n0 < 0 || !al) return null;
  for (let i = 0; i < 46; i++) { const n = Math.floor(Math.random() * ag.dug.length), q = ag.dug[n]; if (al[n] > 1e8 || ag.kapali[n]) continue; const u = uz(q, T), f = uz(q, b.p); if (f > 22 || u < 7 || u > 40) continue; const g = sim.gorusVar([q[0], q[1] + 1.55, q[2]], T); if (g !== gorsun) continue; const p = (gorsun ? -Math.abs(u - 19) * 0.5 : 0) - f * 0.6 + (ag.genis[n] ? 0 : 3) + (q[1] - T[1]) * 0.8; if (p > m) { m = p; iyi = n; } }
  if (iyi === null) return null; b.gAlan = ag.alan(iyi, 70, YER, [n0]); return iyi;
}
function nokYuru(sim, e, b, hiz, dt) { if (b.git === null || b.git === undefined) return true; const ag = sim._ag, n = ag.dugum(b.p, 2); if (n === b.git || n < 0) return true; if (!b.nyol || (b.nyT -= dt) <= 0) { b.nyT = 0.25; b.nyol = ag.sonraki(n, b.gAlan, YER); if (!b.nyol) return true; } kay(sim, e, b, b.nyol.p, hiz, dt); return false; }

// ---- her adım ----
export function dusmanlar(sim, dt) {
  if (!sim.beyin.size) { sim.alan = [null, null]; return; }
  sim.alan ||= [null, null]; sim.alanT = (sim.alanT || 0) - dt; if (sim.alanT <= 0) { sim.alanT = 0.3; const k = (sim.alanS = 1 - (sim.alanS || 0)), ag = sim.agAl(), o = sim.oy[k]; let n = ag.dugum(o.p, 2); const iz = n + '|' + sim._imza; if (n >= 0 && (!sim.alan[k] || sim.alanN?.[k] !== iz)) { const vr = []; for (const b of sim.beyin.values()) if (!b.asn) vr.push(ag.dugum(b.p, 2)); sim.alan[k] = ag.alan(n, 110, TIRTIL, vr); (sim.alanN ||= [])[k] = iz; } if (!sim.alan[1 - k]) sim.alanT = 0; }
  for (const [id, b] of [...sim.beyin]) {
    const e = sim.v.get(id); if (!e) { sim.beyin.delete(id); continue; } const D = DUSMAN[e.tur];
    if (b.d === 'cik') { b.sn -= dt; if (b.sn <= 0) durum(sim, e, b, 'gel'); }
    else if (b.d === 'sersem') { b.sn -= dt; if (D.ucar) b.p[1] = Math.max(b.p[1] - dt * 0.6, yerY(sim, b.p) + 0.8); if (b.sn <= 0) { if (e.tur === 'dev') sim.degis(e, { acik: [] }); durum(sim, e, b, 'gel'); b.bek = 0.8; } }
    else AKIL[e.tur](sim, e, b, dt, D);
    if (!sim.v.has(id)) continue;
    // sıkışan/uzakta kalan robot: oyuncunun yolunu kesmesin diye yakına taşınır
    if (!D.buyuk && b.d === 'gel' && !b.asn) { const n = sim.t; if (uz3(b.p, b.sonY || (b.sonY = [...b.p])) > 1.5) { b.sonY = [...b.p]; b.gorT = n; } const k = e.h; if (sim.gorusVar(gozu(e, b), govdesi(sim, k))) b.gorT = n; if (n - b.gorT > 9 && sim.adimD) { const q = sim.adimD(e.tur); if (q) { b.p = [...q]; if (D.ucar) b.p[1] += 3; b.yol = null; } b.gorT = n; } }
    b.yayT -= dt; if (b.yayT <= 0) { b.yayT += 0.1; const p = yp(b.p), a = y2(Math.atan2(Math.sin(b.a), Math.cos(b.a))); if (p[0] !== e.p[0] || p[1] !== e.p[1] || p[2] !== e.p[2]) sim.degis(e, { p }); if (a !== e.a) sim.degis(e, { a }); }
  }
  ayir(sim, dt);
}
const yerY = (sim, p) => { const w = isinDunya(p, [0, -1, 0], 30, sim._tum); return w ? w.p[1] : p[1] - 1; };

// ---- taret, kubbe, eşya ----
export function kurulular(sim, dt) {
  for (const v of [...sim.v.values()]) {
    if (v.t === 'taret') {
      if (sim.t > v.bit || v.can <= 0) { sim.yay('taretBitti', { p: v.p, kirildi: v.can <= 0 }); sim.sil(v.id); continue; }
      const T = (sim._tar ||= new Map()); const b = T.get(v.id) || { t: 0, y: 0 }; T.set(v.id, b); b.t -= dt; b.y -= dt; const a = [v.p[0], v.p[1] + 0.75, v.p[2]];
      if (b.y <= 0) { b.y = 0.35; let m = YETENEK.taret.menzil, h = null; for (const e of sim.v.values()) { if (e.t !== 'dusman' || e.can <= 0 || e.kub || e.d === 'diz') continue; const q = sim.beyin.get(e.id), c = gozu(e, q), u = uz3(a, c); if (u < m && sim.gorusVar(a, c)) { m = u; h = e.id; } } sim.degis(v, { h }); }
      const e = v.h && sim.v.get(v.h); if (e && b.t <= 0) { b.t = 1 / YETENEK.taret.hiz; const q = sim.beyin.get(e.id), h = YETENEK.taret.hasar * (sim.gel(v.kim).ozel ? 2 : 1), D = DUSMAN[e.tur], on = e.kal > 0 && Math.cos(yaw(q.p, a) - q.a) > 0.4; sim.degis(v, { a: y2(yaw(a, q.p)), at: v.at + 1 }); hasarVer(sim, e, on ? 'kalkan' : e.tur === 'kale' ? e.acik?.[0] || 'govde' : 'govde', h * (on ? 1 : D.zirhli && !(e.acik?.length) ? D.zirhli : 1), null); }
    } else if (v.t === 'kubbe') { if (sim.t > v.bit) sim.sil(v.id); }
    else if (v.t === 'esya') { if (sim.t > v.bit) { sim.sil(v.id); continue; } for (const k of [0, 1]) { const o = sim.ov(k); if (!o.yer && o.can < 100 && uz3(sim.oy[k].p, v.p) < 1.5) { sim.degis(o, { can: Math.min(100, o.can + 40) }); sim.yay('esyaAlindi', { kim: k, tur: v.tur, p: v.p }); sim.sil(v.id); break; } } }
  }
}

// ---- KALE evreleri ----
export function kaleEvre(sim, n) {
  let e = [...sim.v.values()].find((v) => v.tur === 'kale'); if (!e) e = dogur(sim, 'kale', [0, 0, -12], { tam: true, veri: { sol: 0, sag: 0, acik: [], kub: false } });
  const b = sim.beyin.get(e.id), z = 0.7 + 0.3 * kat(sim); b.evre = n; b.evreBitti = false; b.bek = 2.2; b.hedefT = 0; b.ilkH = true; b.sonS = null; durum(sim, e, b, n === 1 ? 'cik' : 'gel', n === 1 ? 2 : 0);
  if (n === 1) { const c = Math.round(KALE_EVRE[1].kol * z); sim.degis(e, { evre: 1, sol: c, sag: c, kolMak: c, can: 1, mak: 1, acik: ['sol', 'sag'], kub: false }); }
  else { const c = Math.round(KALE_EVRE[n].can * z); sim.degis(e, { evre: n, sol: 0, sag: 0, can: c, mak: c, acik: n === 3 ? ['sirt'] : [], kub: false }); }
  sim.yay('kaleEvre', { evre: n }); return e;
}
export { durum };
