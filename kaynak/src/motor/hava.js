// Yağmur, yere çarpan damlalar, kar, havada süzülen toz. Üstten derinlik haritası sayesinde çatı altına yağmaz.
import * as THREE from 'three';
import { G, SIS_GLSL, tohumlu } from './genel.js';

export const ALAN = 52, TAVAN = 45;
const ORTAK = `uniform sampler2D tOrtu; uniform vec4 uOrtu; uniform float uT; uniform vec3 uRuz; uniform vec4 uL[6]; uniform vec3 uLc[6];
  float ortuY( vec2 xz ) { vec2 u = ( xz - uOrtu.xy ) / ${ALAN.toFixed(1)}; u = vec2( u.x + 0.5, 0.5 - u.y ); if ( u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0 ) return uOrtu.z - 100.0; return uOrtu.z + ${TAVAN.toFixed(1)} - texture2D( tOrtu, u ).r * ${(TAVAN * 2).toFixed(1)}; }
  vec3 isikAl( vec3 p ) { vec3 t = vec3( 0.0 ); for ( int i = 0; i < 6; i ++ ) { vec3 d = uL[ i ].xyz - p; float q = dot( d, d ); t += uLc[ i ] / ( 1.0 + q ) * max( 0.0, 1.0 - q / ( uL[ i ].w * uL[ i ].w + 0.01 ) ); } return t; }`;

