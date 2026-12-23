// Durağan geometri biriktirici: her parça malzemesine göre tek büyük ağa pişer (az çizim). Köşeler pahlıdır, ışık yakalar.
import * as THREE from 'three';
import { tohumlu } from '../../../motor/genel.js';

export { tohumlu };
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _nm = new THREE.Matrix3();
const birim = new Map();
const geo = (ad, f) => { let g = birim.get(ad); if (!g) { g = f(); if (!g.attributes.normal) g.computeVertexNormals(); g.userData.ortak = true; birim.set(ad, g); } return g; };
export const birimBosalt = () => { for (const g of birim.values()) g.dispose(); birim.clear(); };
export const G = {
  silindir: (n = 10, ust = 1, alt = 1) => geo(`s${n}_${ust.toFixed(2)}_${alt.toFixed(2)}`, () => new THREE.CylinderGeometry(ust, alt, 1, n, 1)),
  boru: (n = 10, ust = 1, alt = 1) => geo(`b${n}_${ust.toFixed(2)}_${alt.toFixed(2)}`, () => new THREE.CylinderGeometry(ust, alt, 1, n, 1, true)),
  koni: (n = 10) => geo('k' + n, () => new THREE.ConeGeometry(1, 1, n)), kure: (n = 12) => geo('u' + n, () => new THREE.SphereGeometry(1, n, Math.max(5, (n * 0.7) | 0))), yari: (n = 14) => geo('y' + n, () => new THREE.SphereGeometry(1, n, 8, 0, 6.2832, 0, 1.5708)),
  halka: (r = 0.1, n = 20, k = 6) => geo(`h${r.toFixed(3)}_${n}_${k}`, () => new THREE.TorusGeometry(1, r, k, n).rotateX(Math.PI / 2)), dilim: (r, a, n = 14, k = 6) => geo(`d${r.toFixed(3)}_${a.toFixed(2)}_${n}`, () => new THREE.TorusGeometry(1, r, k, n, a)),
  duzlem: () => geo('p', () => new THREE.PlaneGeometry(1, 1)), prizma: () => geo('pr', () => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5); }), // üçgen çatı: x genişlik, y yükseklik, z boy
};
// Kaya: gürültülü küre. duz verilirse üstü o yükseklikte düzleşir (1 birim yarıçapta)
export function kayaGeo(tohum, ay = 3, duz = null, sert = 0.34) {
  const g = new THREE.IcosahedronGeometry(1, ay), a = g.attributes.position, f = (x) => Math.sin(x * 1.7) * 0.5 + Math.sin(x * 3.1 + 1) * 0.3 + Math.sin(x * 6.7 + 2) * 0.2;
  for (let i = 0; i < a.count; i++) { _v.fromBufferAttribute(a, i).normalize(); const n = f(_v.x * 2.3 + tohum) * f(_v.y * 2.9 - tohum) + f(_v.z * 2.6 + tohum * 2) * 0.35 + f((_v.x + _v.z) * 6 + tohum) * 0.12; _v.multiplyScalar(1 + n * sert); if (duz !== null && _v.y > duz) _v.y = duz + (_v.y - duz) * 0.02; a.setXYZ(i, _v.x, _v.y, _v.z); }
  g.computeVertexNormals(); return g;
}

