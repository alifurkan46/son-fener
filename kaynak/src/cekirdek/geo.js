import { YARICAP, BOY, BASAMAK, FENER_MENZIL, FENER_KOS } from './sabitler.js';

// Kutular: [x0,y0,z0,x1,y1,z1]
export const ustten = (p, s) => [p[0] - s[0] / 2, p[1] - s[1], p[2] - s[2] / 2, p[0] + s[0] / 2, p[1], p[2] + s[2] / 2];
export const tabandan = (p, s) => [p[0] - s[0] / 2, p[1], p[2] - s[2] / 2, p[0] + s[0] / 2, p[1] + s[1], p[2] + s[2] / 2];
export const icinde = (p, k, pay = 0) =>
  p[0] >= k[0] - pay && p[0] <= k[3] + pay && p[1] >= k[1] - 0.6 - pay && p[1] <= k[4] + pay && p[2] >= k[2] - pay && p[2] <= k[5] + pay;
export const uzak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const uzakXZ = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
export const kis = (v, a, b) => (v < a ? a : v > b ? b : v);
export const yumusak = (u) => u * u * (3 - 2 * u);
export const bakis = (yaw, pitch) => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
// a noktasından b noktasına bakan [yaw, pitch]
export function nisan(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  return [Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz))];
}

const EPS = 1e-4;
const kesisir = (p, k) =>
  p[0] + YARICAP > k[0] + EPS && p[0] - YARICAP < k[3] - EPS &&
  p[1] + BOY > k[1] + EPS && p[1] < k[4] - EPS &&
  p[2] + YARICAP > k[2] + EPS && p[2] - YARICAP < k[5] - EPS;
export const cakisir = (p, katilar) => katilar.some((k) => kesisir(p, k));

// Oyuncuyu (dikey kutu) hareket ettirir. Dönen: { yer: üstünde durulan kutu | null, tavan }
export function tasi(p, d, katilar, basamak = true) {
  let yer = null, tavan = false;
  // Hızlı düşüşte ince zeminden geçmemek için alt adımlar.
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2])) / 0.25));
  const s = [d[0] / n, d[1] / n, d[2] / n];
  for (let i = 0; i < n; i++) {
    for (const eks of [0, 2]) {
      if (!s[eks]) continue;
      const eski = p[eks];
      p[eks] += s[eks];
      for (const k of katilar) {
        if (!kesisir(p, k)) continue;
        const cikis = k[4] - p[1];
        if (basamak && cikis > 0 && cikis <= BASAMAK) {
          const y = p[1];
          p[1] = k[4];
          if (!cakisir(p, katilar)) { yer = k; continue; }
          p[1] = y;
        }
        p[eks] = s[eks] > 0 ? Math.min(p[eks], k[eks] - YARICAP) : Math.max(p[eks], k[eks + 3] + YARICAP);
        // Zaten içindeysek (kapı üstümüze kapandı) geri ışınlama yerine eski yerde kal.
        if (Math.abs(p[eks] - eski) > Math.abs(s[eks]) + 0.02) p[eks] = eski;
      }
    }
    p[1] += s[1];
    for (const k of katilar) {
      if (!kesisir(p, k)) continue;
      if (s[1] <= 0 && k[4] - p[1] < 0.6) { p[1] = k[4]; yer = k; }
      else if (s[1] > 0 && p[1] + BOY - k[1] < 0.6) { p[1] = k[1] - BOY; tavan = true; }
    }
  }
  return { yer, tavan };
}

// Fener konisi bir noktayı aydınlatıyor mu?
export function aydinlatir(o, q) {
  if (!o.isik) return false;
  const a = [o.p[0], o.p[1] + 1.25, o.p[2]];
  const d = [q[0] - a[0], q[1] - a[1], q[2] - a[2]];
  const m = Math.hypot(d[0], d[1], d[2]);
  if (m > FENER_MENZIL) return false;
  if (m < 0.8) return true;
  const b = bakis(o.ay, o.ap);
  return (d[0] * b[0] + d[1] * b[1] + d[2] * b[2]) / m >= FENER_KOS;
}
// Uzun kutular için en uzun eksen boyunca örnek noktalar (köprünün ucuna tutmak yeter).
export function aydinlatirKutu(o, k) {
  if (!o.isik) return false;
  const c = [(k[0] + k[3]) / 2, (k[1] + k[4]) / 2, (k[2] + k[5]) / 2];
  const b = [k[3] - k[0], k[4] - k[1], k[5] - k[2]];
  const e = b.indexOf(Math.max(...b));
  const n = Math.max(1, Math.round(b[e] / 1.5));
  for (let i = 0; i <= n; i++) {
    const q = [...c];
    q[e] = k[e] + (b[e] * i) / n;
    if (aydinlatir(o, q)) return true;
  }
  return false;
}
