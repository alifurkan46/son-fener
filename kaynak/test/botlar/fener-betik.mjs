// Bölüm betikleri: iki bot her bölümü gerçek girdilerle oynar. Bulmaca çözümünü "konuşarak" bildikleri varsayılır.
import { hareketliKutu } from '../../src/oyunlar/fener/dunya.js';
import { rotaX, rotaYaw } from '../../src/oyunlar/fener/kayik.js';
import { uzakXZ, uzak, kis, yolYaw } from './fener-ortak.mjs';

const hop = (...a) => hopla(...a);
function* hopla(b, nx, nz, hx, hz, y) { for (let k = 0; k < 6; k++) { yield* b.git(nx, nz, { tol: 0.2 }); if (yield* b.atla(hx, hz, { y })) return; yield* b.dur(0.8); } throw new Error(b.rol + ' zıplayamadı ' + [hx, hz]); }
function* al(b, id) { const v = b.s.v.get(id); for (let k = 0; k < 5 && !b.s.v.get(id).alindi; k++) { yield* b.bas('etkiles'); yield* b.dur(0.5); } if (!v || !b.s.v.get(id).alindi) throw new Error('alınamadı ' + id); }
function* calKadar(b, kosul, sure = 30) { const t0 = b.s.t; while (!kosul()) { yield* b.seslen(); yield* b.dur(0.35); if (b.s.t - t0 > sure) throw new Error(b.rol + ' çan olmadı'); } }
function* isikTut(b, q, kosul, sure = 40) { yield* b.bekle(kosul, sure, 'ışık ' + q, () => b.tut(q)); }
function* bulmaca(b, id, yer) { // kerem
  const v = () => b.s.v.get(id); const t0 = b.s.t;
  while (!v().aktif) {
    if (b.s.t - t0 > 90) throw new Error('bulmaca bitmedi ' + id); const n = v().ilerleme, sem = v().cozum[n]; const c = [...b.s.v.values()].find((q) => q.t === 'can' && q.bulmaca === id && q.sembol === sem);
    if (yer?.[c.id]) { if (b.o.p[2] < -4 && !yer[c.id].some((q) => q[1] < -7)) yield* b.yol([3, -8.4], [3, -2.2]); else if (b.o.p[2] > -4 && yer[c.id].some((q) => q[1] < -7)) yield* b.git(3, -2.2); yield* b.yol(...yer[c.id]); } else yield* b.git(c.p[0] - Math.sign(c.p[0]) * 0.9, c.p[2] + (c.p[2] < 0 ? 0.4 : 0), { tol: 0.5 });
    yield* b.seslen(); yield* b.dur(0.35);
  }
}
function tahtaYolu(b, on, sut, sat) { // güvenli tahta merkezleri, ilk satırdan sona
  const iyi = (r, c) => { const v = b.s.v.get(`${on}.t${r}_${c}`); return v && !v.curuk; }; const kuy = []; const once = new Map();
  for (let c = 0; c < sut; c++) if (iyi(0, c)) { kuy.push([0, c]); once.set('0_' + c, null); }
  while (kuy.length) { const [r, c] = kuy.shift(); if (r === sat - 1) { const l = []; let k = r + '_' + c; while (k) { l.unshift(k); k = once.get(k); } return l.map((q) => { const v = b.s.v.get(`${on}.t${q}`); return [(v.k[0] + v.k[3]) / 2, (v.k[2] + v.k[5]) / 2]; }); } for (const [dr, dc] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) { const a = r + dr, e = c + dc, k = a + '_' + e; if (a >= 0 && e >= 0 && e < sut && a < sat && iyi(a, e) && !once.has(k)) { once.set(k, r + '_' + c); kuy.push([a, e]); } } }
  throw new Error('güvenli yol yok');
}

