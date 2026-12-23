// Oyuncu hareketi (sahibinin ekranında anında) ve eşin yumuşatılmış gösterimi. DOM/THREE yok.
import { HIZ, ZIPLA_V, YERCEKIMI, FENER_HARCAMA, FENER_DOLUM, YANKI_BEKLEME, YANKI_R, ETKILESIM_R } from '../../cekirdek/sabitler.js';
import { kis, uzak, tasi, cakisir, icinde } from '../../cekirdek/geo.js';
import { katiKutu, suY } from './dunya.js';

export const KOS_CARPAN = 1.25;       // Shift: yalnız kolaylık; bulmacalar yürüyüşle ayarlı
export const SU_YAVAS = 0.62;         // suda yürüyen Ela (Kerem yavaşlamaz: ipucu)
export const YANKI_YAKIT = 45;
export const NABIZ = 1.2;             // kayıkta kürek vuruş aralığı
export const BOS_GIR = { x: 0, z: 0, yaw: 0, pitch: 0, zipla: false, kos: false, isik: false, yanki: false, etkiles: false, bag: false, atla: false, nota: 0 };

export const oyuncuYap = () => ({
  p: [0, 0, 0], h: [0, 0, 0], yaw: 0, ay: 0, ap: 0, isik: false, yakit: 100, yerde: true, etk: false,
  yerId: 0, rel: null, g: [0, 0, 0], gyaw: 0, hiz: 0, anim: 'dur', oturuyor: 0, suda: false,
  // yalnız sahibinde
  guvenli: null, koyot: 0, tampon: 0, bitik: false, yankiT: -9, onceki: {}, dusT: 0, izYol: 0,
});
const y2 = (x) => Math.round(x * 100) / 100, y3 = (x) => Math.round(x * 1000) / 1000;
export function paketle(o) {
  const m = [y2(o.p[0]), y2(o.p[1]), y2(o.p[2]), y3(o.yaw), y3(o.ay), y3(o.ap), (o.isik ? 1 : 0) | (o.yerde ? 2 : 0) | (o.etk ? 4 : 0) | (o.oturuyor ? 8 : 0), Math.round(o.yakit)];
  if (o.yerId && o.rel) m.push(o.yerId, o.rel.map(y2));
  return m;
}
export function paketAc(o, m, t) {
  if (!Array.isArray(m) || m.length < 8 || !m.slice(0, 8).every(Number.isFinite)) return;
  const yeni = [m[0], m[1], m[2]]; const dt = kis(t - (o._pt ?? t - 0.05), 0.03, 0.3);
  if (o._pt !== undefined) {
    const v = [0, 1, 2].map((i) => (yeni[i] - o.p[i]) / dt); const buyuk = Math.hypot(...v) > 30;
    for (let i = 0; i < 3; i++) o.h[i] = buyuk ? 0 : o.h[i] * 0.4 + v[i] * 0.6;
  }
  o._pt = t; o.p = yeni; o.yaw = m[3]; o.ay = m[4]; o.ap = kis(m[5], -1.6, 1.6);
  o.isik = !!(m[6] & 1); o.yerde = !!(m[6] & 2); o.etk = !!(m[6] & 4); o.oturuyor = m[6] & 8 ? 1 : 0; o.yakit = kis(m[7], 0, 100);
  o.yerId = m[8] || 0; o.rel = Array.isArray(m[9]) ? m[9] : null;
}

const aciFark = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
export function yerlestir(o, p, yaw) {
  o.p = [...p]; o.g = [...p]; o.h = [0, 0, 0]; o.guvenli = [...p]; o.yerId = 0; o.rel = null;
  if (yaw !== undefined) { o.yaw = o.gyaw = o.ay = yaw; o.ap = 0; }
}

// Yakındaki katılar (sabit kutular seyrek yenilenen bir listeden)
function katilar(s, o, rol) {
  const b = s.bolumVeri;
  if (!s._yakin || s._yakinT < s.t - 0.25 || s._yakinT > s.t || s._yakinB !== b || uzak(s._yakinP, o.p) > 3) {
    s._yakinT = s.t; s._yakinB = b; s._yakinP = [...o.p];
    s._yakin = b.kutular.filter((q) => !q.gecilir && [0, 1, 2].every((e) => o.p[e] > q.k[e] - 9 && o.p[e] < q.k[e + 3] + 9)).map((q) => q.k);
  }
  const l = [...s._yakin];
  for (const v of s.v.values()) { const k = katiKutu(v, rol, s.t); if (k) l.push(k); }
  return l;
}
const kenar = (o, g, ad) => { const v = !!g[ad], e = v && !o.onceki[ad]; o.onceki[ad] = v; return e; };