export class Yapi {
  constructor(malzemeAl, hucre = 40) { this.mal = malzemeAl; this.hucre = hucre; this.kutular = new Map(); this.yer = new THREE.Matrix4(); this.r = tohumlu(4242); }
  // Sonraki parçalar bu noktaya göre konur
  yerles(p = [0, 0, 0], don = 0, olcek = 1) { this.yer.compose(_p.set(p[0], p[1], p[2]), _q.setFromEuler(_e.set(0, don, 0)), Array.isArray(olcek) ? _s.set(...olcek) : _s.setScalar(olcek)); return this; }
  dunya(x, y, z) { _v.set(x, y, z).applyMatrix4(this.yer); return [_v.x, _v.y, _v.z]; }
  _al(mal, M) {
    const e = M.elements, k = `${mal}|${Math.floor(e[12] / this.hucre)}|${Math.floor(e[14] / this.hucre)}`; let l = this.kutular.get(k); if (!l) this.kutular.set(k, (l = []));
    let b = l[l.length - 1]; if (!b || b.P.length > 190000) l.push((b = { mal, P: [], N: [], C: [], I: [] })); return b;
  }
  _mat(x, y, z, o, sx, sy, sz) { const r = o?.r; _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(r?.[0] || 0, r?.[1] || 0, r?.[2] || 0, o?.sira || 'YXZ')), _s.set(sx, sy, sz)); return _w.multiplyMatrices(this.yer, _m); }
  _renk(c, oyn) { _c.set(c ?? 0xffffff); const h = oyn ? 1 + (this.r() - 0.5) * oyn : 1; return [_c.r * h, _c.g * h, _c.b * h]; }
  g(mal, gg, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, o) { // herhangi bir geometri
    const M = this._mat(x, y, z, o, sx, sy, sz), b = this._al(mal, M), v0 = b.P.length / 3, a = gg.attributes; _nm.getNormalMatrix(M); const c = o?.parlak ? [o.parlak[0], o.parlak[1], o.parlak[2]] : this._renk(o?.renk, o?.oyn), ters = M.determinant() < 0;
    for (let i = 0; i < a.position.count; i++) { _v.fromBufferAttribute(a.position, i).applyMatrix4(M); _n.fromBufferAttribute(a.normal, i).applyMatrix3(_nm).normalize(); b.P.push(_v.x, _v.y, _v.z); b.N.push(_n.x, _n.y, _n.z); b.C.push(c[0], c[1], c[2]); }
    const I = gg.index, n = I ? I.count : a.position.count; for (let i = 0; i < n; i += 3) { const q = [0, 1, 2].map((k) => v0 + (I ? I.getX(i + k) : i + k)); ters ? b.I.push(q[0], q[2], q[1]) : b.I.push(...q); } return this;
  }
  // Pahlı kutu. (x,y,z) merkez.
  k(mal, w, h, d, x = 0, y = 0, z = 0, o) {
    const M = this._mat(x, y, z, o, 1, 1, 1), b = this._al(mal, M), c = o?.parlak ? o.parlak : this._renk(o?.renk, o?.oyn); _nm.getNormalMatrix(M);
    const pah = Math.min(o?.pah ?? 0.03, w * 0.24, h * 0.24, d * 0.24), H = [w / 2, h / 2, d / 2], v = (a, n) => { _v.set(a[0], a[1], a[2]).applyMatrix4(M); _n.set(n[0], n[1], n[2]).applyMatrix3(_nm).normalize(); b.P.push(_v.x, _v.y, _v.z); b.N.push(_n.x, _n.y, _n.z); b.C.push(c[0], c[1], c[2]); return b.P.length / 3 - 1; };
    for (let e = 0; e < 3; e++) { const u = (e + 1) % 3, t = (e + 2) % 3; for (const s of [-1, 1]) { const n = [0, 0, 0]; n[e] = s; const i = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => { const a = [0, 0, 0]; a[e] = s * H[e]; a[u] = p * (H[u] - pah); a[t] = q * (H[t] - pah); return v(a, n); }); s > 0 ? b.I.push(i[0], i[1], i[2], i[0], i[2], i[3]) : b.I.push(i[0], i[2], i[1], i[0], i[3], i[2]); } }
    if (pah > 0.004) {
      for (let e = 0; e < 3; e++) { const u = (e + 1) % 3, t = (e + 2) % 3; for (const p of [-1, 1]) for (const q of [-1, 1]) { const n = [0, 0, 0]; n[u] = p; n[t] = q; const A = (y, f) => { const a = [0, 0, 0]; a[e] = y * (H[e] - pah); a[u] = p * (H[u] - (f ? 0 : pah)); a[t] = q * (H[t] - (f ? pah : 0)); return v(a, n); }; const i = [A(-1, 1), A(1, 1), A(1, 0), A(-1, 0)]; p * q > 0 ? b.I.push(i[0], i[2], i[1], i[0], i[3], i[2]) : b.I.push(i[0], i[1], i[2], i[0], i[2], i[3]); } }
      for (const p of [-1, 1]) for (const q of [-1, 1]) for (const r of [-1, 1]) { const n = [p, q, r], S = [p, q, r], i = [0, 1, 2].map((e) => v([0, 1, 2].map((f) => S[f] * (H[f] - (f === e ? 0 : pah))), n)); p * q * r > 0 ? b.I.push(i[0], i[1], i[2]) : b.I.push(i[0], i[2], i[1]); }
    } return this;
  }
  kutu(mal, k, o) { return this.k(mal, k[3] - k[0], k[4] - k[1], k[5] - k[2], (k[0] + k[3]) / 2, (k[1] + k[4]) / 2, (k[2] + k[5]) / 2, o); }
  s(mal, r, h, x, y, z, o) { return this.g(mal, G.silindir(o?.n || 10, o?.ust ?? 1, o?.alt ?? 1), x, y, z, r, h, o?.rz ?? r, o); }
  // iki nokta arasında çubuk
  cubuk(mal, a, b, r, o) { const d = _v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 1e-4) return this; _q.setFromUnitVectors(_n.set(0, 1, 0), d.divideScalar(L)); _e.setFromQuaternion(_q, 'YXZ'); const r3 = [_e.x, _e.y, _e.z]; return this.g(mal, G.silindir(o?.n || 6, o?.ust ?? 1, 1), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, L, r, { ...o, r: r3, sira: 'YXZ' }); }
  // sarkan ip
  ip(mal, a, b, sark, r = 0.02, o) { const n = o?.bol || 7; let e = a; for (let i = 1; i <= n; i++) { const u = i / n, y = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sark * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; this.cubuk(mal, e, y, r, { n: 5, ...o }); e = y; } return this; }
  // Yüzey ağı: f(u,v)->[x,y,z]
  yuzey(mal, nu, nv, f, o) { const P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); this.g(mal, g, 0, 0, 0, 1, 1, 1, o); g.dispose(); return this; }
  bitir(golgesiz = new Set()) {
    const kok = new THREE.Group(); kok.name = 'yapi';
    for (const l of this.kutular.values()) for (const b of l) {
      if (!b.I.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.C, 3)); g.setIndex(b.P.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(b.I, 1) : new THREE.Uint16BufferAttribute(b.I, 1)); g.computeBoundingSphere(); g.computeBoundingBox();
      const o = new THREE.Mesh(g, this.mal(b.mal)); o.name = 'y:' + b.mal; o.castShadow = !golgesiz.has(b.mal) && !o.material.isMeshBasicMaterial; o.receiveShadow = true; o.matrixAutoUpdate = false; kok.add(o);
    }
    this.kutular.clear(); return kok;
  }
}
