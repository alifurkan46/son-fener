// Bölüm verisi yazarken kullanılan kısa yapıcılar. İleri yön -z, yukarı +y, birim metre.
const sirala = (a, b) => (a < b ? [a, b] : [b, a]);
export function kutu(x0, y0, z0, x1, y1, z1, m, ek = {}) {
  [x0, x1] = sirala(x0, x1); [y0, y1] = sirala(y0, y1); [z0, z1] = sirala(z0, z1);
  return { k: [x0, y0, z0, x1, y1, z1], m, ...ek };
}
export const zemin = (x0, z0, x1, z1, ust, m, kalin = 0.4, ek) => kutu(x0, ust - kalin, z0, x1, ust, z1, m, { tur: 'zemin', ...ek });
// Uzun ekseni boyunca açıklıkları olan duvar. acik: [[baslangic, bitis, ustY], ...]
export function duvar(x0, z0, x1, z1, y0, y1, m, acik = [], ek) {
  [x0, x1] = sirala(x0, x1); [z0, z1] = sirala(z0, z1);
  const xe = x1 - x0 >= z1 - z0; const [bas, son] = xe ? [x0, x1] : [z0, z1];
  const parca = (a, b, ya, yb) => (xe ? kutu(a, ya, z0, b, yb, z1, m, { tur: 'duvar', ...ek }) : kutu(x0, ya, a, x1, yb, b, m, { tur: 'duvar', ...ek }));
  const l = []; let u = bas;
  for (const [a, b, yu] of [...acik].map((q) => [...sirala(q[0], q[1]), q[2]]).sort((p, q) => p[0] - q[0])) {
    if (a > u) l.push(parca(u, a, y0, y1));
    if (yu < y1) l.push(parca(a, b, yu, y1));
    u = b;
  }
  if (u < son) l.push(parca(u, son, y0, y1));
  return l;
}
// Basamaklı merdiven: eksen 'x'|'z', yön işareti; her basamak en çok 0.4 m yükselir.
export function merdiven(a0, b0, b1, y0, y1, uzunluk, eksen, yon, m, ek) {
  const n = Math.ceil((y1 - y0) / 0.4 - 1e-6); const d = uzunluk / n; const h = (y1 - y0) / n; const l = [];
  for (let i = 0; i < n; i++) {
    const s = a0 + yon * d * i, e = a0 + yon * d * (i + 1); const ust = y0 + h * (i + 1), alt = Math.max(y0, ust - 1.2);
    l.push(eksen === 'z' ? kutu(b0, alt, s, b1, ust, e, m, { tur: 'basamak', ...ek }) : kutu(s, alt, b0, e, ust, b1, m, { tur: 'basamak', ...ek }));
  }
  return l;
}
export const bolge = (x0, y0, z0, x1, y1, z1) => kutu(x0, y0, z0, x1, y1, z1).k;
// Dekor: hazır model ya da görsel tarafın kodla çizeceği parça
export const model = (paket, ad, p, don = 0, olcek = 1, ek) => ({ paket, ad, p, don, olcek, ...ek });
export const cizim = (ad, p, don = 0, olcek = 1, ek) => ({ cizim: ad, p, don, olcek, ...ek });
export const cam = (b, n, p) => ({ id: `${b}.cam${n}`, t: 'cam', p });
