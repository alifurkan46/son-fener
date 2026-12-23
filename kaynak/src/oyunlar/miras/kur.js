// Görsel yardımcıları: köşe renkli tek malzeme ("hurda") + parça birleştirici. Bütün hurda, makine ve eşyalar bu tek malzemeyle çizilir.
// aMR: [metal 0..1 ya da 2+ışıma gücü, pürüz]
import * as T from 'three';
import { yamala, ekle, gurultuDokusu, dunyaVar } from '../../motor/genel.js';
import { birlestir } from '../../motor/varlik.js';

const _e = new T.Euler(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), _c = new T.Color();
const depo = new Map(); // paylaşılan ilkel geometriler
const ilkel = (ad, f) => { let g = depo.get(ad); if (!g) depo.set(ad, (g = f())); return g; };
export const lin = (h) => { _c.set(h); return [_c.r, _c.g, _c.b]; };
export const kar = (a, b, u) => a + (b - a) * u;
export const kis = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const yum = (a, b, x) => { const u = kis((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const kare3 = (x, y, z = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function rasgele(t) { return () => { let x = (t += 0x6d2b79f5); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }

// Pahlı kutu: kenarlarda ışık yakalayan ince yüzler (44 üçgen)
function pahli(w, h, d, b) {
  const X = w / 2, Y = h / 2, Z = d / 2, P = [], N = []; b = Math.min(b, X * 0.9, Y * 0.9, Z * 0.9);
  const uc = (a, c, e, n) => { P.push(...a, ...c, ...e); for (let i = 0; i < 3; i++) N.push(...n); };
  const dort = (a, c, e, f, n) => { uc(a, c, e, n); uc(a, e, f, n); };
  const yon = (a, c, e, f, n) => { // sarım yönünü normale göre düzelt
    const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = e[0] - a[0], vy = e[1] - a[1], vz = e[2] - a[2]; const k = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2];
    if (f) { if (k > 0) dort(a, c, e, f, n); else dort(a, f, e, c, n); } else if (k > 0) uc(a, c, e, n); else uc(a, e, c, n);
  };
  const x = X - b, y = Y - b, z = Z - b;
  for (const s of [-1, 1]) { yon([s * X, -y, -z], [s * X, y, -z], [s * X, y, z], [s * X, -y, z], [s, 0, 0]); yon([-x, s * Y, -z], [x, s * Y, -z], [x, s * Y, z], [-x, s * Y, z], [0, s, 0]); yon([-x, -y, s * Z], [x, -y, s * Z], [x, y, s * Z], [-x, y, s * Z], [0, 0, s]); }
  const r = Math.SQRT1_2, t = 1 / Math.sqrt(3);
  for (const s of [-1, 1]) for (const u of [-1, 1]) {
    yon([s * X, u * y, -z], [s * X, u * y, z], [s * x, u * Y, z], [s * x, u * Y, -z], [s * r, u * r, 0]); yon([s * X, -y, u * z], [s * X, y, u * z], [s * x, y, u * Z], [s * x, -y, u * Z], [s * r, 0, u * r]); yon([-x, s * Y, u * z], [x, s * Y, u * z], [x, s * y, u * Z], [-x, s * y, u * Z], [0, s * r, u * r]);
    for (const v of [-1, 1]) yon([s * X, u * y, v * z], [s * x, u * Y, v * z], [s * x, u * y, v * Z], null, [s * t, u * t, v * t]);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g;
}

// opt: { p:[x,y,z], r:[x,y,z] (YXZ), o: ölçek, c: renk, m: metal, u: pürüz, i: ışıma }
export class Kur {
  constructor() { this.l = []; this.ust = null; }
  ekle(g, { p = [0, 0, 0], r = [0, 0, 0], o = 1, c = 0xffffff, m = 0, u = 0.75, i = 0 } = {}) {
    const M = new T.Matrix4().compose(_p.set(...p), _q.setFromEuler(_e.set(r[0], r[1], r[2], 'YXZ')), Array.isArray(o) ? _s.set(...o) : _s.setScalar(o));
    if (this.ust) M.premultiply(this.ust); this.l.push({ g, m: M, renk: lin(c), mr: [i > 0 ? 2 + i : m, u] }); return this;
  }
  icinde(p, r, o, f) { const once = this.ust, M = new T.Matrix4().compose(_p.set(...p), _q.setFromEuler(_e.set(r[0], r[1], r[2], 'YXZ')), Array.isArray(o) ? _s.set(...o) : _s.setScalar(o)); this.ust = once ? once.clone().multiply(M) : M; f(this); this.ust = once; return this; }
  kutu(w, h, d, x, y, z, op = {}) { const b = op.pah ?? Math.min(0.03, Math.min(w, h, d) * 0.22); return this.ekle(b > 0 ? pahli(w, h, d, b) : ilkel('kutu', () => new T.BoxGeometry(1, 1, 1)), { ...op, p: [x, y, z], ...(b > 0 ? {} : { o: [w, h, d] }) }); }
  sil(r1, r2, h, x, y, z, op = {}) { const n = op.n || 14; const a = op.acik ? 1 : 0; return this.ekle(ilkel(`s${(r1 / Math.max(r1, r2)).toFixed(3)}_${(r2 / Math.max(r1, r2)).toFixed(3)}_${n}_${a}`, () => new T.CylinderGeometry(r1 / Math.max(r1, r2), r2 / Math.max(r1, r2), 1, n, 1, !!a)), { ...op, p: [x, y, z], o: [Math.max(r1, r2), h, Math.max(r1, r2)] }); }
  halka(R, r, x, y, z, op = {}) { return this.ekle(ilkel(`h${(r / R).toFixed(3)}_${op.n || 16}_${op.k || 7}_${op.yay || 0}`, () => new T.TorusGeometry(1, r / R, op.k || 7, op.n || 16, op.yay || Math.PI * 2)), { ...op, p: [x, y, z], o: R }); }
  kure(r, x, y, z, op = {}) { const n = op.n || 12; return this.ekle(ilkel(`k${n}`, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.7))), { ...op, p: [x, y, z], o: Array.isArray(r) ? r : [r, r, r] }); }
  tas(r, x, y, z, op = {}) { return this.ekle(ilkel(`t${op.d || 0}`, () => new T.IcosahedronGeometry(1, op.d || 0)), { ...op, p: [x, y, z], o: Array.isArray(r) ? r : [r, r, r] }); }
  torna(nk, x, y, z, op = {}) { const g = new T.LatheGeometry(nk.map((q) => new T.Vector2(q[0], q[1])), op.n || 16); return this.ekle(g, { ...op, p: [x, y, z] }); }
  hat(nk, r, op = {}) { const e = new T.CatmullRomCurve3(nk.map((q) => new T.Vector3(...q)), !!op.kapali); return this.ekle(new T.TubeGeometry(e, op.b || nk.length * 5, r, op.k || 6, !!op.kapali), op); }
  sekil(f, d, op = {}) { const s = new T.Shape(); f(s); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: op.pah !== 0, bevelSize: op.pah ?? 0.02, bevelThickness: op.pah ?? 0.02, bevelSegments: 1, curveSegments: op.n || 8, steps: 1 }); g.translate(0, 0, -d / 2); return this.ekle(g, op); }
  disli(R, h, dis, op = {}) { return this.sekil((s) => { const n = dis * 4; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, r = i % 4 < 2 ? R : R * 0.8; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); } const d = new T.Path(); d.absarc(0, 0, R * (op.delik ?? 0.28), 0, 6.283, true); s.holes.push(d); }, h, { pah: 0.012, ...op }); }
  // Hazır geometri (başka Kur sonucu ya da kit) olduğu gibi eklensin
  hazir(g, { p = [0, 0, 0], r = [0, 0, 0], o = 1 } = {}) { const M = new T.Matrix4().compose(_p.set(...p), _q.setFromEuler(_e.set(r[0], r[1], r[2], 'YXZ')), Array.isArray(o) ? _s.set(...o) : _s.setScalar(o)); if (this.ust) M.premultiply(this.ust); this.l.push({ g, m: M, hazir: true }); return this; }
  // golge: alta doğru koyulaşma (pişirilmiş ortam gölgesi). Yükleme süresi için düz dizi döngüleri kullanılır.
  bitir({ golge = 0.25, taban = null } = {}) {
    const o = new T.BufferGeometry(), l = this.l; this.l = []; if (!l.length) return o; let nv = 0, ni = 0; for (const { g } of l) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), Q = new Float32Array(nv * 3), C = new Float32Array(nv * 3), M = new Float32Array(nv * 2), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), nm = new T.Matrix3(); let v = 0, q = 0, mn = 1e9, mx = -1e9;
    for (const { g, m, renk, mr, hazir } of l) {
      const a = g.attributes, n = a.position.count, p = a.position.array, s = a.normal.array, e = m.elements, w = nm.getNormalMatrix(m).elements, ters = m.determinant() < 0, hc = hazir && a.color.array, hm = hazir && a.aMR.array;
      for (let i = 0, k = v * 3, j = 0, u = v * 2; i < n; i++, k += 3, j += 3, u += 2) {
        const x = p[j], y = p[j + 1], z = p[j + 2], yy = e[1] * x + e[5] * y + e[9] * z + e[13]; P[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[k + 1] = yy; P[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; if (yy < mn) mn = yy; if (yy > mx) mx = yy;
        const r = s[j], f = s[j + 1], h = s[j + 2], nx = w[0] * r + w[3] * f + w[6] * h, ny = w[1] * r + w[4] * f + w[7] * h, nz = w[2] * r + w[5] * f + w[8] * h, L = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); Q[k] = nx * L; Q[k + 1] = ny * L; Q[k + 2] = nz * L;
        if (hazir) { C[k] = hc[j]; C[k + 1] = hc[j + 1]; C[k + 2] = hc[j + 2]; M[u] = hm[i * 2]; M[u + 1] = hm[i * 2 + 1]; } else { C[k] = renk[0]; C[k + 1] = renk[1]; C[k + 2] = renk[2]; M[u] = mr[0]; M[u + 1] = mr[1]; }
      }
      const x = g.index?.array, c = x ? x.length : n; for (let i = 0; i < c; i++) { const j = ters ? i - (i % 3) + (2 - (i % 3)) : i; I[q + i] = v + (x ? x[j] : j); } v += n; q += c;
    }
    if (golge) { const a = taban ? taban[0] : mn, b = taban ? taban[1] : Math.min(mx, mn + 2.4); for (let i = 0; i < nv; i++) { if (M[i * 2] >= 2) continue; const k = 1 - golge * (1 - yum(a, b, P[i * 3 + 1])); C[i * 3] *= k; C[i * 3 + 1] *= k; C[i * 3 + 2] *= k; } }
    for (const [ad, d, n] of [['position', P, 3], ['normal', Q, 3], ['color', C, 3], ['aMR', M, 2]]) o.setAttribute(ad, new T.BufferAttribute(d, n)); o.setIndex(new T.BufferAttribute(I, 1)); o.computeBoundingSphere(); o.computeBoundingBox(); return o;
  }
}
export function kurBosalt() { for (const g of depo.values()) g.dispose(); depo.clear(); }

