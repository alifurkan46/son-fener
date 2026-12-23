// Kazılan yığın: 129x129 noktalı yükseklik ağı (cm, tamsayı). İki tarafta aynı düzenlemeler aynı sırayla
// uygulanınca sonuç bit bit aynıdır: yalnız + - * / ve sqrt kullanılır, sin/pow/random yok.
import { KATMAN, katmanNo, VAPUR } from './veri.js';
export const NV = 129, HUCRE = 0.4, YARI = 25.6, PN = 8, PB = 16; // PN x PN yama, yama başına PB kare
const ALAN = HUCRE * HUCRE;

const kar = (x, z, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function gurultu(x, z, s) {
  const xi = Math.floor(x), zi = Math.floor(z), u = x - xi, v = z - zi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const p = kar(xi, zi, s), q = kar(xi + 1, zi, s), r = kar(xi, zi + 1, s), t = kar(xi + 1, zi + 1, s);
  return p + (q - p) * a + (r - p) * b + (p - q - r + t) * a * b;
}
export const idx = (ix, iz) => iz * NV + ix;
export const dunyaX = (ix) => ix * HUCRE - YARI;

export class Arazi {
  constructor(tohum) {
    this.h = new Int16Array(NV * NV); this.taban = new Int16Array(NV * NV); this.ic = new Uint8Array(NV * NV); // ic: açılmış ambar, moloz dolmaz
    this.surum = new Uint32Array(PN * PN);     // yama sürümü: artınca görsel o yamayı yeniden kurar
    this.no = 0; this.ambar = false; this.uret(tohum);
  }
  uret(tohum) {
    this.tohum = tohum | 0; this.no = 0; this.ambar = false;
    for (let iz = 0; iz < NV; iz++) for (let ix = 0; ix < NV; ix++) {
      const x = dunyaX(ix), z = dunyaX(iz), k = idx(ix, iz);
      const a = x / 26, b = (z + 2) / 24.5; let m = 1 - a * a - b * b; m = m < 0 ? 0 : m; m = m * m * (3 - 2 * m);
      const g = gurultu(x / 7 + 50, z / 7 + 50, tohum) * 0.6 + gurultu(x / 2.6 + 90, z / 2.6 + 90, tohum + 1) * 0.28 + gurultu(x / 1.1, z / 1.1, tohum + 2) * 0.12;
      this.h[k] = Math.round(m * (560 + 620 * g));
      const kenar = Math.min(YARI - Math.abs(x), YARI - Math.abs(z));
      this.taban[k] = Math.round(-Math.min(2500, Math.max(0, kenar - 0.8) * 250));
    }
    this._vapur();
    this._gevset(0, 0, NV - 1, NV - 1, 60);
    this.ilk = this.h.slice();
    for (let i = 0; i < this.surum.length; i++) this.surum[i]++;
  }
  _vapur() {
    const am = VAPUR.ambar;
    for (let iz = 0; iz < NV; iz++) for (let ix = 0; ix < NV; ix++) {
      const x = dunyaX(ix), z = dunyaX(iz), k = idx(ix, iz);
      if (x < VAPUR.x0 || x > VAPUR.x1 || z < VAPUR.z0 || z > VAPUR.z1) continue;
      const ic = this.ambar && x >= am.x0 && x <= am.x1 && z >= am.z0 && z <= am.z1;
      this.ic[k] = ic ? 1 : 0; this.taban[k] = ic ? am.taban : VAPUR.guverte;
    }
  }
  // Ambar kapağı kesildi: içi boş, güvertedeki moloz dökülür.
  ambarAc() {
    if (this.ambar) return; this.ambar = true; this._vapur(); this.no++;
    const am = VAPUR.ambar; let x0 = NV, z0 = NV, x1 = 0, z1 = 0;
    for (let iz = 0; iz < NV; iz++) for (let ix = 0; ix < NV; ix++) {
      const x = dunyaX(ix), z = dunyaX(iz); if (x < am.x0 || x > am.x1 || z < am.z0 || z > am.z1) continue;
      this.h[idx(ix, iz)] = am.taban; x0 = Math.min(x0, ix); x1 = Math.max(x1, ix); z0 = Math.min(z0, iz); z1 = Math.max(z1, iz);
    }
    this._isaretle(x0, z0, x1, z1); this._gevset(x0 - 1, z0 - 1, x1 + 1, z1 + 1, 40);
  }
  // Küre biçimli oyma (cm). d: en çok alçalma, l: inilebilecek en alt seviye. Dönen: katman katman hacim (m3)
  kaz(x, y, z, r, d, l) {
    this.no++;
    const cx = (x / 100 + YARI) / HUCRE, cz = (z / 100 + YARI) / HUCRE, rr = r / (HUCRE * 100);
    const x0 = Math.max(0, Math.ceil(cx - rr)), x1 = Math.min(NV - 1, Math.floor(cx + rr)), z0 = Math.max(0, Math.ceil(cz - rr)), z1 = Math.min(NV - 1, Math.floor(cz + rr));
    const hac = [0, 0, 0, 0, 0]; let top = 0;
    for (let iz = z0; iz <= z1; iz++) for (let ix = x0; ix <= x1; ix++) {
      const dx = (ix - cx) * HUCRE * 100, dz = (iz - cz) * HUCRE * 100, q = r * r - dx * dx - dz * dz; if (q <= 0) continue;
      const k = idx(ix, iz), eski = this.h[k];
      let yeni = Math.max(Math.round(y - Math.sqrt(q)), eski - d, this.taban[k], l); if (yeni >= eski) continue;
      this.h[k] = yeni; hac[katmanNo((eski + yeni) / 2)] += eski - yeni; top += eski - yeni;
    }
    if (top) { this._isaretle(x0, z0, x1, z1); this._gevset(x0 - 1, z0 - 1, x1 + 1, z1 + 1, 30); }
    for (let i = 0; i < 5; i++) hac[i] = (hac[i] / 100) * ALAN;
    return { hacim: (top / 100) * ALAN, katman: hac };
  }
  _yamac(h) { return KATMAN[katmanNo(h)].yamac; }
  // Dik yamaçlar kayar (hacim korunur). Kutu, kayma sürdükçe büyür.
  _gevset(x0, z0, x1, z1, tur) {
    const { h, taban } = this;
    x0 = Math.max(0, x0); z0 = Math.max(0, z0); x1 = Math.min(NV - 1, x1); z1 = Math.min(NV - 1, z1);
    let mx0 = NV, mz0 = NV, mx1 = -1, mz1 = -1;
    for (let t = 0; t < tur; t++) {
      let ax0 = NV, az0 = NV, ax1 = -1, az1 = -1;
      for (let iz = z0; iz <= z1; iz++) for (let ix = x0; ix <= x1; ix++) {
        const k = iz * NV + ix;
        for (let e = 0; e < 2; e++) {
          if (e === 0 ? ix >= NV - 1 : iz >= NV - 1) continue;
          const n = e === 0 ? k + 1 : k + NV, f = h[k] - h[n]; if (f < 60 && f > -60) continue;
          const u = f > 0 ? k : n, a = f > 0 ? n : k; if (this.ic[a]) continue; const lim = this._yamac(h[u]), fz = (f > 0 ? f : -f) - lim; if (fz < 2) continue;
          const m = Math.min(fz >> 1, h[u] - taban[u]); if (m <= 0) continue;
          h[u] -= m; h[a] += m;
          if (ix < ax0) ax0 = ix; if (ix + 1 > ax1) ax1 = ix + 1; if (iz < az0) az0 = iz; if (iz + 1 > az1) az1 = iz + 1;
        }
      }
      if (ax1 < 0) break;
      x0 = Math.max(0, ax0 - 1); z0 = Math.max(0, az0 - 1); x1 = Math.min(NV - 1, ax1 + 1); z1 = Math.min(NV - 1, az1 + 1);
      mx0 = Math.min(mx0, x0); mz0 = Math.min(mz0, z0); mx1 = Math.max(mx1, x1); mz1 = Math.max(mz1, z1);
    }
    if (mx1 >= 0) this._isaretle(mx0, mz0, mx1, mz1);
  }
  _isaretle(x0, z0, x1, z1) {
    // komşu yamanın normalleri de değişir: bir nokta pay bırak
    const a = Math.max(0, Math.floor((x0 - 1) / PB)), b = Math.min(PN - 1, Math.floor((x1 + 1) / PB)), c = Math.max(0, Math.floor((z0 - 1) / PB)), d = Math.min(PN - 1, Math.floor((z1 + 1) / PB));
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) this.surum[j * PN + i]++;
  }
  // Dünya koordinatında yükseklik (metre). Alan dışı düz avlu.
  yuk(x, z) {
    const u = (x + YARI) / HUCRE, v = (z + YARI) / HUCRE; if (u < 0 || v < 0 || u >= NV - 1 || v >= NV - 1) return 0;
    const ix = u | 0, iz = v | 0, a = u - ix, b = v - iz, k = iz * NV + ix, h = this.h;
    return (h[k] * (1 - a) * (1 - b) + h[k + 1] * a * (1 - b) + h[k + NV] * (1 - a) * b + h[k + NV + 1] * a * b) / 100;
  }
  isin(o, d, menzil) { // göz noktasından arazi üstüne ışın
    let once = 0; const ad = 0.12;
    for (let m = ad; m <= menzil; m += ad) {
      const x = o[0] + d[0] * m, y = o[1] + d[1] * m, z = o[2] + d[2] * m;
      if (y <= this.yuk(x, z)) {
        let a = once, b = m; for (let i = 0; i < 5; i++) { const c = (a + b) / 2; if (o[1] + d[1] * c <= this.yuk(o[0] + d[0] * c, o[2] + d[2] * c)) b = c; else a = c; }
        return { m: b, p: [o[0] + d[0] * b, o[1] + d[1] * b, o[2] + d[2] * b] };
      }
      once = m;
    }
    return null;
  }
  koni(x, z, dip) { // bölüm başlangıcı için hazır çukur
    const l = Math.round(dip * 100);
    for (let i = 0; i < 400; i++) { const y = this.yuk(x, z); if (y <= dip + 0.05) break; this.kaz(Math.round(x * 100), Math.round(y * 100), Math.round(z * 100), 300, 150, l); }
  }
  ozet() { let a = 2166136261; const h = this.h; for (let i = 0; i < h.length; i++) a = Math.imul(a ^ h[i], 16777619); return a >>> 0; }
  // Kayıt / yeniden bağlanma: ilk araziye göre fark, değişken uzunluklu tamsayı + sıfır koşusu, base64
  paketle() {
    const b = []; const yaz = (v) => { while (v > 127) { b.push((v & 127) | 128); v >>>= 7; } b.push(v); };
    let once = 0;
    for (let i = 0; i < this.h.length;) {
      const f = this.h[i] - this.ilk[i], e = f - once;
      if (e === 0) { let n = 1; while (i + n < this.h.length && this.h[i + n] - this.ilk[i + n] === once) n++; b.push(0); yaz(n); i += n; } else { yaz(e > 0 ? e * 2 : -e * 2 - 1 + 0); once = f; i++; }
    }
    return { t: this.tohum, n: this.no, a: this.ambar ? 1 : 0, d: b64(b) };
  }
  ac(p) {
    if (!p || typeof p.d !== 'string') return false;
    if (this.tohum !== p.t || !this.ilk) this.uret(p.t); else this.h.set(this.ilk);
    this.ambar = !!p.a; this.uretTaban();
    const b = coz64(p.d); let j = 0, once = 0; const oku = () => { let v = 0, s = 0, c; do { c = b[j++]; v |= (c & 127) << s; s += 7; } while (c & 128 && j < b.length); return v; };
    for (let i = 0; i < this.h.length && j < b.length;) { const c = oku(); if (c === 0) { let n = oku(); while (n-- > 0 && i < this.h.length) this.h[i] = this.ilk[i++] + once; } else { once += c & 1 ? -((c + 1) >> 1) : c >> 1; this.h[i] = this.ilk[i] + once; i++; } }
    this.no = p.n | 0; for (let i = 0; i < this.surum.length; i++) this.surum[i]++;
    return true;
  }
  uretTaban() { this._vapur(); }
}
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const T64 = (() => { const t = new Uint8Array(128); for (let i = 0; i < 64; i++) t[A64.charCodeAt(i)] = i; return t; })();
export function b64(b) { const s = []; for (let i = 0; i < b.length; i += 3) { const v = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0); s.push(A64[v >> 18] + A64[(v >> 12) & 63] + (i + 1 < b.length ? A64[(v >> 6) & 63] : '') + (i + 2 < b.length ? A64[v & 63] : '')); } return s.join(''); }
export function coz64(s) { const b = []; for (let i = 0; i < s.length; i += 4) { const n = Math.min(4, s.length - i), v = (T64[s.charCodeAt(i) & 127] << 18) | (T64[s.charCodeAt(i + 1) & 127] << 12) | (n > 2 ? T64[s.charCodeAt(i + 2) & 127] << 6 : 0) | (n > 3 ? T64[s.charCodeAt(i + 3) & 127] : 0); b.push((v >> 16) & 255); if (n > 2) b.push((v >> 8) & 255); if (n > 3) b.push(v & 255); } return b; }
