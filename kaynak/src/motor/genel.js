// Motorun ortak zemini: genel uniformlar, sis/ıslaklık parçaları, malzeme yamaları, küçük yardımcılar.
import * as THREE from 'three';

export const v3 = (p, hedef = new THREE.Vector3()) => {
  if (!p) return hedef.set(0, 0, 0);
  if (Array.isArray(p) || ArrayBuffer.isView(p)) return hedef.set(p[0] || 0, p[1] || 0, p[2] || 0);
  if (p.isObject3D) return p.getWorldPosition(hedef);
  if (p.p) return v3(p.p, hedef);
  return hedef.set(p.x || 0, p.y || 0, p.z || 0);
};
export const kis = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const karis = (a, b, u) => a + (b - a) * u;
export const yaklas = (a, b, hiz, dt) => a + (b - a) * (1 - Math.exp(-hiz * dt));
export const aciFark = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

// Her yerleşik malzemenin paylaştığı canlı uniform dizisi (Float32Array kopyalanmaz, referansla gider).
// 0: sis (yükseklik sönümü, taban y, yoğunluk, yükseklikten bağımsız pay)
// 1: güneşe bakınca sise karışan renk rgb, saçılma keskinliği
// 2: güneş/ay yönü xyz, zaman
// 3: ıslaklık, kar örtüsü, rüzgâr x, rüzgâr z
// 4: şimşek rengi rgb, yağmur
export const G = new Float32Array(20);
export const SIS_GLSL = /* glsl */`
#ifndef SF_SIS
#define SF_SIS
uniform vec4 sfG[5];
float sfSisMiktar( vec3 r, float d ) {
  float b = max( sfG[0].x, 1e-4 ), h0 = clamp( ( cameraPosition.y - sfG[0].y ) * b, -3.0, 40.0 );
  float k = clamp( b * r.y * d, -20.0, 40.0 );
  float f = abs( k ) > 1e-3 ? ( 1.0 - exp( -k ) ) / k : 1.0 - 0.5 * k;
  return 1.0 - exp( -min( sfG[0].z * d * ( exp( -h0 ) * f + sfG[0].w ), 30.0 ) );
}
float sfSisGok( vec3 r ) { // gökyüzü: ufukta tam sis, yukarı doğru açılır
  float b = max( sfG[0].x, 1e-4 ), y = max( r.y, 0.0 ), h0 = clamp( ( cameraPosition.y - sfG[0].y ) * b, 0.0, 40.0 );
  return 1.0 - exp( -min( sfG[0].z * ( exp( -h0 ) * ( 1.0 - exp( -b * y * 1800.0 ) ) / max( b * y, 5.6e-4 ) + sfG[0].w * 260.0 ), 30.0 ) );
}
vec3 sfSisRenk( vec3 r, vec3 renk ) {
  float s = max( dot( r, sfG[2].xyz ), 0.0 );
  return renk + sfG[1].rgb * ( pow( s, sfG[1].w ) + 0.18 * s * s ) + sfG[4].rgb * 0.35;
}
#endif
`;

let kuruldu = false;
export function golgelendiriciKur() {
  if (kuruldu) return; kuruldu = true;
  const C = THREE.ShaderChunk;
  C.fog_pars_vertex = `#ifdef USE_FOG\n varying vec3 vSfSis;\n#endif`;
  C.fog_vertex = `#ifdef USE_FOG\n vSfSis = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;\n#endif`;
  C.fog_pars_fragment = `#ifdef USE_FOG\n uniform vec3 fogColor;\n varying vec3 vSfSis;\n#endif\n${SIS_GLSL}`;
  C.fog_fragment = `#ifdef USE_FOG
    float sfD = length( vSfSis ); vec3 sfR = vSfSis / max( sfD, 1e-4 );
    float fogFactor = sfSisMiktar( sfR, sfD );
    #ifdef SF_TOPLAMALI
      gl_FragColor.rgb *= 1.0 - fogFactor;
    #else
      gl_FragColor.rgb = mix( gl_FragColor.rgb, sfSisRenk( sfR, fogColor ), fogFactor );
    #endif
  #endif`;
  // Kaynağın dibindeki aşırı parlamayı yumuşat (meşalenin yanındaki duvar yanmasın)
  C.lights_pars_begin = C.lights_pars_begin.replace('max( pow( lightDistance, decayExponent ), 0.01 )', '( pow( lightDistance, decayExponent ) + 1.4 )');
  // Yağmur ıslaklığı ve kar örtüsü: yukarı bakan her yüzeyde (motor.ortam islak / karOrtu).
  C.normal_fragment_maps += `
  #if defined( STANDARD ) && ! defined( SF_KURU )
    if ( sfG[3].x + sfG[3].y > 0.001 ) {
      float sfYuk = transformNormalByInverseViewMatrix( normal, viewMatrix ).y;
      float sfIsl = sfG[3].x * smoothstep( -0.2, 0.7, sfYuk );
      diffuseColor.rgb *= 1.0 - 0.38 * sfIsl; roughnessFactor = mix( roughnessFactor, min( roughnessFactor, 0.24 ), sfIsl * 0.85 );
      float sfKar = sfG[3].y * smoothstep( 0.35, 0.8, sfYuk );
      diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.86, 0.9, 0.96 ), sfKar ); roughnessFactor = mix( roughnessFactor, 0.85, sfKar );
    }
  #endif`;
  for (const ad in THREE.ShaderLib) { const u = THREE.ShaderLib[ad].uniforms; if (u) u.sfG = { value: G }; }
}

