// Boğaz Gecesi görseli: örgü kurucu + ortak malzemeler. Bir yol parçasındaki her şey 4-5 çizimde biter.
// Sabit dünya nokta ışık almaz; lambalar köşelere pişirilir (aI), hareketli ışıklar 12 yuvalı kendi dizimizden gelir (bütün şehir ışıklı, bedeli sabit).
import * as THREE from 'three';
import { yamala, ekle, dunyaVar, gurultuDokusu, G, SIS_GLSL } from '../../motor/genel.js';

const _onb = new Map(), _k = new THREE.Color();
export const renk = (c) => { if (Array.isArray(c)) return c; let k = _onb.get(c); if (!k) { _k.set(c); _onb.set(c, (k = [_k.r, _k.g, _k.b])); } return k; };
export const carp = (c, x) => { const k = renk(c); return [k[0] * x, k[1] * x, k[2] * x]; };
export const kar = (a, b, u) => { a = renk(a); b = renk(b); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
export const tohum = (t) => () => { t = (t + 0x6d2b79f5) >>> 0; let x = Math.imul(t ^ (t >>> 15), t | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const buyut = (a, n) => { const b = new a.constructor(Math.max(n, a.length * 2)); b.set(a); return b; };

// DESEN: aE.w -> 0 düz, 1 kaldırım karosu, 2 oluklu sac, 3 taş/tuğla sırası, 4 çimen/toprak, 5 sarı-siyah şerit, 6 fayans (tünel), 7 yanıp sönen kırmızı
export class Orgu {
  constructor(kap = 3000) { this.P = new Float32Array(kap * 3); this.N = new Float32Array(kap * 3); this.C = new Float32Array(kap * 3); this.E = new Float32Array(kap * 4); this.I = new Uint32Array(kap * 2); this.n = 0; this.m = 0; this.ham = false; this.yer(0, 0, 0, 0); this.oz = { e: 0, p: 0.75, m: 0, d: 0 }; }
  // yerel eksen: r sağ, y yukarı, f ileri (sim yönü)
  yer(x, y, z, yaw = 0) { this.x = x; this.y = y; this.z = z; this.s = Math.sin(yaw); this.c = Math.cos(yaw); return this; }
  _kose(r, y, f, nr, ny, nf, c, o) {
    const i = this.n; if (i * 3 + 3 > this.P.length) { this.P = buyut(this.P, 0); this.N = buyut(this.N, 0); this.C = buyut(this.C, 0); this.E = buyut(this.E, 0); }
    const q = i * 3, e = i * 4, { s, c: k } = this; if (this.ham) { this.P[q] = r; this.P[q + 1] = y; this.P[q + 2] = f; this.N[q] = nr; this.N[q + 1] = ny; this.N[q + 2] = nf; } else { this.P[q] = this.x - k * r + s * f; this.P[q + 1] = this.y + y; this.P[q + 2] = this.z + s * r + k * f; this.N[q] = -k * nr + s * nf; this.N[q + 1] = ny; this.N[q + 2] = s * nr + k * nf; }
    this.C[q] = c[0]; this.C[q + 1] = c[1]; this.C[q + 2] = c[2]; this.E[e] = o.e || 0; this.E[e + 1] = o.p ?? 0.75; this.E[e + 2] = o.m || 0; this.E[e + 3] = o.d || 0; return this.n++;
  }
  _uc(a, b, c) { if (this.m + 3 > this.I.length) this.I = buyut(this.I, 0); this.I[this.m++] = a; this.I[this.m++] = b; this.I[this.m++] = c; }
  // dört köşe (yerel), sıra çevrimli; yön normale göre düzeltilir
  dort(a, b, c, d, n, rk, o = this.oz) {
    const k = renk(rk), A = this._kose(a[0], a[1], a[2], n[0], n[1], n[2], k, o), B = this._kose(b[0], b[1], b[2], n[0], n[1], n[2], k, o), C = this._kose(c[0], c[1], c[2], n[0], n[1], n[2], k, o), D = this._kose(d[0], d[1], d[2], n[0], n[1], n[2], k, o); this._cift(A, B, C, D);
  }
  _cift(A, B, C, D) {
    const P = this.P, N = this.N, g = (i, e) => P[i * 3 + e], u = [0, 1, 2].map((e) => g(B, e) - g(A, e)), v = [0, 1, 2].map((e) => g(C, e) - g(A, e));
    const t = (u[1] * v[2] - u[2] * v[1]) * N[A * 3] + (u[2] * v[0] - u[0] * v[2]) * N[A * 3 + 1] + (u[0] * v[1] - u[1] * v[0]) * N[A * 3 + 2];
    if (t >= 0) { this._uc(A, B, C); this._uc(A, C, D); } else { this._uc(A, C, B); this._uc(A, D, C); }
  }
  // r,f orta; y taban. eg: üstün daralması
  kutu(r, y, f, er, ey, ef, rk, o = this.oz, { alt = false, ust = true, dar = 1, don = 0 } = {}) {
    const a = er / 2, b = ef / 2, a2 = a * dar, b2 = b * dar, Y = y + ey, dc = Math.cos(don), ds = Math.sin(don), q = (x, h, z) => (don ? [r + x * dc + z * ds, h, f - x * ds + z * dc] : [r + x, h, f + z]), nn = (x, h, z) => (don ? [x * dc + z * ds, h, -x * ds + z * dc] : [x, h, z]);
    this.dort(q(-a, y, b), q(a, y, b), q(a2, Y, b2), q(-a2, Y, b2), nn(0, 0, 1), rk, o); this.dort(q(-a, y, -b), q(a, y, -b), q(a2, Y, -b2), q(-a2, Y, -b2), nn(0, 0, -1), rk, o);
    this.dort(q(a, y, -b), q(a, y, b), q(a2, Y, b2), q(a2, Y, -b2), nn(1, 0, 0), rk, o); this.dort(q(-a, y, -b), q(-a, y, b), q(-a2, Y, b2), q(-a2, Y, -b2), nn(-1, 0, 0), rk, o);
    if (ust) this.dort(q(-a2, Y, -b2), q(a2, Y, -b2), q(a2, Y, b2), q(-a2, Y, b2), [0, 1, 0], rk, o); if (alt) this.dort(q(-a, y, -b), q(a, y, -b), q(a, y, b), q(-a, y, b), [0, -1, 0], rk, o);
  }
  // düşey eksenli dönel gövde: profil [[yarıçap, y]...]
  cevre(r, y, f, profil, n, rk, o = this.oz, { basla = 0, tur = Math.PI * 2 } = {}) {
    const k = renk(rk); let once = null; profil.forEach(([R, h], j) => {
      const q = profil[Math.min(j + 1, profil.length - 1)], p = profil[Math.max(0, j - 1)], dr = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dr, dy) || 1, sira = [];
      for (let i = 0; i <= n; i++) { const a = basla + (i / n) * tur, c = Math.cos(a), s = Math.sin(a); sira.push(this._kose(r + c * R, y + h, f + s * R, (c * dy) / L, -dr / L, (s * dy) / L, k, o)); }
      if (once) for (let i = 0; i < n; i++) this._cift(once[i], once[i + 1], sira[i + 1], sira[i]); once = sira;
    });
  }
  direk(r, y, f, R, h, rk, o, n = 6) { this.cevre(r, y, f, [[R, 0], [R * 0.75, h]], n, rk, o); }
  // iki nokta arası kiriş (yerel noktalar), kare kesit
  kiris(a, b, kal, rk, o = this.oz) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1, t = d.map((x) => x / L), u = Math.abs(t[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0]; let v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]]; const m = Math.hypot(...v); v = v.map((x) => x / m); const w = [t[1] * v[2] - t[2] * v[1], t[2] * v[0] - t[0] * v[2], t[0] * v[1] - t[1] * v[0]], h = kal / 2;
    const q = (p, i, j) => [p[0] + (v[0] * i + w[0] * j) * h, p[1] + (v[1] * i + w[1] * j) * h, p[2] + (v[2] * i + w[2] * j) * h];
    for (const [i, j, i2, j2, n] of [[-1, 1, 1, 1, w], [1, -1, -1, -1, w.map((x) => -x)], [1, 1, 1, -1, v], [-1, -1, -1, 1, v.map((x) => -x)]]) this.dort(q(a, i, j), q(a, i2, j2), q(b, i2, j2), q(b, i, j), n, rk, o);
  }
  // Lambaları köşelere pişir. isiklar: [{x,y,z,c:[r,g,b],m}]
  pisir(L, A, b, s) { const P = this.P, N = this.N; for (let i = b; i < s; i++) isikTopla(L, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], A, i * 3); }
  geometri(isiklar = [], ortam = null, hazir = null) {
    const g = new THREE.BufferGeometry(), n = this.n, A = hazir || new Float32Array(n * 3), P = this.P, N = this.N;
    if (!hazir && isiklar?.length) for (let i = 0; i < n; i++) isikTopla(isiklar, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], A, i * 3); if (ortam) for (let i = 0; i < n * 3; i++) A[i] += ortam[i % 3];
    for (const [ad, d, k] of [['position', P, 3], ['normal', N, 3], ['color', this.C, 3], ['aE', this.E, 4]]) g.setAttribute(ad, new THREE.BufferAttribute(d.slice(0, n * k), k)); g.setAttribute('aI', new THREE.BufferAttribute(A, 3));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? this.I.slice(0, this.m) : Uint16Array.from(this.I.subarray(0, this.m)), 1)); g.computeBoundingSphere(); return g;
  }
}
export function isikTopla(L, x, y, z, nx, ny, nz, A, q) {
  let r = 0, g = 0, b = 0; for (let i = 0; i < L.length; i++) { const l = L[i], dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz, m2 = l.m * l.m; if (d2 > m2) continue; const d = Math.sqrt(d2) + 0.01, nl = (dx * nx + dy * ny + dz * nz) / d, s = 1 - d2 / m2, a = (s * s * Math.max(0.12, 0.25 + 0.75 * nl) * (dy < 0 ? Math.exp(dy * (l.neon ? 0.28 : 0.7)) : 1)) / (1 + d2 * 0.028); r += l.c[0] * a; g += l.c[1] * a; b += l.c[2] * a; }
  A[q] = r; A[q + 1] = g; A[q + 2] = b;
}