export function havaKur(motor) {
  const kok = new THREE.Group(); kok.name = 'hava'; const rs = tohumlu(42);
  const ortak = { tOrtu: { value: null }, uOrtu: { value: new THREE.Vector4() }, uT: { value: 0 }, uRuz: { value: new THREE.Vector3() }, uL: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uLc: { value: Array.from({ length: 6 }, () => new THREE.Color(0)) }, uOrtam: { value: new THREE.Color() }, uAz: { value: 1 }, uPx: { value: 0.001 }, fogColor: { value: new THREE.Color() }, sfG: { value: G } };
  const kur = (n, vs, fs, toplamali) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const a = new Float32Array(n * 4).map(() => rs()); g.setAttribute('aR', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = 0; g.userData.ortak = true;
    const m = new THREE.ShaderMaterial({ uniforms: { ...ortak, uAz: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: toplamali ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `attribute vec4 aR; varying vec2 vU; varying float vA; varying vec3 vC, vP; uniform vec3 uOrtam; uniform float uPx, uAz; ${ORTAK}\n${vs}`, fragmentShader: `varying vec2 vU; varying float vA; varying vec3 vC, vP; uniform vec3 fogColor; ${SIS_GLSL}\n${fs}` }); m.userData.ortak = true;
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 120; o.layers.set(1); o.userData.n = n; kok.add(o); return o;
  };
  const SON = 'float d = length( vP ); float s = sfSisMiktar( vP / d, d ); gl_FragColor = vec4( vC, a * ( 1.0 - s ) );';
  const yagmur = kur(9000, `void main() { vec3 ku = vec3( 30.0, 20.0, 30.0 ); float hz = 15.0 + 6.0 * aR.w; vec3 v = vec3( uRuz.x, -hz, uRuz.z );
      vec3 p = aR.xyz * ku + vec3( 0.0, -hz * uT, 0.0 ); p.xz += uRuz.xz * uT; vec3 m = cameraPosition + vec3( 0.0, 1.0, 0.0 ); p = mod( p - m, ku ) - ku * 0.5 + m;
      float uz = 0.32 + 0.4 * aR.w; vec3 y = normalize( v ); vec3 q = p + y * uz * ( position.y - 1.0 ); vec3 c = q - cameraPosition; float d = length( c );
      float en = max( 0.0042, d * uPx * 0.9 ); vec3 x = normalize( cross( y, c ) ); q += x * position.x * en; vU = vec2( position.x + 0.5, position.y );
      vA = ( 0.0042 / en ) * 0.55 * step( ortuY( p.xz ), p.y ) * smoothstep( 0.5, 1.6, d ) * smoothstep( 15.0, 9.0, d ); vC = uOrtam * 0.9 + isikAl( p ) * 0.28 + sfGY(); vP = q - cameraPosition; gl_Position = projectionMatrix * viewMatrix * vec4( q, 1.0 ); }`.replace('sfGY()', 'vec3( 0.02 )'),
    `void main() { float a = vA * smoothstep( 0.0, 0.5, vU.x ) * smoothstep( 1.0, 0.5, vU.x ) * 4.0 * vU.y; ${SON} }`);
  const sicra = kur(2200, `float h1( float n ) { return fract( sin( n ) * 43758.5453 ); }
    void main() { float f = uT * ( 2.2 + aR.w * 1.4 ) + aR.z * 7.0, cy = floor( f ), t = fract( f ); vec2 h = vec2( h1( cy * 1.7 + aR.x * 311.0 ), h1( cy * 2.9 + aR.y * 173.0 ) ); vec2 ku = vec2( 26.0 );
      vec2 xz = mod( h * ku - cameraPosition.xz, ku ) - ku * 0.5 + cameraPosition.xz; float y = ortuY( xz ); vec3 q; vec2 k = vec2( position.x, position.y - 0.5 );
      float tac = step( 0.55, aR.w ); float R = mix( 0.02, 0.13, sqrt( t ) );
      if ( tac < 0.5 ) { q = vec3( xz.x + k.x * R * 2.0, y + 0.02, xz.y + k.y * R * 2.0 ); } else { vec3 sx = vec3( viewMatrix[ 0 ][ 0 ], viewMatrix[ 1 ][ 0 ], viewMatrix[ 2 ][ 0 ] ); q = vec3( xz.x, y, xz.y ) + sx * k.x * 0.12 * ( 0.6 + t ) + vec3( 0.0, position.y * 0.17 * sin( t * 3.14 ), 0.0 ); }
      vU = vec2( position.x + 0.5 + tac * 2.0, position.y ); vA = ( 1.0 - t ) * smoothstep( 14.0, 7.0, length( q - cameraPosition ) ); vC = uOrtam * 0.8 + isikAl( q ) * 0.22 + 0.012; vP = q - cameraPosition; gl_Position = projectionMatrix * viewMatrix * vec4( q, 1.0 ); }`,
    `void main() { float a; if ( vU.x < 1.5 ) { float r = length( vU - 0.5 ) * 2.0; a = smoothstep( 0.62, 0.86, r ) * smoothstep( 1.0, 0.9, r ) * 0.26; } else { vec2 q = vec2( fract( vU.x ) * 2.0 - 1.0, vU.y ); a = smoothstep( 0.35, 0.0, abs( abs( q.x ) - q.y * 0.75 ) ) * ( 1.0 - q.y ) * 0.24; } a *= vA; ${SON} }`);
  const kar = kur(7000, `void main() { vec3 ku = vec3( 26.0, 16.0, 26.0 ); float hz = 0.9 + aR.w * 0.9; vec3 p = aR.xyz * ku; p.y -= hz * uT; p.xz += uRuz.xz * uT * 0.45 + vec2( sin( uT * 0.9 + aR.w * 40.0 ), cos( uT * 0.7 + aR.x * 40.0 ) ) * 0.5;
      p = mod( p - cameraPosition, ku ) - ku * 0.5 + cameraPosition; vec4 mv = viewMatrix * vec4( p, 1.0 ); float d = -mv.z, b = max( 0.018 + 0.03 * aR.w * aR.w, d * uPx * 1.4 ); vU = vec2( position.x + 0.5, position.y ); mv.xy += ( vU - 0.5 ) * b * 1.6;
      vA = step( ortuY( p.xz ), p.y ) * smoothstep( 0.3, 1.2, d ) * smoothstep( 13.0, 8.0, length( p - cameraPosition ) ); vC = uOrtam * 1.5 + isikAl( p ) * 0.35 + 0.02; vP = p - cameraPosition; gl_Position = projectionMatrix * mv; }`,
    `void main() { float a = smoothstep( 1.0, 0.25, length( vU - 0.5 ) * 2.0 ) * vA * 0.9; ${SON} }`);
  const toz = kur(1600, `void main() { vec3 ku = vec3( 18.0, 9.0, 18.0 ); vec3 p = aR.xyz * ku + vec3( uRuz.x * 0.35, 0.05, uRuz.z * 0.35 ) * uT * ( 0.5 + aR.w ) + vec3( sin( uT * 0.31 + aR.y * 40.0 ), sin( uT * 0.43 + aR.x * 40.0 ) * 0.6, cos( uT * 0.27 + aR.z * 40.0 ) ) * 0.7;
      p = mod( p - cameraPosition, ku ) - ku * 0.5 + cameraPosition; vec4 mv = viewMatrix * vec4( p, 1.0 ); float d = -mv.z, b = max( 0.004 + 0.010 * aR.w * aR.w, d * uPx * 1.3 ); vU = vec2( position.x + 0.5, position.y ); mv.xy += ( vU - 0.5 ) * b * 2.2;
      vA = smoothstep( 0.4, 1.6, d ) * smoothstep( 9.0, 5.0, length( p - cameraPosition ) ) * ( 0.45 + 0.55 * sin( uT * ( 0.6 + aR.w ) + aR.x * 60.0 ) ) * min( 1.0, ( 0.006 + 0.010 * aR.w ) / b * 1.2 ); vC = uOrtam * 0.55 + isikAl( p ) * 0.55; vP = p - cameraPosition; gl_Position = projectionMatrix * mv; }`,
    `void main() { float a = smoothstep( 1.0, 0.0, length( vU - 0.5 ) * 2.0 ) * max( vA, 0.0 ) * 0.7; ${SON} }`, true);

  // Üstten derinlik
  const dt = new THREE.DepthTexture(384, 384, THREE.UnsignedIntType); dt.userData = { ortak: true }; const rt = new THREE.WebGLRenderTarget(384, 384, { depthTexture: dt, depthBuffer: true }); ortak.tOrtu.value = dt;
  const kam = new THREE.OrthographicCamera(-ALAN / 2, ALAN / 2, ALAN / 2, -ALAN / 2, 0, TAVAN * 2); kam.rotation.x = -Math.PI / 2; const ortuMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, fog: false });
  const son = new THREE.Vector3(1e9, 0, 0); let sayac = 0;
  function ortuCiz(odak) {
    const r = motor.renderer, s = motor.sahne; son.copy(odak); sayac = 0; ortak.uOrtu.value.set(odak.x, odak.z, odak.y, 0); kam.position.set(odak.x, odak.y + TAVAN, odak.z); kam.updateMatrixWorld();
    const h = r.getRenderTarget(), g = r.shadowMap.autoUpdate, om = s.overrideMaterial; r.shadowMap.autoUpdate = false; s.overrideMaterial = ortuMat; r.setRenderTarget(rt); r.clear(true, true, false); r.render(s, kam); s.overrideMaterial = om; r.shadowMap.autoUpdate = g; r.setRenderTarget(h);
  }
  return {
    kok, u: ortak,
    guncelle(dtS, o, odak, kamera, ortamRenk, isiklar, K) {
      ortak.uT.value = (ortak.uT.value + dtS) % 3600; ortak.uRuz.value.set(o.ruzgar[0], 0, o.ruzgar[1]); ortak.uOrtam.value.copy(ortamRenk); ortak.uPx.value = (2 * Math.tan((kamera.fov * Math.PI) / 360)) / motor.renderer.domElement.height;
      const koy = (m, x) => { m.visible = x > 0.01; m.geometry.instanceCount = Math.min(m.userData.n, Math.round(m.userData.n * x)); };
      koy(yagmur, o.yagmur * K.yagmur); koy(sicra, o.yagmur * K.yagmur * (o.sicrama ?? 1)); koy(kar, o.kar * K.yagmur); koy(toz, o.toz * Math.min(1, K.yagmur));
      if (o.yagmur > 0.01 || o.kar > 0.01) { sayac += dtS; if (sayac > 0.8 || Math.hypot(odak.x - son.x, odak.z - son.z) > 5 || Math.abs(odak.y - son.y) > 4) ortuCiz(odak); }
      let i = 0; for (const v of isiklar) { if (i > 5) break; if (!v._yuva) continue; ortak.uL.value[i].set(v._w.x, v._w.y, v._w.z, v.menzil); ortak.uLc.value[i].copy(v._renk).multiplyScalar(v.guc * 5); i++; } for (; i < 6; i++) ortak.uLc.value[i].setScalar(0);
    },
    sifirla() { son.set(1e9, 0, 0); sayac = 9; },
    kapat() { for (const o of kok.children) { o.geometry.dispose(); o.material.dispose(); } rt.dispose(); dt.dispose(); ortuMat.dispose(); },
  };
}