// ---- Malzeme yamaları: aynı malzemeye birden çok ek (triplanar + ıslak zemin...) zincirlenebilir ----
export function yamala(m, ad, fn) {
  const l = (m.userData.sfYama ||= []);
  if (l.some((y) => y.ad === ad)) return m;
  l.push({ ad, fn });
  m.onBeforeCompile = (s, r) => { s.uniforms.sfG = { value: G }; for (const y of l) y.fn(s, r); };
  m.customProgramCacheKey = () => 'sf:' + l.map((y) => y.ad).join('+');
  m.needsUpdate = true;
  return m;
}
// Aynı yere birden çok ek gelirse ekleniş sırası korunur (işaret satırı).
export const ekle = (kaynak, once, ek, sonra = true) => {
  if (!kaynak.includes(once)) throw new Error('gölgelendirici parçası yok: ' + once);
  if (!sonra) return kaynak.replace(once, () => ek + '\n' + once);
  const isaret = '//@' + once.replace(/[^a-z_]/g, '');
  if (kaynak.includes(isaret)) return kaynak.replace(isaret, () => ek + '\n' + isaret);
  return kaynak.replace(once, () => once + '\n' + ek + '\n' + isaret);
};
// Dünya konumu + dünya normali: birden çok yama kullanır, bir kez eklenir.
export function dunyaVar(s, yerel = false) {
  if (s.__sfDunya) return; s.__sfDunya = true;
  s.vertexShader = ekle(s.vertexShader, '#include <common>', 'varying vec3 vSfW; varying vec3 vSfN;');
  s.vertexShader = ekle(s.vertexShader, '#include <project_vertex>', `{
    vec4 sfw = vec4( transformed, 1.0 ); vec3 sfn = objectNormal;
    #ifdef USE_BATCHING
      sfw = batchingMatrix * sfw; sfn = mat3( batchingMatrix ) * sfn;
    #endif
    #ifdef USE_INSTANCING
      sfw = instanceMatrix * sfw; sfn = mat3( instanceMatrix ) * sfn;
    #endif
    ${yerel ? '' : 'sfw = modelMatrix * sfw; sfn = mat3( modelMatrix ) * sfn;'}
    vSfW = sfw.xyz; vSfN = sfn; }`);
  s.fragmentShader = ekle(s.fragmentShader, '#include <common>', 'varying vec3 vSfW; varying vec3 vSfN;');
}