// ---- Cephe örgüsü: pencereler gölgelendiricide, dükkân içleri derinlikli ----
export class Cephe {
  constructor() { this.P = []; this.N = []; this.F = []; this.B = []; this.H = []; this.A = []; this.I = []; this.n = 0; }
  // duvar: a -> b taban (dünya), boy; dis normal. b: { en, boy, tohum, tip, isik, ton, on }
  duvar(ax, az, bx, bz, y, nx, nz, b, L) {
    const en = Math.hypot(bx - ax, bz - az), i = this.n, alt = 7; const h = [b.isik, b.ton, b.on ? 1 : 0, b.uzak ? 1 : 0];
    for (const [x, z, u, v] of [[ax, az, 0, -alt], [bx, bz, en, -alt], [bx, bz, en, b.boy], [ax, az, 0, b.boy]]) { this.P.push(x, y + v, z); this.N.push(nx, 0, nz); this.F.push(u, v); this.B.push(en, b.boy, b.tohum, b.tip); this.H.push(...h); const q = [0, 0, 0]; if (L) isikTopla(L, x, y + 3, z, nx, 0, nz, q, 0); this.A.push(...q); }
    const cr = (bx - ax) * nz - (bz - az) * nx; if (cr > 0) this.I.push(i, i + 1, i + 2, i, i + 2, i + 3); else this.I.push(i, i + 2, i + 1, i, i + 3, i + 2); this.n += 4;
  }
  geometri() { if (!this.n) return null; const g = new THREE.BufferGeometry(), f = (a, d, k) => g.setAttribute(a, new THREE.Float32BufferAttribute(d, k)); f('position', this.P, 3); f('normal', this.N, 3); f('aF', this.F, 2); f('aB', this.B, 4); f('aH', this.H, 4); f('aI', this.A, 3); g.setIndex(this.I); g.computeBoundingSphere(); return g; }
}

