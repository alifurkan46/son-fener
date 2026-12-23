// Ülke sınırları (Natural Earth, kamu malı): "tıkladığım yer hangi ülke?" sorusunu ağa sormadan cevaplar.
import ULKELER from '../veri/ulkeler.json' with { type: 'json' };
export { ULKELER };
export const ulkeAdi = (k) => ULKELER.find((u) => u.k === k)?.a || '';
const kutu = ULKELER.map((u) => { let a = 180, b = -180, c = 90, d = -90; for (const p of u.g) for (const [x, y] of p[0]) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return [a, b, c, d]; });
const icinde = (h, x, y) => { let i = false; for (let a = 0, b = h.length - 1; a < h.length; b = a++) { const [x1, y1] = h[a], [x2, y2] = h[b]; if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) i = !i; } return i; };
// Kıyının az açığına (yaklaşık 60 km) konan işaret en yakın ülkeye sayılır.
export function ulkeBul([x, y]) {
  for (let i = 0; i < ULKELER.length; i++) { const k = kutu[i]; if (x < k[0] || x > k[1] || y < k[2] || y > k[3]) continue; for (const p of ULKELER[i].g) if (icinde(p[0], x, y) && !p.slice(1).some((h) => icinde(h, x, y))) return ULKELER[i].k; }
  let en = 0.55 ** 2, kim = null; const c = Math.cos((y * Math.PI) / 180);
  for (let i = 0; i < ULKELER.length; i++) { const k = kutu[i]; if (x < k[0] - 2 || x > k[1] + 2 || y < k[2] - 1 || y > k[3] + 1) continue; for (const p of ULKELER[i].g) { const h = p[0]; for (let a = 1; a < h.length; a++) { const ax = (h[a - 1][0] - x) * c, ay = h[a - 1][1] - y, dx = (h[a][0] - h[a - 1][0]) * c, dy = h[a][1] - h[a - 1][1], t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))), u = (ax + t * dx) ** 2 + (ay + t * dy) ** 2; if (u < en) { en = u; kim = ULKELER[i].k; } } } }
  return kim;
}