export function oyuncuAdim(s, dt, ham) {
  const o = s.oy[s.ben], rol = s.rol(s.ben), ort = s.ortak;
  const g = ham ? { ...BOS_GIR, ...ham } : BOS_GIR;
  const bas = {}; for (const a of ['zipla', 'yanki', 'etkiles', 'bag', 'atla']) bas[a] = kenar(o, g, a);
  bas.ileri = kenar(o, { v: g.z > 0.5 }, 'v'); const geriV = g.z < -0.5; bas.geri = geriV && !o.onceki.geriV; o.onceki.geriV = geriV;
  bas.nota = g.nota && g.nota !== o.onceki.nota ? g.nota : 0; o.onceki.nota = g.nota;

  if (bas.atla) s.istek('atla');
  const kilit = ort.asama !== 'oyun' || (ort.sinema && ort.sinema.kilit) || s.t < o.dusT;
  const dusuk = ort.dusuk[s.ben];
  o.etk = !!g.etkiles && !kilit && !dusuk;

  // --- nişan, fener ---
  if (!kilit) { o.ay = g.nisan ? g.nisan[0] : g.yaw; o.ap = kis(g.nisan ? g.nisan[1] : g.pitch, -1.5, 1.5); }
  if (ort.fener === s.ben) {
    const ister = g.isik && !kilit && !dusuk && !o.oturuyor;
    if (o.yakit <= 0) { if (!o.bitik) s.yerelOlay('fenerBitti'); o.bitik = true; }
    if (o.bitik && o.yakit >= 18) o.bitik = false;
    const once = o.isik; o.isik = !!ister && !o.bitik;
    if (o.isik !== once) s.yerelOlay('fener', { acik: o.isik });
    if (!ort.sonsuz) o.yakit = kis(o.yakit + (o.isik ? -FENER_HARCAMA : FENER_DOLUM) * dt, 0, 100); else o.yakit = 100;
  } else o.isik = false;

  // --- yankı ---
  const sesli = rol === 'kerem' ? !ort.sonSes : ort.sonSes;
  if (bas.yanki && !kilit && !dusuk && sesli && s.t - o.yankiT >= YANKI_BEKLEME) {
    o.yankiT = s.t; s.yerelOlay('yankiYerel', { kim: s.ben, p: [...o.p], r: YANKI_R }); s.istek('yanki', { p: o.p.map(y2) });
  }
  if (bas.bag && !kilit && !dusuk && ort.bag >= 100) { s.yerelOlay('bagBasildi', { kim: s.ben }); s.istek('bag'); }

  s.etkilesim = kilit || dusuk ? null : enYakin(s, o, rol);
  if (bas.etkiles && s.etkilesim && !s.etkilesim.tut) s.istek('etkiles', { id: s.etkilesim.id });

  // --- kayıkta ---
  if (ort.binek === 'kayik') {
    const k = s.v.get(ort.kayikId); if (!k) return;
    kayikKonum(o, k, rol); o.yerde = true; o.oturuyor = 1; o.h = [0, 0, 0];
    const yon = kilit ? 0 : bas.ileri || bas.zipla ? 1 : bas.geri ? -1 : 0;
    if (yon && s.t - (o.kurekT ?? -9) >= 0.5) { o.kurekT = s.t; o.kurekYon = yon; s.yerelOlay('kurekYerel', { kim: s.ben, yon }); s.istek('kurek', { yon, t: y3(s.t) }); }
    return;
  }
  // --- oturuyor (piyano, bank) ---
  const otur = ort.otur[s.ben];
  if (otur) {
    const v = s.v.get(otur.id), y = v?.yerler?.[otur.yer];
    if (y) {
      o.p = [...y.p]; o.yaw = y.yaw; o.h = [0, 0, 0]; o.oturuyor = 1; o.yerde = true; o.yerId = 0;
      if (bas.nota && v.t === 'piyano') { s.yerelOlay('notaYerel', { tus: bas.nota, kim: s.ben }); s.istek('nota', { tus: bas.nota }); }
      if ((bas.zipla || Math.abs(g.x) > 0.7 || Math.abs(g.z) > 0.7) && s.t - (o.oturT ?? s.t) > 0.8) { s.istek('kalk'); o.oturT = s.t + 0.5; }
      o.oturT ??= s.t; return;
    }
  }
  o.oturuyor = 0; o.oturT = undefined;

  // --- hareketli zeminle birlikte taşın ---
  const kat = katilar(s, o, rol);
  if (o.yerId) {
    const k = kat.find((q) => q.vid === o.yerId), e = s._hareketOnce;
    if (k && e && e.id === o.yerId) for (let i = 0; i < 3; i++) { const d = k[i] - e.k[i]; if (Math.abs(d) < 1) o.p[i] += d; }
  }
  // --- yürüme ---
  const su = suY(ort.su, s.t); const derin = su - o.p[1];
  const sudaydi = o.suda; o.suda = derin > 0.12;
  let carp = g.kos ? KOS_CARPAN : 1;
  if (rol === 'ela' && derin > 0.45) carp *= SU_YAVAS;
  if (dusuk) carp = 0.16;
  let ix = kilit ? 0 : kis(+g.x || 0, -1, 1), iz = kilit ? 0 : kis(+g.z || 0, -1, 1);
  const n = Math.hypot(ix, iz); if (n > 1) { ix /= n; iz /= n; }
  const S = Math.sin(g.yaw), C = Math.cos(g.yaw);
  const hx = (C * ix - S * iz) * HIZ * carp, hz = (-S * ix - C * iz) * HIZ * carp;
  const tut = 1 - Math.exp(-(o.yerde ? 16 : 7) * dt);
  o.h[0] += (hx - o.h[0]) * tut; o.h[2] += (hz - o.h[2]) * tut;
  if (o.isik) o.yaw += aciFark(o.yaw, o.ay) * (1 - Math.exp(-14 * dt));
  else if (n > 0.1) o.yaw += aciFark(o.yaw, Math.atan2(-hx, -hz)) * (1 - Math.exp(-12 * dt));

  o.koyot = o.yerde ? 0.13 : o.koyot - dt;
  o.tampon = bas.zipla && !kilit && !dusuk ? 0.14 : o.tampon - dt;
  if (o.tampon > 0 && o.koyot > 0) { o.h[1] = ZIPLA_V; o.tampon = 0; o.koyot = 0; o.yerde = false; o.yerId = 0; s.yerelOlay('zipladi', { kim: s.ben }); }
  const vy = o.h[1]; o.h[1] = Math.max(-22, o.h[1] - YERCEKIMI * dt);

  const sonuc = tasi(o.p, [o.h[0] * dt, (vy + o.h[1]) * 0.5 * dt, o.h[2] * dt], kat, o.yerde || o.h[1] <= 0);
  const havada = !o.yerde;
  if (sonuc.yer && o.h[1] <= 0) {
    if (havada && vy < -4) s.yerelOlay('yereIndi', { kim: s.ben, guc: kis(-vy / 14, 0, 1) });
    o.yerde = true; o.h[1] = 0; o.yerId = sonuc.yer.vid || 0;
  } else { o.yerde = false; o.yerId = 0; if (sonuc.tavan && o.h[1] > 0) o.h[1] = 0; }
  if (o.yerId) { const k = kat.find((q) => q.vid === o.yerId); s._hareketOnce = { id: o.yerId, k: [...k] }; o.rel = [o.p[0] - k[0], o.p[1] - k[1], o.p[2] - k[2]]; } else { s._hareketOnce = null; o.rel = null; }
  if (rol === 'ela' && o.suda && !sudaydi) s.yerelOlay('sicrama', { p: [...o.p], guc: kis(-vy / 8, 0.2, 1) });

  // --- güvenli yer ve düşme ---
  if (o.yerde && !dusuk && sonuc.yer && !sonuc.yer.vid && s._yakin.includes(sonuc.yer) && saglam(s._yakin, o.p)) {
    if (!o._gt || s.t - o._gt > 0.2 || s.t < o._gt) { o._gt = s.t; o.guvenli = [...o.p]; }
  }
  const b = s.bolumVeri;
  if (!kilit && (o.p[1] < b.dusmeY || b.dusme?.some((k) => icinde(o.p, k))) ) {
    s.yerelOlay('dustum', { p: [...o.p] }); s.istek('dustum');
    const q = o.guvenli || s.ortak.kayitP[s.ben]; yerlestir(o, q); o.dusT = s.t + 0.45;
  }
}
function saglam(k, p) {
  for (const [dx, dz] of [[0.55, 0.55], [0.55, -0.55], [-0.55, 0.55], [-0.55, -0.55]])
    if (!k.some((q) => Math.abs(q[4] - p[1]) < 0.45 && p[0] + dx > q[0] && p[0] + dx < q[3] && p[2] + dz > q[2] && p[2] + dz < q[5])) return false;
  return !cakisir([p[0], p[1] + 0.02, p[2]], k);
}

