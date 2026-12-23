// Kodla üretilen PBR malzemeler. Dünya uzayında üç yönden kaplanır: düz kutular UV olmadan da güzel görünür.
//   malzeme('islakTas', { olcek, renk, puruz, metal, normal, yerel, tekil }) -> MeshStandardMaterial
// Aynı ad+seçenek aynı malzemeyi döndürür (paylaşımlı). Kendine özel istersen { tekil: true }. Hareket eden nesnede { yerel: true }.
import * as THREE from 'three';
import { yamala, ekle, dunyaVar, gurultuDokusu, dikissizFbm, dikissizHucre, tohumlu, kis } from './genel.js';

const N = 512, dokular = new Map(), onbellek = new Map(); let nrmAl = null, af = 8;
export const malzemeBagla = (normalFn, aniso) => { nrmAl = normalFn; af = Math.min(8, aniso || 8); };
const ls = (a, b, x) => { const u = kis((x - a) / (b - a)); return u * u * (3 - 2 * u); };
let _f = null; const F = () => (_f ||= { a: dikissizFbm(N, 4, 7, 1, 0.55), b: dikissizFbm(N, 8, 6, 2, 0.6), c: dikissizFbm(N, 32, 4, 3, 0.6), d: dikissizFbm(N, 2, 4, 4, 0.5) });
const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const kar3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