export const B1 = [
  { ad: 'selam', *ela(b) { yield* b.git(0, -4.5); yield* b.bekle(() => b.bayrak('b1_selamlandi'), 10, 'selam'); }, *kerem(b) { yield* b.git(1.2, -7); yield* b.bekle(() => b.bayrak('b1_selamlandi'), 10, 'selam'); } },
  { ad: 'kopru', bas: 'b1_selamlandi',
    *ela(b) { yield* b.git(0, -22.8); yield* isikTut(b, [0, 1.1, -27], () => b.es.p[2] < -33); yield* b.git(-1, -34.5, { isik: [0, 1.1, -30] }); },
    *kerem(b) { yield* b.git(-2, -19); yield* b.git(0.4, -22.8); yield* b.bekle(() => b.s.v.get('b1.k1').kati, 20, 'köprü'); yield* b.git(0.6, -35); } },
  { ad: 'sis', bas: 'b1_karsi',
    *ela(b) { yield* hop(b, -1.65, -38.5, -1.65, -40.3, 2.2); yield* hop(b, -1.8, -40.3, -2.85, -40.3, 3.2); yield* hop(b, -3, -40.2, -4.3, -39.8, 4.2); yield* b.git(-5, -39.6); yield* b.git(-1, -36.5); yield* b.git(0, -45); yield* b.bekle(() => b.aktif('b1.sis1'), 60, 'sis'); yield* b.yol([0, -60], [-1, -66]); },
    *kerem(b) { yield* b.git(4.6, -36); yield* al(b, 'b1.h1'); yield* b.yol([0, -44], [0, -55]); yield* calKadar(b, () => b.aktif('b1.sis1')); yield* b.yol([2, -60.8], [1, -66]); } },
  { ad: 'kapi', bas: 'b1_mendirek',
    *ela(b) { yield* b.git(-6, -74); yield* b.bekle(() => b.aktif('b1.kapi1'), 60, 'kapı1'); yield* b.yol([0, -82], [-1, -87]); },
    *kerem(b) { yield* b.git(-6, -74); yield* b.dur(1.2); yield* hop(b, 5.5, -69.8, 5.5, -71.2, 2.2); yield* hop(b, 5.9, -71.4, 7.2, -73, 3.2); yield* hop(b, 7.2, -74.2, 7, -75.8, 4.2); yield* calKadar(b, () => b.aktif('b1.kapi1')); yield* b.git(6.4, -75.6); yield* b.yol([4.4, -79], [0, -82], [1, -87]); } },
  { ad: 'kayalar', bas: 'b1_kayalar', *ela(b) { yield* kayalar(b); }, *kerem(b) { yield* kayalar(b, true); } },
  { ad: 'lamba', bas: 'b1_dalgakiran',
    *ela(b) { if (!b.bayrak('telsiz1')) { yield* b.git(-4, -124.4); for (let k = 0; k < 5 && !b.bayrak('telsiz1'); k++) { yield* b.bas('etkiles'); yield* b.dur(0.5); } } yield* b.git(0, -127); yield* b.dur(1); yield* isikTut(b, [0, 4.1, -131], () => b.aktif('b1.kristal1'), 90); },
    *kerem(b) { yield* b.git(-4, -124.8); yield* b.bas('etkiles'); yield* b.git(1.4, -126.6); while (!b.aktif('b1.kristal1')) { if (b.es.yakit < 55 && uzak(b.es.p, b.o.p) < 7) yield* b.seslen(); yield; } } },
  { ad: 'yol', bas: 'b1_yolAcik', *ela(b) { yield* yol1(b, -1); }, *kerem(b) { yield* yol1(b, 1); } },
  { ad: 'ada', bas: 'b1_ada',
    *ela(b) { yield* b.git(3, -171); yield* isikTut(b, [8, 1.5, -171], () => b.s.v.get('b1.k2').kati); yield* b.git(13, -171, { isik: [10, 1.5, -171] }); yield* b.git(15.6, -174.6); yield* b.git(14.5, -171, { tol: 0.4 }); yield* isikTut(b, [6, 5.4, -179.4], () => b.aktif('b1.kapi2'), 80); yield* b.git(12.4, -171); yield* b.dur(2); yield* isikTut(b, [8, 1.5, -171], () => b.s.v.get('b1.k2').kati); yield* b.git(2.5, -171, { isik: [6, 1.5, -171] }); yield* b.yol([0, -180], [0, -189]); },
    *kerem(b) { yield* b.git(-4, -180.7); yield* al(b, 'b1.h2'); yield* b.yol([-5.5, -170], [-9.6, -170]); yield* b.bekle(() => b.s.v.get('b1.kristal2').aktif && b.s.v.get('b1.levha2').aktif, 80, 'kristal2'); yield* calKadar(b, () => b.aktif('b1.kapi2')); yield* b.yol([-5.5, -170], [0, -179], [1, -190]); } },
];
function* yol1(b, x) { yield* b.git(x, -134.5); yield* b.bekle(() => hareketliKutu(b.s.v.get('b1.yol'), b.s.t)[4] > 1.35, 20, 'yol'); yield* b.yol([0, -138], [x, -153]); }
function* kayalar(b, cam) {
  const hop = function* (b, nx, nz, hx, hz, y) { if (b.o.p[2] < Math.max(nz, hz) - 1.6 || b.o.p[2] < -103.9) return; yield* hopla(b, nx, nz, hx, hz, y); }; // geçilmiş kayaları atla
  yield* hop(b, 0, -88.7, 0.3, -92.1, 1.3); yield* hop(b, 1, -93.5, 1.6, -96.5, 1.7); yield* hop(b, 0.7, -97.8, -0.3, -100.8, 1.4);
  if (cam) { yield* hop(b, -1.7, -101, -4.3, -101, 1.6); yield* hop(b, -3.6, -101, -1.2, -101, 1.4); }
  yield* hop(b, -0.3, -102.1, 0, -105.2, 1.5); const k = () => hareketliKutu(b.s.v.get('b1.sal'), b.s.t); const yer = cam ? 0.7 : -0.7;
  if (b.o.p[2] < -118.6) return;
  for (let n = 0; n < 6; n++) { yield* b.git(yer, -106.7, { tol: 0.2 }); yield* b.bekle(() => k()[5] > -108.25 && k()[5] < -108.0 + 0.01, 25, 'sal'); if (!(yield* b.atla(yer, -109.6, { y: 1.4 }))) { yield* b.dur(1); continue; } yield* b.bekle(() => k()[2] < -117.4, 15, 'sal karşı'); if (yield* b.atla(yer, -119.8, { y: 1.4 })) return; yield* b.dur(1); }
  throw new Error('sal geçilemedi');
}

