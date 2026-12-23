// Su yüzeyi (Gerstner dalga, köpük, kırılma, derinlik, ekran yansıması) ve yağmurlu ıslak zemin.
import * as THREE from 'three';
import { yamala, ekle, dunyaVar, gurultuDokusu, G } from './genel.js';
import { SAYISAL, dalgaYukseklik, dalgaEgim } from './dalga.js';

const f = (x) => { const s = String(+x.toFixed(6)); return s.includes('.') ? s : s + '.0'; };
// Bir önceki karenin renk+derinlik kopyasında ışın yürütme. Dönen: rgb + güven.
const YANSIMA_GLSL = /* glsl */`
uniform sampler2D tOnceki; uniform mat4 uOncekiVP; uniform int uAdim; uniform float uSaat;
vec4 sfYansi( vec3 p, vec3 r, float puruz ) {
  if ( uAdim == 0 ) return vec4( 0.0 );
  float j = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  float carp = uAdim < 16 ? 1.62 : ( uAdim < 25 ? 1.36 : 1.23 ); float adim = 0.12 + 0.02 * length( p - cameraPosition ); float t = adim * ( 0.6 + 0.6 * j ), once = 0.0;
  for ( int i = 0; i < 32; i ++ ) { if ( i >= uAdim ) break;
    vec4 c = uOncekiVP * vec4( p + r * t, 1.0 ); if ( c.w < 0.05 ) return vec4( 0.0 ); vec2 u = c.xy / c.w * 0.5 + 0.5;
    if ( u.x < 0.0 || u.x > 1.0 || u.y < 0.0 || u.y > 1.0 ) return vec4( 0.0 );
    float fark = c.w - textureLod( tOnceki, u, 0.0 ).a;
    if ( fark > 0.0 && fark < ( t - once ) * 1.6 + 0.25 ) {
      float a = once, b = t; for ( int k = 0; k < 5; k ++ ) { float o = ( a + b ) * 0.5; vec4 q = uOncekiVP * vec4( p + r * o, 1.0 ); if ( q.w - textureLod( tOnceki, q.xy / q.w * 0.5 + 0.5, 0.0 ).a > 0.0 ) b = o; else a = o; }
      vec4 q = uOncekiVP * vec4( p + r * b, 1.0 ); u = q.xy / q.w * 0.5 + 0.5; vec2 k = smoothstep( vec2( 0.0 ), vec2( 0.09, 0.05 ), u ) * smoothstep( vec2( 0.0 ), vec2( 0.09, 0.05 ), 1.0 - u );
      float lod = clamp( puruz * 9.0 * ( 0.3 + b / ( b + 3.0 ) ), 0.0, 5.0 ); return vec4( min( textureLod( tOnceki, u, lod ).rgb, vec3( 14.0 ) ), k.x * k.y * smoothstep( 220.0, 120.0, b ) );
    }
    once = t; t += adim; adim *= carp; }
  return vec4( 0.0 );
}`;
const HALKA_GLSL = /* glsl */`
vec2 sfHash2( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.xx + q.yz ) * q.zy ); }
vec2 sfDamla( vec2 p, float t ) { vec2 n = vec2( 0.0 ); // yağmur damlası halkaları (normal sapması)
  for ( int k = 0; k < 2; k ++ ) { vec2 q = p * ( k == 0 ? 2.6 : 4.1 ) + float( k ) * 7.3; vec2 h = floor( q ); vec2 r = sfHash2( h ); float f = t * ( 0.9 + r.x * 0.5 ) + r.y * 5.0; r = sfHash2( h + floor( f ) * 3.7 ); f = fract( f );
    vec2 d = fract( q ) - 0.5 - ( r - 0.5 ) * 0.45; float l = length( d ), R = f * 0.42; float w = sin( ( l - R ) * 42.0 ) * smoothstep( 0.09, 0.0, abs( l - R ) ) * ( 1.0 - f ) * ( 1.0 - f ); n += d / max( l, 1e-3 ) * w; }
  return n; }`;