export function kayikKonum(o, k, rol) {
  const yan = rol === 'ela' ? -0.62 : 0.62; const c = Math.cos(k.yaw), s = Math.sin(k.yaw);
  o.p = [k.p[0] + c * yan, k.p[1] + 0.25, k.p[2] - s * yan]; o.yaw = k.yaw; o.yerId = 0; o.rel = null;
}

// "E" ile ne yapılabilir?
function enYakin(s, o, rol) {
  const es = s.oy[1 - s.ben], ort = s.ortak;
  if (ort.dusuk[1 - s.ben] && uzak(o.p, es.p) < ETKILESIM_R + 0.4) return { id: 'kaldir', tip: 'kaldir', tut: true };
  let en = null, enD = ETKILESIM_R;
  for (const v of s.v.values()) {
    if (!['hatira', 'telsiz', 'kol', 'piyano', 'oturak', 'devir', 'eskiKayik'].includes(v.t)) continue;
    if (v.alindi || v.kapali || (v.t === 'kol' && (v.aktif && v.kalici || (v.kim && v.kim !== rol)))) continue;
    if ((v.t === 'piyano' || v.t === 'oturak') && (ort.otur[s.ben] || (v.t === 'piyano' && v.aktif))) continue;
    const d = uzak([o.p[0], kis(v.p[1], o.p[1], o.p[1] + 1.7), o.p[2]], v.p) - (v.genis || 0) + (v.duyuldu ? 1 : 0);
    if (d < enD && Math.abs(v.p[1] - o.p[1]) < 2.2) { enD = d; en = { id: v.id, tip: v.t, tut: v.t === 'kol' }; }
  }
  if (!en && ort.verilebilir && rol === 'ela' && uzak(o.p, es.p) < 2.8) en = { id: 'ver', tip: 'ver', tut: false };
  return en;
}