export const B2 = [
  { ad: 'antre', *ela(b) { yield* b.git(0, -9.6); yield* b.git(-1, -11); }, *kerem(b) { yield* b.git(2, -5.5); yield* al(b, 'b2.h3'); yield* b.git(0, -7); yield* b.git(1, -11); } },
  { ad: 'salon', bas: 'b2_salon',
    *ela(b) { yield* b.git(-5.6, -22); yield* isikTut(b, [-4.5, 2.3, -25.9], () => b.s.yaziGorunur(b.s.v.get('b2.yazi1')), 10); yield* b.git(-6.8, -24.3); yield* b.git(-4, -22); yield* isikTut(b, [-4.5, 2.3, -25.9], () => b.aktif('b2.kapi1'), 100); yield* b.yol([0, -24.8], [-1, -28]); },
    *kerem(b) { yield* bulmaca(b, 'b2.bul1'); yield* b.git(5, -21.5); yield* b.git(5.6, -23.6); if (!b.s.v.get('b2.h4').alindi) yield* al(b, 'b2.h4'); yield* b.yol([2, -23.5], [0, -24.8], [1, -28]); } },
  { ad: 'curuk', bas: 'b2_curuk',
    *ela(b) { const l = tahtaYolu(b, 'b2', 4, 6); yield* b.git(l[0][0], -28.4); yield* b.dur(1.5); for (const p of l) yield* b.git(...p); yield* b.git(l.at(-1)[0], -44.4); yield* b.git(-0.6, -45); },
    *kerem(b) { yield* b.git(3.6, -28.4); yield* b.git(3.6, -35); const l = tahtaYolu(b, 'b2', 4, 6); yield* b.git(3.6, -42); yield* b.git(l.at(-1)[0], -44.6); yield* b.git(0.6, -45); } },
  { ad: 'mutfaga', bas: 'b2_curukBitti', *ela(b) { yield* b.git(0, -45); yield* b.git(-1, -49.5); }, *kerem(b) { yield* b.git(0, -45); yield* b.git(1, -49.5); } },
  { ad: 'mutfak', bas: 'b2_mutfak',
    *ela(b) { for (const [x, z, id] of [[-3, -51, 'b2.yazi2'], [3, -58, 'b2.yazi3'], [-2.5, -60, 'b2.yazi4'], [3.5, -50, 'b2.yazi5']]) { yield* b.git(x, z, { tol: 0.6 }); const v = b.s.v.get(id); yield* isikTut(b, v.p, () => b.s.yaziGorunur(v), 10); yield* b.dur(0.5); } yield* b.bekle(() => b.aktif('b2.kapi2'), 60, 'mutfak kapısı'); yield* b.yol([2.5, -55.5], [5, -62.5], [5, -65]); yield* b.git(5, -77.4); },
    *kerem(b) { yield* b.git(-5.2, -55); yield* b.dur(2); yield* bulmaca(b, 'b2.bul2'); yield* b.yol([5, -62.5], [5, -65]); yield* b.git(5.6, -77.6); } },
  { ad: 'piyano', bas: 'b2_ust',
    *ela(b) { yield* b.git(-4, -81); yield* b.git(-0.8, -84.4); yield* piyano(b); }, *kerem(b) { yield* b.yol([4.6, -87], [5.6, -90.2], [4.6, -87], [0.8, -84.4]); yield* piyano(b); } },
  { ad: 'cocuga', bas: 'b2_piyanoBitti', *ela(b) { yield* b.yol([-2.2, -85], [-2.2, -89.5], [0, -91], [-0.8, -94.5]); }, *kerem(b) { yield* b.yol([2.4, -85], [2.4, -89.5], [0, -91], [0.8, -94.5]); } },
  { ad: 'tirman', bas: 'b2_cocuk',
    *ela(b) { yield* sol(b, -5.2); yield* b.git(-4.4, -105, { tol: 0.25 }); yield* isikTut(b, [0, 7.5, -105], () => b.es.p[0] > 4.3 || b.es.p[1] > 8, 60); yield* b.bekle(() => b.aktif('b2.sis1'), 40, 'tavan sisi'); yield* b.bekle(() => b.o.yakit > 60, 6); yield* isikTut(b, [0, 7.5, -105], () => b.s.v.get('b2.k1').kati); yield* b.git(5.2, -105, { isik: [2, 7.5, -105] }); yield* hop(b, 5.4, -106.2, 5.4, -107.9, 8.6); yield* b.git(5.2, -111); },
    *kerem(b) { yield* hop(b, 5, -95.2, 5, -96.8, 5.4); yield* b.git(5, -97.4); yield* b.yol([2.6, -98], [-1, -95]); yield* sol(b, -5.8); yield* b.git(-4.4, -105.2, { tol: 0.25 }); yield* b.bekle(() => b.s.v.get('b2.k1').kati, 60, 'raf köprüsü'); yield* b.git(5.2, -105); yield* hop(b, 5.6, -106.2, 5.6, -107.9, 8.6); yield* b.yol([4, -110], [0, -112]); yield* calKadar(b, () => b.aktif('b2.sis1')); } },
  { ad: 'kollar', bas: 'b2_catiArasi',
    *ela(b) { yield* b.git(-5, -112); yield* b.git(-5.8, -120.3); yield* b.git(-5.2, -117); yield* b.bekle(() => b.aktif('b2.kapi4'), 30, 'kol', () => { b.gir.etkiles = true; }); yield* b.yol([0, -120.5], [0, -125]); }, *kerem(b) { yield* b.git(5, -117); yield* b.bekle(() => b.aktif('b2.kapi4'), 30, 'kol', () => { b.gir.etkiles = true; }); yield* b.yol([0, -120.5], [0.8, -125]); } },
];
function* sol(b, x) { yield* b.git(x, -94.2, { tol: 0.25 }); yield* hop(b, x, -94.3, x, -95.8, 5.5); yield* hop(b, x, -97.6, x, -100.2, 6.6); yield* hop(b, x, -101.7, x, -104.4, 7.6); }
function* piyano(b) {
  for (let k = 0; k < 6 && !b.ort.otur[b.i]; k++) { yield* b.bas('etkiles'); yield* b.dur(0.6); }
  const v = () => b.s.v.get('b2.piyano'); if (b.rol === 'kerem') yield* b.bas('nota', 1); let t0 = b.s.t;
  while (!v().aktif) { const n = v().notalar[v().sira]; if (n && n.kim === b.rol && b.ort.otur[1 - b.i]) { const s0 = v().sira; yield* b.dur(0.3); yield* b.bas('nota', n.tus); b.gir.nota = 0; const t1 = b.s.t; yield* b.bekle(() => v().sira !== s0 || b.s.t - t1 > 1, 3); } yield; if (b.s.t - t0 > 90) throw new Error('piyano bitmedi'); }
  yield* b.bekle(() => !b.ort.otur[b.i], 6, 'kalkma');
}

