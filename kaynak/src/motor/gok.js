// Gökyüzü kubbesi (yıldız, ay, güneş, bulut, şimşek) ve ondan + HDR'den üretilen ortam ışığı haritası.
import * as THREE from 'three';
import { G, SIS_GLSL, gurultuDokusu } from './genel.js';

const GOK_GLSL = /* glsl */`
${SIS_GLSL}
uniform vec3 uUst, uUfuk, uAlt, uAyRenk, uGunRenk, uAyYon, uGunYon, uBulutRenk, uSimsekYon, fogColor;
uniform float uYildiz, uAyBoy, uGunBoy, uBulut, uZaman, uSimsek, uAyVar, uGunVar, uSisGok; uniform sampler2D tG;
float h31( vec3 p ) { p = fract( p * 0.1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
float bulutYog( vec2 p ) {
  float z = uZaman * 0.004;
  float a = texture2D( tG, p * 0.09 + z ).r * 0.62 + texture2D( tG, p * 0.23 - z * 0.6 ).a * 0.27 + texture2D( tG, p * 0.71 + z * 1.5 ).r * 0.14 + texture2D( tG, p * 1.9 ).a * 0.06;
  return a;
}
vec3 gokRenk( vec3 d, bool ayrinti ) {
  float y = d.y;
  vec3 c = mix( uUfuk, uUst, pow( clamp( y, 0.0, 1.0 ), 0.55 ) );
  c = mix( c, uAlt, smoothstep( 0.0, -0.25, y ) );
  float ad = max( dot( d, uAyYon ), 0.0 ), gd = max( dot( d, uGunYon ), 0.0 );
  vec3 hale = uAyRenk * uAyVar * ( pow( ad, 900.0 ) * 0.55 + pow( ad, 60.0 ) * 0.10 + pow( ad, 8.0 ) * 0.045 )
            + uGunRenk * uGunVar * ( pow( gd, 700.0 ) * 1.2 + pow( gd, 40.0 ) * 0.28 + pow( gd, 5.0 ) * 0.16 );
  float ort = 0.0; vec3 bc = vec3( 0.0 );
  if ( uBulut > 0.01 && y > 0.005 ) {
    vec2 p = d.xz / ( y + 0.16 ) * 1.1;
    float esik = mix( 0.74, 0.28, uBulut ), n = bulutYog( p );
    ort = smoothstep( esik, esik + 0.24, n ) * smoothstep( 0.0, 0.14, y );
    vec3 isikYon = uGunVar > 0.01 ? uGunYon : uAyYon; float gu = uGunVar > 0.01 ? 1.0 : 0.0;
    vec2 iy = isikYon.xz / ( max( isikYon.y, 0.05 ) + 0.16 ) * 1.1;
    float n2 = bulutYog( p + normalize( iy - p + 1e-4 ) * 0.35 );
    float aydin = clamp( 0.55 + ( n - n2 ) * 2.6, 0.0, 1.3 );
    float yak = max( ad * uAyVar, gd * uGunVar );
    vec3 ik = mix( uAyRenk * 0.16 * uAyVar, uGunRenk * 0.55, gu );
    bc = mix( uUfuk, uBulutRenk, 0.55 ) * ( 0.30 + 0.55 * aydin ) + ik * aydin * ( 0.35 + 1.6 * pow( yak, 6.0 ) );
    bc += ik * pow( yak, 24.0 ) * ( 1.0 - smoothstep( 0.0, 0.7, ort ) ) * 3.0;
    float sk = uSimsek * ( pow( max( dot( d, uSimsekYon ), 0.0 ), 5.0 ) * 1.8 + 0.12 );
    bc += sfG[4].rgb * sk * ( 0.35 + 1.5 * pow( n, 2.5 ) );
  }
  if ( ayrinti ) {
    if ( uYildiz > 0.01 && y > -0.05 ) {
      vec3 yl = vec3( 0.0 );
      float yol = pow( texture2D( tG, d.xy * 0.35 + d.z * 0.21 ).r, 3.0 ) * smoothstep( 0.35, 0.0, abs( dot( d, normalize( vec3( 0.55, 0.42, -0.72 ) ) ) ) );
      for ( int k = 0; k < 2; k ++ ) {
        float ol = k == 0 ? 95.0 : 210.0; vec3 q = d * ol, hc = floor( q ); float r = h31( hc + float( k ) * 17.0 );
        float es = k == 0 ? 0.992 : 0.984 - yol * 0.05;
        if ( r > es ) {
          vec3 m = hc + 0.5 + ( vec3( h31( hc + 1.7 ), h31( hc + 5.1 ), h31( hc + 9.3 ) ) - 0.5 ) * 0.5;
          float u = length( normalize( m ) - d ) * ol, w = ( r - es ) / ( 1.0 - es );
          float kirp = 0.72 + 0.28 * sin( uZaman * ( 1.5 + 5.0 * w ) + r * 900.0 );
          yl += mix( vec3( 0.7, 0.82, 1.0 ), vec3( 1.0, 0.86, 0.68 ), fract( r * 777.0 ) ) * smoothstep( 0.24, 0.03, u ) * ( 0.4 + 3.2 * w * w ) * kirp;
        }
      }
      yl += vec3( 0.20, 0.24, 0.38 ) * yol * 0.55;
      c += yl * uYildiz * smoothstep( -0.02, 0.22, y ) * ( 1.0 - ort );
    }
    if ( uAyVar > 0.01 ) {
      float yr = 0.028 * uAyBoy; vec3 sx = normalize( cross( vec3( 0.0, 1.0, 0.0 ), uAyYon ) + 1e-5 ), sy = cross( uAyYon, sx );
      vec2 q = vec2( dot( d, sx ), dot( d, sy ) ) / yr; float u = length( q );
      if ( ad > 0.5 && u < 1.1 ) {
        float leke = texture2D( tG, q * 0.11 + 0.31 ).r * 0.7 + texture2D( tG, q * 0.33 ).a * 0.3;
        float kure = sqrt( max( 1.0 - u * u, 0.0 ) );
        vec3 ay = uAyRenk * ( 0.75 + 0.75 * smoothstep( 0.35, 0.65, leke ) ) * ( 0.55 + 0.45 * kure ) * 1.9;
        c = mix( c, ay, smoothstep( 1.04, 0.97, u ) * uAyVar );
      }
    }
    if ( uGunVar > 0.01 ) c += uGunRenk * uGunVar * smoothstep( 0.0, 0.006, gd - cos( 0.03 * uGunBoy ) ) * 9.0;
  }
  c += hale * ( 1.0 - ort * 0.65 );
  c = mix( c, bc, ort * 0.94 );
  c += sfG[4].rgb * uSimsek * 0.10;
  return c;
}`;

