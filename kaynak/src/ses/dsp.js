// Saf JS ses işleme araçları (DOM yok; hem işçide hem Node testinde çalışır).
export const TAU = Math.PI * 2;
export const rast = (t) => () => { t = (t + 0x6d2b79f5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
export const yeni = (n) => new Float32Array(Math.max(1, Math.round(n)));
export const gurultu = (n, r) => { const x = yeni(n); for (let i = 0; i < x.length; i++) x[i] = r() * 2 - 1; return x; };
export function kahve(n, r) { // kahverengi gürültü (derin uğultu)
  const x = yeni(n); let y = 0; for (let i = 0; i < x.length; i++) { y = y * 0.995 + (r() * 2 - 1) * 0.08; x[i] = y; } return x;
}
export function pembe(n, r) {
  const x = yeni(n); let a = 0, b = 0, c = 0;
  for (let i = 0; i < x.length; i++) { const w = r() * 2 - 1; a = 0.99765 * a + w * 0.099046; b = 0.963 * b + w * 0.2965164; c = 0.57 * c + w * 1.0526913; x[i] = (a + b + c + w * 0.1848) * 0.2; }
  return x;
}
// RBJ süzgeç; dairesel=true ise döngü tamponu dikişsiz süzülür.
export function suz(x, tur, f, sr, { q = 0.707, db = 0, dairesel = false } = {}) {
  const w = TAU * Math.min(f, sr * 0.47) / sr, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = 10 ** (db / 40);
  let b0, b1, b2, a0, a1, a2;
  if (tur === 'alcak') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (tur === 'yuksek') { b0 = b2 = (1 + c) / 2; b1 = -1 - c; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (tur === 'bant') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; } // 'tepe'
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  let z1 = 0, z2 = 0;
  for (let tur2 = dairesel ? 0 : 1; tur2 < 2; tur2++) for (let i = 0; i < x.length; i++) {
    const v = x[i], y = b0 * v + z1; z1 = b1 * v - a1 * y + z2; z2 = b2 * v - a2 * y; if (tur2) x[i] = y;
  }
  return x;
}
export const ekle = (a, b, g = 1, kay = 0) => { const n = Math.min(b.length, a.length - kay); for (let i = 0; i < n; i++) a[i + kay] += b[i] * g; return a; };
export const carp = (a, g) => { for (let i = 0; i < a.length; i++) a[i] *= g; return a; };
export const zarf = (x, fn, sr) => { for (let i = 0; i < x.length; i++) x[i] *= fn(i / sr); return x; };
export const doyur = (x, k) => { const n = Math.tanh(k); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * k) / n; return x; };
export const tepe = (ks) => { let m = 1e-9; for (const x of ks) for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > m) m = v; } return m; };
// Uçlarda tık olmasın: kısa giriş, yumuşak çıkış.
export const uclar = (x, sr, gir = 0.0008, cik = 0.02) => {
  const a = Math.round(gir * sr), b = Math.min(x.length, Math.round(cik * sr));
  for (let i = 0; i < a; i++) x[i] *= i / a;
  for (let i = 0; i < b; i++) { const u = i / b; x[x.length - 1 - i] *= u * u * (3 - 2 * u); }
  return x;
};
// Kısa pencere RMS'inin en yükseğini hedefe getirir; tepe 0.98'i aşmaz. Çalgılar eşit yükseklikte olur.
export function esitle(ks, sr, hedef = 0.16) {
  const p = Math.round(sr * 0.09); let en = 1e-9;
  for (const x of ks) { let t = 0; for (let i = 0; i < x.length; i++) { t += x[i] * x[i]; if (i >= p) t -= x[i - p] * x[i - p]; if (t > en) en = t; } }
  let g = hedef / Math.sqrt(en / p); const m = tepe(ks) * g; if (m > 0.98) g *= 0.98 / m;
  for (const x of ks) carp(x, g);
  return ks;
}
// Sönümlü sinüs kümesi: piyano, çan, davul gövdesi. liste: [frekans, genlik, t60, faz?]
export function modlar(n, sr, liste) {
  const x = yeni(n);
  for (const [f, a, t60, faz = 0] of liste) {
    if (f > sr * 0.45 || a === 0) continue;
    const w = (TAU * f) / sr, r = 10 ** (-3 / (t60 * sr)), k1 = 2 * r * Math.cos(w), k2 = -r * r;
    let y1 = a * Math.sin(faz - w) / r, y2 = a * Math.sin(faz - 2 * w) / (r * r);
    const son = Math.min(x.length, Math.ceil(t60 * 1.3 * sr));
    for (let i = 0; i < son; i++) { const y = k1 * y1 + k2 * y2; x[i] += y; y2 = y1; y1 = y; }
  }
  return x;
}
// Çekilen tel (Karplus-Strong, akort düzeltmeli)
export function tel(n, f, sr, { t60 = 2.5, kayip = 0.4, parlak = 6000, konum = 0.17, puruz = 0.35 }, r) {
  const x = yeni(n), P = sr / f - kayip, m = Math.max(2, Math.floor(P - 0.3)), fr = P - m, ap = (1 - fr) / (1 + fr), g = 10 ** (-3 / (f * t60));
  const d = new Float64Array(m), k = 1 - Math.exp((-TAU * parlak) / sr);
  d[0] = 1; d[Math.max(1, Math.round(konum * m)) % m] -= 1;
  for (let i = 0; i < m; i++) d[i] = d[i] * Math.sqrt(m) * 0.5 + (r() * 2 - 1) * puruz;
  let o = 0; for (let i = 0; i < m; i++) o += d[i]; o /= m;
  let l1 = 0, l2 = 0; for (let t = 0; t < 2; t++) for (let i = 0; i < m; i++) { l1 += k * (d[i] - o - l1); l2 += k * (l1 - l2); if (t) d[i] = l2; }
  let p = 0, on = 0, ax = 0, ay = 0;
  for (let i = 0; i < x.length; i++) {
    const v = d[p], lp = g * ((1 - kayip) * v + kayip * on); on = v;
    const y = ap * (lp - ay) + ax; ax = lp; ay = y; d[p] = y; x[i] = v; if (++p === m) p = 0;
  }
  return x;
}
// Dalga tablosu: genlik(n) -> n. harmoniğin genliği
export const TB = 2048;
export function tablo(f, sr, genlik, ust = 11000, r = null) {
  const t = new Float32Array(TB + 1), nm = Math.max(1, Math.floor(Math.min(ust, sr * 0.45) / f));
  for (let n = 1; n <= nm; n++) { const a = genlik(n, n * f); if (Math.abs(a) < 1e-5) continue; const fz = r ? r() * TAU : 0; for (let i = 0; i < TB; i++) t[i] += a * Math.sin((TAU * n * i) / TB + fz); }
  t[TB] = t[0]; return t;
}
// Sürekli çalgı: her bileşen L örnekte tam sayıda çevrim yapar, yani döngü kendiliğinden dikişsizdir.
export const donguBoyu = (f, sr, sn) => { const c = Math.max(1, Math.round(f * sn)); return { cev: c, L: Math.round((c * sr) / f) }; };
export function oku(x, tb, cev, L, { faz = 0, g = 1, vib = 0, vibCev = 0, vibFaz = 0, sr }) {
  // vib: cent cinsinden sapma, vibCev: döngü başına titreşim sayısı
  const df = (cev / L) * (2 ** (vib / 1200) - 1), der = vibCev ? (df * L) / (TAU * vibCev) : 0, w = (TAU * vibCev) / L, a = cev / L;
  for (let i = 0; i < x.length; i++) {
    let u = a * i + faz + (der ? der * Math.sin(w * i + vibFaz) : 0); u = (u - Math.floor(u)) * TB;
    const j = u | 0; x[i] += g * (tb[j] + (tb[j + 1] - tb[j]) * (u - j));
  }
  return x;
}
export const tekrarla = (x, L, n) => { const y = yeni(n); for (let i = 0; i < n; i++) y[i] = x[i % L]; return y; };
// Vücut/ünlü rezonansı: [merkez, genişlik, güç]
export const govde = (f, liste, taban = 0.15) => { let s = taban; for (const [m, b, g] of liste) { const u = (f - m) / b; s += g / (1 + u * u); } return s; };
// Döngü olmayan gürültü dokusunu kuyruk-baş geçişiyle döngüye çevirir.
export function dikis(x, L) { const g = x.length - L, y = x.slice(0, L); for (let i = 0; i < g; i++) { const u = i / g; y[i] = x[i] * Math.sqrt(u) + x[L + i] * Math.sqrt(1 - u); } return y; }
