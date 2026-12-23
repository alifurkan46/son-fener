// Yüzey izleri (decal): yanık, mermi, lastik, çatlak, ıslak, çizik. Tek çizim, halka tampon.
import * as THREE from 'three';
import { v3, G, SIS_GLSL, tohumlu } from './genel.js';
const D = { yanik: 0, mermi: 1, lastik: 2, catlak: 3, islak: 4, cizik: 5, isik: 6, ayak: 7 };
function atlas() {
  const n = 128, c = document.createElement('canvas'); c.width = n * 4; c.height = n * 2; const x = c.getContext('2d'), r = tohumlu(21);
  const h = (i, f) => { x.save(); x.setTransform(1, 0, 0, 1, (i % 4) * n, (i >> 2) * n); x.beginPath(); x.rect(2, 2, n - 4, n - 4); x.clip(); f(); x.restore(); };
  const dai = (cx, cy, R, a, ic = 0) => { const g = x.createRadialGradient(cx, cy, ic, cx, cy, R); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); };
  h(0, () => { dai(64, 64, 46, 0.9, 8); for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = 20 + r() * 36; dai(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 3 + r() * 9, 0.35); } });
  h(1, () => { dai(64, 64, 34, 0.7, 6); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 12, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 9; i++) { const a = r() * 6.28; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(64, 64); let d = 0, b = a; while (d < 24 + r() * 26) { d += 8; b += (r() - 0.5) * 0.4; x.lineTo(64 + Math.cos(b) * d, 64 + Math.sin(b) * d); } x.stroke(); } });
  h(2, () => { for (let y = 0; y < 128; y += 2) for (const [a, b] of [[34, 18], [76, 18]]) { x.fillStyle = `rgba(255,255,255,${0.45 + r() * 0.35})`; x.fillRect(a + ((y >> 2) % 3), y, b, 2); } });
  h(3, () => { x.strokeStyle = '#fff'; for (let i = 0; i < 11; i++) { let a = (i / 11) * 6.28 + r() * 0.4, px = 64, py = 64; x.lineWidth = 3.4; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) { a += (r() - 0.5) * 0.9; px += Math.cos(a) * (6 + r() * 6); py += Math.sin(a) * (6 + r() * 6); x.lineTo(px, py); } x.stroke(); } dai(64, 64, 26, 0.5); });
  h(4, () => { for (let i = 0; i < 24; i++) { const a = r() * 6.28, d = r() * 26; dai(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 14 + r() * 14, 0.35, 6); } });
  h(5, () => { x.strokeStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 4; i++) { x.lineWidth = 2 + r() * 3; x.beginPath(); x.moveTo(12, 34 + i * 18); x.quadraticCurveTo(64, 24 + i * 18, 116, 40 + i * 18); x.stroke(); } });
  h(6, () => { dai(64, 64, 62, 0.8, 4); });
  h(7, () => { x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(64, 44, 20, 28, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(64, 98, 15, 17, 0, 0, 7); x.fill(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.userData.ortak = true; return t;
}
const ON = { yanik: { boy: 1.6, renk: 0x0a0807, sure: 60 }, mermi: { boy: 0.28, renk: 0x0c0a0a, sure: 45 }, lastik: { boy: 1, renk: 0x08080a, sure: 30, al: 0.55 }, catlak: { boy: 1.8, renk: 0x0b0a0a, sure: 60 }, islak: { boy: 1.4, renk: 0x05080c, sure: 20, al: 0.45 }, cizik: { boy: 0.8, renk: 0x14100e, sure: 45 }, isik: { boy: 1.2, renk: 0xffd890, sure: 6, isi: 1 }, ayak: { boy: 0.3, renk: 0x07080a, sure: 14, al: 0.5 } };
export function izKur(motor) {
  const N = 420, S = 16, veri = new Float32Array(N * S), tampon = new THREE.InstancedInterleavedBuffer(veri, S); const g = new THREE.InstancedBufferGeometry(); g.userData.ortak = true;
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); ['b0', 'b1', 'b2', 'b3'].forEach((a, i) => g.setAttribute(a, new THREE.InterleavedBufferAttribute(tampon, 4, i * 4))); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uT: { value: 0 }, tA: { value: atlas() }, sfG: { value: G } },
    vertexShader: `attribute vec4 b0, b1, b2, b3; uniform float uT; varying vec2 vU; varying vec4 vC; varying float vI; varying vec3 vP;
      void main() { float ya = ( uT - b0.w ) / b1.w; vec3 X = b1.xyz, Y = b2.xyz; vec3 p = b0.xyz + X * position.x + Y * position.y; float tur = floor( b2.w ); vI = step( 0.4, fract( b2.w ) );
        vU = ( vec2( mod( tur, 4.0 ), 1.0 - floor( tur / 4.0 ) ) + position.xy * 0.96 + 0.5 ) / vec2( 4.0, 2.0 ); vC = vec4( fract( b3.x ) , fract( b3.y ), fract( b3.z ), b3.w * smoothstep( 1.0, 0.75, ya ) ); vP = p - cameraPosition;
        gl_Position = ya >= 1.0 || ya < 0.0 ? vec4( 2.0 ) : projectionMatrix * viewMatrix * vec4( p, 1.0 ); }`,
    fragmentShader: `uniform sampler2D tA; varying vec2 vU; varying vec4 vC; varying float vI; varying vec3 vP; ${SIS_GLSL} void main() { float d = length( vP ), a = texture2D( tA, vU ).a * vC.a * ( 1.0 - sfSisMiktar( vP / d, d ) ); if ( a < 0.01 ) discard; gl_FragColor = vec4( vC.rgb * a * ( 1.0 + vI * 2.0 ), a * ( 1.0 - vI ) ); }` }); m.userData.ortak = true;
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -500; mesh.layers.set(1); let i = 0, t = 0, ilk = -1, say = 0; const P = new THREE.Vector3(), nn = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Q = new THREE.Vector3(), k = new THREE.Color();
  // yon: yüzey normali. 'lastik' ve 'ayak' için gidiş yönü (zemin normali yukarı; opt.normal ile değişir).
  function iz(p, yon, tur = 'yanik', opt = {}) {
    const o = { ...ON[tur], ...opt }; if (D[tur] === undefined) { console.warn('bilinmeyen iz', tur); return; } v3(p, P); const gidis = tur === 'lastik' || tur === 'ayak';
    if (gidis) { v3(opt.normal || [0, 1, 0], nn).normalize(); v3(yon || [0, 0, 1], Y); Y.addScaledVector(nn, -Y.dot(nn)); if (Y.lengthSq() < 1e-6) return; Y.normalize(); }
    else { v3(yon || [0, 1, 0], nn).normalize(); Q.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5); Y.crossVectors(nn, Q).normalize(); }
    X.crossVectors(Y, nn).normalize(); const b = o.boy * (gidis ? 1 : 0.85 + Math.random() * 0.3); X.multiplyScalar(o.en ?? b); Y.multiplyScalar(b); P.addScaledVector(nn, 0.012 + Math.random() * 0.006); k.set(o.renk);
    veri.set([P.x, P.y, P.z, t, X.x, X.y, X.z, o.sure, Y.x, Y.y, Y.z, D[tur] + (o.isi ? 0.5 : 0), Math.min(k.r, 0.999), Math.min(k.g, 0.999), Math.min(k.b, 0.999), o.al ?? 0.9], i * S);
    if (ilk < 0) ilk = i; say++; i = (i + 1) % N; g.instanceCount = Math.max(g.instanceCount, i || N);
  }
  return { mesh, iz, guncelle(dt) { t += dt; m.uniforms.uT.value = t; if (say) { tampon.clearUpdateRanges(); if (ilk + say > N) tampon.addUpdateRange(0, N * S); else tampon.addUpdateRange(ilk * S, say * S); tampon.needsUpdate = true; ilk = -1; say = 0; } }, temizle() { g.instanceCount = 0; i = 0; ilk = -1; say = 0; }, kapat() { g.dispose(); m.uniforms.tA.value.dispose(); m.dispose(); } };
}
