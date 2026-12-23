// Fener'e özel gölgelendiriciler: yankı kabuğu, sis hacmi, ışık köprüsü, su duvarı, Dalga devi, sel, atkı şeridi, yer halkası.
import * as THREE from 'three';
import { G as SG, SIS_GLSL, gurultuDokusu } from '../../../motor/genel.js';
import { tohumlu } from './yapi.js';

const DERIN = /* glsl */`uniform sampler2D tDerin; uniform vec2 uYU;
  float sahneUz( vec3 rd ) { float dz = texture2D( tDerin, gl_FragCoord.xy / vec2( textureSize( tDerin, 0 ) ) ).r; float sz = uYU.x * uYU.y / ( uYU.y - dz * ( uYU.y - uYU.x ) ); vec3 on = -vec3( viewMatrix[ 0 ][ 2 ], viewMatrix[ 1 ][ 2 ], viewMatrix[ 2 ][ 2 ] ); return sz / max( dot( rd, on ), 0.05 ); }
  float titrek() { return fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ); }`;
const ortak = (m) => ({ tDerin: m._opak.tDerin, uYU: m._yakinUzak, tG: { value: gurultuDokusu() }, sfG: { value: SG }, fogColor: { value: m.sahne.fog.color } });
const R = (c) => new THREE.Color(c);

// ---- Yankı: genişleyen, görüntüyü büken kabuk + değdiği her yüzeyde parlayan halka ----
export class Yanki {
  constructor(motor, n = 3) {
    this.m = motor; this.l = []; const g = (this.g = new THREE.SphereGeometry(1, 28, 18));
    for (let i = 0; i < n; i++) {
      const u = { ...ortak(motor), tOn: motor._opak.tOnceki, uR: { value: 0 }, uC: { value: new THREE.Vector3() }, uG: { value: 0 }, uRenk: { value: R(0x9fe0ff) }, uKal: { value: 1 } };
      const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `varying vec3 vW; uniform sampler2D tOn, tG; uniform float uR, uG, uKal; uniform vec3 uC, uRenk; ${DERIN}
          void main() { vec3 ro = cameraPosition, rd = normalize( vW - ro ); float sd = sahneUz( rd ); vec3 oc = ro - uC; float b = dot( oc, rd ), c = dot( oc, oc ) - uR * uR, h = b * b - c; if ( h < 0.0 ) discard; h = sqrt( h );
            float t0 = -b - h, t1 = -b + h; vec3 cik = vec3( 0.0 ); float al = 0.0; vec2 uv = gl_FragCoord.xy / vec2( textureSize( tDerin, 0 ) );
            float ince = 0.0; vec2 it = vec2( 0.0 );
            for ( int i = 0; i < 2; i ++ ) { float t = i == 0 ? t0 : t1; if ( t < 0.2 || t > sd ) continue; vec3 n = ( ro + rd * t - uC ) / uR; float f = pow( clamp( 1.0 - abs( dot( n, rd ) ), 0.0, 1.0 ), 2.6 ); float dg = 0.6 + 0.8 * texture2D( tG, n.xz * 0.9 + n.y * 0.6 + uR * 0.05 ).r; ince += f * dg; it += ( viewMatrix * vec4( n, 0.0 ) ).xy * f; }
            vec3 P = ro + rd * sd; float d = length( P - uC ); float hal = exp( -pow( ( d - uR ) / ( 0.16 * uKal ), 2.0 ) ) + 0.5 * exp( -pow( ( d - uR + 0.55 * uKal ) / ( 0.09 * uKal ), 2.0 ) ) + 0.25 * smoothstep( uR - 2.4 * uKal, uR, d ) * step( d, uR ); hal *= 0.65 + 0.7 * texture2D( tG, P.xz * 0.35 + P.y * 0.2 ).a;
            float buk = clamp( ince, 0.0, 1.0 ) * uG; if ( buk > 0.01 ) { vec3 k = min( textureLod( tOn, clamp( uv - it * 0.045 * uG, 0.002, 0.998 ), 0.0 ).rgb, vec3( 8.0 ) ); cik = k * buk; al = buk; }
            cik += uRenk * ( ince * 0.38 + hal * 1.15 ) * uG; gl_FragColor = vec4( clamp( cik, 0.0, 20.0 ), clamp( al, 0.0, 1.0 ) ); }` });
      const o = new THREE.Mesh(g, m); o.visible = false; o.frustumCulled = false; o.renderOrder = 9700; motor.sahne.add(o); this.l.push({ o, u, t: 9, R: 7.5, sure: 0.62 });
    }
  }
  at(p, r = 7.5, { renk = 0x9fe0ff, sure = 0.62, kalin = 1, guc = 1 } = {}) { const s = this.l.reduce((a, b) => (b.t / b.sure > a.t / a.sure ? b : a)); s.t = 0; s.R = r; s.sure = sure; s.guc = guc; s.u.uC.value.set(p[0], p[1] + 1, p[2]); s.u.uRenk.value.set(renk); s.u.uKal.value = kalin; s.o.position.copy(s.u.uC.value); }
  guncelle(dt) { for (const s of this.l) { if (s.t > s.sure) { s.o.visible = false; continue; } s.t += dt; const q = Math.min(1, s.t / s.sure), r = s.R * (1 - Math.pow(1 - q, 2.2)); s.o.visible = q < 1; s.u.uR.value = Math.max(0.2, r); s.o.scale.setScalar(Math.max(0.2, r) * 1.08); s.u.uG.value = Math.pow(1 - q, 0.8) * Math.min(1, s.t * 14) * s.guc; } }
  kapat() { for (const s of this.l) { s.o.removeFromParent(); s.o.material.dispose(); } this.g.dispose(); }
}