// İki tarafta her kare: gösterim konumu (g), hız, canlandırma önerisi, ayak sesi.
export function gosterim(s, dt) {
  for (const i of [0, 1]) {
    const o = s.oy[i]; const once = o.g; let hedef = o.p;
    if (i !== s.ben) {
      if (s.ortak.binek === 'kayik') { const k = s.v.get(s.ortak.kayikId); if (k) { const q = {}; kayikKonum(q, k, s.rol(i)); hedef = q.p; o.yaw = q.yaw; } }
      else if (o.yerId && o.rel) { const v = s.v.get(o.yerId); const k = v && katiKutu(v, s.rol(i), s.t); if (k) hedef = [k[0] + o.rel[0], k[1] + o.rel[1], k[2] + o.rel[2]]; }
      else hedef = [o.p[0] + o.h[0] * 0.06, o.p[1] + (o.yerde ? 0 : o.h[1] * 0.04), o.p[2] + o.h[2] * 0.06];
      const u = uzak(o.g, hedef) > 4 || s.ortak.binek === 'kayik' ? 1 : 1 - Math.exp(-15 * dt);
      o.g = [0, 1, 2].map((e) => o.g[e] + (hedef[e] - o.g[e]) * u);
      o.gyaw += aciFark(o.gyaw, o.yaw) * (1 - Math.exp(-14 * dt));
      o.suda = suY(s.ortak.su, s.t) - o.p[1] > 0.12;
    } else { o.g = [...o.p]; o.gyaw = o.yaw; }
    const hiz = Math.hypot(o.h[0], o.h[2]); o.hiz = hiz;
    o.anim = s.ortak.dusuk[i] ? 'dusuk' : s.ortak.binek === 'kayik' ? 'kurek' : o.oturuyor ? 'otur' : !o.yerde ? (o.h[1] > 0.5 ? 'zipla' : 'dus') : hiz > 0.6 ? (hiz > 2.6 ? 'kos' : 'yuru') : 'dur';
    if (o.yerde && !o.oturuyor && hiz > 0.6) {
      o.izYol += Math.hypot(o.g[0] - once[0], o.g[2] - once[2]);
      if (o.izYol > 1.7) { o.izYol = 0; s.yerelOlay('adimSesi', { kim: i, p: [...o.g], suda: o.suda && s.rol(i) === 'ela', iz: s.rol(i) === 'ela' }); }
    }
  }
}
