// GPU parçacıkları: tek örneklenmiş çizim, halka tampon, hareket tamamen köşe gölgelendiricisinde.
import * as THREE from 'three';
import { v3, G, SIS_GLSL, tohumlu } from './genel.js';

const ADIM = 20, r = Math.random, _p = new THREE.Vector3(), _y = new THREE.Vector3(), _k = new THREE.Color(), _t = new THREE.Vector3(), _b = new THREE.Vector3();
const D = { nokta: 0, duman: 1, cizgi: 2, halka: 3, alev: 4, yildiz: 5, kirik: 6, kare: 7 };

function atlas() {
  const n = 128, c = document.createElement('canvas'); c.width = n * 4; c.height = n * 2; const x = c.getContext('2d'); const rs = tohumlu(9);
  const h = (i) => { x.setTransform(1, 0, 0, 1, (i % 4) * n, (i >> 2) * n); x.save(); x.beginPath(); x.rect(1, 1, n - 2, n - 2); x.clip(); };
  const dai = (cx, cy, R, dur) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, R); for (const [a, b] of dur) g.addColorStop(a, `rgba(255,255,255,${b})`); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); };
  h(0); dai(64, 64, 60, [[0, 1], [0.15, 0.75], [0.4, 0.22], [1, 0]]); x.restore();
  h(1); for (let i = 0; i < 46; i++) { const a = rs() * 6.28, d = Math.pow(rs(), 0.7) * 34, R = 12 + rs() * 20; dai(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, R, [[0, 0.15], [0.5, 0.08], [1, 0]]); } x.restore();
  h(2); { const g = x.createLinearGradient(4, 0, 124, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.75, 'rgba(255,255,255,.9)'); g.addColorStop(0.92, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; for (let i = 0; i < 9; i++) { x.globalAlpha = 0.25; x.beginPath(); x.ellipse(66, 64, 58, 2 + i * 1.5, 0, 0, 7); x.fill(); } } x.restore();
  h(3); dai(64, 64, 62, [[0, 0], [0.62, 0], [0.8, 0.9], [0.88, 0.5], [1, 0]]); x.restore();
  h(4); for (let i = 0; i < 26; i++) { const u = i / 26, R = 26 * (1 - u) + 5; dai(64 + Math.sin(u * 5) * 8 * u + (rs() - 0.5) * 12, 96 - u * 74, R, [[0, 0.26], [0.6, 0.13], [1, 0]]); } x.restore();
  h(5); dai(64, 64, 20, [[0, 1], [0.4, 0.5], [1, 0]]); x.globalAlpha = 0.9; for (let k = 0; k < 2; k++) { x.save(); x.translate(64, 64); x.rotate((k * Math.PI) / 2); const g = x.createLinearGradient(-58, 0, 58, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-58, 0); x.quadraticCurveTo(0, -5, 58, 0); x.quadraticCurveTo(0, 5, -58, 0); x.fill(); x.restore(); } x.restore();
  h(6); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.moveTo(60, 14); x.lineTo(88, 60); x.lineTo(66, 114); x.lineTo(40, 70); x.fill(); x.fillStyle = 'rgba(170,170,170,1)'; x.beginPath(); x.moveTo(60, 14); x.lineTo(62, 66); x.lineTo(66, 114); x.lineTo(40, 70); x.fill(); x.restore();
  h(7); x.fillStyle = '#fff'; x.fillRect(34, 24, 60, 80); x.restore();
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.NoColorSpace; t.userData.ortak = true; return t;
}

