// KARA ZİNDAN görünümü: örneklenmiş efekt katmanları. Hepsi 5 çizimde biter; her karede listeler baştan yazılır (ayırma yok).
//   Zemin: yerdeki şekiller (uyarılar, alanlar, halkalar, hilaller)   Isima: ışıyan levhalar (alev, ışın, küre, iz)
//   Sayilar: hasar sayıları   Cubuklar: can çubukları   Mermi ve buz modelleri
import { SIS_GLSL, G as SISG, gurultuDokusu } from '../../motor/genel.js';

export const Z = { daire: 0, halka: 1, koni: 2, cizgi: 3, yag: 10, alev: 11, sancak: 12, girdap: 13, yagmur: 14, ayak: 15, sec: 16, paylas: 17, sok: 18, nisan: 19, levha: 20, isik: 21, hilal: 22, buz: 23, runcember: 24, golge: 25, ok: 26 };
export const I = { parilti: 0, kure: 1, alev: 2, isin: 3, cizgi: 4, yildiz: 5, halka: 6, huzme: 7 };

function katman(G, { n, adlar, boy, vs, fs, sira, uniforms = {}, geo, derinlik = true }) {
  const { T, motor, U } = G, veri = new Float32Array(n * boy), tampon = new T.InstancedInterleavedBuffer(veri, boy); tampon.setUsage(T.DynamicDrawUsage);
  const g = new T.InstancedBufferGeometry(); const q = geo || [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]; g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); adlar.forEach((a, i) => g.setAttribute(a, new T.InterleavedBufferAttribute(tampon, 4, i * 4))); g.instanceCount = 0;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: derinlik, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, vertexShader: vs, fragmentShader: fs, uniforms: { uZz: U.uZz, tKesif: U.tKesif, uHar: U.uHar, tG: { value: gurultuDokusu() }, tDerin: motor._opak.tDerin, uYU: motor._yakinUzak, sfG: { value: SISG }, ...uniforms } });
  m.userData.ortak = true; const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = sira; mesh.layers.set(1); mesh.matrixAutoUpdate = false; motor.sahne.add(mesh); let k = 0;
  return { mesh, veri, m, bas() { k = 0; }, yaz(...a) { if (k >= n) return; veri.set(a, k * boy); k++; }, get say() { return k; }, bit() { g.instanceCount = k; if (k) { tampon.clearUpdateRanges(); tampon.addUpdateRange(0, k * boy); tampon.needsUpdate = true; } }, sahneye() { motor.sahne.add(mesh); }, kapat() { mesh.removeFromParent(); g.dispose(); m.dispose(); for (const a in uniforms) uniforms[a].value?.isTexture && uniforms[a].value.dispose(); } };
}

const KESIF = 'uniform sampler2D tKesif; uniform vec4 uHar; float kesif( vec2 p ) { return smoothstep( 0.15, 0.8, texture2D( tKesif, ( p - uHar.xy ) * uHar.zw ).r ); }';