// Kit modelini (palet dokulu) köşe rengine çevir: tek malzemeyle çizilsin
const resimler = new Map();
function ornekle(map) {
  if (resimler.has(map)) return resimler.get(map); const im = map.image, w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, w, h).data;
  const f = (u, v) => { u -= Math.floor(u); v -= Math.floor(v); if (map.flipY) v = 1 - v; const i = (Math.min(h - 1, (v * h) | 0) * w + Math.min(w - 1, (u * w) | 0)) * 4; _c.setRGB(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, T.SRGBColorSpace); return [_c.r, _c.g, _c.b]; }; resimler.set(map, f); return f;
}
export function kitGeo(motor, paket, ad, { m = 0, u = 0.7, o = 1, renk = null, p = [0, 0, 0] } = {}) {
  const l = motor.varlik.parca(paket, ad), M0 = new T.Matrix4().makeScale(...(Array.isArray(o) ? o : [o, o, o])).setPosition(...p), k = renk ? lin(renk) : [1, 1, 1];
  const g = birlestir(l.map((q) => ({ g: q.g, m: new T.Matrix4().multiplyMatrices(M0, q.m), renk: [1, 1, 1], mr: [m, u] })), { uv: true, renk: true }); const U = g.attributes.uv, C = g.attributes.color; let v = 0;
  for (const q of l) { const f = q.mat.map ? ornekle(q.mat.map) : null, n = q.g.attributes.position.count; for (let i = 0; i < n; i++) { const c = f ? f(U.getX(v + i), U.getY(v + i)) : [q.mat.color.r, q.mat.color.g, q.mat.color.b]; C.setXYZ(v + i, c[0] * k[0], c[1] * k[1], c[2] * k[2]); } v += n; }
  g.deleteAttribute('uv'); return g;
}
export const resimBosalt = () => resimler.clear();

