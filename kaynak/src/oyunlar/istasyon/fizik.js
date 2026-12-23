// Işın testleri ve yürüme ağı (katı kutulardan kendiliğinden kurulur).
import { DUSMAN } from './veri.js';

// Işın-kutu: giriş mesafesi, yoksa -1. n: çarpılan eksen (1..3, işaretli)
let _n = 0;
export function isinKutu(a, d, k, en) {
  let t0 = 0, t1 = en; _n = 0;
  for (let i = 0; i < 3; i++) {
    const di = d[i];
    if (di > -1e-9 && di < 1e-9) { if (a[i] < k[i] || a[i] > k[i + 3]) return -1; continue; }
    let g = (k[i] - a[i]) / di, c = (k[i + 3] - a[i]) / di, y = -(i + 1);
    if (g > c) { const x = g; g = c; c = x; y = i + 1; }
    if (g > t0) { t0 = g; _n = y; }
    if (c < t1) t1 = c;
    if (t0 > t1) return -1;
  }
  return t0;
}
export function isinDunya(a, d, en, katilar) {
  let m = en, n = 0, k = null;
  for (const q of katilar) { const t = isinKutu(a, d, q, m); if (t >= 0 && t < m && _n) { m = t; n = _n; k = q; } }
  if (!k) return null;
  const nor = [0, 0, 0]; nor[Math.abs(n) - 1] = Math.sign(n);
  return { m, n: nor, k, p: [a[0] + d[0] * m, a[1] + d[1] * m, a[2] + d[2] * m] };
}
export function gorus(a, b, katilar) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], u = Math.hypot(d[0], d[1], d[2]);
  if (u < 1e-3) return true;
  d[0] /= u; d[1] /= u; d[2] /= u;
  for (const q of katilar) if (isinKutu(a, d, q, u) >= 0) return false;
  return true;
}
export function isinKure(a, d, c, r) {
  const x = c[0] - a[0], y = c[1] - a[1], z = c[2] - a[2];
  const b = x * d[0] + y * d[1] + z * d[2], e = x * x + y * y + z * z - r * r;
  if (e <= 0) return 0; if (b < 0) return -1;
  const q = b * b - e; return q < 0 ? -1 : b - Math.sqrt(q);
}
// Yerel (ön = -z) noktayı dünyaya çevirir
export const donustur = (p, yaw, q) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [p[0] + q[0] * c + q[2] * s, p[1] + q[1], p[2] - q[0] * s + q[2] * c]; };

// Işın düşmanın hangi bölgesine değiyor? { m, b } | null. pay: küçük tolerans
export function isinDusman(a, d, tur, p, yaw, kalkanVar, acik, en, pay = 0.05) {
  const D = DUSMAN[tur]; const oy = p[1] + D.boy / 2;
  if (isinKure(a, d, [p[0], tur === 'ucan' ? p[1] : oy, p[2]], Math.max(D.boy, D.yaricap * 2) + 0.9) < 0) return null;
  let iyi = null;
  for (const k of D.kure) {
    const t = isinKure(a, d, donustur(p, yaw, k.p), k.r + pay);
    if (t < 0 || t > en) continue;
    const ozel = k.b !== 'govde';
    const ac = k.hep || (acik && acik.includes(k.b));
    // Açık zayıf nokta gövdeye gömülü olsa da öne alınır (nişanı ödüllendir).
    const s = ozel && ac ? t - 0.35 : t + (ozel ? 0.02 : 0);
    if (!iyi || s < iyi.s) iyi = { s, m: t, b: k.b, acik: ozel && ac };
  }
  if (D.kalkan && kalkanVar) {
    const c = Math.cos(yaw), s = Math.sin(yaw), g = [a[0] - p[0], a[1] - p[1], a[2] - p[2]];
    const lz = g[0] * s + g[2] * c, dz = d[0] * s + d[2] * c, lx = g[0] * c - g[2] * s, dx = d[0] * c - d[2] * s;
    if (dz > 0.05 && lz < D.kalkan.z) { // önden geliyor
      const t = (D.kalkan.z - lz) / dz, x = lx + dx * t, y = g[1] + d[1] * t;
      if (t <= en && Math.abs(x) < D.kalkan.x && y > D.kalkan.y0 && y < D.kalkan.y1 && (!iyi || t < iyi.m)) iyi = { m: t, b: 'kalkan', acik: false };
    }
  }
  return iyi;
}