export function efektKur(G) {
  const { T, motor } = G;
  // ---------------- yerdeki şekiller ----------------
  // z0: x y z yon | z1: yarı en, yarı boy, p1, p2 | z2: rgb a | z3: tür, doluluk, çakma, tohum
  const zemin = katman(G, { n: 260, boy: 16, adlar: ['z0', 'z1', 'z2', 'z3'], sira: 30,
    vs: `attribute vec4 z0, z1, z2, z3; varying vec2 vP; varying vec4 vC; varying vec4 vA; flat varying vec4 vB; flat varying int vT; ${KESIF}
      void main() { vP = position.xy * z1.xy; vA = z3; vB = z1; vC = z2; vT = int( z3.x + 0.5 ); float s = sin( z0.w ), c = cos( z0.w ); vec3 w = vec3( z0.x + vP.x * c + vP.y * s, z0.y, z0.z - vP.x * s + vP.y * c ); vC.a *= kesif( z0.xz ); gl_Position = vC.a < 0.004 ? vec4( 2.0 ) : projectionMatrix * viewMatrix * vec4( w, 1.0 ); if ( vT != 22 ) gl_Position.z -= 0.0002 * gl_Position.w; }`,
    fs: `varying vec2 vP; varying vec4 vC; varying vec4 vA; flat varying vec4 vB; flat varying int vT; uniform float uZz; uniform sampler2D tG;
      #define PI 3.14159265
      float cz( float d, float w ) { float f = fwidth( d ); return 1.0 - smoothstep( w, w + f * 1.5 + 0.01, abs( d ) ); }
      mat2 don( float a ) { float s = sin( a ), c = cos( a ); return mat2( c, -s, s, c ); }
      void main() { vec3 c = vC.rgb; float a = 0.0, ek = 0.0; float r = length( vP ), ac = atan( vP.x, vP.y ), dol = vA.y, cak = vA.z, t = uZz, th = vA.w; vec2 gu = vP * 0.11 + th;
        if ( vT <= 3 || vT == 17 ) { // ---- uyarı şekilleri: kenar + içeriden dolan alan
          float d, u; float R = vB.z;
          if ( vT == 0 || vT == 17 ) { d = r - R; u = r / max( R, 0.01 ); } else if ( vT == 1 ) { d = max( r - R, vB.w - r ); u = ( r - vB.w ) / max( R - vB.w, 0.01 ); }
          else if ( vT == 2 ) { float h = vB.w * 0.5; float yan = ( abs( ac ) - h ) * min( r, 9.0 ); d = max( r - R, h > 3.0 ? -1.0 : yan ); u = r / max( R, 0.01 ); }
          else { d = max( abs( vP.x ) - vB.z, max( -vP.y, vP.y - vB.w ) ); u = vP.y / max( vB.w, 0.01 ); }
          if ( d > 0.12 ) discard; float ic = 1.0 - smoothstep( -0.03, 0.03, d ); float dl = smoothstep( dol + 0.015, dol - 0.015, u ); float on = smoothstep( 0.10, 0.0, abs( u - dol ) ) * step( u, dol + 0.02 ) * step( dol, 0.995 );
          float tar = smoothstep( 0.35, 0.65, fract( ( vP.x + vP.y ) * 0.9 - t * 0.9 ) ); float n = texture2D( tG, gu ).r;
          a = ic * ( 0.13 + 0.05 * tar + dl * ( 0.24 + 0.16 * n ) + on * 0.35 ); float k = cz( d + 0.05, 0.045 ); a = max( a, k * 0.95 ); ek = 0.25 + 0.5 * k + 0.45 * on; c *= 0.75 + 1.5 * k + 1.3 * on + 0.5 * dl * ( 0.6 + n );
          if ( cak > 0.0 ) { a = max( a, ic * cak * 0.85 ); c = mix( c, vec3( 3.2, 2.4, 1.9 ), cak * 0.8 ); ek = max( ek, cak ); }
          if ( vT == 17 ) { float b = cz( r - R * 0.62, 0.03 ) * step( 0.5, fract( ac * 1.2732 + t * 0.4 ) ); a = max( a, b * 0.9 ); c *= 1.0 + b; }
        } else if ( vT == 10 ) { float n = texture2D( tG, gu * 0.8 ).r, n2 = texture2D( tG, gu * 2.6 + t * 0.01 ).a; float d = r / vB.z + ( n - 0.5 ) * 0.42; a = smoothstep( 1.0, 0.9, d ) * 0.88; float pr = smoothstep( 0.55, 0.62, n2 ) * smoothstep( 0.72, 0.62, n2 ); c = vec3( 0.03, 0.026, 0.03 ) + pr * mix( vec3( 0.12, 0.09, 0.16 ), vec3( 0.09, 0.15, 0.15 ), n ) * 0.42 + 0.2 * smoothstep( 0.80, 0.93, d ) * vec3( 0.55, 0.5, 0.42 ); a *= vC.a; gl_FragColor = vec4( c * a, a ); return;
        } else if ( vT == 11 ) { float n = texture2D( tG, gu * 1.7 + vec2( 0.0, -t * 0.16 ) ).r, n2 = texture2D( tG, gu * 4.1 + vec2( t * 0.05, -t * 0.34 ) ).a; float d = r / vB.z; float f = clamp( n * 0.75 + n2 * 0.65 - d * d * 0.95 + 0.12, 0.0, 1.0 ); f = smoothstep( 0.18, 0.75, f ); a = f * 0.95; c = mix( vec3( 1.5, 0.16, 0.02 ), vec3( 4.2, 1.9, 0.4 ), f * f ); ek = 0.8;
        } else if ( vT == 12 ) { float d = r - vB.z; if ( d > 0.1 ) discard; float ak = ac + t * 0.12; float yl = cos( mod( ak + PI / 8.0, PI / 4.0 ) - PI / 8.0 ) * r; float m1 = cz( yl - vB.z * 0.52, 0.035 ), m2 = cz( cos( mod( ak, PI / 4.0 ) - PI / 8.0 ) * r - vB.z * 0.6, 0.03 ); float k = cz( d + 0.08, 0.06 ) + cz( d + 0.42, 0.025 ); float dis = smoothstep( 0.25, 0.3, fract( ac * 5.0929 - t * 0.1 ) ) * step( vB.z - 0.36, r ) * step( r, vB.z - 0.14 ); a = 0.07 + 0.09 * ( 1.0 - r / vB.z ) + 0.05 * sin( t * 2.4 - r * 1.5 ); a = max( a, max( k * 0.7, max( ( m1 + m2 ) * 0.32, dis * 0.32 ) ) ); c *= 0.75 + 0.6 * k + 0.3 * ( m1 + m2 ); ek = 0.75;
        } else if ( vT == 13 ) { float d = r / vB.z; if ( d > 1.0 ) discard; float sp = sin( ac * 3.0 + 9.0 * sqrt( d ) * 1.6 + t * 6.5 ) * 0.5 + 0.5; float n = texture2D( tG, vec2( ac * 0.32 + t * 0.35, d * 0.7 + t * 0.4 ) ).r; float f = pow( sp, 2.0 ) * ( 0.35 + n ); a = ( f * 0.85 + 0.3 * smoothstep( 0.35, 0.0, d ) ) * smoothstep( 1.0, 0.72, d ); c = mix( c * 1.7, vec3( 0.03, 0.0, 0.06 ), smoothstep( 0.3, 0.06, d ) ); a = max( a, smoothstep( 0.28, 0.1, d ) * 0.9 ); ek = 0.55 * smoothstep( 0.12, 0.32, d );
        } else if ( vT == 14 ) { float d = r - vB.z; if ( d > 0.1 ) discard; float k = cz( d + 0.06, 0.04 ), b = cz( r - vB.z * 0.55, 0.02 ), y = cz( min( abs( vP.x ), abs( vP.y ) ), 0.03 ) * step( vB.z * 0.8, r ); a = 0.09 + max( k * 0.8, max( b * 0.4, y * 0.8 ) ); c *= 1.0 + k; ek = 0.6;
        } else if ( vT == 15 ) { float d = r - vB.z; float k = cz( d, 0.05 ); float on = smoothstep( 0.62, 0.1, abs( ac ) ) * smoothstep( vB.z + 0.42, vB.z + 0.04, r + abs( ac ) * 0.55 ) * step( vB.z, r ); a = max( k * 0.85, on * 0.95 ); a = max( a, 0.20 * smoothstep( vB.z, 0.0, r ) ); c *= 1.1 + 0.6 * on; ek = 0.5; if ( vB.w > 0.0 ) { float f = ( ac + PI ) / ( 2.0 * PI ); float k2 = cz( r - vB.z - 0.2, 0.06 ) * step( f, vB.w ); a = max( a, k2 ); c += k2 * vec3( 1.4 ); }
        } else if ( vT == 16 ) { float d = r - vB.z; float ds = step( 0.38, fract( ac * 1.27324 + t * 0.35 ) ); float k = cz( d, 0.055 ) * ds; float nb = 0.5 + 0.5 * sin( t * 4.0 ); a = max( k * 0.95, 0.13 * smoothstep( vB.z, vB.z * 0.2, r ) * ( 0.6 + 0.4 * nb ) ); c *= 1.0 + 0.8 * k; ek = 0.7; if ( vB.w > 0.001 ) { float f = ( ac + PI ) / ( 2.0 * PI ); float k2 = cz( r - vB.z - 0.24, 0.1 ); a = max( a, k2 * ( f < vB.w ? 1.0 : 0.22 ) ); c = mix( c, vec3( 3.0, 2.6, 1.7 ), k2 * step( f, vB.w ) ); }
        } else if ( vT == 18 ) { float R = vB.z * ( 1.0 - pow( 1.0 - dol, 2.4 ) ); float w = mix( 0.9, 0.12, dol ) * vB.w; float k = smoothstep( w, 0.0, abs( r - R ) ) * step( r, R + 0.05 + w * 0.4 ); float n = texture2D( tG, vec2( ac * 0.6, r * 0.12 + th ) ).r; a = k * ( 0.55 + 0.7 * n ) * ( 1.0 - dol ); ek = 0.85; c *= 1.6;
        } else if ( vT == 19 ) { float k = cz( r - vB.z, 0.045 ), y = cz( min( abs( vP.x ), abs( vP.y ) ), 0.03 ) * step( vB.z * 0.45, r ) * step( r, vB.z ); a = max( k * 0.7, y * 0.7 ); ek = 0.4;
        } else if ( vT == 20 ) { vec2 q = abs( vP ); float d = max( q.x, q.y ) - vB.z; float k = cz( d, 0.05 ) + cz( d + 0.26, 0.022 ); float ko = step( vB.z * 0.62, min( q.x, q.y ) ); a = max( k * ( 0.4 + 0.6 * max( ko, dol ) ), 0.13 * dol * step( d, 0.0 ) ); float yl = cz( abs( vP.x ) + abs( vP.y ) - vB.z * 0.5, 0.04 ); a = max( a, yl * ( 0.35 + 0.6 * dol ) ); c *= 0.9 + 0.9 * dol; ek = 0.6;
        } else if ( vT == 21 ) { float d = r / vB.z; a = pow( max( 1.0 - d, 0.0 ), 2.0 ); ek = 1.0;
        } else if ( vT == 22 ) { float h = vB.w * 0.5; float u = ( ac * vA.w + h ) / ( 2.0 * h ); float iz = smoothstep( dol - 0.75, dol, u ) * smoothstep( dol + 0.005, dol - 0.05, u ) * smoothstep( 0.0, 0.12, u ); float ic2 = mix( 0.72, 0.5, iz ); float kal = smoothstep( ic2, 1.0, r / vB.z ) * smoothstep( 1.02, 0.965, r / vB.z ); if ( u < 0.0 || u > 1.0 ) discard; float n = texture2D( tG, vec2( ac * 0.5, r * 0.4 - t ) ).r; a = kal * iz * ( 0.7 + 0.6 * n ) * cak; float uc = smoothstep( 0.86, 0.97, r / vB.z ); c = mix( c, vec3( 2.2 ), uc * iz * 0.6 ) * ( 0.8 + 0.8 * uc ); ek = 0.75;
        } else if ( vT == 23 ) { float n = texture2D( tG, gu * 1.3 ).g, n2 = texture2D( tG, gu * 0.7 ).r; float d = r / vB.z + ( n2 - 0.5 ) * 0.3; a = smoothstep( 1.0, 0.75, d ) * ( 0.35 + 0.5 * smoothstep( 0.35, 0.1, n ) ); c *= 0.8 + 0.8 * n; ek = 0.3;
        } else if ( vT == 24 ) { vec2 q = don( t * 0.25 ) * vP; float a2 = atan( q.x, q.y ); float d = r - vB.z; float k = cz( d, 0.05 ) + cz( d + 0.5, 0.03 ); float rn = step( 0.55, texture2D( tG, vec2( floor( a2 * 3.82 ) * 0.173, floor( r * 6.0 ) * 0.31 + th ) ).b ) * step( vB.z - 0.44, r ) * step( r, vB.z - 0.08 ) * step( 0.25, fract( a2 * 3.82 ) ); vec2 u3 = abs( q ); float ucg = cz( max( q.y * 0.5 + u3.x * 0.866, -q.y ) - vB.z * 0.42, 0.035 ) + cz( max( -q.y * 0.5 + u3.x * 0.866, q.y ) - vB.z * 0.42, 0.035 ); a = max( k * 0.9, max( rn * 0.8, ucg * 0.6 ) ); a = max( a, 0.12 * ( 1.0 - smoothstep( 0.0, vB.z, r ) ) ); c *= 1.2; ek = 0.8;
        } else if ( vT == 25 ) { a = smoothstep( 1.0, 0.25, r / vB.z ) * 0.6; c = vec3( 0.0 );
        } else if ( vT == 26 ) { vec2 q = vP; q.y = mod( q.y + t * 1.6, 1.5 ) - 0.75; float d = abs( q.y + abs( q.x ) * 0.8 - 0.2 ); a = ( 1.0 - smoothstep( 0.09, 0.15, d ) ) * step( abs( q.x ), 0.55 ) * smoothstep( vB.y, vB.y * 0.4, abs( vP.y ) ); ek = 0.7; }
        a *= vC.a; if ( a < 0.004 ) discard; gl_FragColor = vec4( c * a, a * ( 1.0 - ek ) ); }` });
  // ---------------- ışıyan levhalar ----------------
  // s0: x y z tür | s1: en, boy, tohum, alfa | s2: rgb, ek | s3: yön xyz, parametre
  const isimaMat = { n: 700, boy: 16, adlar: ['s0', 's1', 's2', 's3'], sira: 210,
    vs: `attribute vec4 s0, s1, s2, s3; varying vec2 vU; varying vec4 vC; varying vec3 vP; flat varying vec4 vA; varying float vZd; flat varying int vT; varying vec2 vWy; ${KESIF}
      void main() { vT = int( s0.w + 0.5 ); vU = position.xy; vC = s2; vA = vec4( s1.z, s1.w, s3.w, s1.y ); vec3 p = s0.xyz; vec3 X = vec3( viewMatrix[ 0 ][ 0 ], viewMatrix[ 1 ][ 0 ], viewMatrix[ 2 ][ 0 ] ), Y = vec3( viewMatrix[ 0 ][ 1 ], viewMatrix[ 1 ][ 1 ], viewMatrix[ 2 ][ 1 ] );
        if ( vT == 2 ) { p += X * position.x * s1.x + mix( Y, vec3( 0.0, 1.0, 0.0 ), 0.55 ) * ( position.y * 0.5 + 0.5 ) * s1.y; } else if ( vT == 3 ) { p += X * position.x * s1.x; p.y += ( position.y * 0.5 + 0.5 ) * s1.y; }
        else if ( vT == 4 ) { vec3 d = normalize( s3.xyz + vec3( 0.0, 1e-4, 0.0 ) ); vec3 yan = normalize( cross( d, cameraPosition - p ) ); p += yan * position.x * s1.x + d * position.y * s1.y; }
        else if ( vT == 7 ) { vec3 d = normalize( s3.xyz ); vec3 yan = normalize( cross( d, cameraPosition - p ) ); float u = position.y * 0.5 + 0.5; p += d * u * s1.y + yan * position.x * s1.x * mix( 0.45, 1.0, u ); }
        else { float a = s3.w; float c = cos( a ), s = sin( a ); vec2 q = mat2( c, s, -s, c ) * position.xy; p += X * q.x * s1.x + Y * q.y * s1.y; }
        float k = kesif( s0.xz ) * vA.y; vA.y = k; vP = p - cameraPosition; vWy = p.xz; vec4 mv = viewMatrix * vec4( p, 1.0 ); vZd = -mv.z; gl_Position = k < 0.004 ? vec4( 2.0 ) : projectionMatrix * mv; }`,
    fs: `varying vec2 vU; varying vec4 vC; varying vec3 vP; flat varying vec4 vA; varying float vZd; flat varying int vT; varying vec2 vWy; uniform float uZz; uniform vec2 uYU; uniform sampler2D tG, tDerin;
      void main() { float r = length( vU ), a = 0.0, t = uZz + vA.x * 37.0; vec3 c = vC.rgb; float yum = 0.25;
        if ( vT == 0 ) { a = pow( max( 1.0 - r, 0.0 ), 2.2 ); yum = 0.6; }
        else if ( vT == 1 ) { float n = texture2D( tG, vU * 0.22 + vec2( t * 0.3, -t * 0.21 ) ).r; float ic = smoothstep( 0.42, 0.18, r ); a = ic + pow( max( 1.0 - r, 0.0 ), 2.0 ) * ( 0.5 + 0.9 * n ); c = mix( c, vec3( 3.4 ), smoothstep( 0.3, 0.05, r ) * 0.8 ); }
        else if ( vT == 2 ) { float y = vU.y * 0.5 + 0.5; float n = texture2D( tG, vec2( vU.x * 0.16 + vA.x, y * 0.24 - t * 0.55 ) ).r - 0.5, n2 = texture2D( tG, vec2( vU.x * 0.35 - vA.x, y * 0.5 - t * 0.95 ) ).a - 0.5; float x = vU.x + ( n * 1.1 + n2 * 0.5 ) * y * 1.2; float en = 0.52 * pow( max( 1.0 - y, 0.0 ), 0.62 ) * smoothstep( -0.05, 0.22, y ); float d = abs( x ) / max( en, 0.001 ); a = smoothstep( 1.0, 0.55, d ) * smoothstep( 1.0, 0.8, y ); float ic = smoothstep( 0.75, 0.1, d + y * 0.75 ); c = mix( c, vec3( 5.2, 3.4, 1.3 ) * ( 0.4 + 0.6 * dot( c, vec3( 0.33 ) ) ), ic ); a += 0.10 * pow( max( 1.0 - r, 0.0 ), 2.0 ); yum = 0.1; }
        else if ( vT == 3 ) { float y = vU.y * 0.5 + 0.5; float n = texture2D( tG, vec2( vU.x * 0.2 + vA.x, y * 0.5 - t * 0.12 ) ).r; float d = abs( vU.x ); a = ( smoothstep( 0.32, 0.0, d ) * 0.9 + 0.35 * pow( 1.0 - d, 2.0 ) ) * pow( 1.0 - y, 1.3 ) * ( 0.65 + 0.7 * n ); c = mix( c, vec3( 2.4 ), smoothstep( 0.12, 0.0, d ) * 0.5 ); }
        else if ( vT == 4 ) { float y = vU.y * 0.5 + 0.5; a = pow( max( 1.0 - abs( vU.x ), 0.0 ), 1.6 ) * mix( 1.0, y * y, vA.z ) * smoothstep( 1.0, 0.92, abs( vU.y ) ); c = mix( c, vec3( 2.6 ), smoothstep( 0.35, 0.0, abs( vU.x ) ) * 0.6 * y ); }
        else if ( vT == 5 ) { vec2 q = abs( vU ); a = pow( max( 1.0 - r, 0.0 ), 1.2 ) * ( 0.06 / ( q.x * q.y * 6.0 + 0.05 ) ); a = min( a, 1.6 ); }
        else if ( vT == 6 ) { a = smoothstep( 0.62, 0.86, r ) * smoothstep( 1.0, 0.9, r ); }
        else { float y = vU.y * 0.5 + 0.5; float n = texture2D( tG, vec2( vU.x * 0.35 + vA.x, vWy.x * 0.02 + uZz * 0.01 ) ).r * texture2D( tG, vec2( vU.x * 0.9 - uZz * 0.012, y * 0.3 ) ).a; a = pow( max( 1.0 - abs( vU.x ), 0.0 ), 1.3 ) * smoothstep( 0.0, 0.12, y ) * smoothstep( 1.0, 0.55, y ) * ( 0.35 + 2.0 * n ); yum = 2.2; }
        float dz = texture2D( tDerin, gl_FragCoord.xy / vec2( textureSize( tDerin, 0 ) ) ).r, sz = uYU.x * uYU.y / ( uYU.y - dz * ( uYU.y - uYU.x ) ); a *= clamp( ( sz - vZd ) / yum + 0.35, 0.0, 1.0 ) * vA.y; if ( a < 0.003 ) discard; gl_FragColor = vec4( c * a, a * ( 1.0 - vC.a ) ); }` };
  const isima = katman(G, isimaMat), alevler = katman(G, { ...isimaMat, n: 420, sira: 205 });
  // ---------------- hasar sayıları ----------------
  const yazi = '0123456789!+-✕'; const ca = document.createElement('canvas'), HW = 64, HH = 84; ca.width = HW * 16; ca.height = HH; const cx = ca.getContext('2d');
  const yaziCiz = () => { cx.clearRect(0, 0, ca.width, ca.height); cx.font = `800 74px 'Alegreya Sans', 'Segoe UI', sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; [...yazi].forEach((h, i) => { cx.lineWidth = 13; cx.strokeStyle = 'rgb(0,0,255)'; cx.strokeText(h, i * HW + HW / 2, HH / 2 + 3); cx.fillStyle = 'rgb(255,0,255)'; cx.fillText(h, i * HW + HW / 2, HH / 2 + 3); }); };
  yaziCiz(); const yd = new T.CanvasTexture(ca); yd.colorSpace = T.NoColorSpace; yd.userData = {}; document.fonts?.load?.("800 74px 'Alegreya Sans'").then(() => { yaziCiz(); yd.needsUpdate = true; }).catch(() => {});
  const uEkran = { value: new T.Vector2(1920, 1080) };
  // n0: xyz, doğum | n1: x kayma (px), boy (px), harf, savrulma | n2: rgb, ömür
  const NS = 240, nv = new Float32Array(NS * 12), nt = new T.InstancedInterleavedBuffer(nv, 12); nt.setUsage(T.DynamicDrawUsage); const ng = new T.InstancedBufferGeometry(); ng.setAttribute('position', new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); ng.setIndex([0, 1, 2, 0, 2, 3]); ['n0', 'n1', 'n2'].forEach((a, i) => ng.setAttribute(a, new T.InterleavedBufferAttribute(nt, 4, i * 4))); ng.instanceCount = NS; for (let i = 0; i < NS; i++) nv[i * 12 + 3] = -99;
  const nm = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uZz: G.U.uZz, uEkran, tY: { value: yd } },
    vertexShader: `attribute vec4 n0, n1, n2; uniform float uZz; uniform vec2 uEkran; varying vec2 vU; varying vec4 vC; void main() { float t = ( uZz - n0.w ) / n2.w; if ( t < 0.0 || t >= 1.0 ) { gl_Position = vec4( 2.0 ); return; } float ya = uZz - n0.w; float b = n1.y * ( 1.0 + 0.9 * exp( -ya * 16.0 ) ) * mix( 1.0, 0.8, t );
      vec4 q = projectionMatrix * viewMatrix * vec4( n0.xyz, 1.0 ); float ol = uEkran.y / 1080.0; vec2 k = vec2( n1.x * b / n1.y + n1.w * ( 1.0 - exp( -ya * 5.0 ) ) * 46.0 + position.x * b * 0.76, position.y * b + 74.0 * ( 1.0 - exp( -ya * 4.2 ) ) - 26.0 * ya * ya ) * ol; q.xy += k * 2.0 / uEkran * q.w; gl_Position = q; vU = vec2( ( n1.z + position.x + 0.5 ) / 16.0, position.y + 0.5 ); vC = vec4( n2.rgb, smoothstep( 1.0, 0.7, t ) ); }`,
    fragmentShader: 'uniform sampler2D tY; varying vec2 vU; varying vec4 vC; void main() { vec4 t = texture2D( tY, vU ); float a = t.a * vC.a; if ( a < 0.01 ) discard; gl_FragColor = vec4( mix( vec3( 0.012, 0.01, 0.018 ), vC.rgb, smoothstep( 0.3, 0.7, t.r ) ), a ); }' }); nm.userData.ortak = true;
  const nmesh = new T.Mesh(ng, nm); nmesh.frustumCulled = false; nmesh.renderOrder = 420; nmesh.layers.set(1); motor.sahne.add(nmesh); let ni = 0; const K = new T.Color();
  function sayi(p, metin, renk, boy = 40, sav = 0, omur = 0.95) { const s = String(metin), n = s.length; K.set(renk); let i0 = ni; for (let i = 0; i < n; i++) { const h = yazi.indexOf(s[i]); if (h < 0) continue; nv.set([p[0], p[1], p[2], G.U.uZz.value, (i - (n - 1) / 2) * boy * 0.5, boy, h, sav, K.r, K.g, K.b, omur], ni * 12); ni = (ni + 1) % NS; } void i0; nt.needsUpdate = true; }
  // ---------------- can çubukları ----------------
  // c0: xyz, en(px) | c1: oran, iz, boy(px), kalkan | c2: rgb, alfa
  const cubuk = katman(G, { n: 40, boy: 12, adlar: ['c0', 'c1', 'c2'], sira: 410, derinlik: false, uniforms: { uEkran },
    vs: `attribute vec4 c0, c1, c2; uniform vec2 uEkran; varying vec2 vU; varying vec4 vC; flat varying vec4 vA; flat varying vec2 vB; ${KESIF} void main() { vec4 q = projectionMatrix * viewMatrix * vec4( c0.xyz, 1.0 ); float ol = uEkran.y / 1080.0; vec2 b = vec2( c0.w, c1.z ) * ol; q.xy += position.xy * b / uEkran * q.w; vU = position.xy; vA = c1; vB = b; vC = c2; vC.a *= kesif( c0.xz ); gl_Position = q; }`,
    fs: `varying vec2 vU; varying vec4 vC; flat varying vec4 vA; flat varying vec2 vB; void main() { float x = vU.x * 0.5 + 0.5; vec2 px = ( 1.0 - abs( vU ) ) * vB * 0.5; float kn = min( px.x, px.y ); float cerc = step( kn, 1.6 ); vec3 c = vec3( 0.012, 0.014, 0.02 ); if ( x < vA.y ) c = vec3( 0.95, 0.9, 0.8 ); if ( x < vA.x ) c = vC.rgb * ( 0.75 + 0.5 * vU.y ); if ( vA.w > 0.0 && x < vA.w && vU.y > 0.1 ) c = vec3( 0.75, 0.85, 1.0 ); c = mix( c, vec3( 0.01 ), cerc ); float a = vC.a * ( cerc > 0.5 ? 0.85 : 0.96 ); gl_FragColor = vec4( c * a, a ); }` });

  // ---- anlık şekiller (kendi kendine biten) ----
  const anlik = []; const havuz = [];
  const ekle = (o) => { const a = havuz.pop() || {}; Object.assign(a, { x: 0, y: 0.16, z: 0, yon: 0, r: 1, p2: 0, renk: null, al: 1, tur: 0, t: 0, sure: 0.4, ters: 1 }, o); a.c ||= new T.Color(); a.c.set(o.renk ?? 0xffffff).multiplyScalar(o.parla ?? 1); anlik.push(a); return a; };
  const C = new T.Color(); const puflar = [], pufHavuz = [];
  const E = {
    zemin, isima, alevler, sayi, cubuk, uEkran, Z, I, ekle, renk: C,
    // dünya şekli: tür, x, z, yarıçap...
    yer(tur, x, z, yon, r, p2, renk, al = 1, dol = 0, cak = 0, th = 0, y = 0.14) { C.set(renk); zemin.yaz(x, y, z, yon, r + 0.45, r + 0.45, r, p2, C.r, C.g, C.b, al, tur, dol, cak, th); },
    cizgi(x, z, yon, en, boy, renk, al, dol, cak) { C.set(renk); zemin.yaz(x, 0.14, z, yon, en / 2 + 0.3, boy + 0.3, en / 2, boy, C.r, C.g, C.b, al, 3, dol, cak, 0); },
    isi(tur, x, y, z, en, boy, renk, guc = 1, al = 1, th = 0, ek = 1, dx = 0, dy = 1, dz = 0, p = 0) { C.set(renk).multiplyScalar(guc); isima.yaz(x, y, z, tur, en, boy, th, al, C.r, C.g, C.b, ek, dx, dy, dz, p); },
    sok(p, r, renk, sure = 0.45, kalin = 1) { ekle({ tur: Z.sok, x: p[0], z: p[2], r, p2: kalin, renk, parla: 1.6, sure }); },
    hilal(p, yon, r, aci, renk, { sure = 0.24, y = 1, ters = 1, al = 1 } = {}) { ekle({ tur: Z.hilal, x: p[0], y, z: p[2], yon, r, p2: Math.min(aci, 6.2), renk, parla: 1.9, sure, ters, al }); },
    // kısa ömürlü ışıyan parça: büyüyüp söner
    puf(tur, x, y, z, b0, b1, renk, { guc = 1.5, sure = 0.4, vx = 0, vy = 0, vz = 0, al = 1, ek = 1, oran = 1, yer = 0 } = {}) { const p = pufHavuz.pop() || { c: new T.Color() }; Object.assign(p, { tur, x, y, z, b0, b1, sure, vx, vy, vz, al, ek, oran, yer, t: 0, th: Math.random() * 9 }); p.c.set(renk).multiplyScalar(guc); puflar.push(p); },
    alevPatla(p, r = 1, renk = '#ff8a30', n = 6) { const y = p[1] ?? 0.6; E.puf(I.parilti, p[0], y + 0.2, p[2], r * 2.6, r * 0.8, renk, { guc: 1.4, sure: 0.18, al: 0.6 }); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + Math.random(), v = r * (1.4 + Math.random() * 1.6); E.puf(I.alev, p[0] + Math.sin(a) * r * 0.25, y - 0.35, p[2] + Math.cos(a) * r * 0.25, r * (0.42 + Math.random() * 0.22), r * 0.12, renk, { guc: 3, sure: 0.32 + Math.random() * 0.22, vx: Math.sin(a) * v, vy: 0.9 + Math.random(), vz: Math.cos(a) * v, ek: 0.9, oran: 2.1 }); } motor.parcacik('duman', [p[0], y, p[2]], { adet: 0.25 * r, guc: 0.6 * r, renk: 0x2c2624 }); },
    bas() { zemin.bas(); isima.bas(); cubuk.bas(); },
    guncelle(dt) {
      for (let i = puflar.length - 1; i >= 0; i--) { const p = puflar[i]; p.t += dt; const u = p.t / p.sure; if (u >= 1) { puflar.splice(i, 1); pufHavuz.push(p); continue; } const f = Math.exp(-dt * 3.2); p.vx *= f; p.vz *= f; p.vy -= p.yer * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const b = p.b0 + (p.b1 - p.b0) * u; isima.yaz(p.x, p.y, p.z, p.tur, b, b * p.oran, p.th, p.al * Math.min(1, (1 - u) * 1.8), p.c.r, p.c.g, p.c.b, p.ek, 0, 1, 0, 0); }
      uEkran.value.set(motor.canvas.clientWidth || innerWidth, motor.canvas.clientHeight || innerHeight);
      for (let i = anlik.length - 1; i >= 0; i--) { const a = anlik[i]; a.t += dt; const u = a.t / a.sure; if (u >= 1) { anlik.splice(i, 1); havuz.push(a); continue; }
        const cak = a.tur === Z.hilal ? Math.min(1, (1 - u) * 2.2) : a.cak ? 1 - u : 0; zemin.yaz(a.x, a.y, a.z, a.yon, a.r + 0.6, a.r + 0.6, a.r, a.p2, a.c.r, a.c.g, a.c.b, a.al * (a.tur === Z.sok || a.tur === Z.hilal ? 1 : 1 - u), a.tur, a.tur === Z.hilal ? Math.min(1, u * 2.4) * 1.05 : u, cak, a.tur === Z.hilal ? a.ters : a.t); }
    },
    bit() { zemin.bit(); isima.bit(); cubuk.bit(); },
    kapat() { for (const k of [zemin, isima, alevler, cubuk]) k.kapat(); nmesh.removeFromParent(); ng.dispose(); nm.dispose(); yd.dispose(); },
    sahneye() { for (const k of [zemin, isima, alevler, cubuk]) k.sahneye(); motor.sahne.add(nmesh); anlik.length = puflar.length = 0; },
  };
  return E;
}