// ---- "hurda" malzemesi ----
// pas: pas miktarı, yakin: kameraya çok yaklaşınca eriyen parçalar, parla: kenar ışığı (toplanabilir), el: birinci şahıs alet (duvara girmez)
export const DELIK_GLSL = `uniform vec4 uDelik; uniform float uDelikR; vec3 sfDelik( vec3 p ) { vec3 d = p - uDelik.xyz; float l = length( d ), f = uDelik.w * exp( -l * l / ( uDelikR * uDelikR ) ); float a = f * 2.6, s = sin( a ), c = cos( a ); d.xz = mat2( c, s, -s, c ) * d.xz; return uDelik.xyz + d * ( 1.0 - f * 0.93 ); }`;
export const delikYama = (s, D, guc = 1) => {
  Object.assign(s.uniforms, { uDelik: D.uDelik, uDelikR: D.uDelikR }); s.vertexShader = ekle(s.vertexShader, '#include <common>', DELIK_GLSL);
  s.vertexShader = ekle(s.vertexShader, '#include <project_vertex>', `if ( uDelik.w > 0.0005 ) { vec4 sfq = vec4( transformed, 1.0 );
    #ifdef USE_INSTANCING
      sfq = instanceMatrix * sfq;
    #endif
    sfq = modelMatrix * sfq; sfq.xyz = mix( sfq.xyz, sfDelik( sfq.xyz ), ${guc.toFixed(2)} ); mvPosition = viewMatrix * sfq; gl_Position = projectionMatrix * mvPosition; }`);
};
export const LAMBA_GLSL = 'uniform vec4 uLam; uniform vec3 uLamY;';
// Baş lambası: gölgesiz, yalnız bizim malzemelerde (gerçek spot ışığın ek gölge geçişinden kaçınır)
export const lambaYama = (s, D) => { Object.assign(s.uniforms, { uLam: D.uLam, uLamY: D.uLamY }); s.fragmentShader = ekle(s.fragmentShader, '#include <common>', LAMBA_GLSL);
  s.fragmentShader = ekle(s.fragmentShader, '#include <lights_fragment_end>', `if ( uLam.w > 0.001 ) { vec3 lp = ( viewMatrix * vec4( uLam.xyz, 1.0 ) ).xyz + vViewPosition; float ld = length( lp ); lp /= ld; float kn = smoothstep( 0.62, 0.93, dot( -lp, ( viewMatrix * vec4( uLamY, 0.0 ) ).xyz ) ); reflectedLight.directDiffuse += diffuseColor.rgb * vec3( 1.0, 0.93, 0.8 ) * uLam.w * ( 0.16 + kn ) * ( 0.25 + 0.75 * saturate( dot( normal, lp ) ) ) / ( 5.0 + ld * ld * 0.16 ); }`); };
