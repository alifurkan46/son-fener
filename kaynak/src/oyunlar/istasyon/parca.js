// KIZIL İSTASYON görünüm: sert yüzeyli parçalar (pahlı kutu, dönel, boru), köşe başına renk/metal/ışıma ile tek geometriye birleşir.
import * as THREE from 'three';
import { yamala, ekle, gurultuDokusu, G, SIS_GLSL } from '../../motor/genel.js';

const _m = new THREE.Matrix4(), _n = new THREE.Matrix3(), _v = new THREE.Vector3(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Color();
const Y = new THREE.Vector3(0, 1, 0);
export const M = (p = [0, 0, 0], r = null, s = 1, h = new THREE.Matrix4()) => h.compose(_v.set(...p), _q.setFromEuler(_e.set(r?.[0] || 0, r?.[1] || 0, r?.[2] || 0, 'YXZ')), Array.isArray(s) ? _s.set(...s) : _s.setScalar(s));

// ---- ilkel geometriler (düz normalli) ----
const onb = new Map();
function pahli(w, h, d, b) {
  const an = `k${w}|${h}|${d}|${b}`; if (onb.has(an)) return onb.get(an);
  const H = [w / 2, h / 2, d / 2], P = [], N = [], E = []; b = Math.min(b, H[0] * 0.9, H[1] * 0.9, H[2] * 0.9);
  const uc = (a, c, e, n, k) => { _a.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); _b.set(e[0] - a[0], e[1] - a[1], e[2] - a[2]); if (_a.cross(_b).dot(_v.set(...n)) < 0) [c, e] = [e, c]; for (const q of [a, c, e]) { P.push(...q); N.push(...n); E.push(k); } };
  const dort = (a, c, e, f, n, k) => { uc(a, c, e, n, k); uc(a, e, f, n, k); }, S = [-1, 1];
  for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, v = (a + 2) % 3;
    for (const s of S) { const q = (i, j) => { const r = [0, 0, 0]; r[a] = s * H[a]; r[u] = i * (H[u] - b); r[v] = j * (H[v] - b); return r; }, n = [0, 0, 0]; n[a] = s; dort(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), n, 0); }
    if (b > 0) for (const i of S) for (const j of S) { const q = (t, k) => { const r = [0, 0, 0]; r[a] = t * (H[a] - b); r[u] = i * (k ? H[u] - b : H[u]); r[v] = j * (k ? H[v] : H[v] - b); return r; }, n = [0, 0, 0]; n[u] = i * 0.7071; n[v] = j * 0.7071; dort(q(-1, 0), q(1, 0), q(1, 1), q(-1, 1), n, 1); }
  }
  if (b > 0) for (const x of S) for (const y of S) for (const z of S) uc([x * H[0], y * (H[1] - b), z * (H[2] - b)], [x * (H[0] - b), y * H[1], z * (H[2] - b)], [x * (H[0] - b), y * (H[1] - b), z * H[2]], [x * 0.577, y * 0.577, z * 0.577], 1);
  const g = { P: new Float32Array(P), N: new Float32Array(N), E: new Uint8Array(E) }; onb.set(an, g); return g;
}
// Keskin kenarlı dönel gövde. pr: [[r,y],...] dıştan yukarı doğru; seg: çevre bölmesi
function donel(pr, seg = 14, bas = 0, son = Math.PI * 2) {
  const an = 'd' + JSON.stringify(pr) + seg + bas + son; if (onb.has(an)) return onb.get(an); const P = [], N = [], E = [];
  for (let i = 0; i + 1 < pr.length; i++) { const [r0, y0] = pr[i], [r1, y1] = pr[i + 1], dr = r1 - r0, dy = y1 - y0, u = Math.hypot(dr, dy) || 1, nr = dy / u, ny = -dr / u, kn = Math.abs(nr) > 0.2 && Math.abs(ny) > 0.2 && u < 0.4 * Math.max(r0, r1) ? 1 : 0;
    for (let k = 0; k < seg; k++) { const a = bas + (k / seg) * (son - bas), c = bas + ((k + 1) / seg) * (son - bas), p = (r, y, t) => [Math.cos(t) * r, y, Math.sin(t) * r], n = (t) => [Math.cos(t) * nr, ny, Math.sin(t) * nr];
      const q = [[p(r0, y0, a), n(a)], [p(r1, y1, a), n(a)], [p(r1, y1, c), n(c)], [p(r0, y0, c), n(c)]]; for (const ii of r0 < 1e-5 ? [0, 1, 2] : r1 < 1e-5 ? [0, 1, 3] : [0, 1, 2, 0, 2, 3]) { P.push(...q[ii][0]); N.push(...q[ii][1]); E.push(kn); } } }
  const g = { P: new Float32Array(P), N: new Float32Array(N), E: new Uint8Array(E) }; onb.set(an, g); return g;
}
const duz = (geo) => { const g = geo.index ? geo.toNonIndexed() : geo, r = { P: g.attributes.position.array, N: g.attributes.normal.array, E: null }; geo.dispose(); return r; };
const sakla = (an, f) => { let g = onb.get(an); if (!g) onb.set(an, (g = f())); return g; };
export const onbellekSil = () => onb.clear();