// ---- Parıltı (lamba halesi, ışık konisi, uyarı lambası): kameraya dönük dörtgenler ----
export class Hale {
  constructor() { this.P = []; this.K = []; this.C = []; this.I = []; this.n = 0; }
  ekle(x, y, z, boy, c, tur = 0, uz = 0) { const k = renk(c), i = this.n; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { this.P.push(x, y, z); this.K.push(a, b, tur, uz); this.C.push(k[0], k[1], k[2], boy); } this.I.push(i, i + 1, i + 2, i, i + 2, i + 3); this.n += 4; }
  geometri() { if (!this.n) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(this.K, 4)); g.setAttribute('aC', new THREE.Float32BufferAttribute(this.C, 4)); g.setIndex(this.I); g.computeBoundingSphere(); g.boundingSphere.radius += 30; return g; }
}

export const YUVA = 16; // yol yansımasına ve sabit dünyaya giren hareketli/yakın ışık sayısı
const DIN = `uniform vec4 uLP[ ${YUVA} ]; uniform vec3 uLC[ ${YUVA} ]; uniform int uLN;
vec3 dinIsik( vec3 p, vec3 n ) { vec3 t = vec3( 0.0 ); for ( int i = uLN; i < ${YUVA}; i ++ ) { vec3 d = uLP[ i ].xyz - p; float q = dot( d, d ), m = uLP[ i ].w * uLP[ i ].w; if ( q > m ) continue; float s = 1.0 - q / m; t += uLC[ i ] * s * s * max( 0.15, dot( n, d ) / sqrt( q + 0.01 ) ) / ( 1.0 + q * 0.03 ); } return t; }`;