export function suKur(motor) {
  const saat = { value: 0 }, vp = { value: new THREE.Matrix4() }, adim = { value: 20 }, sular = new Set();
  const yansimaUni = (s) => Object.assign(s.uniforms, { tOnceki: motor._opak.tOnceki, uOncekiVP: vp, uAdim: adim, uSaat: saat });

  function su({ y = 0, boyut = 400, renk = 0x1d5a63, derinRenk = 0x03141d, dalga = 0.5, kopuk = 1, saydam = 0.35, p = null, puruz = 0.06, zaman = null } = {}) {
    const [bx, bz] = Array.isArray(boyut) ? boyut : [boyut, boyut], buyuk = Math.max(bx, bz) >= 180; const n = buyuk ? 200 : Math.min(120, Math.max(2, Math.ceil(Math.max(bx, bz) / 0.5)));
    const g = new THREE.PlaneGeometry(1, 1, n, n).rotateX(-Math.PI / 2), a = g.attributes.position; // büyük denizde aralık merkezden dışa açılır
    for (let i = 0; i < a.count; i++) { let u = a.getX(i) * 2, w = a.getZ(i) * 2; if (buyuk) { u = Math.sign(u) * Math.pow(Math.abs(u), 2.6); w = Math.sign(w) * Math.pow(Math.abs(w), 2.6); } a.setXYZ(i, (u * bx) / 2, 0, (w * bz) / 2); }
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: puruz, metalness: 0, transparent: true });
    const u = { uDalga: { value: dalga }, uKopuk: { value: kopuk }, uSig: { value: new THREE.Color(renk) }, uDerin: { value: new THREE.Color(derinRenk) }, uSaydam: { value: saydam }, uSuT: { value: 0 }, tNor: { value: suNormali() } };
    m.defines = { ...m.defines, SF_KURU: '' };
    yamala(m, buyuk ? 'su-b' : 'su', (s) => {
      dunyaVar(s); yansimaUni(s); Object.assign(s.uniforms, u, { tG: { value: gurultuDokusu() }, tOpak: motor._opak.tRenk, tDerin: motor._opak.tDerin, uYU: motor._yakinUzak });
      s.vertexShader = ekle(s.vertexShader, '#include <common>', `uniform float uDalga, uSuT; varying vec4 vDal; varying vec2 vDuz;
        void sfDalga( vec2 q, float g, out vec3 k, out vec3 n, out float tepe ) { k = vec3( 0.0 ); vec3 tx = vec3( 1.0, 0.0, 0.0 ), tz = vec3( 0.0, 0.0, 1.0 ); float A, fz, c, s; tepe = 0.0;
        ${SAYISAL.map((d) => `A = ${f(d.A)} * uDalga * g; fz = ${f(d.k)} * dot( vec2( ${f(d.x)}, ${f(d.z)} ), q ) - ${f(d.w)} * uSuT; c = cos( fz ); s = sin( fz ); k += vec3( ${f(d.Q * d.x)} * A * c, A * s, ${f(d.Q * d.z)} * A * c ); tx += vec3( ${f(-d.Q * d.x * d.x * d.k)} * A * s, ${f(d.x * d.k)} * A * c, ${f(-d.Q * d.x * d.z * d.k)} * A * s ); tz += vec3( ${f(-d.Q * d.x * d.z * d.k)} * A * s, ${f(d.z * d.k)} * A * c, ${f(-d.Q * d.z * d.z * d.k)} * A * s ); tepe += ${f(d.Q * d.k)} * A * s;`).join('\n        ')}
        n = normalize( cross( tz, tx ) ); }`);
      s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', `vec3 sfK, sfNn; float sfT; vec2 sfQ = ( modelMatrix * vec4( position, 1.0 ) ).xz; float sfG2 = smoothstep( 420.0, 90.0, length( sfQ - cameraPosition.xz ) ); sfDalga( sfQ, sfG2, sfK, sfNn, sfT ); vDal = vec4( sfT, sfK.y, sfG2, 0.0 ); vDuz = sfQ; vec3 objectNormal = sfNn;`).replace('#include <begin_vertex>', 'vec3 transformed = position + sfK;');
      s.fragmentShader = ekle(s.fragmentShader, '#include <common>', `uniform float uDalga, uKopuk, uSaydam, uSuT; uniform vec3 uSig, uDerin; uniform vec2 uYU; uniform sampler2D tG, tNor, tOpak, tDerin; varying vec4 vDal; varying vec2 vDuz; ${YANSIMA_GLSL} ${HALKA_GLSL} float sfLin( float d ) { return uYU.x * uYU.y / ( uYU.y - d * ( uYU.y - uYU.x ) ); } vec3 sfWN; float sfKop; vec3 sfKir;`);
      s.fragmentShader = ekle(s.fragmentShader, '#include <normal_fragment_maps>', `{ float uz = length( vViewPosition ); float az = 1.0 / ( 1.0 + uz * 0.035 );
        vec2 q = vDuz; vec3 a = texture2D( tNor, q * 0.11 + uSuT * vec2( 0.021, 0.013 ) ).xyz * 2.0 - 1.0, b = texture2D( tNor, q.yx * 0.27 - uSuT * vec2( 0.031, 0.019 ) ).xyz * 2.0 - 1.0, c3 = texture2D( tNor, q * 0.031 - uSuT * vec2( 0.006, 0.009 ) ).xyz * 2.0 - 1.0;
        vec2 e = ( a.xy * 0.30 + b.xy * 0.24 * az + c3.xy * 0.34 ) * ( 0.22 + 0.55 * min( uDalga, 1.4 ) ) * ( 0.35 + 0.65 * az );
        if ( sfG[4].w > 0.01 && uz < 22.0 ) e += sfDamla( q * 1.3, uSuT ) * 0.32 * sfG[4].w * smoothstep( 22.0, 8.0, uz );
        vec3 wn = normalize( transformNormalByInverseViewMatrix( normal, viewMatrix ) + vec3( e.x, 0.0, e.y ) ); wn.y = max( wn.y, 0.08 ); wn = normalize( wn ); sfWN = wn; normal = normalize( ( viewMatrix * vec4( wn, 0.0 ) ).xyz );
        vec2 uv = gl_FragCoord.xy / vec2( textureSize( tDerin, 0 ) ); float bz = vViewPosition.z; float dz = sfLin( texture2D( tDerin, uv ).r );
        vec2 uv2 = clamp( uv + wn.xz * 0.055 / ( 1.0 + bz * 0.08 ) * clamp( ( dz - bz ) * 0.7, 0.0, 1.0 ), 0.002, 0.998 ); float dz2 = sfLin( texture2D( tDerin, uv2 ).r ); if ( dz2 < bz ) { uv2 = uv; dz2 = dz; }
        float kal = max( dz2 - bz, 0.0 ), sigk = max( dz - bz, 0.0 ); vec3 em = exp( -kal * uSaydam * vec3( 1.7, 0.75, 0.6 ) * 1.6 ); sfKir = min( texture2D( tOpak, uv2 ).rgb, vec3( 20.0 ) ) * em;
        float ks = texture2D( tG, q * 0.23 + uSuT * 0.03 + wn.xz * 0.2 ).a, kh = texture2D( tG, q * 0.5 - uSuT * 0.022 ).g; float kd = ks * 0.65 + ( 1.0 - kh ) * 0.45;
        float kiyi = ( 1.0 - smoothstep( 0.0, 0.75 + 0.35 * sin( uSuT * 1.1 + ks * 5.0 ), sigk * max( abs( normalize( vViewPosition ).y ) , 0.35 ) ) ) * step( 0.0001, sigk );
        float tepe = smoothstep( 0.30, 0.75, vDal.x * 1.25 + ( ks - 0.5 ) * 0.55 ) * smoothstep( 0.25, 0.8, uDalga );
        sfKop = clamp( ( smoothstep( 0.42, 0.75, kiyi * 0.75 + kd * 0.42 ) * smoothstep( 0.0, 0.2, kiyi ) + tepe * smoothstep( 0.35, 0.8, kd ) ) * uKopuk, 0.0, 1.0 );
        float isi = 0.5 + 0.5 * clamp( vDal.y / max( uDalga, 0.05 ), -1.0, 1.0 ); vec3 gov = mix( uDerin, uSig, clamp( em.g * 0.8 + isi * 0.22 * min( uDalga, 1.0 ), 0.0, 1.0 ) );
        diffuseColor.rgb = mix( gov, vec3( 0.82, 0.88, 0.9 ), sfKop ); roughnessFactor = mix( roughnessFactor + 0.10 * ( 1.0 - az ), 0.75, sfKop ); }`);
      s.fragmentShader = ekle(s.fragmentShader, '#include <lights_fragment_maps>', `{ vec3 vw = normalize( vSfW - cameraPosition ); vec3 rw = reflect( vw, normalize( mix( vec3( 0.0, 1.0, 0.0 ), sfWN, 0.55 ) ) ); rw.y = max( rw.y, 0.015 ); vec4 ss = sfYansi( vSfW, normalize( rw ), 0.10 ); radiance = mix( radiance, ss.rgb, ss.a * ( 1.0 - sfKop ) ); }`);
      s.fragmentShader = ekle(s.fragmentShader, '#include <opaque_fragment>', `{ float fr = 0.02 + 0.98 * pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 5.0 ); outgoingLight += sfKir * ( 1.0 - fr ) * ( 1.0 - sfKop ) * 0.92; }`, false);
    });
    const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.renderOrder = -1000; mesh.frustumCulled = false; if (p) mesh.position.set(p[0], y, p[2] ?? p[1]); mesh.position.y = y; mesh.name = 'su'; motor.sahne.add(mesh); motor._suVar++;
    const s = { mesh, u, renk: u.uSig.value, derinRenk: u.uDerin.value, zaman, get y() { return mesh.position.y; }, set y(v) { mesh.position.y = v; }, get dalga() { return u.uDalga.value; }, set dalga(v) { u.uDalga.value = v; }, get kopuk() { return u.uKopuk.value; }, set kopuk(v) { u.uKopuk.value = v; },
      get t() { return s.zaman ? s.zaman() : saat.value; }, // görüntünün saati. zaman: () => sim.t verilirse iki oyuncuda aynı dalga
      yukseklik(x, z, t = s.t) { return mesh.position.y + dalgaYukseklik(x, z, t, u.uDalga.value); }, egim(x, z, t = s.t) { return dalgaEgim(x, z, t, u.uDalga.value); },
      kapat() { if (!sular.delete(s)) return; motor._suVar--; mesh.removeFromParent(); g.dispose(); m.dispose(); },
      _guncelle(kam) { u.uSuT.value = s.t; if (buyuk && !p) { const k = 2; mesh.position.x = Math.round(kam.position.x / k) * k; mesh.position.z = Math.round(kam.position.z / k) * k; } } };
    sular.add(s); return s;
  }
  let _sn = null; function suNormali() { if (_sn) return _sn; // yumuşak, dikişsiz dalgacık normali
    const n = 256, H = new Float32Array(n * n); let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); const D = []; for (let i = 0; i < 34; i++) { const k = 2 + Math.floor(Math.pow(r(), 1.6) * 15), a = r() * 6.283; D.push([Math.round(Math.cos(a) * k), Math.round(Math.sin(a) * k), r() * 6.283, 1 / Math.pow(k, 1.15)]); }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let h = 0; for (const [a, b, o, g] of D) { const s = Math.sin(((a * x + b * y) / n) * 6.28318 + o); h += (1 - Math.abs(s) * 0.9 + s * 0.35) * g; } H[y * n + x] = h; }
    const v = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (H[y * n + ((x + 1) % n)] - H[y * n + ((x + n - 1) % n)]) * 3.2, dy = (H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]) * 3.2, l = Math.hypot(dx, dy, 1), q = (y * n + x) * 4; v[q] = (-dx / l) * 127 + 128; v[q + 1] = (-dy / l) * 127 + 128; v[q + 2] = (1 / l) * 127 + 128; v[q + 3] = 255; }
    _sn = new THREE.DataTexture(v, n, n); _sn.wrapS = _sn.wrapT = THREE.RepeatWrapping; _sn.magFilter = THREE.LinearFilter; _sn.minFilter = THREE.LinearMipmapLinearFilter; _sn.generateMipmaps = true; _sn.anisotropy = 4; _sn.needsUpdate = true; _sn.userData = { ortak: true }; return _sn; }

  // Yağmurlu/ıslak zemin: su birikintileri, damla halkaları, ekran yansıması. Birikinti yalnız yukarı bakan yüzeyde.
  function islakZemin(h, { birikinti = 0.55, puruz = 0.3, olcek = 0.16, koyu = 0.55 } = {}) {
    if (h.isObject3D && !h.isMesh) { h.traverse((o) => o.isMesh && islakZemin(o, { birikinti, puruz, olcek, koyu })); return h; }
    let m = h.isMaterial ? h : h.material; if (!m.isMeshStandardMaterial) return h;
    if (m.userData.ortak && !h.isMaterial) { const k = motor._matKopya(m); h.material = k; m = k; } // paylaşılan paket malzemesini bozma
    const u = (m.userData.islak ||= { uBir: { value: 0 }, uPur: { value: 0 }, uOl: { value: 0 }, uKoyu: { value: 0 } }); u.uBir.value = birikinti; u.uPur.value = puruz; u.uOl.value = olcek; u.uKoyu.value = koyu;
    m.defines = { ...m.defines, SF_KURU: '' };
    yamala(m, 'islak', (s) => {
      dunyaVar(s); yansimaUni(s); Object.assign(s.uniforms, u, { tG: { value: gurultuDokusu() } });
      const ek = ['uBir', 'uPur', 'uOl', 'uKoyu']; s.fragmentShader = ekle(s.fragmentShader, '#include <common>', `uniform float ${ek.join(', ')}; ${s.fragmentShader.includes('uniform sampler2D tG;') ? '' : 'uniform sampler2D tG;'} ${YANSIMA_GLSL} ${HALKA_GLSL} vec3 sfIN; float sfIB;`);
      s.fragmentShader = ekle(s.fragmentShader, '#include <normal_fragment_maps>', `{ vec3 wn = transformNormalByInverseViewMatrix( normal, viewMatrix ); vec3 dn = transformNormalByInverseViewMatrix( nonPerturbedNormal, viewMatrix ); float yuk = smoothstep( 0.6, 0.9, dn.y ); float uz = length( vViewPosition );
        float g = texture2D( tG, vSfW.xz * uOl ).r * 0.65 + texture2D( tG, vSfW.xz * uOl * 3.1 + 0.4 ).a * 0.35; float es = mix( 0.80, 0.24, uBir ); sfIB = smoothstep( es, es + 0.10, g ) * yuk;
        diffuseColor.rgb *= mix( 1.0, mix( uKoyu + 0.25, uKoyu, sfIB ), 0.35 + 0.65 * yuk ); roughnessFactor = mix( min( roughnessFactor, uPur + 0.25 * ( 1.0 - g ) ), 0.035, sfIB );
        vec3 dz = dn; if ( sfG[4].w > 0.01 && uz < 20.0 && yuk > 0.0 ) dz.xz += sfDamla( vSfW.xz, uSaat ) * 0.20 * sfG[4].w * smoothstep( 20.0, 6.0, uz ); dz.xz += ( texture2D( tG, vSfW.xz * 0.6 + uSaat * 0.05 ).ra - 0.5 ) * 0.012;
        wn = normalize( mix( wn, normalize( dz ), sfIB ) ); sfIN = wn; normal = normalize( ( viewMatrix * vec4( wn, 0.0 ) ).xyz ); }`);
      s.fragmentShader = ekle(s.fragmentShader, '#include <lights_physical_fragment>', 'material.specularColor = mix( material.specularColor, vec3( 0.075 ), 0.4 + 0.6 * sfIB );');
      s.fragmentShader = ekle(s.fragmentShader, '#include <lights_fragment_maps>', `{ vec3 vw = normalize( vSfW - cameraPosition ); vec3 rw = reflect( vw, normalize( mix( vec3( 0.0, 1.0, 0.0 ), sfIN, sfIB > 0.5 ? 1.0 : 0.45 ) ) ); if ( rw.y > 0.0 && roughnessFactor < 0.6 ) { vec4 ss = sfYansi( vSfW + vec3( 0.0, 0.02, 0.0 ), rw, roughnessFactor ); radiance = mix( radiance, ss.rgb, ss.a * ( 1.0 - 0.6 * roughnessFactor ) ); } }`);
    });
    return h;
  }
  return { su, islakZemin, sular, vp, saat, adim, guncelle(dt, kam) { saat.value += dt; for (const s of sular) s._guncelle(kam); }, temizle() { for (const s of [...sular]) s.kapat(); }, kapat() { this.temizle(); _sn?.dispose(); } };
}