// Yüzey türleri: [metal, pürüz]
export const YUZEY = { boya: [0.15, 0.42], metal: [0.9, 0.32], koyu: [0.75, 0.48], kaucuk: [0, 0.92], plastik: [0, 0.5], kumas: [0, 0.95], cila: [0.1, 0.18], pas: [0.5, 0.8] };

export class Kurucu {
  constructor() { this.l = []; this.n = 0; this.taban = null; }
  // o: { r:[x,y,z] dönüş, t: yüzey türü, is: ışıma gücü, ch: ışıma kanalı 0..7, kenar: pah parlaklığı, mr }
  koy(g, m, renk, o = {}) { this.l.push([g, this.taban ? new THREE.Matrix4().multiplyMatrices(this.taban, m) : m.clone(), renk, o]); this.n += g.P.length / 3; return this; }
  k(p, b, renk, o = {}) { return this.koy(pahli(...b, o.b ?? Math.min(0.02, Math.min(...b) * 0.16)), M(p, o.r, 1, _m), renk, o); }
  // silindir: ekseni o.eks ('y' varsayılan)
  s(p, r, h, renk, o = {}) { const r2 = o.r2 ?? r, b = o.b ?? Math.min(r, r2, h / 2) * 0.12, e = o.eks; const g = donel(o.acik ? [[r, -h / 2], [r2, h / 2]] : [[0, -h / 2], [r - b, -h / 2], [r, -h / 2 + b], [r2, h / 2 - b], [r2 - b, h / 2], [0, h / 2]], o.seg || 14); return this.koy(g, M(p, o.r || (e === 'x' ? [0, 0, Math.PI / 2] : e === 'z' ? [Math.PI / 2, 0, 0] : null), 1, _m), renk, o); }
  don(p, pr, renk, o = {}) { return this.koy(donel(pr, o.seg || 16, o.bas, o.son), M(p, o.r || (o.eks === 'x' ? [0, 0, Math.PI / 2] : o.eks === 'z' ? [Math.PI / 2, 0, 0] : null), o.s ?? 1, _m), renk, o); }
  kure(p, r, renk, o = {}) { const a = o.ayr || 14; return this.koy(sakla('u' + a + (o.yari ? 'y' : ''), () => duz(new THREE.SphereGeometry(1, a, Math.ceil(a * 0.7), 0, Math.PI * 2, 0, o.yari ? Math.PI / 2 : Math.PI))), M(p, o.r, Array.isArray(r) ? r : [r, r, r], _m), renk, o); }
  halka(p, R, r, renk, o = {}) { return this.koy(sakla(`h${(r / R).toFixed(3)}|${o.seg || 20}|${o.yay || 0}`, () => duz(new THREE.TorusGeometry(1, r / R, 6, o.seg || 20, o.yay || Math.PI * 2))), M(p, o.r || (o.eks === 'x' ? [0, Math.PI / 2, 0] : o.eks === 'y' ? [Math.PI / 2, 0, 0] : null), R, _m), renk, o); }
  // iki nokta arası kapsül / çubuk
  c(a, c, r, renk, o = {}) { _a.set(...a); _b.set(...c); const u = _b.distanceTo(_a) || 1e-4; const g = o.duz ? donel([[0, -0.5], [1, -0.5], [o.r2 ?? 1, 0.5], [0, 0.5]], o.seg || 8) : null; _q.setFromUnitVectors(Y, _v.copy(_b).sub(_a).normalize()); const o2 = _a.clone().add(_b).multiplyScalar(0.5);
    if (g) return this.koy(g, new THREE.Matrix4().compose(o2, _q, _s.set(r, u, r)), renk, o); const kg = sakla(`c${(u / r).toFixed(1)}|${o.seg || 8}`, () => duz(new THREE.CapsuleGeometry(1, u / r, 3, o.seg || 8))); return this.koy(kg, new THREE.Matrix4().compose(o2, _q, _s.setScalar(r)), renk, o); }
  boru(nokt, r, renk, o = {}) { const e = new THREE.CatmullRomCurve3(nokt.map((q) => new THREE.Vector3(...q)), false, 'catmullrom', o.ger ?? 0.3); return this.koy(duz(new THREE.TubeGeometry(e, o.bol || nokt.length * 5, r, o.seg || 7)), new THREE.Matrix4(), renk, o); }
  geo(g, p, r, s, renk, o = {}) { return this.koy(duz(g), M(p, r, s ?? 1), renk, o); }
  grup(m, f) { const e = this.taban; this.taban = e ? new THREE.Matrix4().multiplyMatrices(e, m) : m.clone(); f(this); this.taban = e; return this; }
  get bos() { return !this.l.length; }
  bitir() {
    const n = this.n, P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), A = new Uint8Array(n * 4); let i = 0;
    for (const [g, m, renk, o] of this.l) {
      const [mt, pr] = o.mr || YUZEY[o.t || 'boya'], kn = o.kenar ?? 1.35, w = g.P.length / 3, ters = m.determinant() < 0; _n.getNormalMatrix(m); _c.set(renk); const cr = _c.r, cg = _c.g, cb = _c.b, is = o.is || 0, ch = o.ch || 0;
      for (let q = 0; q < w; q++, i++) {
        const j = ters ? q - (q % 3) + (2 - (q % 3)) : q; _v.fromArray(g.P, j * 3).applyMatrix4(m); P[i * 3] = _v.x; P[i * 3 + 1] = _v.y; P[i * 3 + 2] = _v.z; _v.fromArray(g.N, j * 3).applyMatrix3(_n).normalize(); N[i * 4] = _v.x * 127; N[i * 4 + 1] = _v.y * 127; N[i * 4 + 2] = _v.z * 127;
        const e = g.E && g.E[j] && !is ? 1 : 0, f = e ? kn : 1, ak = e ? 0.012 : 0; C[i * 4] = Math.min(255, Math.sqrt(Math.min(1, cr * f + ak)) * 255); C[i * 4 + 1] = Math.min(255, Math.sqrt(Math.min(1, cg * f + ak)) * 255); C[i * 4 + 2] = Math.min(255, Math.sqrt(Math.min(1, cb * f + ak)) * 255); C[i * 4 + 3] = 255;
        A[i * 4] = Math.min(255, (mt + e * 0.12) * 255); A[i * 4 + 1] = Math.max(8, (pr - e * 0.1) * 255); A[i * 4 + 2] = Math.min(255, is * 16); A[i * 4 + 3] = ch;
      }
    }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); b.setAttribute('aRenk', new THREE.BufferAttribute(C, 4, true)); b.setAttribute('aYuz', new THREE.BufferAttribute(A, 4, false));
    b.computeBoundingBox(); b.computeBoundingSphere(); this.l = []; this.n = 0; return b;
  }
}