export function hurdaMalzeme(D, { pas = 0, yakin = false, parla = 0, el = false, tohum = false, ek = {} } = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 1, ...ek }), u = { uPas: { value: pas }, uParla: { value: parla }, uT: D.uT, tG: { value: gurultuDokusu() }, uKir: D.uKir }; m.userData.u = u;
  return yamala(m, `hurda${yakin ? 'Y' : ''}${parla ? 'P' : ''}${el ? 'E' : ''}${tohum ? 'T' : ''}`, (s) => {
    Object.assign(s.uniforms, u); if (!el) { delikYama(s, D); lambaYama(s, D); }
    s.vertexShader = ekle(s.vertexShader, '#include <common>', `attribute vec2 aMR; varying vec2 vMR; varying vec3 vYer; varying float vUz;${parla ? ' uniform float uT;' : ''}`);
    s.vertexShader = ekle(s.vertexShader, '#include <begin_vertex>', `vMR = aMR; vYer = position;
      #if defined( USE_INSTANCING ) && ${tohum ? 1 : 0}
        vYer += instanceMatrix[ 3 ].xyz * 0.37;
      #endif`);
    if (el) s.vertexShader = ekle(s.vertexShader, '#include <project_vertex>', 'gl_Position.z = -gl_Position.w + ( gl_Position.z + gl_Position.w ) * 0.3;');
    if (parla) s.vertexShader = ekle(s.vertexShader, '#include <project_vertex>', `#ifdef USE_INSTANCING
      { vec4 sfb = projectionMatrix * vec4( viewMatrix[ 1 ].xyz * ( 0.03 * sin( uT * 2.2 + instanceMatrix[ 3 ].x * 5.0 + instanceMatrix[ 3 ].z * 3.0 ) ), 0.0 ); gl_Position += sfb; }
      #endif`);
    if (yakin) s.vertexShader = ekle(s.vertexShader, '#include <project_vertex>', 'vUz = length( mvPosition.xyz );');
    s.fragmentShader = ekle(s.fragmentShader, '#include <common>', 'varying vec2 vMR; varying vec3 vYer; varying float vUz; uniform float uPas, uParla, uT, uKir; uniform sampler2D tG; float sfMet, sfPrz, sfIsi;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', `{ ${yakin ? 'if ( vUz < 1.1 && fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ) > smoothstep( 0.72, 1.02, vUz ) ) discard;' : ''}
      sfIsi = step( 1.5, vMR.x ) * ( vMR.x - 2.0 ); sfMet = vMR.x > 1.5 ? 0.0 : vMR.x; sfPrz = vMR.y; vec2 q = vYer.xz * 0.47 + vYer.y * vec2( 0.35, 0.56 ); float c = texture2D( tG, q * 11.0 ).r, b = texture2D( tG, q * 3.1 ).a, a = texture2D( tG, q ).r * 0.8 + c * 0.2;
      if ( sfIsi <= 0.0 ) { diffuseColor.rgb *= ( 0.66 + 0.42 * a + 0.2 * b + 0.12 * c ); float p = smoothstep( 0.62, 0.78, a * 0.62 + b * 0.42 + uPas * 0.3 ) * smoothstep( 0.0, 0.08, uPas ) * step( 0.2, sfMet );
        vec3 ps = mix( vec3( 0.17, 0.062, 0.022 ), vec3( 0.42, 0.19, 0.075 ), c ); diffuseColor.rgb = mix( diffuseColor.rgb, ps, p * 0.88 ); sfMet *= 1.0 - p * 0.85; sfPrz = clamp( mix( sfPrz + ( b - 0.5 ) * 0.34, 0.92, p ), 0.06, 1.0 );
        float tz = smoothstep( 0.4, 0.8, b * 0.6 + a * 0.45 ) * uKir * ( 0.05 + uPas * 2.4 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.22, 0.155, 0.1 ), min( tz * 1.6, 0.7 ) ); sfPrz = mix( sfPrz, 0.95, tz * 0.4 ); } }`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <roughnessmap_fragment>', 'roughnessFactor = sfPrz;'); s.fragmentShader = ekle(s.fragmentShader, '#include <metalnessmap_fragment>', 'metalnessFactor = sfMet;');
    if (el) s.fragmentShader = ekle(s.fragmentShader, '#include <opaque_fragment>', 'outgoingLight = outgoingLight / ( 1.0 + 0.22 * max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) ) );', false);
    s.fragmentShader = ekle(s.fragmentShader, '#include <emissivemap_fragment>', `totalEmissiveRadiance += diffuseColor.rgb * sfIsi;${parla ? ' { float fr = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 2.2 ); totalEmissiveRadiance += ( vec3( 1.0, 0.62, 0.22 ) * fr * 0.55 + diffuseColor.rgb * 0.16 ) * uParla * ( 0.72 + 0.28 * sin( uT * 3.4 + vYer.y * 3.0 ) ); }' : ''}`);
  });
}