// --- dövüş ---
const canli = (b) => [...b.s.v.values()].filter((v) => v.t === 'golge' && v.durum !== 'ol');
export const ayar = { sakar: false }; // sakar: geç tepki, çoğu saldırıdan kaçmaz, titrek nişan
const kacar = (b, id) => !ayar.sakar || (id.length * 7 + id.charCodeAt(id.length - 3) + Math.floor(b.s.t / 3)) % 10 < 3;
export function* dovus(b, bitti, m, yari, y = 0) {
  let bagT = 0, t0 = b.s.t, tepki = 0;
  while (!bitti()) {
    if (b.s.t - t0 > 240) throw new Error(b.rol + ' dövüş bitmedi, kalan ' + canli(b).map((v) => v.tur + v.can + '/' + v.kabuk)); yield;
    const o = b.o, l = canli(b).sort((p, q) => uzakXZ(p.p, o.p) - uzakXZ(q.p, o.p)), ort = b.ort; if (ort.dusuk[b.i]) continue;
    if (ort.bag >= 100 && l.length && b.s.t > bagT) { if (!bagT || b.s.t - bagT > 3) { bagT = b.s.t + 0.2 + b.rast() * 0.5; } else { b.gir.bag = true; bagT = b.s.t + 3.2; } } if (ort.bag < 100) bagT = 0;
    if (ort.dusuk[1 - b.i]) { if (uzakXZ(b.es.p, o.p) > 1.4) b.yuru(b.es.p); else b.gir.etkiles = true; continue; }
    for (const h of b.s.v.values()) if (h.t === 'halka') { const f = uzakXZ(h.p, o.p) - (b.s.t - h.t0) * h.hiz; if (f > 0.1 && f < 1.5 && kacar(b, h.id)) b.gir.zipla = true; }
    let kac = null; for (const v of l) if (v.durum === 'hazirlan' && uzakXZ(v.p, o.p) < 3.2 && b.s.t - v.dt > 0.3 && kacar(b, v.id)) kac = v.p;
    for (const v of b.s.v.values()) if (v.t === 'mermi') { const p = [0, 1, 2].map((i) => v.p[i] + v.yon[i] * v.hiz * (b.s.t - v.t0)); if (uzak(p, o.p) < 3.5 && kacar(b, v.id)) kac = [p[0] - v.yon[2], 0, p[2] + v.yon[0]]; }
    const merkez = [m[0], 0, m[1]]; const uzakKac = (p) => { let h = [o.p[0] * 2 - p[0], 0, o.p[2] * 2 - p[2]]; if (uzakXZ(o.p, merkez) > yari) h = [h[0] * 0.4 + merkez[0] * 0.6, 0, h[2] * 0.4 + merkez[2] * 0.6]; b.yuru(h); };
    const acik = l.filter((v) => v.kabuk === 0 && v.durum !== 'dogus'), kab = l.filter((v) => v.kabuk > 0 && v.durum !== 'dogus');
    if (b.rol === 'kerem') {
      const h = kab[0]; const hazir = b.s.t - o.yankiT > 1.2;
      if (h && hazir && uzak(h.p, o.p) < 6) { if ((tepki += 1 / 60) > (ayar.sakar ? 0.7 : 0.2)) { b.gir.yanki = true; tepki = 0; } } else if (hazir && b.es.yakit < 35 && uzak(b.es.p, o.p) < 6.5) b.gir.yanki = true;
      if (kac) uzakKac(kac); else if (h && uzakXZ(h.p, o.p) > 5) b.yuru(h.p); else if (!h && uzakXZ(b.es.p, o.p) > 5) b.yuru(b.es.p); else if (l[0] && uzakXZ(l[0].p, o.p) < (ayar.sakar ? 1.5 : 3.2)) uzakKac(l[0].p);
    } else {
      const h = acik.filter((v) => uzak(v.p, o.p) < 13)[0];
      if (h) { const q = ayar.sakar ? Math.sin(b.s.t * 2.3) * 4.5 : 0; b.tut([h.p[0] + q, h.p[1] + 1, h.p[2] + q]); } else { const q = [...b.s.v.values()].find((v) => v.t === 'kristal' && v.alan && !v.kapali && !v.aktif && uzak(v.p, o.p) < 12 && Math.abs(v.p[1] - o.p[1]) < 5); if (q && o.yakit > 60) b.tut(q.p); }
      if (kac) uzakKac(kac); else if (l[0] && uzakXZ(l[0].p, o.p) < (ayar.sakar ? 1.5 : 4)) uzakKac(l[0].p); else if (h && uzakXZ(h.p, o.p) > 10) b.yuru(h.p); else if (uzakXZ(b.es.p, o.p) > 7) b.yuru(b.es.p);
    }
  }
}
export const B3 = [
  { ad: 'telsiz', *ela(b) { yield* b.git(-4.6, -9.4); for (let k = 0; k < 6 && !b.bayrak('b3_telsiz1'); k++) { yield* b.bas('etkiles'); yield* b.dur(0.5); } yield* b.git(-1, -17.5); yield* b.git(-1, -20); }, *kerem(b) { yield* b.git(6.6, 1.2); yield* b.git(1, -8); yield* b.bekle(() => b.bayrak('b3_telsiz1'), 20, 'telsiz'); yield* b.git(1, -20); } },
  { ad: 'pazar1', *ela(b) { yield* b.git(-1, -20); yield* dovus(b, () => b.bayrak('arena_pazar1'), [0, -28], 8); yield* b.yol([-8, -37.4], [-1, -38], [-1, -42.5]); }, *kerem(b) { yield* b.git(1, -20); yield* dovus(b, () => b.bayrak('arena_pazar1'), [0, -28], 8); yield* b.yol([0, -38], [4.6, -42], [1, -42.5]); } },
  { ad: 'kanal', bas: 'b3_kanal', *ela(b) { yield* b.git(0, -43.2); yield* isikTut(b, [0, -0.1, -48], () => b.es.p[2] < -52.6, 40); yield* b.bekle(() => b.o.yakit > 70, 8); yield* isikTut(b, [0, -0.1, -48], () => b.s.v.get('b3.k1').kati); yield* b.git(-0.5, -53, { isik: [0, -0.1, -50] }); yield* b.bekle(() => b.aktif('b3.sis1'), 40, 'sis'); yield* b.git(-1, -60); yield* b.git(-1, -64); }, *kerem(b) { yield* b.git(0.5, -43.2); yield* b.bekle(() => b.s.v.get('b3.k1').kati, 40, 'kanal köprüsü'); yield* b.git(0.5, -53); yield* b.git(0.5, -57.5); yield* calKadar(b, () => b.aktif('b3.sis1')); yield* b.git(1, -64); } },
  { ad: 'pazar2', bas: 'b3_kanalGecti', *ela(b) { yield* b.git(-1, -64); yield* dovus(b, () => b.bayrak('arena_pazar2'), [0, -74], 9); yield* b.yol([-1, -86], [-1, -91]); }, *kerem(b) { yield* b.git(1, -64); yield* dovus(b, () => b.bayrak('arena_pazar2'), [0, -74], 9); yield* b.yol([-10, -85.6], [0, -86], [1, -91]); } },
  { ad: 'cay', bas: 'b3_bahce',
    *ela(b) { yield* b.git(-3.4, -96.4); yield* otur(b, 'cay'); yield* b.bekle(() => b.s.ortak.diyalog?.id !== 'b3_cay', 80); yield* kalk(b); yield* b.git(4.6, -99.6); for (let k = 0; k < 6 && !b.bayrak('b3_telsiz2'); k++) { yield* b.bas('etkiles'); yield* b.dur(0.5); } yield* b.yol([0, -102.8], [-1, -106.6], [-1, -109.5]); },
    *kerem(b) { yield* b.git(7.8, -90.4); yield* b.git(7.4, -92); yield* al(b, 'b3.h5'); yield* b.git(-3.4, -95.4); yield* otur(b, 'cay'); yield* b.dur(2); yield* kalk(b); yield* b.git(-7, -101.8); yield* al(b, 'b3.h6'); yield* b.yol([0, -102.8], [1, -106.6], [1, -109.5]); } },
  { ad: 'tellal', bas: 'b3_meydan', *ela(b) { if (b.o.p[2] > -104) yield* b.git(0, -103); yield* b.git(-1, -109.5); yield* dovus(b, () => b.bayrak('arena_tellal'), [0, -122], 11); yield* b.yol([0, -138.5], [-1, -151]); }, *kerem(b) { if (b.o.p[2] > -104) yield* b.git(0, -103); yield* b.git(1, -109.5); yield* dovus(b, () => b.bayrak('arena_tellal'), [0, -122], 11); yield* b.yol([0, -138.5], [4.4, -147], [1, -151]); } },
];
function* otur(b, bayrak) { for (let k = 0; k < 8 && !b.ort.otur[b.i] && !b.bayrak(bayrak); k++) { yield* b.bas('etkiles'); yield* b.dur(0.6); } yield* b.bekle(() => b.bayrak(bayrak), 60, bayrak); }
function* kalk(b) { while (b.ort.otur[b.i]) { b.gir.zipla = true; yield; yield; yield* b.dur(0.5); } }