// ---- malzeme: köşe renkli sert yüzey ----
// kanal: Float32Array(8) ışıma çarpanları (paylaşılan). ornek: robot sürüsü (aHal: parlama, zayıf ışık, çözünme, göz). gorus: elde tutulan silah (ayrı izdüşüm, duvara girmez)
export function sertMalzeme({ kanal, ornek = false, gorus = null, cift = false, kirli = 1, saydam = 0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, side: cift ? THREE.DoubleSide : THREE.FrontSide }); m.defines = { ...m.defines, SF_KURU: '' }; const uk = { value: kanal || new Float32Array(8).fill(1) }; m.userData.kanal = uk.value; if (saydam) { m.transparent = true; m.opacity = saydam; }
  return yamala(m, `sert${ornek ? 'O' : ''}${gorus ? 'G' : ''}k${kirli}`, (s) => {
    s.uniforms.uKan = uk; s.uniforms.tG = { value: gurultuDokusu() }; if (gorus) s.uniforms.uGP = gorus;
    s.vertexShader = ekle(s.vertexShader, '#include <common>', `attribute vec4 aRenk, aYuz; varying vec4 vRenk; varying vec4 vYuz; varying vec3 vYer, vYn; uniform float uKan[8]; ${ornek ? 'attribute vec4 aHal; varying vec4 vHal;' : ''} ${gorus ? 'uniform mat4 uGP;' : ''}`);
    s.vertexShader = ekle(s.vertexShader, '#include <begin_vertex>', `vRenk = vec4( aRenk.rgb * aRenk.rgb, 1.0 ); int ch = int( aYuz.w + 0.5 ); vYuz = vec4( aYuz.xy / 255.0, aYuz.z / 16.0 * uKan[ ch ], aYuz.w ); vYer = position; vYn = normal; ${ornek ? 'vHal = aHal; if ( ch == 1 ) vYuz.z *= aHal.y; else if ( ch == 2 ) vYuz.z *= aHal.w;' : ''}`);
    if (gorus) s.vertexShader = ekle(s.vertexShader, '#include <project_vertex>', 'gl_Position = uGP * mvPosition; gl_Position.z = ( gl_Position.z / gl_Position.w * 0.04 - 0.955 ) * gl_Position.w;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <common>', `varying vec4 vRenk; varying vec4 vYuz; varying vec3 vYer, vYn; uniform sampler2D tG; ${ornek ? 'varying vec4 vHal;' : ''}`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', `diffuseColor.rgb = vRenk.rgb; ${ornek ? 'if ( vHal.z > 0.003 && texture2D( tG, vYer.xy * 0.9 + vYer.z ).b < vHal.z ) discard;' : ''}`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <roughnessmap_fragment>', `roughnessFactor = vYuz.y; { vec3 w = abs( vYn ); vec2 q = w.y > 0.6 ? vYer.xz : ( w.x > w.z ? vYer.zy : vYer.xy ); float k1 = texture2D( tG, q * ${gorus ? '2.1' : '0.37'} ).r, k2 = texture2D( tG, q * ${gorus ? '9.0' : '1.9'} + 0.31 ).a, cz = texture2D( tG, q * ${gorus ? 'vec2( 3.0, 19.0 )' : 'vec2( 0.7, 5.0 )'} ).a;
      ${kirli ? 'float kr = smoothstep( 0.42, 0.75, k1 * 0.6 + k2 * 0.4 ); diffuseColor.rgb *= mix( 1.0, 0.80 + 0.30 * k2 - 0.26 * kr, ' + kirli.toFixed(2) + ' ); roughnessFactor = clamp( roughnessFactor + ( k2 - 0.5 ) * 0.22 + kr * 0.16 - smoothstep( 0.72, 0.8, cz ) * 0.12, 0.05, 1.0 );' : 'roughnessFactor = clamp( roughnessFactor + ( k2 - 0.5 ) * 0.1, 0.04, 1.0 );'} }`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <metalnessmap_fragment>', 'metalnessFactor = vYuz.x;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <emissivemap_fragment>', `totalEmissiveRadiance += vRenk.rgb * vYuz.z; ${ornek ? 'totalEmissiveRadiance += vec3( 1.0, 0.86, 0.7 ) * vHal.x;' : ''}`);
  });
}

