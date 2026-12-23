// Bölümün malzeme takımı: motorun PBR malzemeleri + köşe renkleri + desen (duvar kâğıdı), su ışığı (kostik), sınırlı sis yamaları.
import * as THREE from 'three';
import { yamala, ekle, dunyaVar } from '../../../motor/genel.js';
import { zenginlestir } from '../../../motor/varlik.js';

const tuval = (n, f, h = n) => { const c = document.createElement('canvas'); c.width = n; c.height = h; f(c.getContext('2d'), n, h); return c; };
export const dokuYap = (c, tekrar = true) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

// Su ışığı deseni (dikişsiz 256²)
let _kos = null;
export function kostikDokusu() {
  if (_kos) return _kos; const n = 256, d = new Uint8Array(n * n * 4), TAU = 6.283185307;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const px = ((x / n) * TAU) % TAU - 250, py = ((y / n) * TAU) % TAU - 250; let ix = px, iy = py, c = 1;
    for (let k = 0; k < 5; k++) { const t = 7.3 * (1 - 3.5 / (k + 1)), a = px + Math.cos(t - ix) + Math.sin(t + iy), b = py + Math.sin(t - iy) + Math.cos(t + ix); ix = a; iy = b; c += 1 / Math.hypot(px / (Math.sin(ix + t) / 0.005), py / (Math.cos(iy + t) / 0.005)); }
    c = 1.17 - Math.pow(c / 5, 1.4); const v = Math.min(255, Math.pow(Math.abs(c), 8) * 255), i = (y * n + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
  }
  _kos = new THREE.DataTexture(d, n, n); _kos.wrapS = _kos.wrapT = THREE.RepeatWrapping; _kos.magFilter = THREE.LinearFilter; _kos.minFilter = THREE.LinearMipmapLinearFilter; _kos.generateMipmaps = true; _kos.needsUpdate = true; _kos.userData = { ortak: true }; return _kos;
}
export const kostikYama = (m, guc = { value: 1 }) => yamala(m, 'kostik', (s) => {
  dunyaVar(s); s.uniforms.tKos = { value: kostikDokusu() }; s.uniforms.uKosG = guc;
  s.fragmentShader = ekle(s.fragmentShader, '#include <common>', 'uniform sampler2D tKos; uniform float uKosG;');
  s.fragmentShader = ekle(s.fragmentShader, '#include <opaque_fragment>', `{ vec3 kn = abs( normalize( vSfN ) ); vec2 kq = kn.y > 0.6 ? vSfW.xz : ( kn.x > kn.z ? vSfW.zy : vSfW.xy ); float kz = sfG[2].w;
    kq += 0.35 * vec2( sin( kq.y * 0.7 + kz * 0.5 ), cos( kq.x * 0.6 + kz * 0.43 ) ); float ka = texture2D( tKos, kq * 0.19 + vec2( kz * 0.020, kz * 0.013 ) ).r, kb = texture2D( tKos, kq * 0.215 + vec2( -kz * 0.017, kz * 0.021 ) + 0.37 ).r;
    float kk = min( ka, kb ); kk = kk * kk * 5.0 + kk * 0.55; outgoingLight += ( diffuseColor.rgb * 0.75 + 0.04 ) * vec3( 0.30, 0.95, 0.88 ) * kk * uKosG * ( 0.55 + 0.45 * kn.y ); }`, false);
});
// Uzak simgeler (fener, kıyı) siste tümüyle kaybolmasın
export const azSis = (m) => yamala(m, 'azsis', (s) => { s.uniforms.uSisEn = m.userData.sisEn; s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n float sfD = length( vSfSis ); vec3 sfR = vSfSis / max( sfD, 1e-4 ); gl_FragColor.rgb = mix( gl_FragColor.rgb, sfSisRenk( sfR, fogColor ), min( sfSisMiktar( sfR, sfD ), uSisEn ) );\n#endif').replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n uniform float uSisEn;'); });
export const desenYama = (m, doku, olcek = 1, guc = 1, olcekY = olcek, yerel = false) => yamala(m, 'desen' + (yerel ? 'Y' : ''), (s) => {
  dunyaVar(s, yerel); s.uniforms.tDes = { value: doku }; s.uniforms.uDes = { value: new THREE.Vector3(1 / olcek, 1 / olcekY, guc) }; s.fragmentShader = ekle(s.fragmentShader, '#include <common>', 'uniform sampler2D tDes; uniform vec3 uDes;');
  s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', `{ vec3 dn = abs( normalize( vSfN ) ); vec2 dq = dn.y > 0.6 ? vSfW.xz : ( dn.x > dn.z ? vSfW.zy : vSfW.xy ); vec3 dt = texture2D( tDes, dq * uDes.xy ).rgb; diffuseColor.rgb = mix( diffuseColor.rgb, dt * dot( diffuseColor.rgb, vec3( 1.25 ) ), uDes.z ); }`);
});

const DESEN = {
  kagit: () => tuval(256, (x, n) => { x.fillStyle = '#6b8f7f'; x.fillRect(0, 0, n, n); x.fillStyle = '#769a89'; for (let i = 0; i < 4; i++) x.fillRect(i * 64, 0, 32, n); x.strokeStyle = x.fillStyle = '#d6c592'; x.lineCap = 'round'; const dal = (a, b, s) => { x.save(); x.translate(a, b); x.scale(s, 1); x.globalAlpha = 0.8; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, 30); x.bezierCurveTo(-9, 14, 9, -4, 0, -26); x.stroke(); for (const [y, r, d] of [[20, 1, 11], [8, -1, 13], [-4, 1, 12], [-15, -1, 9]]) { x.save(); x.translate(r * 1.5, y); x.rotate(r * 0.85); x.beginPath(); x.ellipse(r * 1, -d * 0.62, 3.6, d * 0.62, 0, 0, 7); x.fill(); x.restore(); } x.globalAlpha = 1; x.fillStyle = '#c98a5e'; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(Math.cos(k * 1.257) * 4.6, -31 + Math.sin(k * 1.257) * 4.6, 3.4, 0, 7); x.fill(); } x.fillStyle = '#f0dfae'; x.beginPath(); x.arc(0, -31, 2.6, 0, 7); x.fill(); x.fillStyle = '#d6c592'; x.restore(); }; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) dal(i * 64 + 48, j * 128 + (i % 2) * 64 + 40, i % 2 ? -1 : 1); x.globalAlpha = 0.45; x.lineWidth = 1.5; for (let i = 0; i < 4; i++) for (const q of [31, 35]) { x.beginPath(); x.moveTo(i * 64 + q - 2, 0); x.lineTo(i * 64 + q - 2, n); x.stroke(); } }),
  damar: () => tuval(256, (x, n) => { x.fillStyle = '#d8d0c4'; x.fillRect(0, 0, n, n); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 90; i++) { const a = r() * n, w = 0.6 + r() * 2.4; x.strokeStyle = r() < 0.5 ? 'rgba(120,98,76,.28)' : 'rgba(255,248,235,.30)'; x.lineWidth = w; x.beginPath(); for (let y = 0; y <= n; y += 16) x.lineTo(a + Math.sin((y / n) * 6.2832 + a * 0.05) * 5 + Math.sin((y / n) * 12.566 + i) * 2, y); x.stroke(); } }),
  cocuk: () => tuval(256, (x, n) => { x.fillStyle = '#7fa3b8'; x.fillRect(0, 0, n, n); x.fillStyle = '#f0e2bd'; const ti = (a, b) => { x.beginPath(); x.moveTo(a, b - 16); x.lineTo(a, b + 4); x.lineTo(a + 14, b + 4); x.fill(); x.beginPath(); x.moveTo(a - 12, b + 8); x.lineTo(a + 16, b + 8); x.lineTo(a + 9, b + 15); x.lineTo(a - 7, b + 15); x.fill(); }; const yi = (a, b, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const q = (i * Math.PI) / 5 - 1.57, R = i % 2 ? r * 0.45 : r; x.lineTo(a + Math.cos(q) * R, b + Math.sin(q) * R); } x.fill(); }; ti(50, 60); ti(180, 188); yi(180, 56, 11); yi(56, 186, 11); yi(118, 122, 6); yi(240, 122, 6); x.strokeStyle = '#a9c5d3'; x.lineWidth = 3; for (const b of [92, 220]) { x.beginPath(); for (let a = 0; a <= n; a += 8) x.lineTo(a, b + Math.sin((a / n) * 25.13) * 4); x.stroke(); } }),
  karo: () => tuval(256, (x, n) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#e7e2d2' : '#d6d8cf'; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = '#7d8a84'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.strokeRect(i * 64, -4, 64, n + 8); x.strokeRect(-4, i * 64, n + 8, 64); } x.fillStyle = '#4f8f8e'; for (const [a, b] of [[32, 32], [160, 160]]) { for (let k = 0; k < 4; k++) { x.save(); x.translate(a, b); x.rotate((k * Math.PI) / 2); x.beginPath(); x.ellipse(0, -13, 6, 12, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#c98f4a'; x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); x.fillStyle = '#4f8f8e'; } }),
  zeminKaro: () => tuval(256, (x, n) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#d9d2bf' : '#4c6b6d'; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = '#33403f'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.strokeRect(i * 64, -4, 64, n + 8); x.strokeRect(-4, i * 64, n + 8, 64); } }),
};
// ad -> [motor malzemesi, seçenek, desen?, ek?]
const TARIF = {
  cila: null,
  iskele: ['eskiAhsap', { renk: 0xffffff, olcek: 1.6 }, null, 0, 1.6], ahsap: ['ahsap', { renk: 0xffffff }, null, 0, 1.55], koyuAhsap: ['koyuAhsap', { renk: 0xb09880 }, null, 0, 1.5], parke: ['ahsap', { renk: 0xf0dcc0, olcek: 2.2, puruz: 0.7, normal: 0.6 }, null, 0, 2.0], tavan: ['eskiAhsap', { renk: 0xffffff, olcek: 2.6 }, null, 0, 1.6],
  tas: ['tas', { renk: 0xffffff }], ince: ['tas', { renk: 0xffffff, olcek: 1.5 }], kaldirim: ['kaldirim', { renk: 0xffffff }], kaya: ['kaya', { renk: 0xffffff }], siva: ['siva', { renk: 0xffffff }], tugla: ['tugla', { renk: 0xffffff }], beton: ['beton', { renk: 0xffffff }],
  boya: ['boya', { renk: 0xffffff }], metal: ['metal', { renk: 0xffffff }], pasli: ['pasliMetal', { renk: 0xffffff }], oluklu: ['oluklu', { renk: 0xffffff }], pirinc: ['pirinc', { renk: 0xffffff }], kiremit: ['kiremit', { renk: 0xffffff }], kumas: ['kumas', { renk: 0xffffff }], kum: ['kum', { renk: 0xffffff }],
  kagit: ['siva', { renk: 0xffffff }, 'kagit', 1.5], cocuk: ['siva', { renk: 0xffffff }, 'cocuk', 2.2], karo: ['seramik', { renk: 0xffffff }, 'karo', 1.2], zeminKaro: ['seramik', { renk: 0xffffff }, 'zeminKaro', 2.4],
};
// Oyun boyunca tek örnek: malzemeler bölümler arasında yaşar, böylece gölgelendiriciler yeniden derlenmez.
export class Malzemeler {
  constructor(motor) { this.m = motor; this.depo = new Map(); this.ek = []; this.sisEn = { value: 0.8 }; this.kosG = { value: 1.15 }; this.sonar = { value: new THREE.Vector4(0, 0, 0, -99) }; }
  // Bölümün takımı: { kostik, islak: [adlar], sonar: [adlar], sisEn } -> ad ile malzeme veren işlev
  takim({ kostik = false, islak = [], sonar = [], sisEn = 0.8 } = {}) { this.sisEn.value = sisEn; return (ad) => { const hr = /^(uzak|y):/.test(ad) || /^(parlak|cam|silüet)$/.test(ad); const k = ad + (!hr && kostik ? '+k' : '') + (islak.includes(ad) ? '+i' : '') + (sonar.includes(ad) ? '+s' : ''); return this.depo.get(k) || this._yap(k, ad); }; }
  _yap(anahtar, ad) {
    let m; const uzak = ad.startsWith('uzak:'), yerel = ad.startsWith('y:'), a = uzak ? ad.slice(5) : yerel ? ad.slice(2) : ad; // y: hareket eden nesnede doku yerinde kalsın
    if (a === 'parlak' || a === 'silüet') m = new THREE.MeshBasicMaterial({ vertexColors: true });
    else if (a === 'duz') m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });
    else if (a === 'cila') { const d = this.damar || (this.damar = dokuYap(DESEN.damar())); if (!d.userData.ortak) { d.userData.ortak = true; this.ek.push(d); } m = desenYama(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 }), d, 1.1, 1, 2.2, yerel); m.color.multiplyScalar(1.15); } // cilalı mobilya ahşabı
    else if (a === 'mus') m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, side: THREE.DoubleSide, envMapIntensity: 1.5 }); // muşamba yağmurluk
    else if (a === 'mat') m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide });
    else if (a === 'parlakDuz') m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.05 });
    else if (a === 'cam') m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
    else {
      const t = TARIF[a]; if (!t) { console.warn('fener malzemesi yok:', a); m = new THREE.MeshStandardMaterial({ vertexColors: true }); } else {
        m = this.m.malzeme(t[0], { ...t[1], tekil: true, ...(yerel ? { yerel: true } : {}) }); m.vertexColors = true; if (t[4]) { m.color.multiplyScalar(t[4]); m.color.r *= 0.86; m.color.g *= 1.0; m.color.b *= 1.12; } if (a === 'kumas' || (yerel && /^(boya|ahsap)$/.test(a))) m.side = THREE.DoubleSide; if (t[2]) { const d = dokuYap(DESEN[t[2]]()); d.userData.ortak = true; this.ek.push(d); desenYama(m, d, t[3]); } }
    }
    if (anahtar.includes('+k')) kostikYama(m, this.kosG); if (anahtar.includes('+s')) sonarYama(m, this.sonar); if (anahtar.includes('+i')) this.m.islakZemin(m, { birikinti: 0.5, puruz: 0.32, olcek: 0.13, koyu: 0.6 }); if (uzak) { if (a === 'kaya') m.side = THREE.DoubleSide; m.userData.sisEn = this.sisEn; azSis(m); }
    if (/^(duz|mat|parlakDuz)$/.test(a) && !anahtar.includes('+k')) zenginlestir(m); m.name = ad; m.userData.ortak = true; this.depo.set(anahtar, m); return m;
  }
  kapat() { for (const d of this.ek) d.dispose(); for (const m of this.depo.values()) m.dispose(); this.depo.clear(); }
}
// Kerem'in sesi değince kayalar bir süre çizgilenir
export const sonarYama = (m, u) => yamala(m, 'sonar', (s) => { dunyaVar(s); s.uniforms.uSonar = u; s.fragmentShader = ekle(s.fragmentShader, '#include <common>', 'uniform vec4 uSonar;'); s.fragmentShader = ekle(s.fragmentShader, '#include <opaque_fragment>', `{ float sy = sfG[2].w - uSonar.w; if ( sy < 5.0 && sy > 0.0 ) { float sd = distance( vSfW.xz, uSonar.xz ), sr = sy * 42.0; float sf = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 2.8 ); float sg = smoothstep( sr, sr - 4.0, sd ) * smoothstep( 62.0, 45.0, sd ) * smoothstep( 5.0, 2.2, sy ); outgoingLight += vec3( 0.25, 0.75, 1.0 ) * sg * ( sf * 0.95 + 0.012 + 1.0 * exp( -pow( ( sd - sr ) * 0.5, 2.0 ) ) ); } }`, false); });
// KayKit figürünün giysi rengini değiştirir; saç, ten, deri kayışlar kalır. tur 0: yeşil giysi (Rogue), 1: mor/mavi giysi (Mage)
export const giysiYama = (m, tur, renk) => yamala(m, 'giysi' + tur, (s) => { s.uniforms.uGiy = { value: new THREE.Color(renk) }; s.fragmentShader = ekle(s.fragmentShader, '#include <common>', 'uniform vec3 uGiy;'); s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', `{ vec3 gc = diffuseColor.rgb; float gl = max( gc.r, max( gc.g, gc.b ) ); float gk = ${tur ? 'smoothstep( 0.04, 0.22, ( gc.b - max( gc.g, gc.r ) ) / max( gl, 0.004 ) )' : 'smoothstep( 0.04, 0.22, ( gc.g - max( gc.r, gc.b ) ) / max( gl, 0.004 ) )'}; diffuseColor.rgb = mix( gc, uGiy * ( 0.55 + ${tur ? '1.5' : '1.3'} * gl ), gk ); }`); });
export { tuval };