export function malzemeler(motor, ses = null) {
  const tG = { value: gurultuDokusu() }, uT = { value: 0 }, LP = Array.from({ length: YUVA }, () => new THREE.Vector4(0, -999, 0, 1)), LC = Array.from({ length: YUVA }, () => new THREE.Color(0));
  const din = { uLP: { value: LP }, uLC: { value: LC }, uLN: { value: 8 } }, ozel = [];
  // nokta ışık döngüsünü sabit dünyadan çıkar (spot = far, yön = ay/güneş kalır)
  const noktasiz = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/NUM_POINT_LIGHTS/g, '0')); };
  const yeni = (m) => { ozel.push(m); return m; };

  // ===== sabit dünya =====
  const sabitYama = (s) => {
    dunyaVar(s); noktasiz(s); Object.assign(s.uniforms, din, { tG, uT });
    s.vertexShader = ekle(s.vertexShader, '#include <common>', 'attribute vec3 aI; attribute vec4 aE; varying vec3 vI; varying vec4 vE;'); s.vertexShader = ekle(s.vertexShader, '#include <begin_vertex>', 'vI = aI; vE = aE;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <common>', `uniform sampler2D tG; uniform float uT; varying vec3 vI; varying vec4 vE; ${DIN} float bEm;`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', `{ vec3 p = vSfW, n = abs( normalize( vSfN ) ); vec2 q = n.y > 0.6 ? p.xz : ( n.x > n.z ? p.zy : p.xy ); float a = texture2D( tG, q * 0.09 ).r, b = texture2D( tG, q * 0.47 ).a; diffuseColor.rgb *= 0.62 + 0.5 * a + 0.26 * b; int ds = int( vE.w + 0.5 ); bEm = vE.x;
      if ( ds == 1 ) { vec2 k = q * vec2( 2.6, 2.6 ); k.x += 0.5 * mod( floor( k.y ), 2.0 ); vec2 f = fwidth( k ), e = abs( fract( k ) - 0.5 ); float d = max( smoothstep( 0.46 - f.x, 0.5, e.x ), smoothstep( 0.46 - f.y, 0.5, e.y ) ) * ( 1.0 - smoothstep( 0.2, 0.7, max( f.x, f.y ) ) ); float h = fract( sin( dot( floor( k ), vec2( 12.9, 78.2 ) ) ) * 4375.5 ); diffuseColor.rgb *= ( 1.0 - 0.5 * d ) * ( 0.8 + 0.4 * h ); }
      else if ( ds == 2 ) { float k = ( n.x > n.z ? p.z : p.x ) * 3.2, w = fwidth( k ); diffuseColor.rgb *= mix( 0.62 + 0.6 * abs( fract( k ) - 0.5 ) * 2.0, 0.92, smoothstep( 0.3, 1.0, w ) ); }
      else if ( ds == 3 ) { vec2 k = q * vec2( 1.1, 2.6 ); k.x += 0.5 * mod( floor( k.y ), 2.0 ); vec2 f = fwidth( k ), e = abs( fract( k ) - 0.5 ); float d = max( smoothstep( 0.45 - f.x, 0.5, e.x ), smoothstep( 0.42 - f.y, 0.5, e.y ) ) * ( 1.0 - smoothstep( 0.25, 0.8, max( f.x, f.y ) ) ); float h = fract( sin( dot( floor( k ), vec2( 41.3, 17.7 ) ) ) * 9175.5 ); diffuseColor.rgb *= ( 1.0 - 0.45 * d ) * ( 0.72 + 0.5 * h ); }
      else if ( ds == 8 ) { vec2 k = q * vec2( 4.4, 12.0 ); k.x += 0.5 * mod( floor( k.y ), 2.0 ); vec2 f = fwidth( k ), e = abs( fract( k ) - 0.5 ); float d = max( smoothstep( 0.46 - f.x, 0.5, e.x ), smoothstep( 0.4 - f.y, 0.5, e.y ) ) * ( 1.0 - smoothstep( 0.25, 0.8, max( f.x, f.y ) ) ); float h = fract( sin( dot( floor( k ), vec2( 41.3, 17.7 ) ) ) * 9175.5 ); diffuseColor.rgb = mix( diffuseColor.rgb * ( 0.62 + 0.62 * h ), vec3( 0.23, 0.2, 0.17 ), d * 0.75 ); }
      else if ( ds == 4 ) { float c = texture2D( tG, p.xz * 0.9 ).r; diffuseColor.rgb *= 0.55 + 0.9 * c; }
      else if ( ds == 5 ) { float k = fract( ( p.x + p.y + p.z ) * 0.9 ); diffuseColor.rgb = mix( vec3( 0.02 ), vec3( 0.82, 0.5, 0.05 ), step( 0.5, k ) ) * ( 0.7 + 0.4 * b ); }
      else if ( ds == 6 ) { vec2 k = q * 2.4; vec2 f = fwidth( k ), e = abs( fract( k ) - 0.5 ); float d = max( smoothstep( 0.45, 0.5, e.x ), smoothstep( 0.45, 0.5, e.y ) ) * ( 1.0 - smoothstep( 0.2, 0.6, max( f.x, f.y ) ) ); diffuseColor.rgb *= ( 1.0 - 0.35 * d ) * ( 0.7 + 0.35 * a ); }
      else if ( ds == 7 ) { bEm *= step( 0.5, fract( uT * 0.7 + p.x * 0.013 ) ); } }`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <roughnessmap_fragment>', 'roughnessFactor = clamp( vE.y + ( texture2D( tG, vSfW.xz * 0.31 + vSfW.y * 0.2 ).r - 0.5 ) * 0.25, 0.05, 1.0 );'); s.fragmentShader = ekle(s.fragmentShader, '#include <metalnessmap_fragment>', 'metalnessFactor = vE.z;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * bEm;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <lights_fragment_end>', 'irradiance += vI * PI + dinIsik( vSfW, normalize( vSfN ) ) * PI;', false);
  };
  const sabit = yeni(yamala(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 }), 'bg-sabit', sabitYama)); sabit.name = 'bg-sabit';
  const sabitCift = yeni(yamala(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide }), 'bg-sabit', sabitYama));

  // ===== hareketli/etkileşimli nesneler: gerçek ışık alır, aE ile parlar =====
  const nesne = yeni(yamala(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide }), 'bg-nesne', (s) => { s.uniforms.uT = uT; s.vertexShader = ekle(s.vertexShader, '#include <common>', 'attribute vec4 aE; varying vec4 vE;'); s.vertexShader = ekle(s.vertexShader, '#include <begin_vertex>', 'vE = aE;'); s.fragmentShader = ekle(s.fragmentShader, '#include <common>', 'varying vec4 vE; uniform float uT;'); s.fragmentShader = ekle(s.fragmentShader, '#include <roughnessmap_fragment>', 'roughnessFactor = vE.y;'); s.fragmentShader = ekle(s.fragmentShader, '#include <metalnessmap_fragment>', 'metalnessFactor = vE.z;'); s.fragmentShader = ekle(s.fragmentShader, '#include <emissivemap_fragment>', 'if ( vE.w > 4.5 && vE.w < 5.5 ) diffuseColor.rgb = mix( vec3( 0.02 ), vec3( 0.85, 0.5, 0.04 ), 0.5 ); totalEmissiveRadiance += vColor.rgb * vE.x * ( vE.w > 6.5 ? step( 0.5, fract( uT * 1.6 ) ) : 1.0 );'); }));

  // ===== cephe =====
  const cephe = yeni(yamala(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 1 }), 'bg-cephe', (s) => {
    dunyaVar(s); noktasiz(s); Object.assign(s.uniforms, din, { tG, uT });
    s.vertexShader = ekle(s.vertexShader, '#include <common>', 'attribute vec2 aF; attribute vec4 aB, aH; attribute vec3 aI; varying vec2 vF; flat varying vec4 vB, vH; varying vec3 vI;'); s.vertexShader = ekle(s.vertexShader, '#include <begin_vertex>', 'vF = aF; vB = aB; vH = aH; vI = aI;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <common>', `uniform sampler2D tG; uniform float uT; varying vec2 vF; flat varying vec4 vB, vH; varying vec3 vI; ${DIN} float cPur, cMet; vec3 cEm;
      float h21( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
      vec3 odaIci( vec2 p, vec3 d, vec3 b, float h, vec3 isik ) { // ışın - oda kutusu: arka duvar, yanlar, tavan lambası, eşya karaltısı
        d += ( step( 0.0, d ) * 2.0 - 1.0 ) * 2e-3; vec3 o = vec3( clamp( p, vec2( 0.0 ), b.xy ), 0.0 ), iv = 1.0 / d; vec3 u = ( mix( vec3( 0.0 ), b, step( 0.0, d ) ) - o ) * iv; float t = min( min( u.x, u.y ), u.z ); vec3 q = o + d * t; float uz = clamp( q.z / b.z, 0.0, 1.0 ); vec3 c;
        if ( t > u.z - 1e-4 ) { c = mix( vec3( 0.75, 0.62, 0.45 ), vec3( 0.55, 0.62, 0.66 ), step( 0.6, h ) ); float e = step( abs( q.x / b.x - 0.25 - h * 0.4 ), 0.16 ) * step( q.y / b.y, 0.34 + 0.3 * fract( h * 7.0 ) ); float tb = step( abs( q.x / b.x - 0.7 ), 0.1 ) * step( abs( q.y / b.y - 0.62 ), 0.11 ); c = mix( c, vec3( 0.14, 0.09, 0.07 ), max( e, tb * 0.7 ) ); }
        else if ( t > u.y - 1e-4 ) c = d.y > 0.0 ? vec3( 0.95 ) + 3.0 * smoothstep( 0.35, 0.0, length( q.xz / b.xz - 0.5 ) ) : vec3( 0.32, 0.2, 0.12 ); else c = vec3( 0.62, 0.52, 0.4 );
        return c * isik * mix( 1.05, 0.45, uz ); }`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', `{ float tip = vB.w, sd = vB.z * 97.0, on = vH.z, ton = vH.y; vec3 nn = normalize( vSfN ), tt = normalize( cross( vec3( 0.0, 1.0, 0.0 ), nn ) ); vec3 dw = normalize( vSfW - cameraPosition );
      float yonU = sign( dot( tt, dFdx( vSfW ) ) * dFdx( vF.x ) + dot( tt, dFdy( vSfW ) ) * dFdy( vF.x ) ); vec3 d = vec3( dot( dw, tt ) * yonU, dw.y, max( -dot( dw, nn ), 0.02 ) );
      float zm = on > 0.5 ? ( tip > 1.5 ? 0.0 : ( tip > 0.5 ? 3.3 : 4.2 ) ) : 0.0, kh = tip < 0.5 ? 3.1 : ( tip < 1.5 ? 2.9 : ( tip < 2.5 ? 4.6 : 3.7 ) ), c0 = tip < 0.5 ? 2.7 : ( tip < 1.5 ? 1.9 : ( tip < 2.5 ? 4.4 : 1.75 ) );
      float n = max( 1.0, floor( vB.x / c0 ) ), cw = vB.x / n; vec2 q = vec2( vF.x / cw, ( vF.y - zm ) / kh ), id = floor( q ), c = fract( q ), fw = fwidth( q ); float uzk = smoothstep( 0.22, 0.6, max( fw.x, fw.y ) );
      float gr = texture2D( tG, vF * 0.05 + sd ).r, g2 = texture2D( tG, vF * vec2( 0.35, 0.06 ) + sd ).a, g3 = texture2D( tG, vF * 0.6 ).r;
      vec3 A = vec3( 0.34, 0.31, 0.27 ), B = vec3( 0.42, 0.27, 0.2 ), C = vec3( 0.2, 0.27, 0.3 ), D = vec3( 0.4, 0.38, 0.22 ); vec3 w = ton < 0.25 ? A : ( ton < 0.5 ? B : ( ton < 0.75 ? C : D ) ); w *= 0.7 + 0.6 * fract( ton * 7.3 );
      if ( tip > 0.5 && tip < 1.5 ) { vec3 e = ton < 0.2 ? vec3( 0.36, 0.17, 0.13 ) : ( ton < 0.4 ? vec3( 0.15, 0.26, 0.29 ) : ( ton < 0.6 ? vec3( 0.42, 0.33, 0.17 ) : ( ton < 0.8 ? vec3( 0.32, 0.3, 0.26 ) : vec3( 0.18, 0.28, 0.17 ) ) ) ); float tah = abs( fract( vF.y * 3.6 ) - 0.5 ) * 2.0; w = e * mix( 0.72 + 0.34 * tah, 0.9, smoothstep( 0.2, 0.8, fwidth( vF.y * 3.6 ) ) ); }
      if ( tip > 1.5 && tip < 2.5 ) { float k = vF.x * 3.4; w = mix( vec3( 0.2, 0.22, 0.24 ), vec3( 0.27, 0.19, 0.14 ), step( 0.55, ton ) ) * mix( 0.6 + 0.7 * abs( fract( k ) - 0.5 ) * 2.0, 0.95, smoothstep( 0.3, 0.9, fwidth( k ) ) ); }
      if ( tip > 2.5 ) w = vec3( 0.05, 0.06, 0.075 );
      w *= ( 0.55 + 0.55 * gr ) * ( 0.72 + 0.5 * g2 ) * ( 0.88 + 0.2 * g3 ); w *= 1.0 - 0.45 * smoothstep( 1.4, 0.0, abs( vF.y - zm ) ) * on; w *= 1.0 - 0.25 * smoothstep( 0.05 + fw.y, 0.0, abs( c.y - 0.02 ) ) * ( 1.0 - uzk );
      vec2 lo = tip < 0.5 ? vec2( 0.2, 0.24 ) : ( tip < 1.5 ? vec2( 0.27, 0.22 ) : ( tip < 2.5 ? vec2( 0.12, 0.55 ) : vec2( 0.05, 0.1 ) ) ), hi = tip < 0.5 ? vec2( 0.8, 0.84 ) : ( tip < 1.5 ? vec2( 0.73, 0.86 ) : ( tip < 2.5 ? vec2( 0.88, 0.8 ) : vec2( 0.95, 0.96 ) ) );
      vec2 aa = smoothstep( lo - fw, lo + fw * 0.2, c ) * ( 1.0 - smoothstep( hi - fw * 0.2, hi + fw, c ) ); float pen = aa.x * aa.y; vec2 ic = vec2( 0.05, 0.03 ); vec2 ab = smoothstep( lo + ic - fw, lo + ic + fw * 0.2, c ) * ( 1.0 - smoothstep( hi - ic - fw * 0.2, hi - ic + fw, c ) ); float cam = ab.x * ab.y; if ( tip < 1.5 ) cam *= 1.0 - smoothstep( 0.022 + fw.x, 0.018, abs( c.x - 0.5 ) ) * ( 1.0 - uzk );
      float ust = step( vF.y, vB.y - ( tip > 2.5 ? 2.0 : 1.0 ) ) * step( zm, vF.y ); pen *= ust; cam *= ust;
      float r1 = h21( id + sd * 1.7 ), r2 = h21( id * 1.3 + sd + 4.0 ), acik = step( r1, vH.x * ( tip > 2.5 ? 0.42 : 0.85 ) ); if ( tip > 2.5 ) acik = max( acik, step( h21( vec2( id.y, sd ) ), 0.1 ) * step( 0.25, r2 ) );
      vec3 sc = r2 < 0.62 ? vec3( 1.0, 0.66, 0.32 ) : ( r2 < 0.82 ? vec3( 1.0, 0.84, 0.6 ) : ( r2 < 0.94 ? vec3( 0.62, 0.8, 1.0 ) : vec3( 0.35, 0.5, 1.0 ) * ( 0.7 + 0.3 * sin( uT * 9.0 + r1 * 60.0 ) * sin( uT * 3.7 ) ) ) ); if ( tip > 2.5 ) sc = r2 < 0.35 ? vec3( 0.55, 0.75, 1.0 ) : vec3( 1.0, 0.7, 0.36 );
      vec3 oda = uzk < 0.98 ? odaIci( c * vec2( cw, kh ), d, vec3( cw, kh, 3.6 ), r2, sc ) : vec3( 0.0 ); float perde = step( 0.45, fract( r2 * 9.7 ) ) * step( tip, 1.5 ); oda = mix( oda, sc * ( 0.55 + 0.25 * sin( c.x * 60.0 ) ) * 0.8, perde * 0.8 ); oda = mix( oda, sc * 0.55, uzk );
      float guc = tip > 2.5 ? 0.7 : 1.25; vec3 pr = mix( vec3( 0.012, 0.016, 0.022 ), vec3( 0.03 ), acik ); diffuseColor.rgb = mix( w, pr, pen ); diffuseColor.rgb = mix( diffuseColor.rgb, w * 1.5 + 0.02, ( pen - cam ) * ( 1.0 - uzk ) ); cEm = min( oda, vec3( 3.0 ) ) * acik * cam * guc * ( 0.6 + 0.6 * r2 ); cPur = mix( 0.9, 0.1, cam ); cMet = cam * ( 1.0 - acik ) * ( tip > 2.5 ? 0.12 : 0.35 );
      if ( tip > 2.5 ) { float dik = smoothstep( 0.02, 0.0, abs( fract( vF.x / vB.x * 4.0 ) - 0.5 ) - 0.012 ) * step( ton, 0.5 ); cEm += vec3( 0.25, 0.55, 1.0 ) * dik * 0.7; float tac = smoothstep( vB.y - 2.2, vB.y - 1.8, vF.y ); cEm += mix( vec3( 1.0, 0.55, 0.2 ), vec3( 0.4, 0.8, 1.0 ), step( 0.5, fract( ton * 5.0 ) ) ) * tac * 1.6; }
      if ( vF.y < zm && vF.y > 0.0 ) { // dükkân katı: kepenk ya da ışıklı vitrin
        float dn = max( 1.0, floor( vB.x / 4.6 ) ), dw2 = vB.x / dn; vec2 e = vec2( vF.x / dw2, vF.y / zm ), ei = vec2( floor( e.x ), 0.0 ), ec = vec2( fract( e.x ), e.y ); vec2 ef = fwidth( e ); float r = h21( ei + sd * 3.1 ), ac = step( r, 0.42 ); vec2 m = smoothstep( vec2( 0.05, 0.06 ) - ef, vec2( 0.05, 0.06 ), ec ) * ( 1.0 - smoothstep( vec2( 0.95, 0.74 ), vec2( 0.95, 0.74 ) + ef, ec ) ); float v = m.x * m.y;
        float kp = vF.y * 5.0; vec3 kep = mix( vec3( 0.16, 0.18, 0.2 ), vec3( 0.2, 0.12, 0.1 ), step( 0.7, r ) ) * mix( 0.6 + 0.8 * abs( fract( kp ) - 0.5 ), 0.85, smoothstep( 0.3, 0.8, fwidth( kp ) ) ); vec3 yz = texture2D( tG, vec2( vF.x * 0.13 + sd, vF.y * 0.2 ) ).rar; kep = mix( kep, vec3( 0.4, 0.12, 0.3 ) * yz, smoothstep( 0.6, 0.68, yz.x ) * step( 0.6, fract( r * 13.0 ) ) );
        vec3 vs = fract( r * 23.0 ) < 0.5 ? vec3( 1.0, 0.72, 0.4 ) : ( fract( r * 23.0 ) < 0.75 ? vec3( 0.75, 0.95, 1.0 ) : vec3( 1.0, 0.5, 0.62 ) ); vec3 ici = odaIci( vec2( ec.x * dw2, vF.y ), d, vec3( dw2, zm, 5.0 ), fract( r * 31.0 ), vs ); vec2 gz = vec2( ec.x * dw2 * 3.4 + h21( vec2( floor( vF.y * 1.9 ), r ) ), vF.y * 1.9 ), gi = floor( gz ), gc = fract( gz ), gw = fwidth( gz ); float gu = smoothstep( 0.3, 0.8, max( gw.x, gw.y ) ), gh = h21( gi + r * 17.0 ); vec3 mal = 0.25 + 1.15 * vec3( gh, h21( gi + 5.3 ), h21( gi + 9.1 ) ); float ku = step( 0.12, gc.x ) * step( gc.x, 0.88 ) * step( 0.1, gc.y ) * step( gc.y, 0.35 + 0.5 * gh ) * step( vF.y, zm * 0.62 );
        ici = mix( ici * ( 0.5 + 0.5 * step( 0.1, gc.y ) ), vs * mal * 0.42, ku * ( 1.0 - gu ) * 0.85 ); ici = mix( ici, vs * 0.4, gu * 0.8 ); float kapi = step( abs( ec.x - 0.5 ), 0.17 ) * step( vF.y, 2.5 ) * step( 0.5, fract( r * 41.0 ) ); ici *= 1.0 - 0.55 * kapi; float dogr = min( smoothstep( 0.02, 0.0, abs( ec.x - 0.33 ) - 0.004 ) + smoothstep( 0.02, 0.0, abs( ec.x - 0.67 ) - 0.004 ) + smoothstep( 0.03, 0.0, abs( vF.y - 2.55 ) - 0.02 ), 1.0 ); ici *= 1.0 - 0.8 * dogr;
        diffuseColor.rgb = mix( w * 0.8, mix( kep, vec3( 0.02 ), ac ), v ); cEm = min( ici, vec3( 3.0 ) ) * ac * v * 0.95; cPur = mix( 0.85, mix( 0.45, 0.08, ac ), v ); cMet = v * ( 1.0 - ac ) * 0.5; } }`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <roughnessmap_fragment>', 'roughnessFactor = cPur;'); s.fragmentShader = ekle(s.fragmentShader, '#include <metalnessmap_fragment>', 'metalnessFactor = cMet;'); s.fragmentShader = ekle(s.fragmentShader, '#include <emissivemap_fragment>', 'totalEmissiveRadiance += cEm;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <lights_fragment_end>', 'irradiance += ( vI * exp( - max( vF.y - 3.0, 0.0 ) * 0.16 ) + dinIsik( vSfW, normalize( vSfN ) ) ) * PI;', false);
  })); cephe.name = 'bg-cephe';

  // ===== yol =====
  const as = motor.malzeme('asfalt').userData.u, pk = motor.malzeme('kaldirim').userData.u;
  const yol = yeni(yamala(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 }), 'bg-yol', (s) => {
    dunyaVar(s); noktasiz(s); Object.assign(s.uniforms, din, { uT, tAk: as.tKap, tAn: as.tKan, tPk: pk.tKap, tPn: pk.tKan }); s.uniforms.tG = tG;
    s.vertexShader = ekle(s.vertexShader, '#include <common>', 'attribute vec4 aY; attribute vec4 aZ; attribute vec3 aI; varying vec4 vY, vZ; varying vec3 vI;'); s.vertexShader = ekle(s.vertexShader, '#include <begin_vertex>', 'vY = aY; vZ = aZ; vI = aI;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <common>', `uniform sampler2D tG; uniform sampler2D tAk, tAn, tPk, tPn; uniform float uT; varying vec4 vY, vZ; varying vec3 vI; ${DIN} vec4 yK; float yPar, yBoya, yRay; float cz( float x, float w, float a ) { return 1.0 - smoothstep( w - a * 0.5, w + a * 0.8, abs( x ) ); }`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', `{ vec2 p = vSfW.xz; float d = vY.x, sy = vY.y, w = vY.z, tip = vY.w; yPar = smoothstep( 0.3, 0.7, vZ.y ); vec4 a = texture2D( tAk, p * 0.62 ), b = texture2D( tPk, p * 1.4 ); vec4 a2 = texture2D( tAk, p.yx * 0.083 ); a.rgb = a.rgb * ( 0.55 + 0.9 * a2.r * 2.2 ); vec4 c = mix( a, b, yPar ); float gn = texture2D( tG, p * 0.021 ).r, gi = texture2D( tG, p * 0.31 ).a;
      vec3 r = c.rgb * ( 0.62 + 0.6 * gn ); r *= 1.0 - 0.28 * smoothstep( 0.55, 0.0, abs( abs( fract( ( d / w * 0.5 + 0.5 ) * 4.0 ) - 0.5 ) - 0.24 ) * 6.0 ) * ( 1.0 - yPar ); // teker izi koyuluğu
      float yama = smoothstep( 0.615, 0.63, texture2D( tG, p * 0.0117 + 0.3 ).a ) * ( 1.0 - yPar ); r *= 1.0 - 0.3 * yama;
      float fd = max( fwidth( d ), 0.004 ), fs = fwidth( sy ); float bo = 0.0; vec3 bk = vec3( 0.52, 0.53, 0.51 );
      float kes = smoothstep( 0.0, 0.5 + fs, 2.4 - abs( mod( sy, 12.0 ) - 6.0 ) ); kes = mix( kes, 0.4, smoothstep( 2.0, 7.0, fs ) ); float ser = ( cz( abs( d ) - 0.49 * w, 0.075, fd ) + ( vZ.x < 0.5 ? cz( d, 0.075, fd ) : 0.0 ) ) * kes; bo = max( bo, ser ); bo = max( bo, cz( abs( d ) - ( w - 0.75 ), 0.08, fd ) );
      float sari = vZ.x > 0.5 ? cz( abs( d ) - 0.15, 0.06, fd ) : 0.0; bk = mix( bk, vec3( 0.66, 0.4, 0.05 ), sari ); bo = max( bo, sari );
      if ( vZ.z > 0.5 ) { float z = mod( sy, 236.0 ) - 118.0; float ge = step( abs( z ), 2.1 ) * step( abs( d ), w - 1.1 ); bo = mix( bo, cz( abs( fract( d * 0.8 ) - 0.5 ), 0.27, fwidth( d * 0.8 ) ), ge ); bo = max( bo, step( abs( abs( z ) - 4.0 ), 0.2 ) * step( abs( d ), w - 1.0 ) * step( 0.5, vZ.x < 0.5 ? 1.0 : ( z < 0.0 ? step( 0.0, d ) : step( d, 0.0 ) ) ) ); }
      yRay = vZ.w > 0.5 ? cz( abs( abs( d ) - 0.72 ), 0.045, fd ) + 0.0 : 0.0; if ( vZ.w > 0.5 ) r *= 1.0 - 0.6 * cz( abs( abs( d ) - 0.64 ), 0.03, fd );
      bo *= smoothstep( 0.16, 0.42, gi * 0.7 + gn * 0.5 ) * ( 1.0 - 0.85 * yPar ) * ( 1.0 - 0.7 * yama ); yBoya = bo; r = mix( r, bk * ( 0.75 + 0.3 * gi ), bo * 0.9 ); r = mix( r, vec3( 0.4, 0.42, 0.45 ), yRay ); float kn = smoothstep( w - 0.7, w, abs( d ) ); r *= 1.0 - 0.45 * kn; diffuseColor.rgb = r; yK = mix( texture2D( tAn, p * 0.62 ), texture2D( tPn, p * 1.4 ), yPar ); }`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <roughnessmap_fragment>', 'roughnessFactor = mix( mix( 0.86, 0.72, yPar ), 0.55, yBoya ); roughnessFactor = mix( roughnessFactor, 0.2, yRay );'); s.fragmentShader = ekle(s.fragmentShader, '#include <metalnessmap_fragment>', 'metalnessFactor = yRay;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <normal_fragment_maps>', '{ vec2 e = ( yK.xy * 2.0 - 1.0 ) * mix( 0.17, 0.7, yPar ) * ( 1.0 - yBoya * 0.6 ); normal = normalize( normal + ( viewMatrix * vec4( e.x, 0.0, e.y, 0.0 ) ).xyz ); diffuseColor.rgb *= 0.6 + 0.4 * yK.z; }');
    // lamba ve far yansımaları: ıslak zeminde kameraya uzayan ışık şeritleri
    s.fragmentShader = ekle(s.fragmentShader, '#include <lights_fragment_end>', `irradiance += ( vI + dinIsik( vSfW, vec3( 0.0, 1.0, 0.0 ) ) ) * PI; { vec3 V = normalize( cameraPosition - vSfW ); vec3 Nw = normalize( mix( vec3( 0.0, 1.0, 0.0 ), sfIN, 0.4 ) ); float al = mix( 0.115, 0.05, sfIB ), a2 = al * al, nv = max( dot( Nw, V ), 0.02 ); vec3 sp = vec3( 0.0 );
      for ( int i = 0; i < ${YUVA}; i ++ ) { vec3 L = uLP[ i ].xyz - vSfW; float dd = length( L ); L /= dd; float nl = dot( Nw, L ); if ( nl <= 0.0 ) continue; vec3 H = normalize( L + V ); float nh = dot( Nw, H ), k = nh * nh * ( a2 - 1.0 ) + 1.0; float D = a2 / ( 3.14159 * k * k ); float F = 0.05 + 0.95 * pow( 1.0 - max( dot( V, H ), 0.0 ), 5.0 ); sp += uLC[ i ] * min( D, 90.0 ) * F * nl / ( 4.0 * ( nl * 0.9 + 0.1 ) * ( nv * 0.9 + 0.1 ) ) / ( 1.0 + dd * dd * 0.0022 ); }
      reflectedLight.directSpecular += min( sp * ( 0.35 + 0.65 * sfIB + 0.25 * ( 1.0 - yK.z ) ) * 0.2 * uIslak, vec3( 9.0 ) ); }`, false);
    s.uniforms.uIslak = uIslak; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uIslak;');
  })); yol.name = 'bg-yol'; const uIslak = { value: 1 }; motor.islakZemin(yol, { birikinti: 0.5, puruz: 0.32, olcek: 0.09, koyu: 0.5 });

  // ===== parıltı =====
  const hale = yeni(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT, sfG: { value: G }, tDerin: motor._opak.tDerin, uYU: motor._yakinUzak, uGuc: { value: 1 }, uRk: { value: 0 } },
    vertexShader: `attribute vec4 aK, aC; varying vec2 vU; varying vec3 vC; varying float vT, vZ; varying vec3 vR; uniform float uT, uRk;
      vec3 gok( float h ) { return 0.5 + 0.5 * cos( 6.283 * ( h + vec3( 0.0, 0.33, 0.67 ) ) ); }
      void main() { vec4 mv = viewMatrix * vec4( position, 1.0 ); float uz = length( mv.xyz ); vU = aK.xy; vT = aK.z; vC = aC.rgb; float b = aC.w; vR = position - cameraPosition;
        if ( aK.z < 0.5 ) { mv.xyz *= 1.0 - min( 0.9, uz * 0.5 ) / uz; mv.xy += aK.xy * ( b + uz * 0.0045 ); }
        else if ( aK.z < 1.5 ) { vec3 a = ( viewMatrix * vec4( 0.0, -1.0, 0.0, 0.0 ) ).xyz; vec3 y = normalize( cross( a, normalize( mv.xyz ) ) ); float v = aK.y * 0.5 + 0.5; mv.xyz += a * aK.w * ( 1.0 - v ) + y * aK.x * mix( b, 0.12, v ); }
        else if ( aK.z < 2.5 ) { vC *= step( 0.5, fract( uT * 0.7 + position.x * 0.013 ) ); mv.xy += aK.xy * ( b + uz * 0.004 ); }
        else { float f = aK.w * 0.0016 - uT * 0.07; vec3 r = mix( vC, mix( vec3( 1.0, 0.08, 0.35 ), vec3( 0.1, 0.35, 1.0 ), 0.5 + 0.5 * sin( f * 6.283 ) ), uRk ); vC = r * ( 0.75 + 0.5 * sin( aK.w * 0.05 - uT * 2.2 ) ); mv.xy += aK.xy * ( b + uz * 0.0035 ); }
        vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; varying float vT, vZ; varying vec3 vR; uniform sampler2D tDerin; uniform vec2 uYU; uniform float uGuc; ${SIS_GLSL}
      void main() { float a; if ( vT > 0.5 && vT < 1.5 ) { float v = vU.y * 0.5 + 0.5; a = pow( v, 1.5 ) * pow( max( 0.0, 1.0 - abs( vU.x ) ), 1.4 ) * 0.10; } else { float r = length( vU ); a = pow( max( 0.0, 1.0 - r ), 3.2 ) * 0.42 + pow( max( 0.0, 1.0 - r * 3.5 ), 2.0 ) * 1.4; }
        float dz = texture2D( tDerin, gl_FragCoord.xy / vec2( textureSize( tDerin, 0 ) ) ).r, sz = uYU.x * uYU.y / ( uYU.y - dz * ( uYU.y - uYU.x ) ); a *= clamp( ( sz - vZ ) * 0.8 + 0.6, 0.0, 1.0 ); float d = length( vR ); a *= 1.0 - 0.85 * sfSisMiktar( vR / d, d ); if ( a < 0.0015 ) discard; gl_FragColor = vec4( vC * a * uGuc, 1.0 ); }` }));
  return { sabit, sabitCift, nesne, cephe, yol, hale, uT, LP, LC, din, uIslak, kapat() { for (const m of ozel) m.dispose(); } };
}

// Toplamalı/saydam yazı dokusu ile çalışan basit malzeme (tabela, neon)
export function yaziMalzeme(map, { toplamali = false, guc = 1, cift = true } = {}) {
  const m = new THREE.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: !toplamali, side: cift ? THREE.DoubleSide : THREE.FrontSide, blending: toplamali ? THREE.AdditiveBlending : THREE.NormalBlending, alphaTest: toplamali ? 0 : 0.35 }); if (toplamali) m.defines = { SF_TOPLAMALI: '' }; m.color.setScalar(guc); return m;
}