// ---- El fenerinin görünür hüzmesi: koni içinde ışın yürütme (kendi arkandan bakınca da görünür) ----
export class Huzme {
  constructor(motor, { uz = 15.5, aci = 0.367, renk = 0xffd28a } = {}) {
    this.uz = uz; const r = Math.tan(aci) * uz, g = (this.g = new THREE.ConeGeometry(r * 1.02, uz, 26, 1).rotateX(Math.PI / 2).translate(0, 0, -uz / 2)); // tepe orijinde, -Z yönünde açılır
    const u = (this.u = { ...ortak(motor), uP: { value: new THREE.Vector3() }, uY: { value: new THREE.Vector3(0, 0, -1) }, uR: { value: new THREE.Color(renk) }, uGc: { value: 0 }, uK: { value: new THREE.Vector3(Math.cos(aci), Math.cos(aci * 0.34), uz) } });
    const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vW; uniform sampler2D tG; uniform vec3 uP, uY, uR, uK; uniform float uGc; ${DERIN} uniform vec4 sfG[5];
        void main() { vec3 ro = cameraPosition, rd = normalize( vW - ro ); float son = min( length( vW - ro ), sahneUz( rd ) ); vec3 oc = ro - uP; float bas = 0.0;
          // koniye giriş: kamera dışarıdaysa kesişim
          float c2 = uK.x * uK.x, dv = dot( rd, uY ), cv = dot( oc, uY ); float a = dv * dv - c2, b = dv * cv - dot( rd, oc ) * c2, c = cv * cv - dot( oc, oc ) * c2; if ( c < 0.0 || cv < 0.0 ) { float h = b * b - a * c; if ( h > 0.0 ) { h = sqrt( h ); float t0 = ( -b - h ) / a, t1 = ( -b + h ) / a; float tn = 1e5; if ( t0 > 0.0 && cv + t0 * dv > 0.0 ) tn = min( tn, t0 ); if ( t1 > 0.0 && cv + t1 * dv > 0.0 ) tn = min( tn, t1 ); if ( tn < 1e4 ) bas = tn; } }
          if ( son <= bas ) discard; const int N = 22; float dt = ( son - bas ) / float( N ), t = bas + dt * titrek(), top = 0.0, z = sfG[2].w;
          for ( int i = 0; i < N; i ++ ) { vec3 q = ro + rd * t - uP; t += dt; float l = max( length( q ), 0.05 ), k = dot( q, uY ) / l; if ( k < uK.x || l > uK.z ) continue; float ic = smoothstep( uK.x, uK.y, k ); vec3 w = q + uP; float n = textureLod( tG, w.xz * 0.10 + vec2( z * 0.02, w.y * 0.13 - z * 0.012 ), 1.0 ).r; float n2 = textureLod( tG, w.zy * 0.31 + z * vec2( 0.03, -0.02 ), 1.0 ).a; top += dt * ic * ic * ( 0.25 + 1.5 * n * n + 0.5 * n2 * n ) / ( 0.5 + l * 0.55 + l * l * 0.05 ) * smoothstep( uK.z, uK.z * 0.55, l ); }
          top = top / ( 1.0 + top * uGc * 0.9 ); gl_FragColor = vec4( uR * top * uGc * smoothstep( 0.0, 1.4, dot( vW - ro, vW - ro ) ), 1.0 ); }` });
    this.o = new THREE.Mesh(g, m); this.o.frustumCulled = false; this.o.renderOrder = 9400; motor.sahne.add(this.o);
  }
  guncelle(p, q, yon, guc) { this.o.visible = guc > 0.003; if (!this.o.visible) return; this.o.position.copy(p); this.o.quaternion.copy(q); this.u.uP.value.copy(p); this.u.uY.value.copy(yon); this.u.uGc.value = guc; }
  kapat() { this.o.removeFromParent(); this.g.dispose(); this.o.material.dispose(); }
}

// ---- Sis / gölge perdesi / su perdesi: kutu içinde ışın yürüten hacim ----
const SISTUR = { sis: [0x9fb6c6, 0xdfeeff, 0, 1.25], ters: [0x8fb8e8, 0xf2f8ff, 0, 1.4], golge_perdesi: [0x0a0512, 0x7a2f9a, 1, 1.0], su_perdesi: [0x1f5566, 0xcdeef5, 2, 0.8] };
const birimKutu = new THREE.BoxGeometry(1, 1, 1); birimKutu.userData.ortak = true;
export class Hacim {
  constructor(motor, k, tur, fener) {
    const [a, b, no, pay] = SISTUR[tur] || SISTUR.sis; const ince = k[3] - k[0] < k[5] - k[2] ? 0 : 2; const mn = [k[0], k[1] - 0.3, k[2]], mx = [k[3], k[4] + 0.4, k[5]]; mn[ince] -= pay; mx[ince] += pay; const acik = tur === 'ters'; if (acik) { mn[2 - ince] -= 1.4; mx[2 - ince] += 1.4; mx[1] += 1.2; } // açık havadaki perde: kenarları dağılır
    const u = (this.u = { ...ortak(motor), uMn: { value: new THREE.Vector3(...mn) }, uMx: { value: new THREE.Vector3(...mx) }, uR1: { value: R(a) }, uR2: { value: R(b) }, uAc: { value: 0 }, uEks: { value: new THREE.Vector3(ince === 0 ? 1 : 0, 0, ince === 2 ? 1 : 0) }, uFp: fener.p, uFy: fener.y, uFg: fener.g, uSek: { value: 0 }, uGor: { value: 1 }, uKen: { value: Math.max(k[3] - k[0], k[5] - k[2]) > 12 && !no ? 0.42 : acik ? 0.35 : 0.96 } });
    const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, transparent: true, depthWrite: false, defines: { TUR: no }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vW; uniform sampler2D tG; uniform vec3 uMn, uMx, uR1, uR2, uEks, uFp, uFy, fogColor; uniform float uAc, uFg, uSek, uKen, uGor; ${SIS_GLSL} ${DERIN}
        float gur( vec3 p, float z ) { float a = textureLod( tG, p.xy * 0.085 + p.z * vec2( 0.018, 0.012 ) + vec2( z * 0.013, -z * 0.018 ), 1.0 ).r, b = textureLod( tG, ( p.xy + p.z * 0.35 ) * 0.17 + p.zx * 0.012 + vec2( 0.3 - z * 0.016, z * 0.010 ), 1.0 ).a, c = textureLod( tG, p.xy * 0.36 + p.z * 0.05 - vec2( z * 0.041, z * 0.027 ), 1.0 ).a; return a * 0.5 + b * 0.3 + c * 0.26; }
        void main() { vec3 ro = cameraPosition, rd = normalize( vW - ro ); vec3 iv = 1.0 / ( abs( rd ) + 1e-5 ) * sign( rd + 1e-9 ); vec3 a = ( uMn - ro ) * iv, b = ( uMx - ro ) * iv; vec3 mi = min( a, b ), ma = max( a, b ); float t0 = max( max( mi.x, mi.y ), max( mi.z, 0.0 ) ), t1 = min( min( ma.x, ma.y ), ma.z ); t1 = min( t1, sahneUz( rd ) ); if ( t1 <= t0 ) discard;
          float z = sfG[2].w; const int N = 18; float dt = ( t1 - t0 ) / float( N ); float t = t0 + dt * titrek(); vec3 top = vec3( 0.0 ); float gec = 1.0; vec3 mer = ( uMn + uMx ) * 0.5, yar = ( uMx - uMn ) * 0.5; 
          for ( int i = 0; i < N; i ++ ) { vec3 p = ro + rd * t; t += dt; vec3 q = ( p - mer ) / yar; float in1 = abs( dot( q, uEks ) ); float uzun = max( abs( q.x ) * ( 1.0 - uEks.x ), abs( q.z ) * ( 1.0 - uEks.z ) ); float ust = smoothstep( 1.0, 0.45, q.y );
            #if TUR == 2
              float g = textureLod( tG, vec2( dot( p.xz, vec2( 1.0 ) ) * 0.35, p.y * 0.05 + z * 0.22 ), 1.0 ).r * 0.7 + textureLod( tG, vec2( dot( p.xz, vec2( 1.0 ) ) * 0.9, p.y * 0.11 + z * 0.4 ), 1.0 ).a * 0.4; float zarf = smoothstep( 0.5, 0.1, in1 ); float yog = zarf * smoothstep( 0.35, 0.75, g ) * 1.6;
            #else
              float g = gur( p, z * ( TUR == 1 ? 2.4 : 1.0 ) );
              #if TUR == 1
                float ken = 1.0 - smoothstep( 0.97, 1.0, uzun );
              #else
                float ken = smoothstep( 1.0, uKen, uzun + ( 0.5 - g ) * 0.22 * step( uKen, 0.9 ) );
              #endif
              float ust2 = smoothstep( 0.92, -0.1, q.y + ( 0.5 - g ) * 0.9 + uzun * uzun * ( uKen < 0.9 ? 0.5 : 0.0 ) ); float zarf = smoothstep( 1.0, 0.1, in1 ) * ken; float yog = zarf * mix( ust2, ust, float( TUR == 1 ) ) * smoothstep( 0.30, 0.62, g + ( 0.5 - in1 ) * 0.22 ) * 2.6;
            #endif
            yog *= uGor * smoothstep( 0.3, 2.6, t ); float es = uAc * 1.35; yog *= smoothstep( es - 0.35, es, g + ( 1.0 - uAc ) * 0.4 ); if ( yog < 0.002 ) continue;
            float yuk = clamp( q.y * 0.5 + 0.5, 0.0, 1.0 ); vec3 re = mix( uR1 * ( 0.12 + 0.5 * yuk ), uR2 * 0.42, smoothstep( 0.45, 0.85, g ) * ( 0.35 + 0.65 * yuk ) );
            #if TUR == 1
              re = uR1 * 0.6 + uR2 * pow( smoothstep( 0.5, 0.78, g ), 3.0 ) * 1.6;
            #elif TUR == 2
              re = mix( uR1 * 0.8, uR2 * 0.9, smoothstep( 0.55, 0.9, g ) );
            #endif
            vec3 lv = p - uFp; float ld = length( lv ); re += vec3( 1.0, 0.78, 0.46 ) * uFg * smoothstep( 0.90, 0.99, dot( lv / ld, uFy ) ) * 7.0 / ( 1.0 + ld * ld * 0.10 );
            re += vec3( 0.7, 1.1, 1.4 ) * uSek * smoothstep( 0.4, 0.8, g ); re += sfG[4].rgb * 0.5; float al = 1.0 - exp( -yog * dt * 1.55 ); top += re * al * gec; gec *= 1.0 - al; if ( gec < 0.02 ) break; }
          float d = length( vW - ro ); float s = sfSisMiktar( rd, min( d, t1 ) ) * 0.7; float A = 1.0 - gec; gl_FragColor = vec4( mix( top, fogColor * A, s ), A ); }` });
    const o = (this.o = new THREE.Mesh(birimKutu, m)); o.position.set((mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2); o.scale.set(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]); o.renderOrder = 9600; motor.sahne.add(o);
  }
  ac(x) { this.u.uAc.value = x; this.o.visible = x < 0.99; }
  // kamera ile oyuncu perdenin iki yanındaysa perde aradan çekilir
  bak(dt, kam, p) { const e = this.u.uEks.value.x > 0.5 ? 0 : 2, m = e ? (this.u.uMn.value.z + this.u.uMx.value.z) / 2 : (this.u.uMn.value.x + this.u.uMx.value.x) / 2, a = (e ? kam.z : kam.x) - m, b = p[e] - m; const h = a * b < 0 && Math.abs(b) < 7 ? 0.05 : 1; this.u.uGor.value += (h - this.u.uGor.value) * Math.min(1, dt * 9); }
  kapat() { this.o.removeFromParent(); this.o.material.dispose(); }
}