// ---- Dokular ----
// Tek ortak gürültü: R = yumuşak fbm, G = hücresel, B = beyaz, A = ikinci fbm. Dikişsiz, 256².
let _gurultu = null;
export function tohumlu(t) { return () => { let x = (t += 0x6d2b79f5); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
export function dikissizFbm(n, taban, oktav, tohum, sonum = 0.5) {
  const cik = new Float32Array(n * n); let g = 1, top = 0; const r = tohumlu(tohum);
  for (let o = 0; o < oktav; o++) {
    const h = taban << o, k = new Float32Array(h * h).map(() => r()); const ad = h / n;
    for (let y = 0; y < n; y++) {
      const fy = y * ad, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), a = (y0 % h) * h, b = ((y0 + 1) % h) * h;
      for (let x = 0; x < n; x++) {
        const fx = x * ad, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % h;
        const u = k[a + x0] + (k[a + x1] - k[a + x0]) * sx, w = k[b + x0] + (k[b + x1] - k[b + x0]) * sx;
        cik[y * n + x] += (u + (w - u) * sy) * g;
      }
    }
    top += g; g *= sonum; if (h * 2 > n) break;
  }
  let mn = 1e9, mx = -1e9; for (const v of cik) { if (v < mn) mn = v; if (v > mx) mx = v; }
  for (let i = 0; i < cik.length; i++) cik[i] = (cik[i] - mn) / (mx - mn);
  return cik;
}
export function dikissizHucre(n, h, tohum) { // en yakın iki noktaya uzaklık farkı (çatlak/taş dokusu) ve kimlik
  const r = tohumlu(tohum), px = [], py = [], f1 = new Float32Array(n * n), f2 = new Float32Array(n * n), kim = new Float32Array(n * n);
  for (let i = 0; i < h * h; i++) { px.push(r()); py.push(r()); } const kh = px.map(() => r());
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x / n) * h, w = (y / n) * h, cx = u | 0, cy = w | 0; let a = 9, b = 9, id = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const k = ((cy + j + h) % h) * h + ((cx + i + h) % h); const d = Math.hypot(cx + i + px[k] - u, cy + j + py[k] - w);
      if (d < a) { b = a; a = d; id = k; } else if (d < b) b = d;
    }
    const q = y * n + x; f1[q] = a; f2[q] = b; kim[q] = kh[id];
  }
  return { f1, f2, kim };
}
export function gurultuDokusu() {
  if (_gurultu) return _gurultu;
  const n = 256, a = dikissizFbm(n, 4, 6, 11, 0.55), b = dikissizFbm(n, 8, 5, 77, 0.5), h = dikissizHucre(n, 12, 5), r = tohumlu(3), v = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) { v[i * 4] = a[i] * 255; v[i * 4 + 1] = Math.min(1, h.f1[i]) * 255; v[i * 4 + 2] = r() * 255; v[i * 4 + 3] = b[i] * 255; }
  const d = new THREE.DataTexture(v, n, n); d.wrapS = d.wrapT = THREE.RepeatWrapping; d.magFilter = THREE.LinearFilter; d.minFilter = THREE.LinearMipmapLinearFilter; d.generateMipmaps = true; d.needsUpdate = true; d.userData = { ortak: true };
  return (_gurultu = d);
}

// three gölge geçişinde tek derinlik malzemesini herkese paylaştırır; derili/örneklenmiş/düz nesne her değiştiğinde programı
// baştan çözer (24 karakterli zindanda kare başına ~4 ms; ölçüm: test/motor-golge.mjs). Her türe kendi derinlik malzemesini vererek bunu önlüyoruz.
const golgeM = {};
export function golgeAyir(kok) {
  kok.traverse((o) => {
    if (!o.isMesh || o.customDepthMaterial || !(o.isSkinnedMesh || o.isInstancedMesh)) return;
    const a = o.isSkinnedMesh ? 'deri' : o.instanceColor ? 'ornekRenk' : 'ornek', g = (golgeM[a] ||= [new THREE.MeshDepthMaterial(), new THREE.MeshDistanceMaterial()]);
    o.customDepthMaterial = g[0]; o.customDistanceMaterial = g[1];
  });
}

// Sahne nesnesini boşalt; paylaşılanlara (userData.ortak) dokunma.
export function bosalt(kok) {
  const mat = new Set();
  kok.traverse((o) => {
    if (o.isInstancedMesh || o.isBatchedMesh) o.dispose();
    if (o.isSkinnedMesh && o.skeleton && !o.skeleton.__ortak) o.skeleton.dispose();
    if (o.isLight && o.dispose) o.dispose();
    if (o.geometry && !o.geometry.userData?.ortak) o.geometry.dispose();
    for (const m of [].concat(o.material || [])) mat.add(m);
  });
  for (const m of mat) {
    if (m.userData?.ortak) continue;
    for (const a in m) { const d = m[a]; if (d && d.isTexture && !d.userData?.ortak && !d.isRenderTargetTexture) d.dispose(); }
    for (const a in m.uniforms || {}) { const d = m.uniforms[a].value; if (d && d.isTexture && !d.userData?.ortak && !d.isRenderTargetTexture) d.dispose(); }
    m.dispose();
  }
}