// --- kayık ---
function* kurek(b, kosul, ayar = {}) {
  const T = 1.0; let sonV = -1, kayma = 0;
  while (!kosul()) {
    yield; const v = b.s.v.get('b4.kayik'); if (!v) continue; const t = b.s.t, n = Math.floor((t - kayma) / T), z = v.p[2]; const rota = b.s.bolumVeri.rota;
    const dd = [...b.s.v.values()].find((d) => d.t === 'devDalga' && !d.gecti), ara = dd ? z - (dd.z0 + (t - dd.t0) * dd.hiz) : 99; const tutun = dd && ara < 16 && ara > -3; if (tutun) b.gir.etkiles = true;
    const h = [rotaX(rota, z - 9), 0, z - 9]; const ist = kis(yolYaw(v.p, h), -0.9, 0.9); const fark = ist - v.yaw;
    if (b.rol === 'kerem') { const e = [...b.s.v.values()].find((q) => q.t === 'enkaz' && !q.kirik && z - q.p[2] < 14 && z - q.p[2] > -1); if (e && t - b.o.yankiT > 1.3) b.gir.yanki = true; }
    else { const s = [...b.s.v.values()].find((q) => q.t === 'kristal' && !q.aktif && uzak(q.p, b.o.p) < 13); if (s) b.tut(s.p); else { const e = b.s.v.get('b4.eski'); if (e && !e.kapali) b.tut([e.p[0], 0.6, e.p[2]]); } }
    if (n !== sonV) { sonV = n; kayma = (ayar.sapma || 0) * (b.rast() - 0.5) * 2; const benim = b.rol === 'ela' ? fark < 0.14 : fark > -0.14; if (benim && !(z < (ayar.dur ?? -1e9))) b.gir.zipla = true; }
  }
}
export const kayikBetik = (sapma) => [{ ad: 'kürek', *ela(b) { yield* kayikBot(b, sapma); }, *kerem(b) { yield* kayikBot(b, sapma); } }];
function* kayikBot(b, sapma) { yield* b.dur(1); yield* kurek(b, () => b.s.v.get('b4.eski') && !b.s.v.get('b4.eski').kapali && uzakXZ(b.o.p, b.s.v.get('b4.eski').p) < 6.5, { sapma, dur: -536 }); yield* b.dur(1 + b.i); for (let k = 0; k < 8; k++) { yield* b.bas('etkiles'); yield* b.dur(0.7); } yield* b.bekle(() => b.ort.sinema, 60, 'bitiş'); }