// ---- Işık köprüsü: dağınık ışık kırıntıları yerlerine oturup kristal döşemeye dönüşür ----
export class Kopru {
  constructor(motor, k, { basamak = false } = {}) {
    this.m = motor; const en = k[3] - k[0], boy = k[5] - k[2], xe = en > boy, L = xe ? en : boy, W = xe ? boy : en, r = 0.3, ds = r * 1.56, dw = r * 1.75, rs = tohumlu(Math.round(k[0] * 7 + k[2] * 13) + 99), y = k[4]; const P = [];
    const ns = Math.max(1, Math.round((L - r) / ds)), nw = Math.max(1, Math.round((W - r * 0.6) / dw)); for (let i = 0; i <= ns; i++) for (let j = 0; j <= nw; j++) { let u = r * 0.8 + (i / Math.max(1, ns)) * (L - r * 1.6), w = -W / 2 + r * 0.75 + ((j + (i % 2) * 0.5) / Math.max(1, nw + 0.5)) * (W - r * 1.5); P.push([u, w, 0, 0.98 + rs() * 0.12, 1]); }
    const alt = Math.round((L * W) / (basamak ? 0.3 : 0.7)); for (let i = 0; i < alt; i++) P.push([rs() * L, (rs() - 0.5) * W * 0.85, -0.16 - rs() * 0.12, 0.35 + rs() * 0.5, 2.2 + rs() * 3.5]);
    const g = (this.g = new THREE.InstancedBufferGeometry()); const b = new THREE.CylinderGeometry(r, r * 0.9, 0.2, 6, 1).toNonIndexed(); b.computeVertexNormals(); g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); const n = P.length, A = new Float32Array(n * 4), B = new Float32Array(n * 4);
    P.forEach(([u, w, dy, o, h], i) => { const x = xe ? k[0] + u : (k[0] + k[3]) / 2 + w, z = xe ? (k[2] + k[5]) / 2 + w : k[5] - u; A.set([x, y - 0.1 + dy - (h > 1 ? h * 0.09 : 0), z, o], i * 4); B.set([h, u / L, rs(), h > 1 ? 1 : 0], i * 4); }); g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = n;
    const u = (this.u = { ...ortak(motor), uDolu: { value: 0 }, uKati: { value: 0 }, uHay: { value: 1 } });
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: true, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 aA, aB; uniform float uDolu, uKati; uniform vec4 sfG[5]; varying vec3 vN, vW; varying float vQ, vS, vA; varying vec2 vR; 
        void main() { vR = vec2( length( position.xz ) / 0.3, aB.y ); float z = sfG[2].w; float o = aB.y * 0.62 + aB.z * 0.12; float q = smoothstep( o, o + 0.26, uDolu ); float e = 1.0 - q; vec3 p = position * vec3( aA.w, aB.x, aA.w ); if ( aB.w > 0.5 ) { p.xz *= mix( 0.15, 1.0, step( 0.0, position.y ) ); }
          float a = e * ( 4.0 + aB.z * 5.0 ) + ( aB.w > 0.5 ? aB.z * 6.28 : 0.0 ); float c = cos( a ), s = sin( a ); mat3 my = mat3( c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c ); float ax = e * ( aB.z - 0.5 ) * 5.0; float cx = cos( ax ), sx = sin( ax ); mat3 mx = mat3( 1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx ); mat3 M = my * mx;
          float olc = mix( 0.12, 1.0, q ) * ( 1.0 + 0.35 * q * e * 4.0 ); p = M * p * olc; vec3 sac = vec3( sin( aB.z * 91.0 ), cos( aB.z * 57.0 ) * 0.7 + 0.25, sin( aB.z * 23.0 ) ) * vec3( 1.5, 1.6, 1.5 ); vec3 yer = aA.xyz + sac * e * e + vec3( sin( z * 0.7 + aB.z * 30.0 ), sin( z * 0.9 + aB.z * 50.0 ), cos( z * 0.6 + aB.z * 40.0 ) ) * 0.12 * e;
          yer.y += sin( z * 1.6 + aB.y * 9.0 ) * 0.012 * q; vec3 w = yer + p; vN = M * normalize( normal ); vW = w; vQ = q; vS = aB.z; vA = aB.w; gl_Position = projectionMatrix * viewMatrix * vec4( w, 1.0 ); }`,
      fragmentShader: `varying vec3 vN, vW; varying float vQ, vS, vA; varying vec2 vR; uniform float uDolu, uKati, uHay; uniform sampler2D tG; uniform vec3 fogColor; ${SIS_GLSL}
        void main() { float z = sfG[2].w; vec3 v = vW - cameraPosition; float d = length( v ); v /= d; vec3 n = normalize( vN ); if ( !gl_FrontFacing ) n = -n; float f = pow( clamp( 1.0 - abs( dot( n, v ) ), 0.0, 1.0 ), 2.0 ); vec3 rf = refract( v, n, 0.66 );
          float ic = texture2D( tG, vW.xz * 0.21 + rf.xz * 0.42 + vS * 3.1 + rf.y * 0.2 ).r, dm = 1.0 - abs( 2.0 * texture2D( tG, vW.xz * 0.34 - rf.zx * 0.5 + vS ).a - 1.0 ); float dam = smoothstep( 0.86, 0.99, dm ); // iç damarlar
          float ken = vA > 0.5 ? 0.35 : smoothstep( 0.62, 0.98, vR.x ); vec3 koyu = vec3( 0.34, 0.105, 0.018 ), ort = vec3( 0.95, 0.44, 0.10 ), acik = vec3( 1.0, 0.80, 0.46 ); vec3 c = mix( koyu, ort, smoothstep( 0.25, 0.8, ic ) * 0.8 + 0.12 ); c += acik * ( ken * 0.75 + dam * 0.55 + f * 0.6 ) * ( 0.55 + 0.45 * uKati ); 
          float dal = exp( -pow( ( fract( vR.y * 0.8 - z * 0.22 ) - 0.5 ) * 6.0, 2.0 ) ); c += acik * dal * 0.35 * uKati * ( 0.4 + ken ); float kir = pow( texture2D( tG, vW.xz * 2.1 + v.xz * 1.6 + z * 0.015 ).b, 24.0 ) * 3.0; c += vec3( 1.0, 0.92, 0.74 ) * kir * vQ;
          float son = uDolu < 0.35 ? 0.4 + 0.6 * step( 0.32, fract( sin( floor( z * 14.0 ) + vS * 7.0 ) * 43.7 ) ) : 1.0; if ( uDolu > 0.0 ) c *= son; c *= 0.52 + 0.16 * uKati;
          float al = mix( uHay * 0.65, mix( 0.6, 0.9, uKati ) + 0.1 * ken, vQ ); if ( vQ < 0.02 ) c = vec3( 1.0, 0.72, 0.36 ) * ( 0.55 + 0.45 * sin( z * 1.7 + vS * 20.0 ) ) * uHay * 1.4; al *= vA > 0.5 ? 0.85 : 1.0; float s = sfSisMiktar( v, d ); gl_FragColor = vec4( mix( c, fogColor, s * 0.8 ), al ); }` });
    const o = (this.o = new THREE.Mesh(g, m)); o.frustumCulled = false; o.renderOrder = 30; o.castShadow = false; motor.sahne.add(o); const c = (this.c = [(k[0] + k[3]) / 2, k[4] + 0.6, (k[2] + k[5]) / 2]); this.isik = motor.isik({ p: c, renk: 0xffc070, guc: 0, menzil: 5 + L * 0.8, oncelik: 1.4 });
    // Boşken de görünen, noktalı ince çerçeve
    const hg = new THREE.PlaneGeometry(en, boy).rotateX(-Math.PI / 2); this.hm = new THREE.ShaderMaterial({ uniforms: { uB: { value: new THREE.Vector2(en, boy) }, uD: u.uDolu, uH: u.uHay, sfG: u.sfG }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: `varying vec2 vU; uniform vec2 uB; uniform float uD, uH; uniform vec4 sfG[5]; void main() { float z = sfG[2].w; vec2 p = vU * uB, k = min( p, uB - p ); float e = min( k.x, k.y ); float iz = k.x < k.y ? p.y : p.x; float c = smoothstep( 0.05, 0.02, abs( e - 0.05 ) ) * step( 0.45, fract( iz * 1.6 - z * 0.5 ) ); float ic = 0.05 * smoothstep( 0.0, 0.6, e ) * ( 0.6 + 0.4 * sin( z * 1.8 + iz ) ); gl_FragColor = vec4( vec3( 1.0, 0.70, 0.34 ) * ( c * 0.9 + ic ) * uH * ( 1.0 - uD ), 1.0 ); }` }); this.h = new THREE.Mesh(hg, this.hm); this.h.position.set(c[0], y + 0.01, c[2]); this.h.renderOrder = 29; motor.sahne.add(this.h);
  }
  guncelle(dt, dolu, kati, kapali) { const u = this.u, y = (x, h, s) => x + (h - x) * (1 - Math.exp(-s * dt)); u.uDolu.value = y(u.uDolu.value, dolu, 14); if (Math.abs(u.uDolu.value - dolu) < 0.004) u.uDolu.value = dolu; u.uKati.value = y(u.uKati.value, kati ? 1 : 0, 9); u.uHay.value = y(u.uHay.value, kapali ? 0 : 1, 3); this.o.visible = this.h.visible = u.uHay.value > 0.01 || dolu > 0; this.isik.guc = u.uDolu.value * (0.7 + 0.9 * u.uKati.value); }
  kapat() { this.o.removeFromParent(); this.h.removeFromParent(); this.g.dispose(); this.h.geometry.dispose(); this.o.material.dispose(); this.hm.dispose(); this.isik.kapat(); }
}

// ---- Su kütlesi boyası (dalga duvarı, dev, sel ortak kullanır) ----
const SU_BOYA = /* glsl */`uniform sampler2D tG; uniform vec3 fogColor, uUfuk, uDer, uSig; uniform vec4 uKalp; ${SIS_GLSL}
  vec3 suN( vec3 n, vec2 q, float z, float g ) { float e = 0.02; vec2 a = q * 0.31 + vec2( 0.0, z * 0.05 ), b = q * vec2( 1.1, 0.35 ) + vec2( z * 0.02, z * 0.11 ); float h = texture2D( tG, a ).r + 0.6 * texture2D( tG, b ).a; float hx = texture2D( tG, a + vec2( e, 0.0 ) ).r + 0.6 * texture2D( tG, b + vec2( e, 0.0 ) ).a, hy = texture2D( tG, a + vec2( 0.0, e ) ).r + 0.6 * texture2D( tG, b + vec2( 0.0, e ) ).a; vec3 t = normalize( cross( abs( n.y ) > 0.95 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 ), n ) ), s = cross( n, t ); return normalize( n - ( t * ( hx - h ) + s * ( hy - h ) ) * g ); }
  vec3 suBoya( vec3 P, vec3 n, vec2 q, float kop, float ince, float z ) { vec3 v = normalize( P - cameraPosition ); n = suN( n, q, z, 5.0 ); if ( dot( n, v ) > 0.0 ) n = normalize( n - v * dot( n, v ) * 1.05 ); float f = 0.03 + 0.97 * pow( clamp( 1.0 - max( dot( n, -v ), 0.0 ), 0.0, 1.0 ), 5.0 ); vec3 r = reflect( v, n );
    vec3 gk = mix( uUfuk, uUfuk * 0.35, clamp( r.y, 0.0, 1.0 ) ) * 1.2 + sfG[4].rgb * ( 0.5 + 0.9 * max( r.y, 0.0 ) ); vec3 c = mix( uDer, uSig, clamp( ince, 0.0, 1.0 ) ); c += uSig * pow( max( dot( v, sfG[2].xyz ), 0.0 ), 3.0 ) * ince * 0.9; c = mix( c, gk, f * 0.85 ); c += vec3( 0.75, 0.86, 1.0 ) * pow( max( dot( r, sfG[2].xyz ), 0.0 ), 60.0 ) * 0.7;
    float a = texture2D( tG, q * vec2( 0.55, 0.13 ) + vec2( 0.0, z * 0.10 ) ).r, b = texture2D( tG, q * vec2( 1.7, 0.42 ) + vec2( 0.1, z * 0.23 ) ).a, g = texture2D( tG, q * 0.8 + vec2( 0.0, z * 0.16 ) ).g; float iz = smoothstep( 0.60, 1.0, a * 0.6 + b * 0.5 + ( 1.0 - g ) * 0.25 + kop * 0.55 - 0.22 ); c = mix( c, uUfuk * 1.7 + vec3( 0.13, 0.16, 0.17 ) + sfG[4].rgb * 0.7, iz * 0.85 );
    float kd = length( P - uKalp.xyz ); c += vec3( 0.35, 1.0, 1.15 ) * uKalp.w * ( 1.4 / ( 1.0 + kd * kd * 0.12 ) ) * ( 0.35 + 0.65 * a ); return c; }
  vec3 suSis( vec3 c, vec3 P, float en ) { vec3 v = P - cameraPosition; float d = length( v ); v /= d; return mix( c, sfSisRenk( v, fogColor ), min( sfSisMiktar( v, d ), en ) ); }`;
const suUni = (m, o = {}) => ({ ...ortak(m), uUfuk: { value: R(o.ufuk ?? 0x2f4658) }, uDer: { value: R(o.derin ?? 0x04121a) }, uSig: { value: R(o.sig ?? 0x1f6a74) }, uKalp: { value: new THREE.Vector4(0, 0, 0, 0) } });

// Dev dalga / arkadan gelen duvar / balkonu süpüren alçak dalga. kivrim: 0 tümsek .. 1 kıvrılan duvar
export class SuDuvari {
  constructor(motor, { en = 160, H = 5, L = 9, kivrim = 0.3, renkler, uc = 0.12 } = {}) {
    this.m = motor; this.H = H; this.L = L; const nx = Math.min(180, Math.max(24, Math.round(en / 0.9))), nv = 34; const g = (this.g = new THREE.PlaneGeometry(1, 1, nx, nv)); const u = (this.u = { ...suUni(motor, renkler), uB: { value: new THREE.Vector4(en, H, L, kivrim) }, uZ: { value: 0 }, uY: { value: 0 }, uX: { value: 0 }, uG: { value: 1 }, uUc: { value: uc }, uSisE: { value: 0.75 } });
    const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, transparent: true,
      vertexShader: `uniform vec4 uB, sfG[5]; uniform float uZ, uY, uX, uG, uUc; uniform sampler2D tG; varying vec3 vW, vN; varying float vT, vK; varying vec2 vQ;
        vec3 yer( float s, float v ) { float z = sfG[2].w; float x = ( s - 0.5 ) * uB.x; float gu = textureLod( tG, vec2( x * 0.011, z * 0.006 ), 0.0 ).r, gu2 = textureLod( tG, vec2( x * 0.043 + 0.3, z * 0.02 ), 0.0 ).a; float uc = smoothstep( 0.0, uUc, s ) * smoothstep( 0.0, uUc, 1.0 - s ); float H = uB.y * ( 0.72 + 0.4 * gu + 0.16 * gu2 ) * uc * uG;
          float t = v * 2.0 - 1.0; float yk = t < 0.0 ? pow( 1.0 + t, mix( 1.5, 2.3, uB.w ) ) : pow( 0.5 + 0.5 * cos( t * 3.14159 ), 0.9 ); float zz = t < 0.0 ? mix( uB.z, 0.0, pow( 1.0 + t, mix( 1.0, 0.55, uB.w ) ) ) : -t * uB.z * 1.35; float kv = uB.w * smoothstep( -0.22, 0.0, t ) * smoothstep( 0.35, 0.0, t ); zz += kv * H * 0.42; yk -= kv * kv * 0.10 * smoothstep( -0.05, -0.14, t );
          return vec3( uX + x, uY - 0.55 + yk * ( H + 0.55 ) + ( gu2 - 0.5 ) * 0.5 * uB.y * 0.12, uZ + zz + ( gu - 0.5 ) * uB.z * 0.9 ); }
        void main() { vec3 p = yer( uv.x, uv.y ), px = yer( uv.x + 0.006, uv.y ), pv = yer( uv.x, min( uv.y + 0.012, 1.0 ) ); if ( uv.y > 0.985 ) pv = p + ( p - yer( uv.x, uv.y - 0.012 ) ); vec3 n = cross( pv - p, px - p ); vN = normalize( n ) * ( n.y < 0.0 && uv.y > 0.62 ? -1.0 : 1.0 ); vW = p; vT = uv.y * 2.0 - 1.0; vK = ( p.y - uY ) / max( uB.y, 0.1 ); vQ = vec2( p.x * 0.35, uv.y * ( uB.y + uB.z ) * 0.9 ); gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 ); }`,
      fragmentShader: `varying vec3 vW, vN; varying float vT, vK; varying vec2 vQ; uniform float uSisE, uG; ${SU_BOYA}
        void main() { float z = sfG[2].w; float tepe = smoothstep( 0.62, 1.0, vK ); vec3 n = normalize( vN ); if ( dot( n, vW - cameraPosition ) > 0.0 ) n = -n; vec3 c = suBoya( vW, n, vQ, tepe * 1.1 + smoothstep( 0.12, 0.0, vK ) * 0.8, smoothstep( 0.35, 1.0, vK ) * 0.85, z ); float al = smoothstep( 0.0, 0.10, vK ) * smoothstep( 0.0, 0.05, uG ); gl_FragColor = vec4( suSis( c, vW, uSisE ), al ); }` });
    const o = (this.o = new THREE.Mesh(g, m)); o.frustumCulled = false; o.renderOrder = -900; motor.sahne.add(o);
  }
  // teknenin/oyuncunun bindiği yükseklik (yaklaşık; gölgelendiriciyle aynı kesit)
  yuk(z) { const d = z - this.u.uZ.value, L = this.L; const t = d > 0 ? -d / L : -d / (L * 1.35); if (t < -1 || t > 1) return 0; const k = this.u.uB.value.w; return (t < 0 ? Math.pow(1 + t, 1.5 + 0.8 * k) : Math.pow(0.5 + 0.5 * Math.cos(t * Math.PI), 0.9)) * this.H * 0.9 * this.u.uG.value; }
  kapat() { this.o.removeFromParent(); this.g.dispose(); this.o.material.dispose(); }
}

// Dalga devi: denizden eğilen kukuletalı su gövdesi. Kalbi kukuletanın içinde.
export class Dev {
  constructor(motor) {
    this.m = motor; const K = (this.kok = new THREE.Group()); motor.sahne.add(K); const u = (this.u = { ...suUni(motor, { sig: 0x1b5562, derin: 0x04111b, ufuk: 0x3a566a }), uA: { value: new THREE.Vector3(0, -8, -40) }, uBz: { value: new THREE.Vector3(0, 30, -44) }, uC: { value: new THREE.Vector3(0, 26, -22) }, uOl: { value: 0 }, uG: { value: 0 }, uOfke: { value: 0 } });
    const govV = `uniform vec3 uA, uBz, uC; uniform float uOl, uG, uOfke; uniform vec4 sfG[5]; uniform sampler2D tG; varying vec3 vW, vN; varying float vS, vYz; varying vec2 vQ;
      vec3 be( float s ) { return mix( mix( uA, uBz, s ), mix( uBz, uC, s ), s ); }
      float ya( float s ) { float r = mix( 20.0, 7.4, smoothstep( 0.0, 0.42, s ) ); r = mix( r, 8.6, smoothstep( 0.52, 0.66, s ) ); r = mix( r, 4.9, smoothstep( 0.68, 0.80, s ) ); r *= sqrt( max( 0.0, 1.0 - pow( smoothstep( 0.84, 1.0, s ), 2.2 ) ) ); return r; }
      vec3 yer( float s, float a, out float yz ) { float z = sfG[2].w; vec3 p = be( s ), t = normalize( be( min( s + 0.01, 1.0 ) ) - be( max( s - 0.01, 0.0 ) ) ); vec3 x = vec3( 1.0, 0.0, 0.0 ), y = normalize( cross( t, x ) ); vec3 yon = x * cos( a ) + y * sin( a ); 
        float n = textureLod( tG, vec2( a * 0.318 , s * 0.9 - z * 0.045 ), 0.0 ).r + 0.5 * textureLod( tG, vec2( a * 0.955 + 0.2, s * 2.3 - z * 0.11 ), 0.0 ).a; float us = smoothstep( 0.80, 0.98, s ); n = mix( n, 0.55 + 0.55 * textureLod( tG, vec2( cos( a ), sin( a ) ) * ( 1.02 - s ) * 1.6 + vec2( 0.0, z * 0.03 ), 0.0 ).r, us ); float r = ya( s ); float dir = -sin( a ); yz = smoothstep( 0.80, 0.86, s ) * smoothstep( 0.985, 0.94, s ) * smoothstep( 0.55, 0.88, dir );
        r *= 0.80 + 0.34 * n; r += pow( abs( cos( a ) ), 3.0 ) * 2.6 * smoothstep( 0.5, 0.64, s ) * smoothstep( 0.76, 0.66, s ); r *= 1.0 - 0.80 * yz; r += uOfke * 0.5 * sin( s * 30.0 - z * 6.0 ) * ( 1.0 - s );
        p += yon * r; p.y = mix( p.y, -7.0 + n * 3.0, uOl * smoothstep( 0.0, 0.4, uOl * 1.4 - ( 1.0 - s ) * 0.4 ) ); p += yon * uOl * 6.0 * n; p.y = mix( -12.0, p.y, smoothstep( 0.0, 1.0, uG * 1.6 - s * 0.6 ) ); return p; }
      `;
    const m = (this.mat = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, transparent: true,
      vertexShader: govV + `void main() { float a = uv.x * 6.283185, s = uv.y, yz, k; vec3 p = yer( s, a, yz ), pa = yer( s, a + 0.05, k ), ps = yer( min( s + 0.012, 1.0 ), a, k ); vN = normalize( cross( pa - p, ps - p ) + 1e-6 ); vW = p; vS = s; vYz = yz; vQ = mix( vec2( sin( a ) * 7.0 + cos( a * 2.0 ) * 2.0 + p.x * 0.10, p.y * 0.55 + s * 9.0 ), vec2( p.x * 0.62 + p.z * 0.2, p.y * 0.42 - p.z * 0.35 ), smoothstep( 0.62, 0.80, s ) ); gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 ); }`,
      fragmentShader: `varying vec3 vW, vN; varying float vS, vYz; varying vec2 vQ; uniform float uOl, uG; ${SU_BOYA}
        void main() { float z = sfG[2].w; vec3 n = normalize( vN ); if ( dot( n, vW - cameraPosition ) > 0.0 ) n = -n; float ky = 1.0 - abs( dot( n, normalize( vW - cameraPosition ) ) ); vec3 c = suBoya( vW, n, vQ, smoothstep( 0.80, 0.97, vS ) * 0.22 + smoothstep( 0.10, 0.0, vS ) + ky * ky * 0.62 - 0.16, 0.06 + 0.75 * ky * ky, z ); c *= 0.55 + 0.7 * ky; c *= 1.0 - 0.93 * vYz; float kup = smoothstep( 0.02, 0.35, vYz ) * smoothstep( 0.75, 0.35, vYz ) * step( 0.7, vS ); c += ( uUfuk * 1.5 + 0.12 ) * kup * smoothstep( 0.35, 0.7, texture2D( tG, vQ * vec2( 0.9, 0.3 ) + vec2( 0.0, z * 0.3 ) ).a ); c += vec3( 0.16, 0.7, 0.85 ) * uKalp.w * vYz * 0.13; float er = texture2D( tG, vQ * vec2( 0.13, 0.06 ) + z * 0.05 ).r; if ( er < uOl * 1.05 - 0.05 ) discard; gl_FragColor = vec4( suSis( c, vW, 0.62 ), smoothstep( -5.5, -2.5, vW.y ) ); }` }));
    this.gg = new THREE.PlaneGeometry(1, 1, 96, 110); this.gov = new THREE.Mesh(this.gg, m); this.gov.frustumCulled = false; this.gov.renderOrder = -890; K.add(this.gov);
    // kollar
    this.kol = [-1, 1].map((yan) => { const ku = { ...u, uP0: { value: new THREE.Vector3() }, uP1: { value: new THREE.Vector3() }, uP2: { value: new THREE.Vector3() }, uYan: { value: yan } };
      const km = new THREE.ShaderMaterial({ uniforms: ku, side: THREE.DoubleSide, transparent: true, vertexShader: `uniform vec3 uP0, uP1, uP2; uniform float uG, uOl; uniform vec4 sfG[5]; uniform sampler2D tG; varying vec3 vW, vN; varying float vS; varying vec2 vQ; vec3 be( float s ) { return mix( mix( uP0, uP1, s ), mix( uP1, uP2, s ), s ); }
          vec3 yer( float s, float a ) { float z = sfG[2].w; vec3 p = be( s ), t = normalize( be( min( s + 0.02, 1.0 ) ) - be( max( s - 0.02, 0.0 ) ) ); vec3 x = normalize( cross( t, vec3( 0.0, 0.0, 1.0 ) ) + 1e-4 ), y = cross( t, x ); float n = textureLod( tG, vec2( a * 0.318, s * 0.7 - z * 0.09 ), 0.0 ).r; float r = mix( 3.6, 1.15, smoothstep( 0.0, 0.75, s ) ) + 0.75 * smoothstep( 0.76, 0.9, s ); r *= sqrt( max( 0.0, 1.0 - pow( smoothstep( 0.86, 1.0, s ), 1.6 ) ) ); r *= 0.55 + 0.9 * n; float par = 0.0; vec3 q = p + ( x * cos( a ) + y * sin( a ) ) * r * ( 1.0 + par ); q.y = mix( q.y, -8.0, uOl ); q.y = mix( -14.0, q.y, uG ); return q; }
          void main() { float a = uv.x * 6.283185, s = uv.y; vec3 p = yer( s, a ), pa = yer( s, a + 0.08 ), ps = yer( min( s + 0.02, 1.0 ), a ); vN = normalize( cross( pa - p, ps - p ) + 1e-6 ); vW = p; vS = s; vQ = vec2( sin( a ) * 3.0 + p.x * 0.12, s * 14.0 + p.y * 0.1 ); gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 ); }`,
        fragmentShader: `varying vec3 vW, vN; varying float vS; varying vec2 vQ; uniform float uOl; ${SU_BOYA} void main() { float z = sfG[2].w; vec3 n = normalize( vN ); if ( dot( n, vW - cameraPosition ) > 0.0 ) n = -n; float ky = 1.0 - abs( dot( n, normalize( vW - cameraPosition ) ) ); vec3 c = suBoya( vW, n, vQ, smoothstep( 0.62, 0.95, vS ) * 0.85 + ky * ky * 0.6 - 0.14, 0.08 + 0.75 * ky * ky, z ); c *= 0.6 + 0.65 * ky + 0.5 * smoothstep( 0.7, 1.0, vS ); float dk = texture2D( tG, vQ * vec2( 0.4, 0.22 ) + vec2( 0.0, z * 0.2 ) ).r; if ( dk < smoothstep( 0.72, 1.02, vS ) * 0.62 ) discard; gl_FragColor = vec4( suSis( c, vW, 0.62 ), ( 1.0 - uOl ) * smoothstep( -5.5, -2.5, vW.y ) ); }` });
      const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 24, 44), km); o.frustumCulled = false; o.renderOrder = -889; K.add(o); return { o, ku, yan }; });
    // kalp + kabuk parçaları
    this.kalp = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 1), new THREE.ShaderMaterial({ uniforms: { uG: { value: 1 }, uY: { value: 0 }, sfG: { value: SG } }, vertexShader: 'varying vec3 vN, vV; uniform float uG; uniform vec4 sfG[5]; void main() { vec3 p = position * ( 1.0 + 0.10 * pow( abs( sin( sfG[2].w * 2.2 ) ), 6.0 ) ); vec4 mv = modelViewMatrix * vec4( p, 1.0 ); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }', fragmentShader: 'varying vec3 vN, vV; uniform float uG, uY; void main() { float f = clamp( 1.0 - abs( dot( normalize( vN ), normalize( vV ) ) ), 0.0, 1.0 ); vec3 c = mix( vec3( 0.55, 2.6, 3.2 ), vec3( 2.6, 1.15, 0.34 ), uY ); gl_FragColor = vec4( c * ( 0.55 + 1.3 * f ) * uG, 1.0 ); }' })); K.add(this.kalp);
    this.kabukG = new THREE.Group(); const kg = new THREE.IcosahedronGeometry(1, 0), kmt = (this.kmt = new THREE.MeshStandardMaterial({ color: 0x16242c, roughness: 0.25, metalness: 0.2, emissive: 0x1c7a88, emissiveIntensity: 0.35, flatShading: true })); this.kabuk = []; for (let i = 0; i < 9; i++) { const o = new THREE.Mesh(kg, kmt); const y = Math.floor(i / 3); o.userData = { k: y, a: (i % 3) * 2.094 + y * 1.05, e: (y - 1) * 0.75, g: 0 }; o.scale.set(1.0, 0.75, 0.4); this.kabukG.add(o); this.kabuk.push(o); } this.kg = kg; K.add(this.kabukG);
    this.isik = motor.isik({ p: [0, 0, 0], renk: 0x6fe8ff, guc: 0, menzil: 22, oncelik: 3 }); this.H = new THREE.Vector3(0, 24, -19); this._v = new THREE.Vector3(); this.ac = 0; this.gel = 0; this.ol = 0; this.hiz = new THREE.Vector3();
  }
  // d: { kalp, acik, kabuk, yanan, durum }, t: durum süresi
  guncelle(dt, d, t, olu) {
    const u = this.u, z = this.m.zaman, H = this.H, h = this._v.set(...d.kalp); if (!d.acik) h.x += Math.sin(z * 0.35) * 5, (h.y += Math.sin(z * 0.6) * 0.8); if (d.durum === 'selUyari') { h.y += 7 * Math.min(1, t / 2.5); h.z -= 9 * Math.min(1, t / 3); } if (d.durum === 'sel') { h.y -= 2; h.z += 3; }
    const k = 1 - Math.exp(-2.6 * dt); H.lerp(h, k); this.gel = Math.min(1, this.gel + dt / 3.2); u.uG.value = this.gel * this.gel * (3 - 2 * this.gel); this.ac += ((d.acik ? 1 : 0) - this.ac) * k; this.ol = olu ? Math.min(1, this.ol + dt / 3.4) : 0; u.uOl.value = this.ol; u.uOfke.value += ((d.durum === 'selUyari' ? 1 : 0) - u.uOfke.value) * k;
    u.uC.value.set(H.x, H.y + 3.4, H.z - 2.4); u.uBz.value.set(H.x * 0.4, 30 + 4 * (1 - this.ac), -42 + 5 * this.ac); u.uA.value.set(H.x * 0.15, -9, -38); const kg = (d.acik ? 1 : 0.32) * (1 - this.ol); u.uKalp.value.set(H.x, H.y, H.z, kg * (d.yanan ? 1.5 : 1));
    for (const c of this.kol) { const s = c.yan, sl = Math.sin(z * 0.7 + s) * 1.6; const o = c.ku; o.uP0.value.set(H.x * 0.5 + s * 7.5, 21 + this.ac * -1, -33 + 3 * this.ac); o.uP2.value.lerpVectors(this._v.set(s * 15 + H.x * 0.4, 21 + sl + 6 * u.uOfke.value, -20), new THREE.Vector3(s * 6.6, 18.9, -11.4), this.ac); o.uP1.value.set(s * 17, 27 + sl * 0.5, -27); }
    this.kalp.position.copy(H); this.kalp.rotation.y = z * 0.5; const ku = this.kalp.material.uniforms; ku.uY.value += ((d.yanan ? 1 : 0) - ku.uY.value) * Math.min(1, dt * 8); ku.uG.value = (d.acik ? 1 : 0.35) * (1 - this.ol); this.kalp.scale.setScalar(d.yanan ? 1.05 + Math.random() * 0.14 : 1);
    this.kabukG.position.copy(H); for (const o of this.kabuk) { const q = o.userData, var1 = q.k < d.kabuk; q.g += ((var1 ? 1 : 0) - q.g) * Math.min(1, dt * 6); const R0 = 1.15 + (1 - q.g) * 2.4, a = q.a + z * 0.25 * (q.k - 1 || 0.6); o.position.set(Math.cos(a) * R0 * Math.cos(q.e), Math.sin(q.e) * R0, Math.sin(a) * R0 * Math.cos(q.e)); o.lookAt(H.x + o.position.x * 9, H.y + o.position.y * 9, H.z + o.position.z * 9); o.scale.set(q.g, 0.75 * q.g, 0.35 * q.g); o.visible = q.g > 0.03 && this.ol < 0.2; }
    this.isik.p = [H.x, H.y + 0.3, H.z + 2.2]; this.isik.renk = d.yanan ? 0xffb060 : 0x6fe8ff; this.isik.guc = (d.acik ? 2.4 : 0.8) * this.gel * (1 - this.ol); this.kok.visible = this.ol < 1;
  }
  kapat() { this.kok.removeFromParent(); this.gg.dispose(); this.mat.dispose(); for (const c of this.kol) { c.o.geometry.dispose(); c.o.material.dispose(); } this.kalp.geometry.dispose(); this.kalp.material.dispose(); this.kg.dispose(); this.kmt.dispose(); this.isik.kapat(); }
}

// Balkonu basan sel: Kerem'in önünde ikiye ayrılır
export class Sel {
  constructor(motor, y, yari) {
    const u = (this.u = { ...suUni(motor, { sig: 0x2f7f88, derin: 0x0a2631, ufuk: 0x51718a }), uT: { value: 0 }, uK: { value: new THREE.Vector3() }, uS: { value: 4.5 }, uY: { value: y }, uYr: { value: yari } }); this.g = new THREE.PlaneGeometry(1, 1, 110, 110).rotateX(-Math.PI / 2);
    this.o = new THREE.Mesh(this.g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, side: THREE.DoubleSide,
      vertexShader: `uniform float uT, uS, uY, uYr; uniform vec3 uK; uniform vec4 sfG[5]; uniform sampler2D tG; varying vec3 vW, vN; varying float vH, vA; varying vec2 vQ;
        float yk( vec2 p, out float ay ) { float z = sfG[2].w; float on = -uYr - 3.0 + uT * 17.0, son = -uYr - 3.0 + ( uT - uS * 0.80 ) * 20.0; float n = textureLod( tG, vec2( p.x * 0.07, p.y * 0.05 - z * 0.42 ), 0.0 ).r, n2 = textureLod( tG, vec2( p.x * 0.21, p.y * 0.16 - z * 0.8 ), 0.0 ).a; float h = smoothstep( on, on - 4.0, p.y ) * smoothstep( son - 4.0, son + 5.0, p.y ) * ( 1.0 + 0.9 * n + 0.45 * n2 ); h += 0.8 * smoothstep( 2.6, 0.0, abs( p.y - on + 1.6 ) );
          vec2 d = p - uK.xz; float w = 0.62 + max( d.y, 0.0 ) * 0.30; ay = smoothstep( w, w + 0.75, abs( d.x ) ); float on2 = smoothstep( -1.1, -0.35, d.y ) * smoothstep( 11.0, 4.0, d.y ); h *= 1.0 - on2 * ( 1.0 - ay ); h += 0.75 * smoothstep( 1.1, 0.0, length( d + vec2( 0.0, 0.85 ) ) ) + 0.5 * on2 * smoothstep( 0.55, 0.0, abs( abs( d.x ) - w - 0.35 ) ); return h; }
        void main() { vec2 p = position.xz * vec2( uYr * 2.0 + 1.0, uYr * 2.0 + 2.0 ); float ay, k; float h = yk( p, ay ), hx = yk( p + vec2( 0.2, 0.0 ), k ), hy = yk( p + vec2( 0.0, 0.2 ), k ); vN = normalize( vec3( h - hx, 0.2, h - hy ) ); vW = vec3( p.x, uY - 0.12 + h, p.y ); vH = h; vA = ay; vQ = vec2( p.x * 0.8, p.y * 0.5 - sfG[2].w * 2.5 ); gl_Position = projectionMatrix * viewMatrix * vec4( vW, 1.0 ); }`,
      fragmentShader: `varying vec3 vW, vN; varying float vH, vA; varying vec2 vQ; ${SU_BOYA} void main() { if ( vH < 0.10 ) discard; float z = sfG[2].w; vec3 c = suBoya( vW, normalize( vN ), vQ, 0.42 + 0.4 * ( 1.0 - vN.y ), 0.55, z ); gl_FragColor = vec4( c, smoothstep( 0.10, 0.45, vH ) * 0.93 ); }` })); this.o.frustumCulled = false; this.o.renderOrder = 45; motor.sahne.add(this.o);
  }
  guncelle(t, sure, k) { this.u.uT.value = t; this.u.uS.value = sure; this.u.uK.value.set(k[0], k[1], k[2]); }
  kapat() { this.o.removeFromParent(); this.g.dispose(); this.o.material.dispose(); }
}

// Rüzgârda uçuşan şerit (atkı ucu). Basit zincir benzetimi, dünya uzayında.
export class Serit {
  constructor(motor, { n = 9, uz = 0.62, en = 0.17, renk = 0xc8302a, yansimasiz = false, golge = true } = {}) {
    this.n = n; this.a = uz / (n - 1); this.en = en; this.p = Array.from({ length: n }, () => new THREE.Vector3()); this.e = this.p.map(() => new THREE.Vector3()); this.ilk = true; const g = (this.g = new THREE.BufferGeometry()); this.P = new Float32Array(n * 6); g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute((this.N = new Float32Array(n * 6)), 3).setUsage(THREE.DynamicDrawUsage)); const I = []; for (let i = 0; i < n - 1; i++) { const q = i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } g.setIndex(I);
    this.o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: renk, roughness: 0.9, side: THREE.DoubleSide, emissive: renk, emissiveIntensity: 0.06 })); this.o.frustumCulled = false; this.o.castShadow = golge; if (yansimasiz) { this.o.renderOrder = 9500; this.o.material.transparent = true; } motor.sahne.add(this.o); this.v = new THREE.Vector3(); this.y = new THREE.Vector3(); this.f = Math.random() * 9;
  }
  guncelle(dt, bas, geri, ruz, z) { // bas: bağlantı noktası, geri: sırta doğru yön
    const { p, e, a, v, y } = this; dt = Math.min(dt, 0.033); if (this.ilk || p[0].distanceToSquared(bas) > 4) { this.ilk = false; p.forEach((q, i) => { q.copy(bas).addScaledVector(geri, i * a * 0.5); q.y -= i * a * 0.8; e[i].copy(q); }); }
    e[0].copy(p[0]); p[0].copy(bas); const g = 0.965; for (let i = 1; i < this.n; i++) { v.subVectors(p[i], e[i]).multiplyScalar(g); e[i].copy(p[i]); const s = Math.sin(z * 7 + i * 0.9 + this.f), c = Math.cos(z * 5.3 + i * 0.7 + this.f); p[i].add(v); p[i].x += (ruz[0] * (0.9 + 0.5 * s) + c * 1.1) * dt * dt * 3; p[i].z += (ruz[1] * (0.9 + 0.5 * c) + s * 1.1) * dt * dt * 3; p[i].y += (-7.5 + s * 2.2) * dt * dt; }
    for (let k = 0; k < 3; k++) for (let i = 1; i < this.n; i++) { v.subVectors(p[i], p[i - 1]); const l = v.length() || 1e-4; v.multiplyScalar((l - a) / l); if (i === 1) p[i].sub(v); else { p[i].addScaledVector(v, -0.5); p[i - 1].addScaledVector(v, 0.5); } if (i < 5) { v.subVectors(p[i], bas); const d = v.dot(geri); if (d < i * 0.02) p[i].addScaledVector(geri, i * 0.02 - d); } }
    p[0].copy(bas); const P = this.P, N = this.N; y.set(-geri.z, 0, geri.x); for (let i = 0; i < this.n; i++) { const w = this.en * (0.75 + 0.25 * (i / this.n)) * 0.5, q = i * 6; const b = Math.sin(z * 4 + i) * 0.2; P[q] = p[i].x + y.x * w; P[q + 1] = p[i].y + b * w; P[q + 2] = p[i].z + y.z * w; P[q + 3] = p[i].x - y.x * w; P[q + 4] = p[i].y - b * w; P[q + 5] = p[i].z - y.z * w; N[q] = N[q + 3] = geri.x; N[q + 1] = N[q + 4] = 0.35; N[q + 2] = N[q + 5] = geri.z; }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
  kapat() { this.o.removeFromParent(); this.g.dispose(); this.o.material.dispose(); }
}

// Yere yatık halka/daire: tehlike çemberi, güvenli alan, levha ışığı. tur: 0 dolan daire, 1 yumuşak alan, 2 genişleyen halka
const birimDuz = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); birimDuz.userData.ortak = true;
export class Yer {
  constructor(motor, p, r, { renk = 0xffc070, tur = 1, guc = 1, y = 0.05 } = {}) {
    const u = (this.u = { uR: { value: R(renk) }, uG: { value: guc }, uD: { value: 0 }, uTur: { value: tur }, tG: { value: gurultuDokusu() }, sfG: { value: SG } }); this.r = r;
    this.o = new THREE.Mesh(birimDuz, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; varying vec3 vW; void main() { vU = uv * 2.0 - 1.0; vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec2 vU; varying vec3 vW; uniform vec3 uR; uniform float uG, uD; uniform int uTur; uniform sampler2D tG; uniform vec4 sfG[5]; void main() { float r = length( vU ), z = sfG[2].w, a = atan( vU.y, vU.x ); if ( r > 1.0 ) discard; float n = texture2D( tG, vW.xz * 0.3 + z * 0.03 ).r; float c = 0.0;
        if ( uTur == 0 ) { c = smoothstep( 0.05, 0.02, abs( r - 0.95 ) ) * 1.6 + step( r, uD ) * 0.22 + smoothstep( 0.05, 0.0, abs( r - uD ) ) * 1.2 + smoothstep( 0.03, 0.01, abs( abs( vU.x ) - abs( vU.y ) ) ) * step( r, 0.45 ) * 0.4; }
        else if ( uTur == 1 ) { c = smoothstep( 0.03, 0.0, abs( r - 0.96 ) ) * ( 0.55 + 0.45 * sin( a * 24.0 + z * 1.5 ) ) * 0.8 + smoothstep( 1.0, 0.2, r ) * 0.10 * ( 0.6 + 0.8 * n ); }
        else { float w = ( r - uD ); c = exp( -w * w * 900.0 ) * 1.8 + smoothstep( -0.22, 0.0, w ) * step( w, 0.0 ) * 0.7 * n; }
        gl_FragColor = vec4( uR * c * uG, 1.0 ); }` })); this.o.renderOrder = 25; this.o.position.set(p[0], p[1] + y, p[2]); this.o.scale.set(r * 2, 1, r * 2); motor.sahne.add(this.o);
  }
  set dolu(x) { this.u.uD.value = x; } set guc(x) { this.u.uG.value = x; this.o.visible = x > 0.005; }
  kapat() { this.o.removeFromParent(); this.o.material.dispose(); }
}
export { suUni, SU_BOYA, ortak as ortakUni };