// Dünya uzayında kaplanan malzemeler için: aynı malzemeli parçaları tek çizime indirir
export class Yapi {
  constructor() { this.h = new Map(); this.ust = null; }
  ekle(mat, g, M) { if (this.ust) M.premultiply(this.ust); if (!this.h.has(mat)) this.h.set(mat, []); this.h.get(mat).push({ g, m: M }); return this; }
  kutu(mat, w, h, d, x, y, z, r = [0, 0, 0]) { return this.ekle(mat, ilkel('kutu', () => new T.BoxGeometry(1, 1, 1)), new T.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(r[0], r[1], r[2], 'YXZ')), _s.set(w, h, d))); }
  sil(mat, r1, r2, h, x, y, z, r = [0, 0, 0], n = 18, acik = false) { const g = new T.CylinderGeometry(r1, r2, h, n, 1, acik); return this.ekle(mat, g, new T.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(r[0], r[1], r[2], 'YXZ')), _s.set(1, 1, 1))); }
  geo(mat, g, x = 0, y = 0, z = 0, r = [0, 0, 0], o = 1) { return this.ekle(mat, g, new T.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(r[0], r[1], r[2], 'YXZ')), Array.isArray(o) ? _s.set(...o) : _s.setScalar(o))); }
  // golgesiz: gölge düşürmeyen malzemeler
  bitir(kok, { golge = true } = {}) { const l = []; for (const [mat, p] of this.h) { const g = birlestir(p, { uv: false }); const o = new T.Mesh(g, mat); o.castShadow = golge && !mat.transparent; o.receiveShadow = true; o.matrixAutoUpdate = false; kok.add(o); l.push(o); } this.h.clear(); return l; }
}

// Tuval dokusu (tabela, sayaç, pano)
export function tuval(w, h, ciz, { srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const o = { c, x, t, w, h, ciz(...a) { x.setTransform(1, 0, 0, 1, 0, 0); ciz(x, w, h, ...a); t.needsUpdate = true; } }; ciz(x, w, h); return o;
}
export { yamala, ekle, dunyaVar, gurultuDokusu, birlestir, T };