// ---- Yürüme ağı: 1 m'lik hücreler, çok katlı ----
export class Ag {
  // katilar: sabit kutular (köprüler dahil), sinir: [x0,z0,x1,z1]
  constructor(katilar, sinir, atlama = []) {
    const [x0, z0, x1, z1] = sinir; this.x0 = x0; this.z0 = z0;
    const nx = (this.nx = Math.ceil(x1 - x0)), nz = (this.nz = Math.ceil(z1 - z0));
    this.hucre = Array.from({ length: nx * nz }, () => []); this.dug = []; // [x,y,z]
    const kova = Array.from({ length: nx * nz }, () => []);
    for (const k of katilar) {
      const a = Math.max(0, Math.floor(k[0] - x0 - 1)), b = Math.min(nx - 1, Math.floor(k[3] - x0 + 1));
      const c = Math.max(0, Math.floor(k[2] - z0 - 1)), e = Math.min(nz - 1, Math.floor(k[5] - z0 + 1));
      for (let j = c; j <= e; j++) for (let i = a; i <= b; i++) kova[j * nx + i].push(k);
    }
    this.kova = kova;
    const R = 0.4;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + i + 0.5, z = z0 + j + 0.5, kk = kova[j * nx + i];
      const ust = new Set();
      for (const k of kk) if (x > k[0] && x < k[3] && z > k[2] && z < k[5]) ust.add(+k[4].toFixed(3));
      for (const h of [...ust].sort((a, b) => a - b)) {
        if (this._dolu(kk, x, z, h, R)) continue;
        this.hucre[j * nx + i].push(this.dug.length); this.dug.push([x, h, z]);
      }
    }
    const N = this.dug.length; this.kom = Array.from({ length: N }, () => []); this.ters = Array.from({ length: N }, () => []);
    const bagla = (a, b, m, tip) => { this.kom[a].push([b, m, tip]); this.ters[b].push([a, m, tip]); };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) for (const a of this.hucre[j * nx + i]) {
      const h = this.dug[a][1];
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue;
        const capraz = di && dj;
        if (capraz && !(this._ayni(i + di, j, h) && this._ayni(i, j + dj, h))) continue;
        if (!capraz && this._dolu(kova[jj * nx + ii], x0 + i + 0.5 + di / 2, z0 + j + 0.5 + dj / 2, h + 0.01, 0.12)) continue; // iki hücre arasındaki ince korkuluk
        let duz = false;
        for (const b of this.hucre[jj * nx + ii]) { const f = this.dug[b][1] - h; if (f <= 0.45 && f >= -0.45) { bagla(a, b, capraz ? 1.414 : 1, 0); duz = true; } }
        if (duz || capraz) continue;
        const kk = kova[jj * nx + ii], x = x0 + ii + 0.5, z = z0 + jj + 0.5;
        for (const b of this.hucre[jj * nx + ii]) { const f = this.dug[b][1] - h; if (f > 0.45 && f <= 1.45) bagla(a, b, 5, 1); } // zıplayarak
        if (!this._dolu(kk, x, z, h, R)) { // boşluğa in
          let en = -1, eh = -1e9; for (const b of this.hucre[jj * nx + ii]) { const y = this.dug[b][1]; if (y < h - 0.45 && y > h - 7 && y > eh) { eh = y; en = b; } }
          if (en >= 0) bagla(a, en, 3, 2);
        }
      }
    }
    for (const [p, q] of atlama) { const a = this.dugum(p), b = this.dugum(q); if (a >= 0 && b >= 0) { bagla(a, b, 9, 3); bagla(b, a, 9, 3); } }
    this.kapali = new Uint8Array(N); this.genis = new Uint8Array(N);
    for (let a = 0; a < N; a++) if (this.kom[a].filter((q) => q[2] === 0).length >= 8) this.genis[a] = 1;
    for (let tur = 2; tur < 4; tur++) { const y = []; for (let a = 0; a < N; a++) if (this.genis[a] === tur - 1 && this.kom[a].every((q) => this.genis[q[0]] >= tur - 1)) y.push(a); for (const a of y) this.genis[a] = tur; }
  }
  _dolu(kk, x, z, h, R) { for (const k of kk) if (x + R > k[0] && x - R < k[3] && z + R > k[2] && z - R < k[5] && k[4] > h + 0.44 && k[1] < h + 1.7) return true; return false; }
  _ayni(i, j, h) { const l = this.hucre[j * this.nx + i]; return l && l.some((b) => Math.abs(this.dug[b][1] - h) <= 0.45); }
  dugum(p, ara = 2) { // p'ye en yakın düğüm
    const i = Math.floor(p[0] - this.x0), j = Math.floor(p[2] - this.z0); let iyi = -1, m = 1e9;
    for (let r = 0; r <= ara; r++) {
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= this.nx || jj >= this.nz) continue;
        for (const b of this.hucre[jj * this.nx + ii]) { const q = this.dug[b]; const f = Math.hypot(q[0] - p[0], q[2] - p[2]) + Math.abs(q[1] - p[1]) * 2.5; if (f < m) { m = f; iyi = b; } }
      }
      if (iyi >= 0 && m < 1.6) break;
    }
    return iyi;
  }
  kapat(kutu, evet) { // kapı/köprü alanındaki düğümler
    for (let a = 0; a < this.dug.length; a++) { const q = this.dug[a]; if (q[0] > kutu[0] - 0.4 && q[0] < kutu[3] + 0.4 && q[2] > kutu[2] - 0.4 && q[2] < kutu[5] + 0.4 && q[1] > kutu[1] - 0.5 && q[1] < kutu[4] + 0.1) this.kapali[a] = evet ? 1 : 0; }
  }
  // hedefe uzaklık alanı (ters kenarlar). tip: izinli en büyük bağ türü (0 düz, 1 zıpla, 2 in, 3 atla) kümesi
  // varis: bu düğümlerin hepsine ulaşılınca arama durur (büyük haritada kare takılmasın)
  alan(hedef, en = 60, izin = [1, 0, 1, 0], varis = null) {
    const N = this.dug.length, m = new Float32Array(N).fill(1e9); if (hedef < 0) return m;
    if (!this.T) { // ters kenarlar düz dizide, yığın hazır bellekte
      let e = 0; for (const l of this.ters) e += l.length; const T = (this.T = { b: new Int32Array(N + 1), n: new Int32Array(e), m: new Float32Array(e), t: new Uint8Array(e), y: new Int32Array(e + 8), o: new Float32Array(e + 8), im: new Uint8Array(N) }); let i = 0;
      for (let q = 0; q < N; q++) { T.b[q] = i; for (const [c, u, tip] of this.ters[q]) { T.n[i] = c; T.m[i] = u; T.t[i++] = tip; } } T.b[N] = i; this.ters = null;
    }
    const { b: bas, n: kn, m: km, t: kt, y, o, im } = this.T, kap = this.kapali, gn = this.genis; let s = 1, kal = 0; y[0] = hedef; o[0] = 0; m[hedef] = 0;
    if (varis) for (const q of varis) if (q >= 0 && !im[q]) { im[q] = 1; kal++; }
    while (s) {
      const n = y[0], d = o[0]; s--; if (s) { const l = y[s], e = o[s]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= s) break; if (c + 1 < s && o[c + 1] < o[c]) c++; if (o[c] >= e) break; y[i] = y[c]; o[i] = o[c]; i = c; } y[i] = l; o[i] = e; }
      if (d > m[n]) continue; if (d > en) break; if (varis && im[n]) { im[n] = 0; if (--kal === 0) en = Math.min(en, d + 6); }
      for (let i = bas[n]; i < bas[n + 1]; i++) {
        const a = kn[i]; if (!izin[kt[i]] || kap[a]) continue; const c = Math.fround(d + km[i] + (gn[a] ? 0 : 0.35));
        if (c < m[a]) { m[a] = c; let j = s++; while (j) { const u = (j - 1) >> 1; if (o[u] <= c) break; y[j] = y[u]; o[j] = o[u]; j = u; } y[j] = a; o[j] = c; }
      }
    }
    if (varis) for (const q of varis) if (q >= 0) im[q] = 0;
    return m;
  }
  // Alanda ilerle: birkaç adım öteye bakıp düz çizgide görünen en uzak düğümü döndürür. { p, tip }
  sonraki(n, alan, izin = [1, 0, 1, 0], ileri = 6) {
    let u = n, tip = 0, son = n;
    for (let i = 0; i < ileri; i++) {
      let iyi = -1, m = alan[u], t = 0;
      for (const [b, , tp] of this.kom[u]) if (izin[tp] && !this.kapali[b] && alan[b] < m) { m = alan[b]; iyi = b; t = tp; }
      if (iyi < 0) break;
      if (t) { if (son === n) { son = iyi; tip = t; } break; }
      if (i && !this.duz(n, iyi)) break;
      u = son = iyi;
    }
    return son === n ? null : { p: this.dug[son], tip, n: son };
  }
  duz(a, b) { // iki düğüm arası düz yürünebilir mi
    const p = this.dug[a], q = this.dug[b], u = Math.hypot(q[0] - p[0], q[2] - p[2]), n = Math.ceil(u * 2.5); let h = p[1];
    for (let i = 1; i < n; i++) {
      const x = p[0] + ((q[0] - p[0]) * i) / n, z = p[2] + ((q[2] - p[2]) * i) / n;
      for (const [ex, ez] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) {
        const l = this.hucre[Math.floor(z + ez - this.z0) * this.nx + Math.floor(x + ex - this.x0)]; let v = false;
        if (l) for (const c of l) if (!this.kapali[c] && Math.abs(this.dug[c][1] - h) <= 0.45) { v = true; if (!ex) h = this.dug[c][1]; break; }
        if (!v) return false;
      }
    }
    return true;
  }
}