export function gokKur() {
  const u = {
    uUst: { value: new THREE.Color() }, uUfuk: { value: new THREE.Color() }, uAlt: { value: new THREE.Color() }, uBulutRenk: { value: new THREE.Color() },
    uAyRenk: { value: new THREE.Color() }, uGunRenk: { value: new THREE.Color() }, uAyYon: { value: new THREE.Vector3(0, 1, 0) }, uGunYon: { value: new THREE.Vector3(0, 1, 0) }, uSimsekYon: { value: new THREE.Vector3(0, 0.5, -1) },
    uYildiz: { value: 0 }, uAyBoy: { value: 1 }, uGunBoy: { value: 1 }, uBulut: { value: 0 }, uZaman: { value: 0 }, uSimsek: { value: 0 }, uAyVar: { value: 0 }, uGunVar: { value: 0 }, uSisGok: { value: 1 },
    tG: { value: gurultuDokusu() }, fogColor: { value: new THREE.Color() }, sfG: { value: G },
  };
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.userData.ortak = true;
  const m = new THREE.ShaderMaterial({
    uniforms: u, depthWrite: false, depthTest: true, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vD; void main() { vec4 q = inverse( projectionMatrix ) * vec4( position.xy, 1.0, 1.0 ); vD = ( vec4( q.xyz / q.w, 0.0 ) * viewMatrix ).xyz; gl_Position = vec4( position.xy, 1.0, 1.0 ); }`,
    fragmentShader: `varying vec3 vD; ${GOK_GLSL}
    void main() { vec3 d = normalize( vD ); vec3 c = gokRenk( d, true );
      float s = sfSisGok( d ) * uSisGok; c = mix( c, sfSisRenk( d, fogColor ), s );
      gl_FragColor = vec4( max( c, 0.0 ), 1.0 ); }`,
  });
  m.userData.ortak = true;
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5000; mesh.name = 'gok';

  // Ortam haritası sahnesi: iki HDR arasında geçiş + aynı gökyüzü
  const hu = { ...u, tA: { value: null }, tB: { value: null }, uGec: { value: 0 }, uHdr: { value: 1 }, uGokPay: { value: 1 } };
  const hm = new THREE.ShaderMaterial({
    uniforms: hu, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: `varying vec3 vD; void main() { vD = ( modelMatrix * vec4( position, 1.0 ) ).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
    fragmentShader: `varying vec3 vD; uniform sampler2D tA, tB; uniform float uGec, uHdr, uGokPay; ${GOK_GLSL}
    void main() { vec3 d = normalize( vD ); vec2 e = vec2( atan( d.z, d.x ) * 0.15915494 + 0.5, asin( clamp( d.y, -1.0, 1.0 ) ) * 0.31830989 + 0.5 );
      vec3 h = min( mix( textureLod( tA, e, 0.0 ).rgb, textureLod( tB, e, 0.0 ).rgb, uGec ), 24.0 ) * uHdr;
      vec3 g = gokRenk( d, false ) * uGokPay; g = mix( g, sfSisRenk( d, fogColor ), sfSisGok( d ) * uSisGok * 0.8 );
      gl_FragColor = vec4( max( h + g, 0.0 ), 1.0 ); }`,
  });
  const hs = new THREE.Scene(); const kure = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), hm); kure.frustumCulled = false; hs.add(kure);
  let pmrem = null, son = null;
  return {
    mesh, u, hu,
    haritaUret(renderer, sahne) {
      if (!hu.tA.value) return;
      pmrem ||= new THREE.PMREMGenerator(renderer);
      const rt = renderer.getRenderTarget(), yeni = pmrem.fromScene(hs, 0, 0.1, 50, { size: 256 });
      renderer.setRenderTarget(rt); sahne.environment = yeni.texture; son?.dispose(); son = yeni;
    },
    ata(sahne) { if (son) sahne.environment = son.texture; },
    kapat() { son?.dispose(); son = null; pmrem?.dispose(); pmrem = null; g.dispose(); m.dispose(); hm.dispose(); kure.geometry.dispose(); },
  };
}