export function parcacikKur(motor) {
  const N = 7000, veri = new Float32Array(N * ADIM), tampon = new THREE.InstancedInterleavedBuffer(veri, ADIM); tampon.setUsage(THREE.DynamicDrawUsage);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.userData.ortak = true;
  ['a0', 'a1', 'a2', 'a3', 'a4'].forEach((a, i) => g.setAttribute(a, new THREE.InterleavedBufferAttribute(tampon, 4, i * 4))); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
    uniforms: { uT: { value: 0 }, tA: { value: atlas() }, tDerin: motor._opak.tDerin, uYU: { value: new THREE.Vector2(0.1, 1000) }, uOrtam: { value: new THREE.Color(0.5, 0.5, 0.5) }, fogColor: { value: new THREE.Color() }, sfG: { value: G } },
    vertexShader: `attribute vec4 a0, a1, a2, a3, a4; uniform float uT; varying vec2 vU; varying vec4 vC; varying float vE, vZ, vYas; varying vec3 vW; flat varying int vTur;
      void main() { float ya = ( uT - a0.w ) / a1.w; if ( ya < 0.0 || ya >= 1.0 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
        float t = ya * a1.w, sur = max( a4.y, 0.001 ), f = ( 1.0 - exp( -sur * t ) ) / sur; vec3 p = a0.xyz + a1.xyz * f; vec3 h = a1.xyz * exp( -sur * t );
        p.y -= 0.5 * a4.x * t * t; h.y -= a4.x * t; float ot = floor( a2.w ); float e = fract( a2.w ) * 1.0526316;
        vec3 sal = vec3( sin( a0.w * 91.0 + t * 2.1 ), sin( a0.w * 57.0 + t * 1.3 ) * 0.4, cos( a0.w * 73.0 + t * 1.7 ) ); p += sal * a4.w * min( t, 1.0 );
        float boy = mix( a2.x, a2.y, a2.y > a2.x ? 1.0 - pow( 1.0 - ya, 2.0 ) : ya ); vec4 mv = viewMatrix * vec4( p, 1.0 ); vec2 q = position.xy;
        if ( a4.z > 0.0 ) { vec2 vh = ( viewMatrix * vec4( h, 0.0 ) ).xy; float hz = length( vh ); vec2 ek = hz > 1e-3 ? vh / hz : vec2( 0.0, 1.0 ); mv.xy += ek * q.x * ( boy + hz * a4.z ) + vec2( -ek.y, ek.x ) * q.y * boy; }
        else { float ac = a2.z * t + fract( a0.w * 37.7 ) * 6.283 * step( 0.001, abs( a2.z ) ); float s = sin( ac ), c = cos( ac ); vec2 w = q; if ( ot > 5.5 ) w.x *= cos( t * 9.0 + a0.w * 50.0 ); mv.xy += mat2( c, s, -s, c ) * w * boy; }
        vTur = int( ot ); vU = ( vec2( mod( ot, 4.0 ), 1.0 - floor( ot / 4.0 ) ) + position.xy * 0.97 + 0.5 ) / vec2( 4.0, 2.0 );
        float gir = min( ya * ( e > 0.5 ? 30.0 : 8.0 ), 1.0 ); vC = vec4( a3.rgb, a3.a * gir * ( ot == 7.0 ? step( ya, 0.98 ) : pow( 1.0 - ya, 1.3 ) ) ); vE = e; vYas = ya; vZ = -mv.z; vW = p - cameraPosition; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D tA, tDerin; uniform vec2 uYU; uniform vec3 uOrtam, fogColor; varying vec2 vU; varying vec4 vC; varying float vE, vZ, vYas; varying vec3 vW; flat varying int vTur; ${SIS_GLSL}
      void main() { vec4 t = texture2D( tA, vU ); float a = t.a * vC.a; if ( a < 0.003 ) discard; vec3 c = vC.rgb * t.r;
        if ( vTur == 4 ) c *= mix( vec3( 1.15, 1.0, 0.8 ), vec3( 0.95, 0.22, 0.04 ), smoothstep( 0.05, 0.75, vYas + ( 1.0 - t.a ) * 0.35 ) );
        float dz = texture2D( tDerin, gl_FragCoord.xy / vec2( textureSize( tDerin, 0 ) ) ).r, sz = uYU.x * uYU.y / ( uYU.y - dz * ( uYU.y - uYU.x ) );
        float yum = vTur == 1 || vTur == 4 ? 0.7 : 0.12; a *= clamp( ( sz - vZ ) / yum, 0.0, 1.0 ) * smoothstep( 0.12, 0.6, vZ );
        float d = length( vW ); vec3 rd = vW / d; float s = sfSisMiktar( rd, d );
        vec3 mat = mix( c * uOrtam, sfSisRenk( rd, fogColor ), s ), is = c * ( 1.0 - s );
        gl_FragColor = vec4( mix( mat, is, vE ) * a, a * ( 1.0 - vE ) ); }`,
  }); m.userData.ortak = true;
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 200; mesh.layers.set(1); mesh.name = 'parcacik';
  let bas = 0, yazBas = -1, yazSay = 0, zaman = 0, oran = 1; const surekliler = new Set();

  // t: tür adı, e: 1 ışıyan (toplamalı) / 0 ışık alan
  function at(x, y, z, vx, vy, vz, omur, b0, b1, don, tur, e, renk, al, yer, sur, uza, dal, gec = 0) {
    const i = bas * ADIM, v = veri; v[i] = x; v[i + 1] = y; v[i + 2] = z; v[i + 3] = zaman + gec; v[i + 4] = vx; v[i + 5] = vy; v[i + 6] = vz; v[i + 7] = omur; v[i + 8] = b0; v[i + 9] = b1; v[i + 10] = don; v[i + 11] = tur + e * 0.95;
    v[i + 12] = renk.r; v[i + 13] = renk.g; v[i + 14] = renk.b; v[i + 15] = al; v[i + 16] = yer; v[i + 17] = sur; v[i + 18] = uza; v[i + 19] = dal;
    if (yazBas < 0) yazBas = bas; yazSay++; bas = (bas + 1) % N; if (g.instanceCount < N) g.instanceCount = Math.max(g.instanceCount, bas || N);
  }
  const say = (n) => { const x = n * oran; return Math.floor(x) + (r() < x % 1 ? 1 : 0); };
  // yarım küre / koni yönü
  const yonlu = (yon, yayil, hiz) => { _t.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); if (_t.lengthSq() < 0.01) _t.set(0, 1, 0); _t.normalize(); if (yon) _t.multiplyScalar(yayil).add(yon).normalize(); return _t.multiplyScalar(hiz); };
  const C = (c, v) => _k.set(c ?? v);
  const TUR = {
    kivilcim(p, y, o, s) { C(o.renk, 0xffb347).multiplyScalar(5); for (let i = say(14 * s); i--;) { const v = yonlu(y, 0.75, (3 + r() * 7) * o.guc); at(p.x, p.y, p.z, v.x, v.y + 1, v.z, 0.25 + r() * 0.5, 0.035, 0.012, 0, D.cizgi, 1, _k, 1, 12, 1.2, 0.045, 0); } _k.multiplyScalar(0.35); at(p.x, p.y, p.z, 0, 0, 0, 0.12, 0.7 * o.guc, 0.2, 0, D.nokta, 1, _k, 0.8, 0, 1, 0, 0); },
    duman(p, y, o, s) { C(o.renk, 0x6a6a72); for (let i = say(9 * s); i--;) { const v = yonlu(y, 0.9, 0.7 * o.guc * (0.5 + r())); at(p.x + (r() - 0.5) * 0.3, p.y, p.z + (r() - 0.5) * 0.3, v.x, v.y * 0.5 + 0.7, v.z, 1.4 + r() * 1.6, 0.35 * o.guc, 1.7 * o.guc, (r() - 0.5) * 1.2, D.duman, 0, _k, 0.5, -0.25, 1.1, 0, 0.25); } },
    toz(p, y, o, s) { C(o.renk, 0xa8957a); for (let i = say(8 * s); i--;) { const v = yonlu(y, 1, 1.6 * o.guc * (0.4 + r())); at(p.x, p.y + 0.05, p.z, v.x, Math.abs(v.y) * 0.35 + 0.25, v.z, 0.6 + r() * 0.8, 0.14 * o.guc, 0.85 * o.guc, (r() - 0.5) * 2, D.duman, 0, _k, 0.4, 0.1, 2.4, 0, 0.08); } },
    isik(p, y, o, s) { C(o.renk, 0xffe2a0).multiplyScalar(2.6); for (let i = say(10 * s); i--;) { const v = yonlu(y, 1, 1.4 * o.guc * (0.3 + r())); at(p.x, p.y, p.z, v.x, v.y + 0.4, v.z, 0.7 + r() * 1.1, 0.12, 0.02, 0.6, r() < 0.3 ? D.yildiz : D.nokta, 1, _k, 0.9, -0.4, 1.6, 0, 0.25); } },
    ates(p, y, o, s) { C(o.renk, 0xffa040).multiplyScalar(3.2); for (let i = say(12 * s); i--;) { const v = yonlu(y, 0.8, 1.3 * o.guc * (0.4 + r())); at(p.x + (r() - 0.5) * 0.2, p.y, p.z + (r() - 0.5) * 0.2, v.x, v.y + 1.4, v.z, 0.35 + r() * 0.45, 0.5 * o.guc, 0.12, (r() - 0.5) * 2, D.alev, 1, _k, 0.6, -1.5, 1.5, 0, 0.1); } },
    su(p, y, o, s) { C(o.renk, 0xbcd8e8); for (let i = say(16 * s); i--;) { const v = yonlu(y || _b.set(0, 1, 0), 0.7, (1.8 + r() * 2.6) * o.guc); at(p.x + (r() - 0.5) * 0.25, p.y + 0.02, p.z + (r() - 0.5) * 0.25, v.x, v.y, v.z, 0.35 + r() * 0.45, 0.05, 0.03, 0, D.nokta, 0, _k, 0.95, 11, 0.6, 0.02, 0); } for (let i = say(3 * s); i--;) at(p.x, p.y + 0.05, p.z, (r() - 0.5) * 0.8, 0.8 * r(), (r() - 0.5) * 0.8, 0.5 + r() * 0.4, 0.2, 1 * o.guc, r() - 0.5, D.duman, 0, _k, 0.32, 1, 1.5, 0, 0); },
    kan(p, y, o, s) { C(o.renk, 0x2c2430); for (let i = say(9 * s); i--;) { const v = yonlu(y, 0.8, 2.6 * o.guc * (0.4 + r())); at(p.x, p.y, p.z, v.x, v.y + 0.6, v.z, 0.35 + r() * 0.5, 0.12, 0.6 * o.guc, (r() - 0.5) * 3, D.duman, 0, _k, 0.75, 2.5, 3, 0, 0.05); } for (let i = say(5 * s); i--;) { const v = yonlu(y, 0.8, 4 * o.guc * r()); at(p.x, p.y, p.z, v.x, v.y + 2, v.z, 0.5 + r() * 0.4, 0.07, 0.03, 9, D.kirik, 0, _k, 1, 13, 0.4, 0, 0); } },
    patlama(p, y, o, s) { const q = o.guc; C(o.renk, 0xffb060).multiplyScalar(7); at(p.x, p.y, p.z, 0, 0, 0, 0.18, 4.5 * q, 1.5, 0, D.nokta, 1, _k, 1, 0, 1, 0, 0); at(p.x, p.y, p.z, 0, 0, 0, 0.42, 0.6, 5.5 * q, 0, D.halka, 1, _k.multiplyScalar(0.25), 0.7, 0, 1, 0, 0);
      C(o.renk, 0xff9238).multiplyScalar(4.5); for (let i = say(22 * s); i--;) { const v = yonlu(null, 1, 4.5 * q * (0.4 + r())); at(p.x, p.y, p.z, v.x, v.y + 1, v.z, 0.35 + r() * 0.45, 0.9 * q, 1.9 * q, (r() - 0.5) * 3, D.alev, 1, _k, 0.55, -2, 3.5, 0, 0); }
      C(null, 0xffc070).multiplyScalar(6); for (let i = say(34 * s); i--;) { const v = yonlu(null, 1, 13 * q * (0.3 + r())); at(p.x, p.y, p.z, v.x, v.y + 2, v.z, 0.5 + r() * 0.8, 0.06, 0.015, 0, D.cizgi, 1, _k, 1, 13, 1.4, 0.04, 0); }
      C(null, 0x34302e); for (let i = say(16 * s); i--;) { const v = yonlu(null, 1, 2.6 * q * (0.3 + r())); at(p.x, p.y + 0.2, p.z, v.x, v.y + 1.2, v.z, 1.4 + r() * 1.6, 0.8 * q, 3 * q, (r() - 0.5) * 1.4, D.duman, 0, _k, 0.62, -0.3, 1.6, 0, 0.2, 0.08); } },
    konfeti(p, y, o, s) { const R = [0xff5a5a, 0xffc93c, 0x4cc9f0, 0x80ed99, 0xf78fd0, 0xffffff]; for (let i = say(46 * s); i--;) { const v = yonlu(y || _b.set(0, 1, 0), 0.6, (4 + r() * 5) * o.guc); C(null, R[(r() * R.length) | 0]).multiplyScalar(1.5); at(p.x, p.y, p.z, v.x, v.y, v.z, 2 + r() * 1.8, 0.11, 0.1, (r() - 0.5) * 12, D.kare, 0.4, _k, 1, 3.2, 2, 0, 0.3); } },
    buz(p, y, o, s) { C(o.renk, 0x9fe4ff).multiplyScalar(1.7); for (let i = say(14 * s); i--;) { const v = yonlu(y, 0.9, 3.6 * o.guc * (0.3 + r())); at(p.x, p.y, p.z, v.x, v.y + 1, v.z, 0.5 + r() * 0.6, 0.16, 0.04, (r() - 0.5) * 14, D.kirik, 0.6, _k, 0.95, 8, 1, 0, 0); } for (let i = say(7 * s); i--;) { const v = yonlu(y, 1, 1.2 * o.guc); at(p.x, p.y, p.z, v.x, v.y, v.z, 0.7 + r() * 0.6, 0.25, 1.1 * o.guc, r() - 0.5, D.duman, 0.35, _k, 0.25, 0.2, 2, 0, 0.1); } },
    iyilesme(p, y, o, s) { C(o.renk, 0x7dffb0).multiplyScalar(2.2); for (let i = say(16 * s); i--;) { const a = r() * 6.28, R = 0.35 + r() * 0.35; at(p.x + Math.cos(a) * R, p.y + r() * 0.5, p.z + Math.sin(a) * R, -Math.sin(a) * 0.7, 1 + r() * 1.1, Math.cos(a) * 0.7, 0.7 + r() * 0.7, 0.16, 0.03, 0.4, r() < 0.45 ? D.yildiz : D.nokta, 1, _k, 0.9, -0.4, 0.8, 0, 0.08, r() * 0.3); } at(p.x, p.y + 0.1, p.z, 0, 0.5, 0, 0.5, 0.4, 2.2, 0, D.halka, 1, _k.multiplyScalar(0.4), 0.6, 0, 1, 0, 0); },
    halka(p, y, o) { C(o.renk, 0xffe2a0).multiplyScalar(2.2); at(p.x, p.y, p.z, 0, 0, 0, 0.55, 0.3, 4 * o.guc, 0, D.halka, 1, _k, 0.8, 0, 1, 0, 0); },
    namlu(p, y, o, s) { C(o.renk, 0xffc070).multiplyScalar(6); at(p.x, p.y, p.z, 0, 0, 0, 0.06, 0.55 * o.guc, 0.35, 30, D.yildiz, 1, _k, 1, 0, 1, 0, 0); at(p.x, p.y, p.z, 0, 0, 0, 0.05, 0.6 * o.guc, 0.2, 0, D.nokta, 1, _k, 0.7, 0, 1, 0, 0); for (let i = say(5 * s); i--;) { const v = yonlu(y, 0.35, (4 + r() * 8) * o.guc); at(p.x, p.y, p.z, v.x, v.y, v.z, 0.06 + r() * 0.08, 0.05, 0.02, 0, D.cizgi, 1, _k, 1, 0, 1, 0.03, 0); } },
    egzoz(p, y, o, s) { C(o.renk, 0x55aaff).multiplyScalar(4); for (let i = say(3 * s); i--;) { const v = yonlu(y, 0.12, 5 * o.guc); at(p.x, p.y, p.z, v.x, v.y, v.z, 0.1 + r() * 0.12, 0.26, 0.05, 0, D.alev, 1, _k, 0.8, 0, 1, 0.05, 0); } },
  };
  function parcacik(tur, p, { yon, renk, adet = 1, guc = 1 } = {}) {
    const f = TUR[tur]; if (!f) { console.warn('bilinmeyen parçacık türü', tur); return; }
    v3(p, _p); if (_p.distanceToSquared(motor.kamera.position) > 160 * 160) return;
    const y = yon ? v3(yon, _y).clone().normalize() : null;
    f(_p.clone(), y, { renk, guc }, adet > 4 ? adet / 12 : adet); // adet: 1 = olağan yoğunluk; >4 verilirse yaklaşık parça sayısı
  }
  const HIZ = { ates: 26, duman: 7, isik: 9, kivilcim: 12, toz: 6, su: 40, buz: 9, iyilesme: 14, buhar: 8, egzoz: 45 };
  function surekli(tur, hedef, { renk, guc = 1, alan = null, yon = null, hiz = 1, isik = null, kay = null } = {}) {
    const s = { tur, hedef, renk, guc, alan, yon, hiz, kay, birik: 0, acik: true, L: null,
      dur() { s.L?.kapat(); surekliler.delete(s); }, set p(x) { s.hedef = x; }, get p() { return s.hedef; } };
    if (isik ?? tur === 'ates') s.L = motor.isik({ p: [0, 0, 0], renk: renk ?? 0xff9a48, guc: 1.15 * guc, menzil: 8 + 2 * guc, titrek: 0.35, ...(typeof isik === 'object' ? isik : {}) });
    surekliler.add(s); return s;
  }
  const NOK = new THREE.Vector3();
  function surekliAdim(dt) {
    for (const s of surekliler) {
      if (s.hedef?.isObject3D && !s.hedef.parent && s.hedef !== motor.sahne) { s.L?.kapat(); surekliler.delete(s); continue; }
      v3(s.hedef, NOK); if (s.kay) NOK.add(v3(s.kay, _b)); if (s.L) { s.L.p = [NOK.x, NOK.y + 0.25, NOK.z]; s.L.acik = s.acik; }
      const uz = NOK.distanceTo(motor.kamera.position); if (!s.acik || uz > 75) continue;
      s.birik += dt * (HIZ[s.tur] || 10) * s.hiz * oran * (uz > 35 ? 0.45 : 1); const y = s.yon ? v3(s.yon, _y).clone().normalize() : null; let n = Math.min(12, s.birik | 0); s.birik -= n;
      while (n--) {
        const a = s.alan, x = NOK.x + (a ? (r() - 0.5) * a[0] : 0), yy = NOK.y + (a ? (r() - 0.5) * a[1] : 0), z = NOK.z + (a ? (r() - 0.5) * a[2] : 0), q = s.guc;
        if (s.tur === 'ates') { C(s.renk, 0xffa040).multiplyScalar(2.6); at(x + (r() - 0.5) * 0.16 * q, yy, z + (r() - 0.5) * 0.16 * q, (r() - 0.5) * 0.25, (0.7 + r() * 0.8) * Math.sqrt(q), (r() - 0.5) * 0.25, 0.35 + r() * 0.4, 0.42 * q, 0.1 * q, (r() - 0.5) * 1.4, D.alev, 1, _k, 0.5, -0.8, 0.6, 0, 0.06); if (r() < 0.07) at(x, yy + 0.3 * q, z, (r() - 0.5) * 0.6, 1.4 + r(), (r() - 0.5) * 0.6, 0.8 + r(), 0.025, 0.01, 0, D.nokta, 1, _k.multiplyScalar(2), 1, -0.4, 0.4, 0, 0.35); }
        else if (s.tur === 'duman' || s.tur === 'buhar') { const b = s.tur === 'buhar'; C(s.renk, b ? 0xdfe6ea : 0x4a4a50); at(x, yy, z, (r() - 0.5) * 0.3 + (y ? y.x : 0) + G[14] * 0.25, 0.7 + r() * 0.5 + (y ? y.y : 0), (r() - 0.5) * 0.3 + (y ? y.z : 0) + G[15] * 0.25, 2 + r() * 2, 0.35 * q, 2 * q, (r() - 0.5) * 0.7, D.duman, 0, _k, b ? 0.2 : 0.38, -0.08, 0.3, 0, 0.35); }
        else if (s.tur === 'isik') { C(s.renk, 0xffe2a0).multiplyScalar(2); at(x + (r() - 0.5) * 0.5, yy + (r() - 0.5) * 0.4, z + (r() - 0.5) * 0.5, (r() - 0.5) * 0.25, 0.12 + r() * 0.3, (r() - 0.5) * 0.25, 1.4 + r() * 1.8, 0.07 * q, 0.02, 0.5, r() < 0.2 ? D.yildiz : D.nokta, 1, _k, 0.8, -0.04, 0.4, 0, 0.35); }
        else if (s.tur === 'su') { C(s.renk, 0xbcd8e8); const h = y || _b.set(0, 1, 0); at(x, yy, z, h.x * 2.4 * q + (r() - 0.5) * 0.7, h.y * 2.4 * q + (r() - 0.5) * 0.7, h.z * 2.4 * q + (r() - 0.5) * 0.7, 0.5 + r() * 0.4, 0.05, 0.05, 0, D.nokta, 0, _k, 0.7, 9.8, 0.2, 0.03, 0); if (r() < 0.12) at(x, yy, z, h.x, h.y, h.z, 0.8, 0.2, 0.9 * q, r() - 0.5, D.duman, 0, _k, 0.16, 1, 1, 0, 0); }
        else TUR[s.tur]?.({ x, y: yy, z }, y, { renk: s.renk, guc: q }, 0.12);
      }
    }
  }
  return {
    mesh, u: m.uniforms, parcacik, surekli, turler: Object.keys(TUR), at,
    guncelle(dt, kamera) {
      zaman += dt; surekliAdim(dt); m.uniforms.uT.value = zaman; m.uniforms.uYU.value.set(kamera.near, kamera.far);
      if (yazSay) { tampon.clearUpdateRanges(); if (yazSay >= N) tampon.addUpdateRange(0, N * ADIM); else { const n1 = Math.min(yazSay, N - yazBas); tampon.addUpdateRange(yazBas * ADIM, n1 * ADIM); if (yazSay > n1) tampon.addUpdateRange(0, (yazSay - n1) * ADIM); } tampon.needsUpdate = true; yazBas = -1; yazSay = 0; }
    },
    oran(x) { oran = x; }, temizle() { for (const s of [...surekliler]) s.dur(); veri.fill(-1e3); for (let i = 0; i < N; i++) { veri[i * ADIM + 3] = -1e3; veri[i * ADIM + 7] = 0.001; } yazBas = 0; yazSay = N; bas = 0; },
    kapat() { g.dispose(); m.uniforms.tA.value.dispose(); m.dispose(); },
  };
}