// --- 5. bölüm ---
function* dalgaBot(b) {
  const D = () => b.s.v.get('b5.dalga'); yield* b.bekle(() => D(), 20, 'dalga'); let bagT = 0; const t0 = b.s.t; const yan = b.rol === 'ela' ? -1.5 : 1.5;
  while (!b.bayrak('dalgaBitti')) {
    yield; if (b.s.t - t0 > 420) throw new Error('dalga bitmedi faz ' + D().faz + ' can ' + D().can); const o = b.o, v = D(), ort = b.ort; if (ort.dusuk[b.i]) continue;
    if (v.durum === 'son') { if (!bagT) bagT = b.s.t + 0.6 + b.rast() * 0.6; if (b.s.t > bagT) { b.gir.bag = true; bagT = b.s.t + 1.6; } continue; }
    if (ort.dusuk[1 - b.i]) { if (uzakXZ(b.es.p, o.p) > 1.4) b.yuru(b.es.p); else b.gir.etkiles = true; continue; }
    // tehlikeler
    let kac = null; for (const a of b.s.v.values()) { if (a.t !== 'saldiri') continue; if (!kacar(b, a.id)) continue; if (a.tur === 'enkaz' && b.s.t < a.vur + 0.1 && uzakXZ(a.p, o.p) < a.r + 0.7) kac = a.p; if (a.tur === 'supurme') { const f = o.p[2] - (a.z0 + (b.s.t - a.vur) * a.hiz); if (b.s.t > a.vur && f > 0.3 && f < 1.35) b.gir.zipla = true; } }
    for (const q of canli(b)) if (q.durum === 'hazirlan' && uzakXZ(q.p, o.p) < 2.8 && b.s.t - q.dt > 0.3 && kacar(b, q.id)) kac = q.p;
    for (const q of b.s.v.values()) if (q.t === 'mermi') { const p = [0, 1, 2].map((i) => q.p[i] + q.yon[i] * q.hiz * (b.s.t - q.t0)); if (uzak(p, o.p) < 3.5) kac = [p[0] - q.yon[2], 0, p[2] + q.yon[0]]; }
    let hedef = [yan, 0, 0];
    if (v.durum === 'selUyari' || v.durum === 'sel') hedef = b.rol === 'kerem' ? [0, 0, -1] : [b.es.p[0], 0, b.es.p[2] + 1.8];
    else if (v.acik) { hedef = b.rol === 'kerem' ? [1.5, 0, -5] : [-1.5, 0, -2]; if (b.rol === 'kerem') { if (v.kabuk > 0 && uzak(o.p, v.kalp) < 7 && b.s.t - o.yankiT > 1.25) b.gir.yanki = true; } else if (v.kabuk === 0) b.tut([v.kalp[0] + (ayar.sakar ? Math.sin(b.s.t * 2.3) * 5 : 0), v.kalp[1], v.kalp[2]]); }
    else if (v.faz === 2) {
      const l = canli(b); if (b.rol === 'ela') { const g = l.find((q) => q.kabuk === 0 && q.durum !== 'dogus' && uzak(q.p, o.p) < 9); const k = ['b5.l1', 'b5.l2', 'b5.l4', 'b5.l3'].map((q) => b.s.v.get(q)).find((q) => !q.aktif); if (g) b.tut([g.p[0], g.p[1] + 1, g.p[2]]); else if (k) { hedef = [k.p[0] * 0.55, 0, k.p[2] * 0.5]; if (uzakXZ(o.p, k.p) < 9) b.tut(k.p); } }
      else { const g = l.filter((q) => q.kabuk > 0).sort((p, q) => uzakXZ(p.p, o.p) - uzakXZ(q.p, o.p))[0]; hedef = g ? g.p : [b.es.p[0] + 1.5, 0, b.es.p[2]]; if (((g && uzak(g.p, o.p) < 6) || b.es.yakit < 40) && b.s.t - o.yankiT > 1.25) b.gir.yanki = true; if (g && uzakXZ(g.p, o.p) < 3.5) hedef = [o.p[0] * 2 - g.p[0], 0, o.p[2] * 2 - g.p[2]]; }
    }
    if (kac) hedef = [kis(o.p[0] * 2 - kac[0] + 0.01, -9, 9), 0, kis(o.p[2] * 2 - kac[2], -8, 9)];
    if (uzakXZ(hedef, o.p) > 0.35) b.yuru(hedef, kis(uzakXZ(hedef, o.p) * 2, 0.4, 1));
  }
}
export const b5Betik = (secim) => [
  { ad: 'kat1', *ela(b) { yield* b.git(8.6, 8.6); yield* b.git(-6, 2, { tol: 0.4 }); yield* isikTut(b, [-6, 3.4, -8.8], () => b.aktif('b5.can1'), 80); yield* binek(b, true); }, *kerem(b) { yield* b.git(0, -5, { tol: 0.4 }); yield* binek(b); yield* b.git(-2.8, -5, { tol: 0.5 }); yield* b.git(-7.6, -8); yield* calKadar(b, () => b.aktif('b5.can1')); } },
  { ad: 'kat2', bas: 'b5_kat2',
    *ela(b) { const l = tahtaYolu(b, 'b5', 4, 3); yield* b.git(-3, -2.4); yield* b.git(l[0][0], -1.6); for (const p of l) yield* b.git(...p); yield* b.git(l.at(-1)[0], 7); yield* b.yol([-4.6, 7], [-4.6, 9.2], [-8.4, 9], [-3, 9.4]); yield* isikTut(b, [0, 7.6, 8.25], () => b.s.yaziGorunur(b.s.v.get('b5.yazi1')), 12); yield* b.bekle(() => b.aktif('b5.bul'), 100, 'bulmaca'); yield* b.dur(0.5); yield* b.yol([-4.6, 9.2], [-4.6, 7], [-3.6, 6.6], [-3.6, -1.6], [3, -2.2], [8.8, -5.5]); yield* kat3e(b, 11.4); },
    *kerem(b) { yield* b.git(4, -8.4); yield* bulmaca(b, 'b5.bul', { 'b5.s4': [[3, -8.4], [1.5, -8.3]], 'b5.s1': [[-7.4, -2.4]], 'b5.s2': [[7.4, -2.4]], 'b5.s3': [[3, -8.2], [7.4, -8.6]], 'b5.s5': [[0.6, -2.3]] }); if (b.o.p[2] < -4) yield* b.git(3, -8.4); else yield* b.git(3, -2.4); yield* b.git(8.8, -5.5); yield* kat3e(b, 12.4); } },
  { ad: 'nobet', bas: 'b5_kat3', *ela(b) { yield* b.git(11, 8.7); yield* b.yol([7.6, 8]); yield* dovus(b, () => b.bayrak('arena_nobet'), [0, 0], 7, 12); yield* b.yol([6, -4], [3, -7.6]); yield* al(b, 'b5.h9'); yield* b.git(4.6, -7.6); for (let k = 0; k < 8 && !b.bayrak('riza_son'); k++) { yield* b.bas('etkiles'); yield* b.dur(0.6); } yield* kat4e(b, -11.4); }, *kerem(b) { yield* b.git(11, 8.7); yield* b.git(7.6, 7); yield* dovus(b, () => b.bayrak('arena_nobet'), [0, 0], 7, 12); yield* b.yol([5, -4], [8.2, -8.6], [5, -4], [-6.5, -7], [-7, -8]); yield* al(b, 'b5.h10'); yield* b.bekle(() => b.aktif('b5.kapi2'), 40, 'balkon kapısı'); yield* b.git(-7, 5); yield* kat4e(b, -12.4); } },
  { ad: 'dalga', bas: 'b5_balkon', ela: dalgaBot, kerem: dalgaBot },
  { ad: 'gercek', bas: 'dalgaBitti', *ela(b) { yield* b.dur(2); yield* b.git(-0.8, 7); yield* otur(b, 'yanyana'); yield* b.bekle(() => b.bayrak('gercekBitti'), 110, 'gerçek'); yield* b.dur(0.5); yield* b.git(-0.6, -8.6); yield* b.bekle(() => b.ort.verilebilir, 20, 'devir'); yield* b.dur(1); for (let k = 0; k < 8 && !b.bayrak('devredildi'); k++) { yield* b.bas('etkiles'); yield* b.dur(0.6); } }, *kerem(b) { yield* b.dur(1); yield* b.git(8.8, 9); yield* b.git(0.8, 7); yield* otur(b, 'yanyana'); yield* b.bekle(() => b.bayrak('gercekBitti'), 110, 'gerçek'); yield* b.dur(0.5); yield* b.git(0.5, -10.2); for (let k = 0; k < 60; k++) { b.yuru([0.3, 0, -14]); yield; } if (b.o.p[2] < -11.1) throw new Error('sis Kerem i durdurmadı'); yield* b.bekle(() => b.bayrak('devredildi'), 40, 'devir'); } },
  { ad: 'tirman', bas: 'devredildi',
    *ela(b) { for (let i = b.o.p[2] > -11.3 ? 0 : Math.round((b.o.p[1] - 18.8) / 1.2) + 1; i < 5; i++) { const z = -12.5 - 2.4 * i, y = 18.8 + 1.2 * i; for (let k = 0; ; k++) { if (k > 8) throw new Error('basamak ' + i); const n = i && b.o.p[1] < y - 2 ? -1 : 0; if (n) { throw new Error('düştü ' + i); } yield* b.bekle(() => b.s.v.get('b5.b' + (i + 1)).kati, 20, 'basamak ' + (i + 1)); if (yield* b.atla(0, z, { y, sure: 3 })) break; } } yield* b.dur(0.2); for (let k = 0; k < 4 && !(yield* b.atla(0, -25, { y: 24.6, sure: 3 })); k++); yield* b.git(0, -27); yield* b.bekle(() => b.ort.sonSes, 40, 'son ses'); yield* b.dur(1); yield* b.bas('yanki'); yield* b.bekle(() => b.ort.asama === 'secim', 40, 'seçim'); yield* b.dur(1); b.s.istek('secim', { s: secim[0] }); },
    *kerem(b) { yield* b.git(0, -10.3); while (!b.bayrak('b5_tepe')) { let i = Math.round((b.es.p[1] - 18.8) / 1.2) + 1; if (b.es.p[2] > -11.7) i = 0; i = kis(i, 0, 4); b.tut([0, 18.7 + 1.2 * i, -12.5 - 2.4 * i]); yield; } yield* b.bas('yanki'); yield* b.bekle(() => b.ort.asama === 'secim', 60, 'seçim'); yield* b.dur(2); b.s.istek('secim', { s: secim[1] }); } },
];
function* binek(b, ela) {
  const k = () => hareketliKutu(b.s.v.get('b5.asansor'), b.s.t); if (ela) { yield* b.git(-2.6, -2.4); yield* b.git(0, -2.6, { tol: 0.25 }); yield* b.bekle(() => k()[4] < 0.08, 20, 'asansör'); yield* b.git(0, -5, { tol: 0.35 }); }
  yield* b.bekle(() => k()[4] > 5.95 && b.o.p[1] > 5.8, 60, 'asansör yukarı'); yield* b.git(ela ? 0 : -2.6, ela ? -2.6 : -5, { tol: 0.4 });
}
function* kat3e(b, x) { yield* b.yol([8.8, -8.7], [x, -8.8]); yield* b.git(x, 8.8); yield* b.bekle(() => b.bayrak('b5_kat3'), 60, 'kat3'); }
function* kat4e(b, x) { yield* b.yol([-8.6, 5], [-8.8, 8.7], [x, 8.8], [x, -8.7], [-9, -8.7], [-8, 0], [b.rol === 'ela' ? -1.5 : 1.5, 3]); yield* b.bekle(() => b.bayrak('b5_balkon'), 60, 'balkon'); }
