// KARA ZİNDAN görünümü: bir katın durağan dünyası. Harita verisinden birleşik parçalar, kaya kütlesi, pişmiş ışık haritası, keşif karanlığı, alevler.
import { YON } from './harita.js';
import { KAT_HAVA } from './g-kat.js';
import { zindanYama } from './g-golge.js';
import { malzeme } from '../../motor/malzeme.js';
import { I } from './g-efekt.js';

const rasgele = (t) => { let d = t >>> 0 || 1; return () => { let x = (d += 0x6d2b79f5); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
const YAW = { K: 0, D: -Math.PI / 2, G: Math.PI, B: Math.PI / 2 };
const MUM = { candle_lit: 1.02, candle_thin_lit: 1.02, candle_triple: 0.86, candle_melted: 0.7, 'mezarlik:candle_melted': 0.6, 'mezarlik:candle_triple': 0.78, 'mezarlik:skull_candle': 1.2, shelf_small_candles: 0.62, floor_tile_small_decorated: 0.66, 'mezarlik:plaque_candles': 1.05, 'mezarlik:shrine_candles': 1.8 };
const FENER = { 'mezarlik:lantern_standing': 0.45, 'mezarlik:post_lantern': 2.3, 'mezarlik:bench_decorated': 0.8 };

// ---- kodla üretilen küçük modeller (köşe renkli, tek malzeme) ----
export function ozelModeller(T) {
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(1, 1, 1); const h = (c) => { const k = new T.Color(c); return [k.r, k.g, k.b]; };
  const par = (g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, mr = [0, 0.8]) => ({ g, m: new T.Matrix4().compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S), renk: h(c), mr }); void M;
  const kutu = (a, b, c) => new T.BoxGeometry(a, b, c), sil = (a, b, y, n = 8) => new T.CylinderGeometry(a, b, y, n);
  const kitap = (c) => [par(kutu(0.5, 0.13, 0.36), c), par(kutu(0.46, 0.09, 0.35), 0xe9dcb8, 0.03, 0, 0.02)];
  return {
    kitap: [...[0x7d2f2a, 0x2f5a6e, 0x54722f, 0x8a6424].flatMap((c, i) => kitap(c).map((p) => { p.m.premultiply(new T.Matrix4().makeRotationY((i * 1.7) % 1 - 0.4)).premultiply(new T.Matrix4().makeTranslation(((i * 7) % 3 - 1) * 0.06, 0.07 + i * 0.14, 0)); return p; }))],
    kagit: [[0.2, 0.1, 0.4], [-0.35, 0.3, 1.2], [0.1, -0.45, 2.4], [-0.5, -0.3, 0.2], [0.55, -0.2, 3]].map(([x, z, a]) => par(kutu(0.34, 0.012, 0.46), 0xe8d9b0, x, 0.075 + a * 0.004, z, 0, a, 0)),
    kazma: [par(sil(0.045, 0.055, 1.5, 6), 0x7a4f2c, 0, 0.75, 0.12, -0.16), par(kutu(0.95, 0.1, 0.1), 0x8d97a0, 0, 1.42, 0.24, -0.16, 0, 0, [0.6, 0.45]), par(new T.ConeGeometry(0.07, 0.3, 5), 0xa9b2ba, 0.6, 1.39, 0.24, 0, 0, -1.75, [0.6, 0.4])],
    bucket: [par(new T.CylinderGeometry(0.3, 0.22, 0.42, 10, 1, true), 0x7a5535, 0, 0.21, 0), par(new T.TorusGeometry(0.29, 0.022, 5, 14).rotateX(Math.PI / 2), 0x8d97a0, 0, 0.34, 0, 0, 0, 0, [0.7, 0.4]), par(sil(0.22, 0.22, 0.02, 10), 0x3a6f7a, 0, 0.3, 0)],
    cevher: [[0.3, 0.2, 0.16], [-0.3, -0.1, 0.22], [0.05, -0.35, 0.12], [-0.15, 0.35, 0.13]].map(([x, z, r], i) => par(new T.IcosahedronGeometry(r, 0), i % 2 ? 0xd9a23a : 0x6d5b40, x, r * 0.55, z, i, i * 2, 0, i % 2 ? [0.9, 0.35] : [0, 0.9])),
    ray: [par(kutu(0.1, 0.1, 4), 0x6f6a66, -0.6, 0.16, 0, 0, 0, 0, [0.7, 0.45]), par(kutu(0.1, 0.1, 4), 0x6f6a66, 0.6, 0.16, 0, 0, 0, 0, [0.7, 0.45]), ...[-1.5, -0.5, 0.5, 1.5].map((z) => par(kutu(1.7, 0.08, 0.28), 0x5d4128, 0, 0.09, z))],
    vagon: [par(kutu(1.5, 0.9, 2.1), 0x5b4330, 0, 0.95, 0), par(kutu(1.62, 0.14, 2.22), 0x7f868c, 0, 1.4, 0, 0, 0, 0, [0.7, 0.4]), par(kutu(1.62, 0.14, 2.22), 0x7f868c, 0, 0.55, 0, 0, 0, 0, [0.7, 0.4]), ...[[-0.62, -0.7], [0.62, -0.7], [-0.62, 0.7], [0.62, 0.7]].map(([x, z]) => par(sil(0.3, 0.3, 0.14, 12), 0x4c4f55, x, 0.42, z, 0, 0, Math.PI / 2, [0.7, 0.5])), ...[[0, 0, 0.5], [0.35, 0.5, 0.36], [-0.35, -0.5, 0.4], [0.3, -0.5, 0.33]].map(([x, z, r], i) => par(new T.IcosahedronGeometry(r, 0), i % 2 ? 0xe0aa40 : 0x6b5a42, x, 1.45, z, i, i, 0, i % 2 ? [0.9, 0.35] : [0, 0.9]))],
  };
}
// Kilim: hubda, dinlenme odasında ve salonlarda. Kanvasa çizilir.
export function kilimDokusu(T, renk = ['#7c1f22', '#1d3b52', '#d9b26a', '#e9dcc0', '#2b2222'], en = 256, boy = 512) {
  const c = document.createElement('canvas'); c.width = en; c.height = boy; const x = c.getContext('2d'), [a, b, s, k, d] = renk; x.fillStyle = a; x.fillRect(0, 0, en, boy);
  const br = (w, r) => { x.fillStyle = r; x.fillRect(w, w, en - 2 * w, boy - 2 * w); }; br(6, k); br(10, b); br(34, d); br(38, a);
  x.fillStyle = s; for (let i = 0; i < boy; i += 22) for (const q of [22, en - 22]) { x.beginPath(); x.moveTo(q, i); x.lineTo(q + 9, i + 11); x.lineTo(q, i + 22); x.lineTo(q - 9, i + 11); x.fill(); } for (let i = 34; i < en - 30; i += 22) for (const q of [22, boy - 22]) { x.beginPath(); x.moveTo(i, q); x.lineTo(i + 11, q - 9); x.lineTo(i + 22, q); x.lineTo(i + 11, q + 9); x.fill(); }
  const bas = (cx, cy, R, r) => { x.fillStyle = r; x.beginPath(); for (const [u, v] of [[0, -1], [0.34, -0.66], [0.34, -0.34], [0.66, -0.34], [1, 0], [0.66, 0.34], [0.34, 0.34], [0.34, 0.66], [0, 1], [-0.34, 0.66], [-0.34, 0.34], [-0.66, 0.34], [-1, 0], [-0.66, -0.34], [-0.34, -0.34], [-0.34, -0.66]]) x.lineTo(cx + u * R, cy + v * R); x.fill(); };
  for (let i = 0; i < 3; i++) { const cy = (boy * (i + 0.5)) / 3, R = en * 0.33; bas(en / 2, cy, R, k); bas(en / 2, cy, R * 0.86, b); bas(en / 2, cy, R * 0.6, s); bas(en / 2, cy, R * 0.4, a); bas(en / 2, cy, R * 0.18, k); for (const s2 of [-1, 1]) { x.fillStyle = s; x.beginPath(); x.moveTo(en / 2 + s2 * en * 0.31, cy - 74); x.lineTo(en / 2 + s2 * en * 0.31 + 12, cy - 60); x.lineTo(en / 2 + s2 * en * 0.31, cy - 46); x.lineTo(en / 2 + s2 * en * 0.31 - 12, cy - 60); x.fill(); } }
  x.globalAlpha = 0.16; for (let i = 0; i < boy; i += 2) { x.fillStyle = i % 4 ? '#000' : '#fff'; x.fillRect(0, i, en, 1); } x.globalAlpha = 1; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function dunyaKur(G, h, kesifIlk) {
  const { T, motor, U, E } = G, kat = h.kat, H = KAT_HAVA[kat], rs = rasgele(h.tohum * 7 + kat * 131 + 5), sec = (l) => l[Math.floor(rs() * l.length)], kok = new T.Group(); kok.name = 'kat' + (kat + 1); motor.sahne.add(kok); const bosalt = [];
  U.uBoya.value.set(H.boya).multiplyScalar(1.5); U.uBoyaU.value.set(H.boyaU).multiplyScalar(1.5); U.uDoygun.value = H.doygun; U.uKaranlik.value.set(H.karanlik); U.uTepe.value.set(H.ortam.dolgu.ust).multiplyScalar(1.5);
  // ================= bölge ızgarası (1 birim) =================
  const P = 26, X0 = h.sinir[0] - P, Z0 = h.sinir[1] - P, W = Math.ceil(h.sinir[2] + P - X0), D = Math.ceil(h.sinir[3] + P - Z0), bolge = new Int16Array(W * D).fill(-1);
  const icte = (x, z) => h.odaNo(x, z); const ix = (x, z) => Math.floor(z - Z0) * W + Math.floor(x - X0);
  { const q = []; for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const o = icte(X0 + x + 0.5, Z0 + z + 0.5); if (o >= 0) { bolge[z * W + x] = o; q.push(z * W + x); } } const uz = new Uint8Array(W * D); for (let i = 0; i < q.length; i++) { const c = q[i], u = uz[c] + 1; if (u > 9) continue; const x = c % W; for (const k of [x + 1 < W ? c + 1 : -1, x ? c - 1 : -1, c + W, c - W]) if (k >= 0 && k < W * D && bolge[k] < 0) { bolge[k] = bolge[c]; uz[k] = u; q.push(k); } } }
  // ================= yerleşim listeleri =================
  const Ld = { zindan: [], mezarlik: [] }, Lz = { zindan: [], mezarlik: [] }, ozel = [], isiklar = [], kristal = [];
  const koy = (L, m, x, y, z, yaw = 0, olcek = 1) => { const p = m.split(':'); if (p[1]) L.mezarlik.push({ ad: p[1], p: [x, y, z], yaw, olcek }); else L.zindan.push({ ad: m, p: [x, y, z], yaw, olcek }); };
  const alev = (x, y, z, b, guc = 1) => isiklar.push({ p: [x, y, z], b, guc });
  const mumlu = (m, x, y, z, o = 1) => { if (MUM[m] !== undefined) alev(x, y + MUM[m] * o, z, 0.17, 0.42); if (FENER[m] !== undefined) alev(x, y + FENER[m] * o, z, 0, 0.6); };
  const OZ = (G.ozelM ||= ozelModeller(T)); const ozelKoy = (ad, x, y, z, yaw = 0, o = 1) => { if (ad === 'kristal' || ad === 'kristalB') { kristal.push([x, y, z, yaw, ad === 'kristal' ? 0.55 * o : 1.7 * o]); return; } const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), yaw), new T.Vector3(o, o, o)); for (const q of OZ[ad]) ozel.push({ g: q.g, m: new T.Matrix4().multiplyMatrices(m, q.m), renk: q.renk, mr: q.mr }); };
  const her = (m, x, y, z, yaw, o = 1) => { if (OZ[m] || m.startsWith('kristal')) ozelKoy(m, x, y, z, yaw, o); else { koy(Ld, m, x, y, z, yaw, o); mumlu(m, x, y, z, o); } };
  const guneyKose = new Set(); for (const y of h.yerlesim) if (y.etiket === 'duvar' && y.yon === 'G') for (const s of [-2, 2]) guneyKose.add(y.p[0] + s + ',' + y.p[2]);
  const kapiYer = h.kapilar.filter((q) => q.tur !== 'diken').map((q) => q.p);
  const duvarlar = [];
  for (const y of h.yerlesim) {
    const L = y.etiket === 'zemin' ? Lz : Ld, ad = (y.paket === 'mezarlik' ? 'mezarlik:' : '') + y.ad, [x, yy, z] = y.p;
    if (y.etiket === 'duvar') {
      if (y.yon === 'G') { koy(L, rs() < 0.3 ? 'barrier_column' : 'barrier', x, 0, z, y.yaw); continue; }
      const oda = h.odalar[y.oda]; let d = ad; if (oda?.tip === 'patron' && kat === 1 && y.yon === 'K') d = Math.abs(x - oda.m[0]) < 3 ? 'wall_gated' : 'wall_pillar'; if (oda?.tip === 'patron' && kat === 2 && d !== 'wall_pillar') d = 'wall_shelves'; if (kat === 3 && d === 'wall_open_scaffold') d = 'wall_scaffold';
      koy(L, d, x, 0, z, y.yaw); duvarlar.push({ x, z, yon: y.yon, d, oda: y.oda, yaw: y.yaw }); continue;
    }
    if (y.etiket === 'kose') { koy(L, guneyKose.has(x + ',' + z) ? 'column' : 'pillar', x, 0, z, 0, guneyKose.has(x + ',' + z) ? 1.55 : 1); continue; }
    if (y.etiket === 'mesale') { koy(L, 'torch_mounted', x, yy, z, y.yaw); continue; }
    if (y.etiket === 'sutun') { const o = h.odalar[y.oda], dx = o.m[0] - x, dz = o.m[1] - z, yn = Math.abs(dx) > Math.abs(dz) && dz < 2 ? (dx > 0 ? 'B' : 'D') : 'K', [ux, uz] = YON[yn]; if (o.tip === 'patron' || o.tip === 'kacis' || rs() < 0.42) { koy(Ld, 'torch_mounted', x - ux * 0.62, 2.15, z - uz * 0.62, YAW[yn]); alev(x - ux * 1.08, 2.75, z - uz * 1.08, 0.4, 1); } }
    koy(L, ad, x, yy, z, y.yaw, y.olcek); if (y.etiket === 'sus') mumlu(ad, x, yy, z);
  }
  for (const i of h.isiklar) alev(i.p[0], i.p[1], i.p[2], 0.42, 1);
  // ---- duvar süsü ve dip eşyaları (çarpışma alanı dışında, duvara yapışık) ----
  const dolu = new Set(h.isiklar.map((i) => Math.round(i.p[0]) + ',' + Math.round(i.p[2]))); const mesaleli = (d) => { const [dx, dz] = YON[d.yon]; return dolu.has(Math.round(d.x - dx) + ',' + Math.round(d.z - dz)); };
  const bayrakli = new Set(h.yerlesim.filter((y) => y.etiket === 'bayrak').map((y) => y.p[0] + ',' + y.p[2]));
  for (const d of duvarlar) {
    if (d.oda >= 1000) continue; const [dx, dz] = YON[d.yon], ic = [-dx, -dz], yn = [dz, dx]; const kapida = kapiYer.some((k) => Math.hypot(k[0] - d.x, k[2] - d.z) < 3);
    if (d.d === 'wall' && !mesaleli(d) && !bayrakli.has(d.x + ',' + d.z) && rs() < 0.62) { let t = 0; for (const s of H.duvarSus) t += s[2]; let r = rs() * t; for (const s of H.duvarSus) if ((r -= s[2]) <= 0) { const m = s[0], y = s[1], a = m === 'sword_shield' || m.startsWith('sword_shield') || m === 'keyring_hanging' ? 0.55 : m === 'shelves' ? 0 : 0.5; koy(Ld, m, d.x + ic[0] * a, y, d.z + ic[1] * a, d.yaw); if (m === 'shelf_small_candles') alev(d.x + ic[0] * 0.75, y + 0.55, d.z + ic[1] * 0.75, 0.16, 0.5); break; } }
    const n = kapida ? 0 : rs() < 0.7 ? 1 + Math.floor(rs() * 2.4) : 0; for (let i = 0; i < n; i++) { const u = (i + 0.5 + (rs() - 0.5) * 0.7) / n * 3 - 1.5, m = sec(H.dip), g = m === 'ribcage' ? 0.95 : 0.86; const o = m.includes('skull') ? 0.55 : m.includes('bone') || m === 'mezarlik:ribcage' ? 0.85 : m.startsWith('trunk') ? 0.85 : m.startsWith('coin') || m.startsWith('plate') ? 0.7 : m === 'barrel_small' || m === 'stool' ? 0.8 : 0.85; her(m, d.x + ic[0] * g + yn[0] * u, m.includes('bone') ? 0.12 : m === 'keyring' ? 0.1 : m === 'mezarlik:ribcage' ? 0.3 : 0.04, d.z + ic[1] * g + yn[1] * u, d.yaw + (m === 'kazma' ? 0 : (rs() - 0.5) * 1.4), o); }
  }
  // ---- yere serpilen yassı parçalar ----
  for (const o of h.odalar) { const n = Math.round(o.w * o.h * 0.17); for (let i = 0; i < n; i++) { const x = o.x0 + 2 + rs() * (o.x1 - o.x0 - 4), z = o.z0 + 2 + rs() * (o.z1 - o.z0 - 4); if (icte(x, z) !== o.i || h.tuzaklar.some((t) => Math.hypot(t.p[0] - x, t.p[2] - z) < 4)) continue; const m = sec(H.yer); if (OZ[m]) ozelKoy(m, x, 0.03, z, rs() * 6, 0.9 + rs() * 0.4); else koy(Lz, m, x, m.startsWith('mezarlik:path') ? 0.03 : m.includes('weeds') ? -0.045 : 0.02, z, Math.floor(rs() * 4) * 1.5708, m.startsWith('mezarlik:path') ? 0.8 : 1); } }
  const kilimler = []; const kilim = (x, z, en, boy, yaw, no = 0) => kilimler.push([x, z, en, boy, yaw, no]);
  // ---- odaya özel sahneler ----
  for (const o of h.odalar) {
    const [mx, mz] = o.m;
    if (o.tip === 'ocak') { kilim(mx, mz + 5.4, 3.2, 6.4, Math.PI / 2, kat); }
    if (o.tip === 'kuyu') { const s = o.nokta.S || [], b = o.nokta.B?.[0]; if (b) kilim(b[0], b[1] + 0.2, 3, 5.6, Math.abs(o.yon === 'D' || o.yon === 'B' ? 0 : Math.PI / 2), 1); void s; }
    if (o.tip === 'patron' && kat === 1) for (let i = -3; i <= 3; i++) kilim(mx, mz + i * 4.6, 3.4, 4.6, 0, 2);
    if (o.tip === 'patron' && kat === 3) for (let i = -1; i <= 3; i++) kilim(mx, mz + i * 4.6 + 1, 3.4, 4.6, 0, 3);
    if (kat === 3 && o.tip === 'savas' && o.w >= 6) { const yatay = rs() < 0.5; for (let i = -2; i <= 2; i++) ozelKoy('ray', mx + (yatay ? i * 4 : 0), 0.02, mz + (yatay ? 0 : i * 4), yatay ? Math.PI / 2 : 0); }
  }
  // ================= kaya kütlesi: zindan toprağa oyulmuş =================
  const nx = Math.floor(W / 2) + 1, nz = Math.floor(D / 2) + 1, RX = Math.floor(h.sinir[0] / 4) * 4 - 2 - 24, RZ = Math.floor(h.sinir[1] / 4) * 4 - 2 - 24, RY = new Float32Array(nx * nz), RT = new Uint8Array(nx * nz); const gur = (x, z) => Math.sin(x * 0.31 + Math.sin(z * 0.23) * 2) * 0.5 + Math.sin(z * 0.37 + Math.sin(x * 0.19) * 2.3) * 0.5;
  const guneyUz = (x, z) => { for (let i = 1; i <= 16; i++) if (icte(x, z - i) >= 0) return i; return 99; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = RX + i * 2, z = RZ + j * 2, c = [icte(x - 0.5, z - 0.5), icte(x + 0.5, z - 0.5), icte(x - 0.5, z + 0.5), icte(x + 0.5, z + 0.5)], n = c.filter((q) => q >= 0).length, k = j * nx + i; if (n === 4) { RT[k] = 2; RY[k] = -1; continue; }
    if (n) { const kuzeyde = c[0] >= 0 || c[1] >= 0, guneyde = c[2] >= 0 || c[3] >= 0; RT[k] = 1; RY[k] = kuzeyde && !guneyde ? 0.75 : 3.72; continue; }
    const r = ((Math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1 + 1) % 1; let y = 4.4 + gur(x, z) * 1.0 + r * 1.1; const g = Math.min(guneyUz(x, z), guneyUz(x - 2, z) + 1, guneyUz(x + 2, z) + 1); if (g < 90) y = Math.min(y, 0.35 + g * 0.62 + r * 0.6); RY[k] = y;
  }
  { const poz = [], ind = [], no = new Int32Array(nx * nz).fill(-1); const v = (k) => { if (no[k] < 0) { const i = k % nx, j = (k / nx) | 0, r = RT[k] ? 0 : 1; no[k] = poz.length / 3; poz.push(RX + i * 2 + r * (((i * 7 + j * 13) % 10) / 10 - 0.45), RY[k], RZ + j * 2 + r * (((i * 5 + j * 11) % 10) / 10 - 0.45)); } return no[k]; };
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; if (icte(RX + i * 2 + 1, RZ + j * 2 + 1) >= 0) continue; if (bolge[Math.min(D - 1, Math.max(0, Math.floor(RZ + j * 2 + 1 - Z0))) * W + Math.min(W - 1, Math.max(0, Math.floor(RX + i * 2 + 1 - X0)))] < 0) continue; if ((i + j) & 1) ind.push(v(a), v(c), v(b), v(b), v(c), v(d)); else ind.push(v(a), v(c), v(d), v(a), v(d), v(b)); }
    const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.Float32BufferAttribute(poz, 3)); g0.setIndex(ind); const g = g0.toNonIndexed(); g0.dispose(); g.computeVertexNormals(); const m = malzeme('kaya', { tekil: true, renk: H.kaya, olcek: 4 }); zindanYama(m, U, 'c'); const o = new T.Mesh(g, m); o.receiveShadow = true; o.castShadow = false; kok.add(o); bosalt.push(() => { g.dispose(); m.dispose(); }); }
  // kayanın üstünde siluetler: kuzey duvarlarının ardında, odayı çevreleyen derinlik
  const kayaY = (x, z) => { const i = Math.round((x - RX) / 2), j = Math.round((z - RZ) / 2); return i < 0 || j < 0 || i >= nx || j >= nz ? 4 : RY[j * nx + i]; };
  for (const d of duvarlar) { if (d.yon === 'G' || rs() > H.ustSik) continue; const [dx, dz] = YON[d.yon], u = 2.4 + rs() * 2.6, x = d.x + dx * u + (rs() - 0.5) * 2, z = d.z + dz * u + (rs() - 0.5) * 2; let bos = 1; for (const [a, b] of [[0, 0], [2.4, 0], [-2.4, 0], [0, 2.4], [0, -2.4], [0, -4.5]]) if (icte(x + a, z + b) >= 0) bos = 0; if (!bos) continue; const m = sec(H.ust); if (m === 'mezarlik:crypt' && rs() < 0.7) continue; her(m, x, kayaY(x, z) - 0.35, z, d.yaw + (rs() - 0.5) * 0.7, m === 'mezarlik:crypt' ? 0.6 : 0.9 + rs() * 0.35); }
  // ================= malzemeler ve birleşik parçalar =================
  const cevre = {}; for (const p of ['zindan', 'mezarlik']) { cevre[p] = zindanYama(motor._matKopya(motor.varlik.malzeme(p)), U, 'c'); cevre[p].userData.ortak = false; bosalt.push(() => cevre[p].dispose()); }
  for (const p of ['zindan', 'mezarlik']) { if (Ld[p].length) kok.add(motor.varlik.sahnele(p, Ld[p], { hucre: 22, golge: true, mat: cevre[p] })); if (Lz[p].length) kok.add(motor.varlik.sahnele(p, Lz[p], { hucre: 26, golge: false, mat: cevre[p] })); }
  const renkli = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }); zindanYama(renkli, U, 'c'); bosalt.push(() => renkli.dispose()); if (ozel.length) { const g = motor.varlik.birlestir(ozel, { renk: true, uv: false }); const o = new T.Mesh(g, renkli); o.castShadow = o.receiveShadow = true; kok.add(o); }
  if (kristal.length) { const g = new T.ConeGeometry(0.16, 1, 5).translate(0, 0.5, 0), m = new T.MeshStandardMaterial({ color: 0x0d3a3c, emissive: 0x35d8cc, emissiveIntensity: 1.35, roughness: 0.2 }); zindanYama(m, U, 'c'); const n = kristal.length * 5, o = new T.InstancedMesh(g, m, n), q = new T.Object3D(); q.rotation.order = 'YXZ'; let k = 0; for (const [x, y, z, yw, b] of kristal) { for (let i = 0; i < 5; i++) { const a = yw + i * 1.4; q.position.set(x + Math.sin(a) * 0.16 * b * (i ? 1 : 0), y, z + Math.cos(a) * 0.16 * b * (i ? 1 : 0)); q.rotation.set(i ? 0.42 : 0.05, a, 0); const s = b * (i ? 0.5 + ((i * 7) % 4) * 0.12 : 1); q.scale.set(s * 1.1, s, s * 1.1); q.updateMatrix(); o.setMatrixAt(k++, q.matrix); } isiklar.push({ p: [x, y + 0.6, z], b: 0, guc: 0.45 * Math.min(1.6, b), renk: 0x2fd0c4 }); } o.castShadow = false; o.computeBoundingSphere(); kok.add(o); bosalt.push(() => m.dispose()); }
  // kilimler
  const KR = [['#6d2324', '#1f4a55', '#c9a45c', '#e2d6b8', '#241c1c'], ['#7a2b22', '#24425c', '#d9a848', '#ecdfc0', '#2b1f1c'], ['#7b1a1e', '#17263e', '#d4a24a', '#e6d7b4', '#1c1416'], ['#6a1d1c', '#3a2a12', '#e2b04a', '#f0dfb4', '#1a1208']]; const dk = new Map();
  for (const [x, z, en, boy, yaw, no] of kilimler) { if (!dk.has(no)) { const t = kilimDokusu(T, KR[no]), m = new T.MeshStandardMaterial({ map: t, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); zindanYama(m, U, 'e'); dk.set(no, m); bosalt.push(() => { t.dispose(); m.dispose(); }); } const g = new T.PlaneGeometry(en, boy, 6, 14).rotateX(-Math.PI / 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, 0.085 + Math.max(0, Math.sin(a.getX(i) * 3.1 + a.getZ(i) * 2.3)) * 0.018); g.computeVertexNormals(); const o = new T.Mesh(g, dk.get(no)); o.position.set(x, 0, z); o.rotation.y = yaw; o.receiveShadow = true; kok.add(o); }

  // ================= pişmiş ışık haritası (0,5 birim) =================
  const LW = W * 2, LD = D * 2, kati = new Uint8Array(LW * LD), lx = (x) => (x - X0) * 2, lz = (z) => (z - Z0) * 2;
  for (let j = 0; j < LD; j++) for (let i = 0; i < LW; i++) if (icte(X0 + (i + 0.5) / 2, Z0 + (j + 0.5) / 2) < 0) kati[j * LW + i] = 1;
  for (const k of h.katilar) { if (k[4]) continue; for (let j = Math.floor(lz(k[1] + 0.12)); j < lz(k[3] - 0.12); j++) for (let i = Math.floor(lx(k[0] + 0.12)); i < lx(k[2] - 0.12); i++) if (i >= 0 && j >= 0 && i < LW && j < LD) kati[j * LW + i] = 1; }
  const LR = new Float32Array(LW * LD * 3), LY = new Float32Array(LW * LD * 2), LT = new Float32Array(LW * LD), K = new T.Color();
  function isikBas(p, renk, guc, menzil) { K.set(renk); const r = K.r * guc, g = K.g * guc, b = K.b * guc, cx = lx(p[0]), cz = lz(p[2]), R = menzil * 2; const i0 = Math.max(0, Math.floor(cx - R)), i1 = Math.min(LW - 1, Math.ceil(cx + R)), j0 = Math.max(0, Math.floor(cz - R)), j1 = Math.min(LD - 1, Math.ceil(cz + R));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * LW + i; if (kati[k]) continue; const dx = i + 0.5 - cx, dz = j + 0.5 - cz, m = Math.hypot(dx, dz); if (m > R) continue; const n = Math.ceil(m / 1.1); let ac = 1; for (let q = 1; q < n && ac > 0; q++) { const u = q / n, a = Math.floor(cx + dx * u), c = Math.floor(cz + dz * u); if (kati[c * LW + a] && q > 2) ac -= 0.5; } if (ac <= 0) continue;
      const d = m / 2, f = (ac * (1 - (m / R) ** 2) ** 2) / (0.62 + d * d * 0.085); LR[k * 3] += r * f; LR[k * 3 + 1] += g * f; LR[k * 3 + 2] += b * f; LY[k * 2] -= (dx / (m + 1)) * f * guc; LY[k * 2 + 1] -= (dz / (m + 1)) * f * guc; LT[k] += f * guc; } }
  for (const i of isiklar) isikBas(i.p, i.renk ?? (i.guc < 1 ? H.alevIc : H.mesale), (i.guc < 1 ? 0.55 * i.guc : 0.72) * H.mesaleGuc, i.guc < 1 ? 4.5 + i.guc * 4 : 16);
  // katıların içine ve kenarına ışık sızdır, yumuşat
  { const N = new Float32Array(LR.length); for (let t = 0; t < 3; t++) { N.set(LR); for (let j = 1; j < LD - 1; j++) for (let i = 1; i < LW - 1; i++) { const k = j * LW + i; if (kati[k]) { let a = 0, b = 0, c = 0, n = 0; for (const q of [k - 1, k + 1, k - LW, k + LW]) if (LR[q * 3] + LR[q * 3 + 2] > 0) { a += LR[q * 3]; b += LR[q * 3 + 1]; c += LR[q * 3 + 2]; n++; } if (n) { N[k * 3] = (a / n) * 0.72; N[k * 3 + 1] = (b / n) * 0.72; N[k * 3 + 2] = (c / n) * 0.72; } } else for (let c = 0; c < 3; c++) N[k * 3 + c] = LR[k * 3 + c] * 0.5 + (LR[(k - 1) * 3 + c] + LR[(k + 1) * 3 + c] + LR[(k - LW) * 3 + c] + LR[(k + LW) * 3 + c]) * 0.125; } LR.set(N); } }
  { const f = new T.Color(H.genel); for (let k = 0; k < LW * LD; k++) { const g = kati[k] ? 0.55 : 1; LR[k * 3] += f.r * g; LR[k * 3 + 1] += f.g * g; LR[k * 3 + 2] += f.b * g; } }
  const hf = T.DataUtils.toHalfFloat, L16 = new Uint16Array(LW * LD * 4), Y8 = new Uint8Array(LW * LD * 4); for (let k = 0; k < LW * LD; k++) { L16[k * 4] = hf(Math.min(9, LR[k * 3])); L16[k * 4 + 1] = hf(Math.min(9, LR[k * 3 + 1])); L16[k * 4 + 2] = hf(Math.min(9, LR[k * 3 + 2])); L16[k * 4 + 3] = 15360; const t = LT[k] || 1; Y8[k * 4] = Math.max(0, Math.min(255, 127.5 + (LY[k * 2] / t) * 127)); Y8[k * 4 + 1] = Math.max(0, Math.min(255, 127.5 + (LY[k * 2 + 1] / t) * 127)); Y8[k * 4 + 3] = 255; }
  const doku = (v, w, d, f, t) => { const q = new T.DataTexture(v, w, d, f, t); q.magFilter = q.minFilter = T.LinearFilter; q.wrapS = q.wrapT = T.ClampToEdgeWrapping; q.unpackAlignment = 1; q.needsUpdate = true; return q; };
  const tL = doku(L16, LW, LD, T.RGBAFormat, T.HalfFloatType), tY = doku(Y8, LW, LD, T.RGBAFormat, T.UnsignedByteType), KV = new Uint8Array(W * D), tK = doku(KV, W, D, T.RedFormat, T.UnsignedByteType); U.tIsikH.value = tL; U.tIsikY.value = tY; U.tKesif.value = tK; U.uHar.value.set(X0, Z0, 1 / W, 1 / D); bosalt.push(() => { tL.dispose(); tY.dispose(); tK.dispose(); });

  // ================= keşif =================
  const bol = new Map(); const kesKay = new Float32Array(W * D), kesAra = new Float32Array(W * D); for (let i = 0; i < W * D; i++) { const b = bolge[i]; if (b >= 0 && !bol.has(b)) bol.set(b, { hedef: 0, x: 0, z: 0, R: 0, ilk: 0, l: [] }); if (b >= 0) bol.get(b).l.push(i); }
  let kirli = true;
  // bölgeyi (oda no ya da 1000+koridor) aç; p: dalganın başladığı yer
  const ac = (b, p, hemen = false, oran = 1) => { const q = bol.get(b); if (!q || q.hedef >= oran) return false; const yeni = q.hedef === 0; q.eski = q.hedef; q.hedef = oran; q.x = p ? p[0] : 0; q.z = p ? p[1] : 0; q.R = hemen ? 999 : 0; q.surer = !hemen; kirli = true; return yeni; };
  const acik = (b) => (bol.get(b)?.hedef || 0);
  function kesifYaz(dt) {
    let sur = false; for (const q of bol.values()) if (q.surer) { q.R += dt * (14 + q.R * 1.3); if (q.R > 75) { q.surer = false; q.R = 999; } sur = true; } if (!sur && !kirli) return; kirli = false;
    for (const q of bol.values()) { const e = q.eski || 0; if (q.R >= 999) { for (const i of q.l) kesKay[i] = q.hedef; continue; } if (!q.hedef) { for (const i of q.l) kesKay[i] = 0; continue; } for (const i of q.l) { const x = X0 + (i % W) + 0.5 - q.x, z = Z0 + ((i / W) | 0) + 0.5 - q.z, d = Math.sqrt(x * x + z * z), v = (q.R - d) / 5; kesKay[i] = Math.max(e, (v < 0 ? 0 : v > 1 ? 1 : v) * q.hedef); } }
    for (let j = 1; j < D - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; kesAra[k] = (kesKay[k] * 2 + kesKay[k - 1] + kesKay[k + 1] + kesKay[k - W] + kesKay[k + W]) / 6; }
    for (let j = 1; j < D - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; KV[k] = ((kesAra[k] * 2 + kesAra[k - 1] + kesAra[k + 1] + kesAra[k - W] + kesAra[k + W]) / 6) * 255; } tK.needsUpdate = true;
  }
  const gorunur = (x, z) => { const i = Math.floor(x - X0), j = Math.floor(z - Z0); return i < 0 || j < 0 || i >= W || j >= D ? 0 : KV[j * W + i] / 255; };

  // ================= alevler ve gerçek ışıklar =================
  const A = E.alevler; A.bas(); const AI = new T.Color(H.alevIc), AD = new T.Color(H.mesale); for (const i of isiklar) { if (i.b > 0.3) { A.yaz(i.p[0], i.p[1] - 0.18, i.p[2], I.alev, 0.52, 1.25, (i.p[0] * 0.37 + i.p[2] * 0.19) % 7, 1, AD.r * 3.4, AD.g * 3.0, AD.b * 2.4, 0.92, 0, 1, 0, 0); A.yaz(i.p[0], i.p[1] + 0.15, i.p[2], I.parilti, 2.3, 2.3, 0, 0.2, AD.r * 1.6, AD.g * 1.5, AD.b * 1.2, 1, 0, 1, 0, 0); } else if (i.b > 0) { A.yaz(i.p[0], i.p[1] - 0.04, i.p[2], I.alev, 0.14, 0.42, (i.p[0] * 1.7 + i.p[2]) % 9, 1, AI.r * 3.2, AI.g * 2.6, AI.b * 1.6, 0.9, 0, 1, 0, 0); A.yaz(i.p[0], i.p[1] + 0.08, i.p[2], I.parilti, 0.8, 0.8, 0, 0.2, AI.r * 1.4, AI.g * 1.1, AI.b * 0.7, 1, 0, 1, 0, 0); } else if (i.b === 0 && !i.renk) A.yaz(i.p[0], i.p[1], i.p[2], I.parilti, 0.9, 0.9, 0, 0.3, 1.8, 1.2, 0.5, 1, 0, 1, 0, 0); else if (i.renk) A.yaz(i.p[0], i.p[1] + 0.2, i.p[2], I.parilti, 1.5, 1.5, 0, 0.18, 0.4, 1.7, 1.6, 1, 0, 1, 0, 0); }
  // ay / pencere / gökışığı huzmeleri
  const huzme = (x, z, en, boy, renk, al, dx = 0.35, dz = -0.25) => A.yaz(x + dx * boy, boy * 0.94, z + dz * boy, I.huzme, en, boy * 1.12, (x * 0.13 + z * 0.29) % 5, al, renk.r, renk.g, renk.b, 1, -dx, -0.94, -dz, 0);
  const HR = new T.Color(H.ortam.gunes.renk).multiplyScalar(1.05); for (const o of h.odalar) { const n = o.tip === 'patron' ? 5 : o.tip === 'ocak' ? 3 : o.w > 6 ? 2 : 1; for (let i = 0; i < n; i++) { const x = o.m[0] + (i - (n - 1) / 2) * 5 + rs() * 2, z = o.m[1] + (rs() - 0.5) * (o.z1 - o.z0) * 0.4; huzme(x, z, 1.5 + rs() * 1.6, 13, HR, (o.tip === 'patron' || o.tip === 'ocak' ? 0.26 : 0.16) * (kat === 3 ? 0.65 : 1)); } } A.bit();
  const sanal = h.isiklar.map((i) => motor.isik({ p: i.p, renk: H.mesale, guc: 0.95, menzil: 7.5, titrek: 0.3, oncelik: 0.55 })); for (const s of sanal) s.acik = false; bosalt.push(() => sanal.forEach((s) => s.kapat()));

  // ================= yerden yükselen sis =================
  const [sr, sa] = H.sisR; const sm = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uZz: U.uZz, tKesif: U.tKesif, uHar: U.uHar, tG: U.tGz, uR: { value: new T.Color(sr) }, uA: { value: sa }, uOyA: U.uOyA, uOyB: U.uOyB }, vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `varying vec3 vW; uniform float uZz, uA; uniform vec3 uR; uniform sampler2D tG, tKesif; uniform vec4 uHar, uOyA, uOyB; void main() { vec2 p = vW.xz; float n = texture2D( tG, p * 0.021 + vec2( uZz * 0.0065, uZz * 0.003 ) ).r, n2 = texture2D( tG, p * 0.057 - vec2( uZz * 0.009, -uZz * 0.006 ) ).a; float k = texture2D( tKesif, ( p - uHar.xy ) * uHar.zw ).r; float a = smoothstep( 0.42, 0.95, n * 0.72 + n2 * 0.5 ) * uA; float d = min( distance( p, uOyA.xz ), distance( p, uOyB.xz ) ); a *= 0.35 + 0.65 * smoothstep( 1.0, 5.0, d ); a *= smoothstep( 0.1, 0.9, k ); if ( a < 0.004 ) discard; gl_FragColor = vec4( uR * ( 0.5 + 0.7 * n2 ), a ); }` });
  const sg = new T.PlaneGeometry(W, D).rotateX(-Math.PI / 2); for (const y of [0.35, 0.8]) { const o = new T.Mesh(sg, sm); o.position.set(X0 + W / 2, y, Z0 + D / 2); o.renderOrder = 28; o.layers.set(1); kok.add(o); } bosalt.push(() => { sg.dispose(); sm.dispose(); });

  if (kesifIlk) kesifIlk(ac); kesifYaz(0);
  return {
    kok, kat, H, ac, acik, gorunur, bol, cevre, isiklar, X0, Z0, W, D,
    guncelle(dt, p) { kesifYaz(dt); U.uTitre.value = 0.94 + 0.04 * Math.sin(U.uZz.value * 7.3) + 0.03 * Math.sin(U.uZz.value * 17.1 + 1.2); for (let i = 0; i < sanal.length; i++) { const s = sanal[i], d = Math.abs(s.p[0] - p[0]) + Math.abs(s.p[2] - p[2]); s.acik = d < 22 && gorunur(s.p[0], s.p[2]) > 0.5; } },
    kapat() { for (const f of bosalt) f(); kok.traverse((o) => { if (o.isMesh && o.geometry && !o.geometry.userData.ortak) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); kok.removeFromParent(); },
  };
}