// Her tarif: (x, y, i, f, r) => [yükseklik 0..1, renk[3], pürüz 0..1]
const blok = (sut, sat, kay, pay, tohum) => { const r = tohumlu(tohum), k = Array.from({ length: 64 }, () => [r(), r(), r()]); return (x, y, f, i) => { const v = (y / N) * sat, s = Math.floor(v), u = (x / N) * sut + (s % 2) * kay, c = Math.floor(u) % sut; const eg = (f.b[i] - 0.5) * pay * 1.5; const dx = Math.min(u % 1, 1 - (u % 1)) / sut * N, dy = Math.min(v % 1, 1 - (v % 1)) / sat * N; return { d: Math.min(dx, dy) + eg * 60, kim: k[(s * sut + c) % 64] }; }; };
const TARIF = {
  tas() { const b = blok(3, 4, 0.5, 0.06, 5), a = rgb(0x8b8a88), k = rgb(0x5d6068), h = rgb(0x3b3a3a); return (x, y, i, f) => { const q = b(x, y, f, i), m = ls(2, 11, q.d), y0 = m * (0.62 + q.kim[0] * 0.2) + f.b[i] * 0.2 + f.c[i] * 0.07; return [y0, kar3(h, kar3(kar3(a, k, q.kim[1]), [150, 142, 128], q.kim[2] * 0.35), m).map((c) => c * (0.72 + 0.45 * f.a[i])), 0.92 - m * 0.18 - f.a[i] * 0.1]; }; },
  kaldirim() { const h = dikissizHucre(N, 9, 8), a = rgb(0x77787c), k = rgb(0x9a958c), d = rgb(0x2b2a2a); return (x, y, i, f) => { const e = ls(0.03, 0.2, h.f2[i] - h.f1[i]); return [e * (0.6 + h.kim[i] * 0.15 - h.f1[i] * 0.25) + f.c[i] * 0.07, kar3(d, kar3(a, k, h.kim[i]), e).map((c) => c * (0.75 + 0.4 * f.b[i])), 0.9 - e * 0.25]; }; },
  tugla() { const b = blok(6, 12, 0.5, 0.03, 6), a = rgb(0x9c5a43), k = rgb(0x6d3b30), h = rgb(0x8d8478); return (x, y, i, f) => { const q = b(x, y, f, i), m = ls(1.5, 5, q.d); return [m * 0.75 + f.c[i] * 0.16, kar3(h, kar3(a, k, q.kim[0]), m).map((c) => c * (0.7 + 0.45 * f.b[i])), 0.95 - m * 0.1]; }; },
  ahsap() { const r = tohumlu(8), t = Array.from({ length: 6 }, () => [r(), r() * N, r()]), a = rgb(0x8a6240), k = rgb(0x5b3b24), g = rgb(0x8d8272); return (x, y, i, f) => { const s = Math.floor((x / N) * 6), u = ((x / N) * 6) % 1, T = t[s], d = Math.min(u, 1 - u) * (N / 6), yy = (y + T[1]) | 0; const dal = f.b[((yy >> 3) % N) * N + ((x * 3 + s * 97) % N)], ince = f.c[((yy >> 2) % N) * N + ((x * 2) % N)], ek = Math.abs(((yy % N) / N) - 0.5) * N; const m = Math.min(ls(0.8, 3.5, d), ls(0.6, 2.5, ek)); const hal = 0.5 + 0.5 * Math.sin((u * 7 + dal * 9 + T[2] * 9) * 2.6); return [m * (0.72 + T[0] * 0.12) + ince * 0.14 - (1 - hal) * 0.07, kar3([18, 12, 8], kar3(kar3(k, a, hal * 0.55 + dal * 0.5), g, T[2] * 0.4 + 0.08), m).map((c) => c * (0.72 + 0.4 * ince) * (0.8 + 0.3 * T[0])), 0.86 - hal * 0.14 * m]; }; },
  siva() { const a = rgb(0xd8cdb6), k = rgb(0xb3a48a), l = rgb(0x8c7b66); return (x, y, i, f) => { const p = ls(0.62, 0.72, f.a[i]), c = ls(0.47, 0.5, f.d[i]) * ls(0.53, 0.5, f.d[i]) * ls(0.45, 0.7, f.b[i]); return [0.7 - p * 0.1 + f.c[i] * 0.14 + f.b[i] * 0.1 - c * 0.25, kar3(kar3(a, k, f.b[i]), l, p * 0.22 + c * 0.45).map((q) => q * (0.88 + 0.16 * f.c[i])), 0.93]; }; },
  boya() { return (x, y, i, f) => { const dk = ls(0.76, 0.8, f.b[i] * 0.7 + f.c[i] * 0.3), ak = f.c[((y >> 4) % N) * N + ((x * 2) % N)]; return [0.6 + f.c[i] * 0.05 - dk * 0.25, kar3([236, 234, 230], [96, 74, 60], dk * 0.85).map((q) => q * (0.86 + 0.1 * f.a[i] + 0.08 * ak)), 0.55 + 0.2 * f.b[i] + dk * 0.3]; }; },
  kaya() { return (x, y, i, f) => { const s1 = 1 - Math.abs(f.a[i] * 2 - 1), s2 = 1 - Math.abs(f.b[i] * 2 - 1), c = ls(0.95, 1, s1); return [f.a[i] * 0.3 + s2 * 0.3 + f.c[i] * 0.16 - c * 0.18, kar3([92, 90, 88], [152, 148, 140], f.b[i] * 0.8 + f.c[i] * 0.2).map((q) => q * (0.72 + 0.4 * f.a[i]) * (1 - c * 0.4)), 0.86 + 0.1 * f.c[i]]; }; },
  pasliMetal() { const b = rgb(0x5f6c74), p = rgb(0x8a4a24), k = rgb(0x4a2516), t = rgb(0xb8703a); return (x, y, i, f) => { const q = ls(0.4, 0.62, f.a[i] * 0.62 + f.b[i] * 0.42), e = ls(0.35, 0.75, f.c[i]); const cz = ls(0.8, 0.95, f.c[(((y >> 4) % N) * N + ((x * 4) % N))]) * (1 - q); return [0.55 + (1 - q) * 0.2 + q * f.c[i] * 0.42 - cz * 0.08, kar3(b.map((c) => c * (0.85 + 0.25 * f.b[i] + cz * 0.4)), kar3(kar3(p, k, e), t, ls(0.6, 0.85, f.b[i]) * 0.55), q), 0.42 + q * 0.5]; }; },
  metal() { const a = rgb(0xaab2ba); return (x, y, i, f) => { const px = x % 256, py = y % 256, d = Math.min(px, 255 - px, py, 255 - py), m = ls(1, 4, d), vx = Math.min(Math.abs(px - 18), Math.abs(px - 238)), vy = Math.min(Math.abs(py - 18), Math.abs(py - 238)), v = 1 - ls(4, 6, Math.hypot(vx, vy)); const ck = f.c[((y >> 5) % N) * N + ((x * 3) % N)]; return [m * 0.65 + v * 0.22 + ck * 0.03, a.map((c) => c * (0.62 + 0.3 * m) * (0.86 + 0.16 * ck + 0.1 * f.b[i])), 0.34 + 0.24 * f.b[i] + (1 - m) * 0.3]; }; },
  kum() { const a = rgb(0xd9b985), k = rgb(0xb18c5a); return (x, y, i, f) => { const w = 0.5 + 0.5 * Math.sin(((y / N) * 14 + f.a[i] * 3.2 + Math.sin((x / N) * 6.2832) * 0.5) * 6.2832); return [w * 0.4 + f.a[i] * 0.3 + f.c[i] * 0.16, kar3(k, a, w * 0.45 + f.b[i] * 0.55).map((c) => c * (0.88 + 0.2 * f.c[i])), 0.95]; }; },
  mars() { const a = rgb(0xc58e66), k = rgb(0x95603f); const h = dikissizHucre(N, 14, 3); return (x, y, i, f) => { const bz = h.kim[i], t = ls(0.1, 0.02, h.f1[i] + (f.c[i] - 0.5) * 0.16 + (1 - bz) * 0.5) * (bz > 0.8 ? 1 : 0); const w = 0.5 + 0.5 * Math.sin(((y / N) * 9 + f.a[i] * 3) * 6.2832); return [f.a[i] * 0.35 + w * 0.12 + f.b[i] * 0.16 + f.c[i] * 0.16 + t * 0.2, kar3(kar3(k, a, f.b[i] * 0.7 + w * 0.3), [96, 58, 46], t * 0.7).map((c) => c * (0.85 + 0.25 * f.c[i])), 0.95 - t * 0.12]; }; },
  toprak() { const a = rgb(0x6d5238), k = rgb(0x3f2f20), h = dikissizHucre(N, 18, 4); return (x, y, i, f) => { const bz = h.kim[i], t = ls(0.1, 0.02, h.f1[i] + (f.c[i] - 0.5) * 0.16 + (1 - bz) * 0.5) * (bz > 0.8 ? 1 : 0); return [f.a[i] * 0.4 + f.b[i] * 0.2 + f.c[i] * 0.22 + t * 0.2, kar3(kar3(k, a, f.b[i]), [122, 114, 104], t * 0.75).map((c) => c * (0.8 + 0.35 * f.c[i])), 0.96 - t * 0.15]; }; },
  cim() { const a = rgb(0x4f6b32), k = rgb(0x2a3d1c), s = rgb(0x8a8a48); return (x, y, i, f) => { const b = f.c[((y >> 2) % N) * N + ((x * 5) % N)] * 0.6 + f.c[i] * 0.4; return [b * 0.8 + f.a[i] * 0.2, kar3(kar3(k, a, b), s, ls(0.55, 0.85, f.a[i]) * 0.5), 0.95]; }; },
  asfalt() { const h = dikissizHucre(N, 58, 2), r = rgb(0x3a3b3f), l = rgb(0x6b6a68); return (x, y, i, f) => { const t = ls(0.6, 0.1, h.f1[i]), c = ls(0.485, 0.5, f.d[i]) * ls(0.515, 0.5, f.d[i]) * ls(0.5, 0.6, f.a[i]); return [t * 0.42 + f.a[i] * 0.14 - c * 0.5 + 0.3, kar3(r, l, t * h.kim[i] * 0.62).map((q) => q * (0.74 + 0.4 * f.a[i]) * (1 - c * 0.6)), 0.88 - t * 0.1]; }; },
  beton() { const a = rgb(0xa3a29d), k = rgb(0x7a7a78); return (x, y, i, f) => { const d = Math.min(x % 256, 255 - (x % 256)), m = ls(0, 3, d), g = ls(0.86, 0.9, f.c[i]); return [m * 0.6 + f.b[i] * 0.16 - g * 0.35 + 0.1, kar3(k, a, f.a[i] * 0.8 + f.c[i] * 0.2).map((c) => c * (0.7 + 0.3 * m) * (1 - g * 0.35)), 0.86 - f.a[i] * 0.12]; }; },
  kar() { return (x, y, i, f) => [f.a[i] * 0.55 + f.b[i] * 0.22 + f.c[i] * 0.08, kar3([196, 212, 236], [250, 252, 255], ls(0.2, 0.7, f.a[i] * 0.7 + f.c[i] * 0.3)), 0.62 + 0.3 * f.c[i]]; },
  pirinc() { const a = rgb(0xd4a548), k = rgb(0x6f5426), y0 = rgb(0x4f7a66); return (x, y, i, f) => { const p = ls(0.5, 0.75, f.a[i]), q = ls(0.68, 0.85, f.b[i]); return [0.6 - p * 0.1 + f.c[i] * 0.05, kar3(kar3(a, k, p * 0.65), y0, q * 0.4), 0.2 + p * 0.3 + f.c[i] * 0.1]; }; },
  kumas() { const a = rgb(0xb8b0a4); return (x, y, i, f) => { const u = Math.sin((x / N) * 6.2832 * 64), w = Math.sin((y / N) * 6.2832 * 64), s = ((x >> 2) + (y >> 2)) & 1 ? u : w; return [0.5 + s * 0.3, a.map((c) => c * (0.72 + 0.16 * s + 0.3 * f.b[i])), 0.95]; }; },
  kiremit() { const a = rgb(0xa8553a), k = rgb(0x70331f), r = tohumlu(12), t = Array.from({ length: 64 }, r); return (x, y, i, f) => { const s = Math.floor((y / N) * 8), u = ((x / N) * 8 + (s % 2) * 0.5) % 1, v = ((y / N) * 8) % 1, id = t[(s * 8 + Math.floor((x / N) * 8 + (s % 2) * 0.5)) % 64], kub = Math.sqrt(Math.max(0, 1 - Math.pow(u * 2 - 1, 2))); return [kub * 0.55 * (0.4 + 0.6 * (1 - v)) + 0.1 + f.c[i] * 0.08, kar3(k, a, 0.35 + id * 0.6).map((c) => c * (0.5 + 0.5 * kub) * (0.75 + 0.35 * f.b[i])), 0.85]; }; },
};
function uret(ad) {
  if (dokular.has(ad)) return dokular.get(ad);
  const f = F(), t = TARIF[ad](), H = new Float32Array(N * N), A = new Uint8Array(N * N * 4), B = new Uint8Array(N * N * 4);
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const [h, c, p] = t(x, y, i, f), q = i * 4; H[i] = h; A[q] = kis(c[0], 0, 255); A[q + 1] = kis(c[1], 0, 255); A[q + 2] = kis(c[2], 0, 255); A[q + 3] = kis(p) * 255; }
  const o = 5; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const w = (a, b) => H[((b + N) % N) * N + ((a + N) % N)], dx = (w(x + 1, y) - w(x - 1, y)) * 5, dy = (w(x, y + 1) - w(x, y - 1)) * 5, l = Math.hypot(dx, dy, 1), q = (y * N + x) * 4; const cev = (w(x + o, y) + w(x - o, y) + w(x, y + o) + w(x, y - o)) / 4; B[q] = (-dx / l) * 127 + 128; B[q + 1] = (-dy / l) * 127 + 128; B[q + 2] = kis(1 - (cev - H[y * N + x]) * 2.2) * 255; B[q + 3] = H[y * N + x] * 255; }
  const d = [A, B].map((v, k) => { const e = new THREE.DataTexture(v, N, N); e.wrapS = e.wrapT = THREE.RepeatWrapping; e.magFilter = THREE.LinearFilter; e.minFilter = THREE.LinearMipmapLinearFilter; e.generateMipmaps = true; e.anisotropy = af; if (!k) e.colorSpace = THREE.SRGBColorSpace; e.needsUpdate = true; e.userData = { ortak: true }; return e; });
  dokular.set(ad, d); return d;
}
// doku, metre cinsinden döşeme boyu, ek normal haritası (nrm_*), metal, pürüz çarpanı, normal gücü
export const TUR = {
  tas: { d: 'tas', o: 3, nr: '0003', ng: 0.35 }, islakTas: { d: 'tas', o: 3, nr: '0003', ng: 0.35, p: 0.42, renk: 0x9aa2ac }, kaldirim: { d: 'kaldirim', o: 1.7, n: 0.8 }, kaya: { d: 'kaya', o: 5, nr: '0003', ng: 0.9 }, tugla: { d: 'tugla', o: 1.8 },
  ahsap: { d: 'ahsap', o: 1.8, nr: '0011', ng: 0.25 }, eskiAhsap: { d: 'ahsap', o: 1.8, nr: '0011', ng: 0.6, renk: 0xb4aca0 }, koyuAhsap: { d: 'ahsap', o: 1.8, renk: 0x7a6250 }, siva: { d: 'siva', o: 3.4, nr: '0000', ng: 0.4 }, boya: { d: 'boya', o: 3 },
  pasliMetal: { d: 'pasliMetal', o: 2.2, m: 0.75 }, metal: { d: 'metal', o: 2, m: 0.9 }, panel: { d: 'metal', o: 2.4, m: 0.35, p: 1.15, renk: 0xe8ebee }, oluklu: { d: 'pasliMetal', o: 2.6, nr: '0016', no: 1.2, ng: 1.2, m: 0.6 },
  kum: { d: 'kum', o: 3, nr: '0007', no: 9, ng: 0.35 }, mars: { d: 'mars', o: 4.4, nr: '0007', no: 11, ng: 0.5, renk: 0xffffff }, toprak: { d: 'toprak', o: 2.6 }, cim: { d: 'cim', o: 2 }, asfalt: { d: 'asfalt', o: 1.7, n: 0.42 }, beton: { d: 'beton', o: 3 }, kar: { d: 'kar', o: 4, nr: '0000', no: 3, ng: 0.5, n: 0.7 },
  pirinc: { d: 'pirinc', o: 1.4, m: 1, n: 0.6 }, altin: { d: 'pirinc', o: 1.4, m: 1, n: 0.3, p: 0.75, renk: 0xffe9a8 }, kumas: { d: 'kumas', o: 0.6 }, seramik: { d: 'siva', o: 4, n: 0.15, nr: '0025', no: 2, ng: 1, p: 0.22, renk: 0xf4f7f8 }, kiremit: { d: 'kiremit', o: 2.2 },
};
export function malzeme(ad, opt = {}) {
  const { tekil, ...o } = opt, anahtar = ad + JSON.stringify(o); if (!tekil && onbellek.has(anahtar)) return onbellek.get(anahtar);
  let m;
  if (ad === 'cam') m = new THREE.MeshStandardMaterial({ color: o.renk ?? 0x9fc4cc, roughness: o.puruz ?? 0.06, metalness: 0.1, transparent: true, opacity: o.saydam ?? 0.28, side: THREE.DoubleSide });
  else if (ad === 'neon' || ad === 'isikli') m = new THREE.MeshStandardMaterial({ color: 0x050505, emissive: o.renk ?? 0xff3fa4, emissiveIntensity: o.guc ?? 5, roughness: 0.4 });
  else if (ad === 'krom') m = new THREE.MeshStandardMaterial({ color: o.renk ?? 0xdfe4e8, roughness: o.puruz ?? 0.12, metalness: 1 });
  else if (ad === 'plastik') m = new THREE.MeshStandardMaterial({ color: o.renk ?? 0xcccccc, roughness: o.puruz ?? 0.45, metalness: 0 });
  else {
    const t = TUR[ad]; if (!t) { console.warn('bilinmeyen malzeme', ad); return malzeme('beton', opt); }
    const [A, B] = uret(t.d), ek = t.nr && nrmAl ? nrmAl('nrm_' + t.nr) : null, yerel = !!o.yerel;
    m = new THREE.MeshStandardMaterial({ color: new THREE.Color(t.renk ?? 0xffffff), roughness: 1, metalness: o.metal ?? t.m ?? 0 }); if (o.renk !== undefined) m.color.set(o.renk);
    const u = { tKap: { value: A }, tKan: { value: B }, uOlc: { value: new THREE.Vector4(1 / (o.olcek ?? t.o), 1 / (t.no ?? (o.olcek ?? t.o) * 0.5), o.normal ?? t.n ?? 1, o.puruz ?? t.p ?? 1) }, uEk: { value: ek ? t.ng : 0 } }; if (ek) u.tEk = { value: ek }; m.userData.u = u;
    yamala(m, 'kap' + (yerel ? 'Y' : '') + (ek ? 'E' : ''), (s) => {
      dunyaVar(s, yerel); Object.assign(s.uniforms, u, { tG: { value: gurultuDokusu() } });
      const orn = (tx, q, sw) => `( w.x * textureGrad( ${tx}, ${q}.zy, dFdx( ${q}.zy ), dFdy( ${q}.zy ) ) + w.y * textureGrad( ${tx}, ${q}.xz, dFdx( ${q}.xz ), dFdy( ${q}.xz ) ) + w.z * textureGrad( ${tx}, ${q}.xy, dFdx( ${q}.xy ), dFdy( ${q}.xy ) ) )${sw || ''}`;
      s.fragmentShader = ekle(s.fragmentShader, '#include <common>', `uniform sampler2D tKap, tKan; ${ek ? 'uniform sampler2D tEk;' : ''} uniform sampler2D tG; uniform vec4 uOlc; uniform float uEk; float sfPur, sfOrt; vec3 sfW3; ${yerel ? 'uniform mat4 modelMatrix;' : ''}`);
      s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', `{ vec3 w = pow( abs( normalize( vSfN ) ), vec3( 9.0 ) ); w /= w.x + w.y + w.z; sfW3 = w; vec3 q = vSfW * uOlc.x; vec4 a = ${orn('tKap', 'q')}; vec3 g = vSfW * 0.043; float bg = texture2D( tG, g.xz + g.y * 0.7 ).r; float kc = texture2D( tG, g.zx * 4.3 + g.y * 3.1 ).a;
        diffuseColor.rgb *= a.rgb * ( 0.68 + 0.64 * bg ) * ( 0.88 + 0.24 * kc ); sfPur = clamp( ( a.a + ( bg - 0.5 ) * 0.22 ) * uOlc.w, 0.03, 1.0 ); }`);
      s.fragmentShader = ekle(s.fragmentShader, '#include <roughnessmap_fragment>', 'roughnessFactor *= sfPur;');
      s.fragmentShader = ekle(s.fragmentShader, '#include <normal_fragment_maps>', `{ vec3 q = vSfW * uOlc.x, w = sfW3; vec4 nx = textureGrad( tKan, q.zy, dFdx( q.zy ), dFdy( q.zy ) ), ny = textureGrad( tKan, q.xz, dFdx( q.xz ), dFdy( q.xz ) ), nz = textureGrad( tKan, q.xy, dFdx( q.xy ), dFdy( q.xy ) );
        vec2 a = nx.xy * 2.0 - 1.0, b = ny.xy * 2.0 - 1.0, c = nz.xy * 2.0 - 1.0; sfOrt = dot( w, vec3( nx.z, ny.z, nz.z ) );
        ${ek ? 'vec3 e = vSfW * uOlc.y; a += ( texture2D( tEk, e.zy ).xy * 2.0 - 1.0 ) * uEk; b += ( texture2D( tEk, e.xz ).xy * 2.0 - 1.0 ) * uEk; c += ( texture2D( tEk, e.xy ).xy * 2.0 - 1.0 ) * uEk;' : ''}
        vec3 o = vec3( b.x * w.y + c.x * w.z, a.y * w.x + c.y * w.z, a.x * w.x + b.y * w.y ) * uOlc.z; ${yerel ? 'o = normalize( mat3( modelMatrix ) * vec3( 1.0 ) ) * 0.0 + mat3( modelMatrix ) * o / max( length( modelMatrix[ 0 ].xyz ), 1e-4 );' : ''}
        normal = normalize( normal + ( viewMatrix * vec4( o, 0.0 ) ).xyz ); diffuseColor.rgb *= 0.55 + 0.45 * sfOrt; }`);
      s.fragmentShader = ekle(s.fragmentShader, '#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= sfOrt; reflectedLight.indirectSpecular *= sfOrt * sfOrt;');
    });
    if (o.isik !== undefined) { m.emissive.set(o.isik); m.emissiveIntensity = o.isikGuc ?? 1; }
  }
  m.name = ad; if (!tekil) { m.userData.ortak = true; onbellek.set(anahtar, m); } return m;
}
export const malzemeAdlari = () => [...Object.keys(TUR), 'cam', 'neon', 'krom', 'plastik'];
export function malzemeIsit(adlar) { for (const a of adlar) if (TUR[a]) uret(TUR[a].d); }
export function malzemeBosalt() { for (const m of onbellek.values()) m.dispose(); onbellek.clear(); for (const d of dokular.values()) d.forEach((t) => t.dispose()); dokular.clear(); _f = null; }