// ---- dünya kutuları için desenli zeminler (malzeme() üstüne ek) ----
export function desenYama(m, ad) { // m: tekil motor.malzeme
  const D = {
    izgara: `{ vec3 an = abs( vSfN ); vec2 q = an.y > 0.5 ? vSfW.xz : ( an.x > 0.5 ? vSfW.zy : vSfW.xy ); vec2 g = abs( fract( q * vec2( 3.4, 11.0 ) ) - 0.5 ); vec2 fw = fwidth( q * vec2( 3.4, 11.0 ) ) ; float dl = smoothstep( 0.44, 0.44 - max( fw.x, 0.03 ), g.x ) * smoothstep( 0.34, 0.34 - max( fw.y, 0.06 ), g.y ); dl *= 1.0 - smoothstep( 0.4, 1.4, max( fw.x, fw.y ) ); if ( an.y > 0.5 ) { diffuseColor.rgb *= 1.0 - 0.92 * dl; } }`,
    uyari: `{ vec3 an = abs( vSfN ); if ( an.y > 0.5 ) { vec2 q = vSfW.xz; vec2 k = abs( fract( q / 4.0 ) - 0.5 ) * 4.0; float yol = smoothstep( 1.975, 1.99, max( k.x, k.y ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.02 ), yol * 0.8 ); float R = length( q - vec2( 0.0, -9.0 ) ); float h = smoothstep( 0.16, 0.1, abs( R - 7.0 ) ) + smoothstep( 0.1, 0.05, abs( R - 7.7 ) ); float asn = texture2D( tG, q * 0.21 ).a; diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.86, 0.5, 0.06 ), clamp( h, 0.0, 1.0 ) * smoothstep( 0.25, 0.55, asn ) * 0.85 ); float ks = min( 22.0 - abs( q.x ), min( q.y + 34.0, 16.0 - q.y ) ); float s = step( 0.5, fract( ( q.x + q.y ) * 0.8 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.03 ), vec3( 0.86, 0.5, 0.06 ), s ), step( ks, 1.0 ) * step( 0.35, ks ) * smoothstep( 0.2, 0.5, asn ) * 0.9 ); } }`,
    doseme: `{ vec3 an = abs( vSfN ); if ( an.y > 0.5 ) { vec2 q = vSfW.xz; vec2 h = floor( q / 2.0 ); float r = fract( sin( dot( h, vec2( 12.98, 78.23 ) ) ) * 43758.5 ); diffuseColor.rgb *= 0.8 + 0.4 * r; vec2 k = abs( fract( q / 2.0 ) - 0.5 ) * 2.0; float yv = smoothstep( 0.975, 0.99, max( k.x, k.y ) ); diffuseColor.rgb *= 1.0 - yv * 0.75; if ( r > 0.86 ) { vec2 g = abs( fract( q * vec2( 5.0, 5.0 ) ) - 0.5 ); float dl = smoothstep( 0.36, 0.3, max( g.x, g.y ) ) * step( max( k.x, k.y ), 0.9 ); diffuseColor.rgb *= 1.0 - 0.8 * dl; } } }`,
    katman: `{ float w = texture2D( tG, vSfW.xz * 0.012 ).r * 3.0 + texture2D( tG, vSfW.xz * 0.05 ).a * 0.7; float y = vSfW.y + w; float b1 = texture2D( tG, vec2( y * 0.031, 0.37 ) ).r, b2 = texture2D( tG, vec2( y * 0.13, 0.81 ) ).a; float dk = 1.0 - smoothstep( 0.55, 0.85, abs( normalize( vSfN ).y ) ); vec3 c = mix( vec3( 0.52, 0.34, 0.30 ), vec3( 1.75, 1.45, 1.18 ), smoothstep( 0.32, 0.66, b1 ) ); c *= 0.62 + 0.8 * b2; float ciz = smoothstep( 0.46, 0.5, b2 ) * smoothstep( 0.54, 0.5, b2 ); c *= 1.0 - 0.35 * ciz; diffuseColor.rgb *= mix( vec3( 1.25, 1.12, 1.0 ), c, dk ); }`,
    kayaIc: `{ float b = texture2D( tG, vSfW.xz * 0.05 + vSfW.y * 0.09 ).r; diffuseColor.rgb *= 0.75 + 0.55 * b; }`,
  }[ad];
  return yamala(m, 'desen-' + ad, (s) => { s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', D); });
}

// ---- ışınlar ve etkiler için toplamalı gölgelendiriciler ----
const SON = 'float d_ = length( vP ); gl_FragColor.rgb *= 1.0 - sfSisMiktar( vP / d_, d_ );';
// Örneklenmiş ışıklı şerit: birim kutu z:0..1, en/boy örnek matrisinden. aR: renk+güç
export function isinMalzemesi() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { sfG: { value: G } },
    vertexShader: 'attribute vec4 aR; varying vec4 vR; varying vec2 vU; varying vec3 vP; void main() { vR = aR; vU = uv; vec4 w = instanceMatrix * vec4( position, 1.0 ); vP = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec4 vR; varying vec2 vU; varying vec3 vP; ${SIS_GLSL} void main() { float k = 1.0 - abs( vU.x * 2.0 - 1.0 ); float a = pow( k, 1.6 ) * smoothstep( 0.0, 0.25, vU.y ) * smoothstep( 1.0, 0.9, vU.y ); gl_FragColor = vec4( ( vR.rgb + pow( k, 6.0 ) * 0.6 * dot( vR.rgb, vec3( 0.33 ) ) ) * a * vR.a, 1.0 ); ${SON} }` });
}
export const govdeSh = (frag, { uniforms = {}, cift = true, toplam = true, vert = '', derin = true } = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: derin, blending: toplam ? THREE.AdditiveBlending : THREE.NormalBlending, side: cift ? THREE.DoubleSide : THREE.FrontSide, uniforms: { uT: { value: 0 }, sfG: { value: G }, ...uniforms },
  vertexShader: `varying vec2 vU; varying vec3 vP, vN, vL; uniform float uT; void main() { vU = uv; vL = position; vec3 p = position; ${vert} vec4 w = modelMatrix * vec4( p, 1.0 ); vP = w.xyz - cameraPosition; vN = normalize( mat3( modelMatrix ) * normal ); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec2 vU; varying vec3 vP, vN, vL; uniform float uT; ${Object.keys(uniforms).map((k) => { const v = uniforms[k].value; return `uniform ${typeof v === 'number' ? 'float' : v?.isColor || v?.isVector3 ? 'vec3' : v?.isVector2 ? 'vec2' : v?.isTexture || v === null ? 'sampler2D' : 'vec4'} ${k};`; }).join(' ')} ${SIS_GLSL} float ses2( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); } void main() { ${frag} ${SON} }` });
export { THREE };
