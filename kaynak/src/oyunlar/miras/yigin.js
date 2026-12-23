// Yığının görünümü: katmanlı doku dizisi + yama yama yenilenen ağ + yüksekliği izleyen binlerce örneklenmiş döküntü.
import { yamala, ekle, dunyaVar, gurultuDokusu, rasgele, kare3, kis, yum, hurdaMalzeme, delikYama, lambaYama, T } from './kur.js';
import { esyaGeo, dokuntuGeo } from './modeller.js';
import { NV, HUCRE, YARI, PN, PB } from './arazi.js';
import { katmanNo, VAPUR } from './veri.js';

const N = 1024, DOSEME = 4.2; // doku boyu (piksel), dünyada kapladığı metre
// ---- Doku: her katman için üst üste yığılmış hurda çizimi (renk + yükseklik) ----
const PALET = [
  { taban: '#4a3a28', ara: '#2c2117', r: ['#8c6640', '#7a5a3c', '#a08a64', '#6a4c32', '#8a4634', '#4a6a72', '#a8956e', '#66704e', '#83735c', '#a87434', '#54442f', '#94836a', '#5a4a38'], sekil: ['tahta', 'karton', 'bez', 'teneke', 'tahta', 'sac', 'tahta', 'sise', 'karton', 'bez', 'kagit', 'tel', 'sac', 'boru'] },
  { taban: '#43291c', ara: '#24150f', r: ['#7a4a30', '#8c5a3a', '#5a3a2a', '#a8623c', '#3f6a80', '#8a2f26', '#6a5a4a', '#b89a6a', '#4a4a4c', '#94704c'], sekil: ['sac', 'lastik', 'sac', 'boru', 'jant', 'sac', 'tel', 'izgara'] },
  { taban: '#34373b', ara: '#1c1e21', r: ['#6a7078', '#565c64', '#80868a', '#8a6a4a', '#4a5058', '#a09a8c', '#b86a30', '#5f7470', '#c8a43c'], sekil: ['blok', 'boru', 'disli', 'sac', 'blok', 'civata', 'izgara', 'boru'] },
  { taban: '#223a3a', ara: '#122322', r: ['#3f6062', '#4a6c68', '#5c5c46', '#6e6248', '#335254', '#7a4234', '#7e8a80', '#4e3d2c'], sekil: ['tahta', 'gemisac', 'tahta', 'sac', 'tahta', 'sac', 'boru', 'kabuk', 'tahta', 'tel', 'tahta', 'sac', 'gemisac', 'tahta', 'boru', 'kabuk'] },
  { taban: '#1a1c28', ara: '#0b0c14', r: ['#2f3344', '#3a4058', '#262a38', '#4a4460', '#343c50', '#5a6480'], sekil: ['curuf', 'curuf', 'blok', 'damar', 'curuf'] },
];
function sekilCiz(x, ad, w, h, renk, r) { // merkezde, w x h; x: 2B bağlam
  const dol = (f, s = 0) => { x.fillStyle = f; x.fillRect(-w / 2 + s, -h / 2 + s, w - 2 * s, h - 2 * s); };
  const isik = (a = 0.22) => { x.fillStyle = `rgba(255,240,210,${a})`; x.fillRect(-w / 2, -h / 2, w, Math.max(2, h * 0.05)); x.fillRect(-w / 2, -h / 2, Math.max(2, w * 0.03), h); x.fillStyle = `rgba(0,0,0,${a * 1.5})`; x.fillRect(-w / 2, h / 2 - Math.max(2, h * 0.06), w, Math.max(2, h * 0.06)); x.fillRect(w / 2 - Math.max(2, w * 0.03), -h / 2, Math.max(2, w * 0.03), h); };
  const leke = (n, c) => { x.fillStyle = c; for (let i = 0; i < n; i++) { x.globalAlpha = 0.08 + r() * 0.25; x.beginPath(); x.ellipse((r() - 0.5) * w * 0.9, (r() - 0.5) * h * 0.9, r() * w * 0.16 + 2, r() * h * 0.16 + 2, r() * 6, 0, 7); x.fill(); } x.globalAlpha = 1; };
  switch (ad) {
    case 'tahta': dol(renk); x.strokeStyle = 'rgba(30,16,6,.35)'; x.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const y = (r() - 0.5) * h; x.beginPath(); x.moveTo(-w / 2, y); x.bezierCurveTo(-w / 6, y + r() * 8 - 4, w / 6, y + r() * 8 - 4, w / 2, y); x.stroke(); } isik(); x.fillStyle = 'rgba(20,14,10,.8)'; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * w * 0.42, 0, 3, 0, 7); x.fill(); } break;
    case 'karton': dol(renk); x.fillStyle = 'rgba(255,235,200,.18)'; x.fillRect(-w * 0.08, -h / 2, w * 0.16, h); x.strokeStyle = 'rgba(50,30,15,.4)'; x.lineWidth = 2; x.strokeRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4); leke(4, '#3a2412'); isik(0.16); break;
    case 'bez': { x.fillStyle = renk; x.beginPath(); const n = 11; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, q = 0.78 + r() * 0.24; x.lineTo(Math.cos(a) * w * 0.5 * q, Math.sin(a) * h * 0.5 * q); } x.fill(); for (let i = 0; i < 7; i++) { x.strokeStyle = i % 2 ? 'rgba(0,0,0,.25)' : 'rgba(255,245,225,.18)'; x.lineWidth = 3 + r() * 5; x.beginPath(); x.moveTo((r() - 0.5) * w * 0.7, -h * 0.35); x.quadraticCurveTo((r() - 0.5) * w * 0.5, 0, (r() - 0.5) * w * 0.7, h * 0.35); x.stroke(); } break; }
    case 'teneke': case 'sise': { const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(0.3, 'rgba(255,255,255,.55)'); g.addColorStop(0.5, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = ad === 'sise' ? '#4f7f58' : renk; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h * 0.25); x.fill(); x.fillStyle = g; x.fill(); break; }
    case 'kagit': dol('#a89a7c'); x.fillStyle = 'rgba(40,36,30,.5)'; for (let i = 0; i < 8; i++) x.fillRect(-w * 0.4, -h * 0.4 + i * h * 0.1, w * (0.5 + r() * 0.3), 2); leke(3, '#6a5030'); break;
    case 'sac': case 'gemisac': dol(renk); if (ad === 'gemisac') { x.fillStyle = 'rgba(150,164,156,.6)'; x.fillRect(-w / 2, -h / 2, w, h * 0.55); x.fillStyle = 'rgba(20,24,24,.7)'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(-w * 0.44 + i * w * 0.146, h * 0.42, 3.4, 0, 7); x.fill(); } } leke(9, '#6a2f14'); leke(5, '#2a140a'); isik(0.26); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo((r() - 0.5) * w, (r() - 0.5) * h); x.lineTo((r() - 0.5) * w, (r() - 0.5) * h); x.stroke(); } break;
    case 'lastik': { const q = Math.min(w, h) / 2; x.lineWidth = q * 0.42; x.strokeStyle = '#1c1c1e'; x.beginPath(); x.arc(0, 0, q * 0.76, 0, 7); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = 'rgba(120,115,110,.5)'; x.beginPath(); x.arc(0, 0, q * 0.9, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, q * 0.62, 0, 7); x.stroke(); break; }
    case 'jant': case 'disli': { const q = Math.min(w, h) / 2, n = ad === 'disli' ? 12 : 5; x.fillStyle = ad === 'disli' ? renk : '#9aa0a4'; x.beginPath(); if (ad === 'disli') for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * 6.283, d = i % 4 < 2 ? q : q * 0.82; x.lineTo(Math.cos(a) * d, Math.sin(a) * d); } else x.arc(0, 0, q, 0, 7); x.fill(); x.fillStyle = 'rgba(12,12,14,.8)'; for (let i = 0; i < n; i++) { const a = i / n * 6.283; x.beginPath(); x.arc(Math.cos(a) * q * 0.55, Math.sin(a) * q * 0.55, q * (ad === 'disli' ? 0.09 : 0.2), 0, 7); x.fill(); } x.beginPath(); x.arc(0, 0, q * 0.2, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 2; x.beginPath(); x.arc(-1, -1, q * 0.78, 2.6, 5.2); x.stroke(); break; }
    case 'boru': { const q = Math.min(h, w * 0.22); const g = x.createLinearGradient(0, -q / 2, 0, q / 2); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(0.28, 'rgba(255,250,235,.5)'); g.addColorStop(0.55, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); for (const f of [renk, g]) { x.fillStyle = f; x.fillRect(-w / 2, -q / 2, w, q); x.fillRect(-w / 2, -q * 0.7, q * 0.4, q * 1.4); x.fillRect(w / 2 - q * 0.4, -q * 0.7, q * 0.4, q * 1.4); } break; }
    case 'tel': case 'halat': x.lineCap = 'round'; for (let i = 0; i < (ad === 'tel' ? 5 : 2); i++) { const L = ad === 'tel' ? 3 : 15; const e = [(r() - 0.5) * w, (r() - 0.5) * h, (r() - 0.5) * w * 1.6, (r() - 0.5) * h * 1.6, (r() - 0.5) * w * 1.6, (r() - 0.5) * h * 1.6, (r() - 0.5) * w, (r() - 0.5) * h]; for (const [c, l] of ad === 'tel' ? [['#17130f', L + 2], [['#8c3a2a', '#c8a43c', '#3a5a7a'][i % 3], L]] : [['#3a2c18', L + 5], ['#a48a5a', L], ['rgba(70,50,25,.7)', 2]]) { x.strokeStyle = c; x.lineWidth = l; if (l === 2) x.setLineDash([3, 6]); x.beginPath(); x.moveTo(e[0], e[1]); x.bezierCurveTo(...e.slice(2)); x.stroke(); x.setLineDash([]); } } break;
    case 'izgara': x.fillStyle = 'rgba(10,10,12,.85)'; x.fillRect(-w / 2, -h / 2, w, h); x.fillStyle = renk; for (let i = 0; i < 8; i++) x.fillRect(-w / 2 + i * w / 8, -h / 2, w / 20, h); x.fillRect(-w / 2, -h / 2, w, h * 0.08); x.fillRect(-w / 2, h * 0.42, w, h * 0.08); break;
    case 'blok': { x.fillStyle = renk; x.beginPath(); const p = [[-0.5, -0.38], [-0.2, -0.5], [0.42, -0.44], [0.5, 0.1], [0.3, 0.5], [-0.36, 0.44]]; p.forEach(([a, b]) => x.lineTo(a * w * (0.88 + r() * 0.12), b * h * (0.88 + r() * 0.12))); x.fill(); x.fillStyle = 'rgba(255,250,235,.14)'; x.beginPath(); x.moveTo(-w * 0.45, -h * 0.34); x.lineTo(w * 0.36, -h * 0.4); x.lineTo(w * 0.2, -h * 0.05); x.lineTo(-w * 0.3, 0); x.fill(); leke(6, '#1a1a1a'); break; }
    case 'civata': for (let i = 0; i < 5; i++) { const a = (r() - 0.5) * w, b = (r() - 0.5) * h, q = 6 + r() * 8; x.fillStyle = '#15161a'; x.beginPath(); x.arc(a + 1.5, b + 1.5, q + 1, 0, 7); x.fill(); x.fillStyle = i % 2 ? '#8a9298' : '#a07040'; x.beginPath(); for (let j = 0; j < 6; j++) x.lineTo(a + Math.cos(j * 1.047) * q, b + Math.sin(j * 1.047) * q); x.fill(); } break;
    case 'kabuk': for (let i = 0; i < 6; i++) { const a = (r() - 0.5) * w, b = (r() - 0.5) * h, q = 8 + r() * 9; x.fillStyle = ['#c8c0a8', '#8a9a94', '#5a6a70'][i % 3]; x.beginPath(); x.ellipse(a, b, q, q * 0.7, r() * 6, 0, 7); x.fill(); x.strokeStyle = 'rgba(20,30,30,.5)'; x.lineWidth = 1.4; for (let j = 1; j < 4; j++) { x.beginPath(); x.ellipse(a, b, q * j / 4, q * 0.7 * j / 4, 0, 0, 7); x.stroke(); } } break;
    case 'curuf': case 'damar': { const n = 7, p = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * 0.5, q = 0.3 + r() * 0.2; p.push([Math.cos(a) * w * q, Math.sin(a) * h * q]); } const o = [(r() - 0.5) * w * 0.2, (r() - 0.5) * h * 0.2]; for (let i = 0; i < n; i++) { x.fillStyle = renk; x.beginPath(); x.moveTo(...o); x.lineTo(...p[i]); x.lineTo(...p[(i + 1) % n]); x.fill(); x.fillStyle = i % 2 ? `rgba(180,190,255,${r() * 0.24})` : `rgba(0,0,8,${r() * 0.45})`; x.fill(); } if (ad === 'damar') { x.strokeStyle = r() < 0.5 ? '#b8683a' : '#5a7ad8'; x.lineWidth = 4 + r() * 4; x.beginPath(); x.moveTo(...p[0]); x.quadraticCurveTo(o[0], o[1], ...p[3]); x.stroke(); } break; }
  }
}
const ara = () => new Promise((r) => setTimeout(r, 0)); // yükleme sırasında ağ kalp atışı kesilmesin
export async function dokuDizisi() {
  const A = new Uint8Array(N * N * 4 * 5), B = new Uint8Array(N * N * 4 * 5);
  const kur = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c.getContext('2d', { willReadFrequently: true }); }; const x = kur(), y = kur(), f = kur(); // renk, yükseklik, metal
  for (let k = 0; k < PALET.length; k++) { const P = PALET[k];
    const r = rasgele(31 + k * 7); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = P.taban; x.fillRect(0, 0, N, N); y.setTransform(1, 0, 0, 1, 0, 0); y.fillStyle = '#101010'; y.fillRect(0, 0, N, N); f.setTransform(1, 0, 0, 1, 0, 0); f.fillStyle = '#000'; f.fillRect(0, 0, N, N);
    for (let i = 0; i < 700; i++) { x.fillStyle = i % 2 ? P.ara : P.r[(r() * P.r.length) | 0]; x.globalAlpha = 0.25; x.beginPath(); x.arc(r() * N, r() * N, 4 + r() * 16, 0, 7); x.fill(); } x.globalAlpha = 1;
    const say = k === 4 ? 330 : 430;
    for (let i = 0; i < say; i++) {
      const u = i / say, ad = P.sekil[(r() * P.sekil.length) | 0], b = (1.25 - 0.7 * u) * (0.6 + r() * 0.8), uz = { tahta: [210, 34], boru: [230, 60], sac: [190, 130], gemisac: [220, 130], karton: [130, 100], bez: [140, 110], teneke: [56, 34], sise: [70, 24], kagit: [70, 90], lastik: [120, 120], jant: [84, 84], tel: [140, 90], halat: [200, 120], izgara: [120, 70], blok: [170, 130], disli: [120, 120], civata: [70, 60], kabuk: [80, 70], curuf: [190, 160], damar: [180, 140] }[ad], w = uz[0] * b, h = uz[1] * b, px = r() * N, py = r() * N, a = r() * 6.283, renk = P.r[(r() * P.r.length) | 0], tohum = (r() * 1e9) | 0, yuk = 60 + u * 150 + r() * 40, met = /sac|boru|jant|disli|civata|izgara|teneke/.test(ad) ? 200 : ad === 'curuf' || ad === 'damar' ? 90 : 0, L = Math.hypot(w, h) * 0.55 + 8;
      for (const ox of [-N, 0, N]) for (const oz of [-N, 0, N]) { const cx = px + ox, cy = py + oz; if (cx < -L || cy < -L || cx > N + L || cy > N + L) continue;
        const co = Math.cos(a), si = Math.sin(a); x.setTransform(co, si, -si, co, cx + 5, cy + 7); x.fillStyle = 'rgba(0,0,0,.42)'; if (ad !== 'tel' && ad !== 'halat' && ad !== 'civata' && ad !== 'kabuk') { x.beginPath(); if (ad === 'lastik' || ad === 'jant' || ad === 'disli') x.arc(0, 0, w / 2, 0, 7); else x.rect(-w / 2, -h / 2, w, ad === 'boru' ? h * 0.8 : h); x.fill(); }
        x.setTransform(co, si, -si, co, cx, cy); sekilCiz(x, ad, w, h, renk, rasgele(tohum));
        for (const [q, v] of [[y, yuk], [f, met]]) { q.setTransform(co, si, -si, co, cx, cy); q.fillStyle = `rgb(${v | 0},${v | 0},${v | 0})`; q.beginPath(); if (ad === 'lastik') { q.lineWidth = w * 0.2; q.strokeStyle = q.fillStyle; q.arc(0, 0, w * 0.38, 0, 7); q.stroke(); continue; } if (ad === 'jant' || ad === 'disli') q.arc(0, 0, w / 2, 0, 7); else if (ad === 'boru') q.rect(-w / 2, -Math.min(h, w * 0.22) / 2, w, Math.min(h, w * 0.22)); else if (ad === 'tel' || ad === 'halat' || ad === 'civata' || ad === 'kabuk') continue; else if (ad === 'bez' || ad === 'curuf' || ad === 'damar' || ad === 'blok') q.ellipse(0, 0, w * 0.44, h * 0.44, 0, 0, 7); else q.rect(-w / 2, -h / 2, w, h); q.fill(); } }
    }
    const R = x.getImageData(0, 0, N, N).data, H = y.getImageData(0, 0, N, N).data, F = f.getImageData(0, 0, N, N).data, o = k * N * N * 4, Y2 = new Float32Array(N * N); for (let i = 0, q = 0; i < Y2.length; i++, q += 4) Y2[i] = (H[q] + R[q + 1] * 0.35) * 0.028;
    for (let j = 0, q = 0; j < N; j++) { const a = j * N, ust = ((j - 1) & (N - 1)) * N, alt = ((j + 1) & (N - 1)) * N; for (let i = 0; i < N; i++, q += 4) {
      const dx = Y2[a + ((i + 1) & (N - 1))] - Y2[a + ((i - 1) & (N - 1))], dy = Y2[alt + i] - Y2[ust + i], l = 127 / Math.sqrt(dx * dx + dy * dy + 1), m = F[q], g = R[q + 1];
      A[o + q] = R[q]; A[o + q + 1] = g; A[o + q + 2] = R[q + 2]; A[o + q + 3] = m > 60 ? 110 + g * 0.35 : k === 3 ? 150 + g * 0.2 : k === 4 ? 70 + g * 0.4 : 225;
      B[o + q] = 128 - dx * l; B[o + q + 1] = 128 - dy * l; B[o + q + 2] = H[q]; B[o + q + 3] = m;
    } } await ara();
  }
  const yap = (v, s) => { const t = new T.DataArrayTexture(v, N, N, 5); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (s) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; return t; }; // yüklenince işlemci kopyası (20 MB) bırakılır
  return [yap(A, true), yap(B, false)];
}

export function yiginMalzeme(D, dokular) {
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 1, vertexColors: true });
  return yamala(m, 'yigin', (s) => {
    dunyaVar(s); delikYama(s, D, 0.42); lambaYama(s, D); Object.assign(s.uniforms, { tKat: { value: dokular[0] }, tKan: { value: dokular[1] }, tG: { value: gurultuDokusu() }, uIz: D.uIz, uIzR: D.uIzR, uT: D.uT });
    s.fragmentShader = ekle(s.fragmentShader, '#include <common>', `precision highp sampler2DArray; uniform sampler2DArray tKat, tKan; uniform sampler2D tG; uniform vec4 uIz; uniform vec4 uIzR; uniform float uT; float sfP, sfM, sfO; vec3 sfN2;
      vec4 orn( sampler2DArray t, vec3 q, vec3 dx, vec3 dy, vec3 w, float k ) { vec4 c = vec4( 0.0 ); if ( w.x > 0.02 ) c += w.x * textureGrad( t, vec3( q.zy, k ), dx.zy, dy.zy ); if ( w.y > 0.02 ) c += w.y * textureGrad( t, vec3( q.xz, k ), dx.xz, dy.xz ); if ( w.z > 0.02 ) c += w.z * textureGrad( t, vec3( q.xy, k ), dx.xy, dy.xy ); return c; }`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', `{ vec3 n = normalize( vSfN ), w = pow( abs( n ), vec3( 6.0 ) ); w /= w.x + w.y + w.z; w = max( w - 0.02, 0.0 ); w /= w.x + w.y + w.z; vec3 q = vSfW / ${DOSEME.toFixed(1)}; q.y *= -1.0; vec3 dx = dFdx( q ), dy = dFdy( q );
      vec4 g = texture2D( tG, vSfW.xz * 0.021 ), g2 = texture2D( tG, vSfW.xz * 0.11 + vSfW.y * 0.05 ); float y = vSfW.y + ( g2.r - 0.5 ) * 0.8 + ( g.a - 0.5 ) * 0.5; float k = y > -1.0 ? 0.0 : y > -6.0 ? 1.0 : y > -12.0 ? 2.0 : y > -19.0 ? 3.0 : 4.0;
      vec4 a = orn( tKat, q, dx, dy, w, k ), b = orn( tKan, q, dx, dy, w, k ); vec4 bx = w.x > 0.02 ? textureGrad( tKan, vec3( q.zy, k ), dx.zy, dy.zy ) : vec4( 0.5 ), by = w.y > 0.02 ? textureGrad( tKan, vec3( q.xz, k ), dx.xz, dy.xz ) : vec4( 0.5 ), bz = w.z > 0.02 ? textureGrad( tKan, vec3( q.xy, k ), dx.xy, dy.xy ) : vec4( 0.5 );
      vec2 e = bx.xy * 2.0 - 1.0, f = by.xy * 2.0 - 1.0, h = bz.xy * 2.0 - 1.0; sfN2 = vec3( f.x * w.y + h.x * w.z, -e.y * w.x - h.y * w.z, e.x * w.x + f.y * w.y ) * 1.25;
      vec3 c = a.rgb; if ( k < 0.5 ) c *= mix( vec3( 1.12, 1.0, 0.86 ), vec3( 0.86, 0.98, 1.12 ), smoothstep( 0.35, 0.65, g.r ) ) * ( 0.8 + 0.5 * g2.a ); else c *= 0.84 + 0.36 * g2.a;
      float ince = texture2D( tG, vSfW.xz * 0.9 + vSfW.y * 0.7 ).a; vec4 g3 = texture2D( tG, vSfW.xz * 0.31 + vSfW.y * 0.17 );
      float kn = smoothstep( 21.0, 25.3, max( abs( vSfW.x ), abs( vSfW.z ) ) + ( g3.r - 0.5 ) * 3.0 ) * step( vSfW.y, 2.2 ) * step( -1.4, vSfW.y ) * step( max( abs( vSfW.x ), abs( vSfW.z ) ), 26.0 ); float kirli = smoothstep( 0.42, 0.7, g2.a * 0.55 + g3.r * 0.5 + ( 0.45 - b.b ) * 0.55 ) * ( 0.35 + 0.65 * smoothstep( 0.35, 0.8, n.y ) ); kirli = max( kirli, smoothstep( 0.75, 0.0, abs( vSfW.y ) + g3.a * 0.45 ) * smoothstep( 0.6, 0.9, n.y ) * step( -0.6, vSfW.y ) * step( k, 0.5 ) );
      vec3 kr = k < 0.5 ? vec3( 0.235, 0.155, 0.092 ) : k < 1.5 ? vec3( 0.2, 0.1, 0.055 ) : k < 2.5 ? vec3( 0.17, 0.165, 0.16 ) : k < 3.5 ? vec3( 0.085, 0.135, 0.125 ) : vec3( 0.05, 0.05, 0.08 ); kirli = max( kirli, kn ); kr = mix( kr, vec3( 0.165, 0.108, 0.066 ), kn ); c = mix( c, kr * ( 0.55 + 0.9 * ince ) * ( 0.7 + 0.6 * g3.a ), kirli * 0.88 ); c *= 0.82 + 0.36 * ince; float cizgi = smoothstep( 0.32, 0.0, abs( y + 1.0 ) ) + smoothstep( 0.32, 0.0, abs( y + 6.0 ) ) + smoothstep( 0.36, 0.0, abs( y + 12.0 ) ) + smoothstep( 0.36, 0.0, abs( y + 19.0 ) ); c = mix( c, c * vec3( 0.42, 0.36, 0.32 ), cizgi * 0.8 );
      sfO = ( 0.35 + 0.65 * smoothstep( 0.02, 0.45, b.b ) ) * diffuseColor.r; diffuseColor.rgb = c * 1.32 * ( 0.5 + 0.5 * sfO ); sfP = clamp( a.a + ( ince - 0.5 ) * 0.2, 0.1, 1.0 ); sfM = b.a * ( k > 1.5 && k < 2.5 ? 0.55 : 0.4 ) * ( 1.0 - kirli ); sfP = mix( sfP, 0.95, kirli ); sfN2 *= 1.0 - kirli * 0.6;
      if ( uIz.w > 0.001 ) { float d = length( vSfW - uIz.xyz ), r = uIzR.x; float hl = smoothstep( 0.075, 0.0, abs( d - r ) ) * ( 0.55 + 0.45 * step( 0.5, fract( atan( vSfW.z - uIz.z, vSfW.x - uIz.x ) * 2.546 + uT * 0.35 ) ) ); float ic = smoothstep( r, 0.0, d ) * 0.10; diffuseColor.rgb += uIzR.yzw * ( hl * 0.85 + ic ) * uIz.w; } }`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <roughnessmap_fragment>', 'roughnessFactor = sfP;'); s.fragmentShader = ekle(s.fragmentShader, '#include <metalnessmap_fragment>', 'metalnessFactor = sfM;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <normal_fragment_maps>', 'normal = normalize( normal + ( viewMatrix * vec4( sfN2, 0.0 ) ).xyz );');
    s.fragmentShader = ekle(s.fragmentShader, '#include <emissivemap_fragment>', 'if ( uIz.w > 0.001 ) { float d = length( vSfW - uIz.xyz ); totalEmissiveRadiance += uIzR.yzw * smoothstep( 0.05, 0.0, abs( d - uIzR.x ) ) * uIz.w * 0.5 * step( 0.5, fract( atan( vSfW.z - uIz.z, vSfW.x - uIz.x ) * 2.546 + uT * 0.35 ) ); }');
    s.fragmentShader = ekle(s.fragmentShader, '#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= sfO; reflectedLight.indirectSpecular *= sfO * sfO;');
  });
}

// ---- Döküntü türleri: [ad, katman, pay, ölçek alt-üst, gömülme, büyük mü] ----
const TURLER = [
  ['karton', 0, 6, 0.7, 1.5, 0.15, 1], ['kalas', 0, 7, 0.8, 1.5, 0.02, 1], ['buz', 0, 1.6, 0.8, 1, 0.45, 1], ['camasir', 0, 2, 0.8, 1.05, 0.25, 1], ['koltuk', 0, 1, 0.55, 0.7, 0.18, 1], ['dolap', 0, 2.5, 0.7, 1, 0.25, 1], ['yatak', 0, 1.6, 0.6, 0.75, 0.2, 1], ['bisiklet', 0, 2.4, 0.9, 1.1, 0.05, 1], ['varil', 0, 2, 0.8, 1.05, 0.1, 1], ['sac', 0, 5, 0.6, 1.1, 0.02, 1], ['masa', 0, 2, 0.6, 1, 0.2, 1], ['lamba', 0, 1.2, 0.6, 0.8, 0.1, 1],
  ['araba0', 1, 3.2, 1, 1, 0.42, 2], ['araba1', 1, 3.2, 1, 1, 0.42, 2], ['sac', 1, 8, 0.8, 1.6, 0.02, 1], ['varil', 1, 3, 0.8, 1.1, 0.15, 1], ['demet', 1, 4, 0.7, 1.2, 0.05, 1], ['kiris', 1, 3, 0.7, 1.1, 0.06, 1], ['uzunboru', 1, 3, 0.7, 1.2, 0.04, 1],
  ['blok', 2, 8, 0.7, 1.6, 0.2, 1], ['kiris', 2, 7, 0.8, 1.5, 0.06, 1], ['carkbuyuk', 2, 5, 0.6, 1.5, 0.05, 1], ['uzunboru', 2, 7, 0.8, 1.6, 0.05, 1], ['demet', 2, 4, 0.8, 1.4, 0.05, 1], ['makara', 2, 3, 0.7, 1.2, 0.2, 1],
  ['gemisac', 3, 9, 0.8, 1.7, 0.04, 1], ['kalas', 3, 8, 0.9, 1.7, 0.02, 1], ['zincir', 3, 5, 0.9, 1.7, 0.02, 1], ['uzunboru', 3, 4, 0.8, 1.5, 0.05, 1], ['varil', 3, 3, 0.8, 1.1, 0.2, 1], ['makara', 3, 2, 0.7, 1.1, 0.25, 1],
  ['dipkaya', 4, 9, 0.7, 1.9, 0.2, 1], ['dipkristal', 4, 5, 0.7, 1.7, 0.1, 1], ['kiris', 4, 2, 0.8, 1.3, 0.1, 1],
];
const KUCUK = [[0, 1, 2, 3, 4, 5, 16], [6, 7, 8, 9, 10, 13], [12, 13, 14, 15, 17, 16], [18, 19, 20, 21, 22, 23], [24, 25, 26, 27]];

export async function yiginKur(K) {
  const { motor, sim, D } = K, A = sim.arazi, kok = new T.Group(); kok.name = 'yigin'; motor.sahne.add(kok);
  const dokular = await dokuDizisi(), mat = yiginMalzeme(D, dokular); K.atik.push(...dokular);
  // ---- arazi yamaları: her kare 2x2'ye bölünür, ufak yumrular eklenir ----
  const B = PB * 2, V1 = B + 1, dizin = (() => { const I = new Uint16Array(B * B * 6); let q = 0; for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) { const a = j * V1 + i; if ((i + j) & 1) I.set([a, a + V1, a + 1, a + 1, a + V1, a + V1 + 1], q); else I.set([a, a + V1, a + V1 + 1, a, a + V1 + 1, a + 1], q); q += 6; } return new T.BufferAttribute(I, 1); })();
  const yumru = new Float32Array((NV * 2) ** 2); { const W = NV * 2; for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = i * 0.2, z = j * 0.2; let v = 0; for (const [o, g] of [[1.1, 0.5], [0.52, 0.34]]) { const cx = Math.floor(x / o), cz = Math.floor(z / o); v += (kare3(cx, cz, 5) - 0.5) * g; } yumru[j * W + i] = v * 0.26 + (kare3(i, j, 9) - 0.5) * 0.05; } }
  const ambarda = (x, z) => x > VAPUR.x0 - 0.05 && x < VAPUR.x1 + 0.05 && z > VAPUR.z0 - 0.05 && z < VAPUR.z1 + 0.05;
  const h2 = (i, j) => { // yarım kareli ağda yükseklik (m)
    if (i < 0) i = 0; if (j < 0) j = 0; if (i > (NV - 1) * 2) i = (NV - 1) * 2; if (j > (NV - 1) * 2) j = (NV - 1) * 2; const a = i >> 1, b = j >> 1, h = A.h, k = b * NV + a; let v;
    if (i & 1) v = j & 1 ? (h[k] + h[k + 1] + h[k + NV] + h[k + NV + 1]) / 4 : (h[k] + h[k + 1]) / 2; else v = j & 1 ? (h[k] + h[k + NV]) / 2 : h[k]; v /= 100;
    const x = i * 0.2 - YARI, z = j * 0.2 - YARI, kenar = Math.min(YARI - Math.abs(x), YARI - Math.abs(z)); if (v <= -12.98 && ambarda(x, z)) { const a = VAPUR.ambar; return A.ambar && x > a.x0 - 0.45 && x < a.x1 + 0.45 && z > a.z0 - 0.45 && z < a.z1 + 0.45 ? -17.2 : v - 0.16; } const g = yum(0.02, 0.9, kenar) * yum(0.03, 0.4, Math.abs(v)); return v + yumru[j * NV * 2 + i] * g;
  };
  const yamalar = [], AGN = V1 * V1; // çizim sayısı için 2x2 yama tek ağda; yalnız değişen dörtte bir yüklenir
  const dizin4 = (() => { const a = dizin.array, I = new Uint16Array(a.length * 4); for (let q = 0; q < 4; q++) for (let i = 0; i < a.length; i++) I[q * a.length + i] = a[i] + q * AGN; return new T.BufferAttribute(I, 1); })(), aglar = Array.from({ length: (PN / 2) ** 2 }, () => { const g = new T.BufferGeometry(); for (const a of ['position', 'normal', 'color']) { const q = new T.BufferAttribute(new Float32Array(AGN * 4 * 3), 3); q.setUsage(T.DynamicDrawUsage); g.setAttribute(a, q); } g.setIndex(dizin4); g.boundingSphere = new T.Sphere(new T.Vector3(), 12); const o = new T.Mesh(g, mat); o.receiveShadow = o.castShadow = true; o.matrixAutoUpdate = false; kok.add(o); return { g, o, mn: [0, 0, 0, 0], mx: [0, 0, 0, 0] }; });
  for (let pj = 0; pj < PN; pj++) for (let pi = 0; pi < PN; pi++) yamalar.push({ ag: aglar[(pj >> 1) * (PN / 2) + (pi >> 1)], q: (pj & 1) * 2 + (pi & 1), pi, pj, s: -1 });
  const HY = new Float32Array((V1 + 2) ** 2), W2 = V1 + 2;
  function yamaKur(y) {
    const i0 = y.pi * B, j0 = y.pj * B, G = y.ag, A4 = G.g.attributes, P = A4.position.array, Q = A4.normal.array, C = A4.color.array, bas = y.q * AGN * 3; let mn = 1e9, mx = -1e9;
    for (let j = -1; j <= V1; j++) for (let i = -1; i <= V1; i++) HY[(j + 1) * W2 + i + 1] = h2(i0 + i, j0 + j);
    for (let j = 0, k = bas; j < V1; j++) for (let i = 0; i < V1; i++, k += 3) {
      const q = (j + 1) * W2 + i + 1, h = HY[q], dx = (HY[q - 1] - HY[q + 1]) / 0.4, dz = (HY[q - W2] - HY[q + W2]) / 0.4, l = Math.hypot(dx, 1, dz); P[k] = (i0 + i) * 0.2 - YARI; P[k + 1] = h; P[k + 2] = (j0 + j) * 0.2 - YARI; Q[k] = dx / l; Q[k + 1] = 1 / l; Q[k + 2] = dz / l; if (h < mn) mn = h; if (h > mx) mx = h;
      const oy = (HY[q - 1] + HY[q + 1] + HY[q - W2] + HY[q + W2]) / 4 - h, ao = kis(1 - oy * 2.2, 0.35, 1.12); C[k] = ao; C[k + 1] = C[k + 2] = ao;
    }
    for (const a of ['position', 'normal', 'color']) { A4[a].addUpdateRange(bas, AGN * 3); A4[a].needsUpdate = true; } G.mn[y.q] = mn; G.mx[y.q] = mx; const a = Math.min(...G.mn), b = Math.max(...G.mx), bs = G.g.boundingSphere; bs.center.set(((y.pi >> 1) * 2 + 1) * 6.4 - YARI, (a + b) / 2, ((y.pj >> 1) * 2 + 1) * 6.4 - YARI); bs.radius = Math.hypot(9.2, (b - a) / 2) + 0.3;
  }

  // ---- döküntü ----
  const doku = dokuntuGeo(motor), mB = hurdaMalzeme(D, { pas: 0.42, yakin: true, tohum: true }), tipler = [], ekle1 = (parcalar, en, golge) => { const l = parcalar.map(({ g, m }) => { const o = new T.InstancedMesh(g, m, en); o.count = 0; o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.instanceColor = new T.InstancedBufferAttribute(new Float32Array(en * 3).fill(1), 3); o.frustumCulled = false; o.castShadow = golge; o.receiveShadow = true; kok.add(o); return o; }); tipler.push({ l, en, sahip: new Int32Array(en), n: 0, kirli: false }); return tipler.length - 1; };
  const kullanilan = new Map(); const tipAl = (ad, buyuk) => { if (kullanilan.has(ad)) return kullanilan.get(ad); let p; if (ad.startsWith('araba')) p = arabaParca(K, ad === 'araba0' ? 't_sedan_granito' : 't_wagon_rapadura', mB); else p = [{ g: doku[ad], m: mB }]; const no = p[0].g ? ekle1(p, buyuk ? 420 : 900, true) : -1; kullanilan.set(ad, no); return no; };
  const listeB = [[], [], [], [], []]; for (const t of TURLER) { if (!t[0].startsWith('araba') && !doku[t[0]]) continue; for (let i = 0; i < t[2] * 2; i++) listeB[t[1]].push([tipAl(t[0], true), t[3], t[4], t[5], t[6]]); }
  const listeK = KUCUK.map((l, k) => l.map((c) => { const ad = 'e' + c; if (!kullanilan.has(ad)) kullanilan.set(ad, ekle1([{ g: esyaGeo(c, motor, true), m: mB }], 1500, false)); return [kullanilan.get(ad), 0.62, 1.15, 0.03, 0]; }));
  for (const a in doku) if (!kullanilan.has(a)) doku[a].dispose();
  // noktalar
  await ara();
  const NK = [], ekleN = (adim, b) => { for (let z = -YARI + adim / 2; z < YARI; z += adim) for (let x = -YARI + adim / 2; x < YARI; x += adim) { const i = NK.length, u = kare3(i, b, 1), v = kare3(i, b, 2); const px = x + (u - 0.5) * adim * 0.95, pz = z + (v - 0.5) * adim * 0.95; NK.push({ x: px, z: pz, b, t: -1, s: -1, bant: 1e9 }); } }; ekleN(1.42, 1); ekleN(0.6, 0);
  const yamaN = Array.from({ length: PN * PN }, () => []); NK.forEach((n, i) => yamaN[Math.min(PN - 1, ((n.z + YARI) / 6.4) | 0) * PN + Math.min(PN - 1, ((n.x + YARI) / 6.4) | 0)].push(i));
  const M = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3(), nn = new T.Vector3(), UP = new T.Vector3(0, 1, 0), c = new T.Color();
  const cikar = (i) => { const n = NK[i]; if (n.t < 0) return; const t = tipler[n.t], son = --t.n; if (n.s !== son) { const k = t.sahip[son]; for (const o of t.l) { o.instanceMatrix.array.copyWithin(n.s * 16, son * 16, son * 16 + 16); o.instanceColor.array.copyWithin(n.s * 3, son * 3, son * 3 + 3); } t.sahip[n.s] = k; NK[k].s = n.s; } t.kirli = true; n.t = -1; };
  const RENK = [[0.86, 0.78, 0.68], [0.95, 0.8, 0.7], [0.9, 0.93, 0.96], [0.72, 0.86, 0.84], [0.85, 0.88, 1.05]];
  function noktaKur(i) {
    const n = NK[i], h = A.yuk(n.x, n.z), hx = A.yuk(n.x + 0.45, n.z) - A.yuk(n.x - 0.45, n.z), hz = A.yuk(n.x, n.z + 0.45) - A.yuk(n.x, n.z - 0.45);
    const kay = kare3(i, 7, 3), bant = Math.floor(h / (n.b ? 1.1 : 0.55) + kay), k = katmanNo(h * 100 - 4), h0 = A.ilk[Math.round((n.z + YARI) / HUCRE) * NV + Math.round((n.x + YARI) / HUCRE)] / 100;
    const r1 = kare3(i, bant, 11), r2 = kare3(i, bant, 12), r3 = kare3(i, bant, 13), r4 = kare3(i, bant, 14), L = n.b ? listeB[k] : listeK[k]; let d = L[(r1 * L.length) | 0];
    let gizli = (h < 0.28 && h0 < 0.4 && h > -0.3) || (n.b ? r2 > 0.8 : r2 > 0.86) || (h < -12.8 && h > -16.6 && ambarda(n.x, n.z)); const eg = Math.hypot(hx, hz) / 0.9; if (d && d[4] === 2 && (eg > 1.5 || r2 > 0.45)) d = L[(r3 * L.length) | 0]; if (!d || d[0] < 0) gizli = true;
    if (n.z > 24.6 || Math.abs(n.x) > 25) gizli = gizli || n.b; if (gizli) { cikar(i); return; }
    const t = tipler[d[0]]; if (n.t !== d[0]) { cikar(i); if (t.n >= t.en) return; n.t = d[0]; n.s = t.n++; t.sahip[n.s] = i; }
    const o = d[1] + (d[2] - d[1]) * r3; nn.set(-hx / 0.9, 1, -hz / 0.9).normalize(); nn.lerp(UP, n.b ? 0.25 : 0.1).normalize(); q.setFromUnitVectors(UP, nn); const dev = n.b ? (d[4] === 2 ? 0.35 : 0.5) : 1.3; e.set((r1 * 7 % 1 - 0.5) * 2 * dev, r4 * 6.283, (r3 * 5 % 1 - 0.5) * 2 * dev, 'YXZ'); q2.setFromEuler(e); q.multiply(q2);
    p.set(n.x, h, n.z).addScaledVector(nn, d[3] * o * (n.b ? 1 : 1) + (n.b ? 0 : 0.04)); s.setScalar(o); M.compose(p, q, s); const R = RENK[k], g = 0.62 + r2 * 0.5, f = (r4 - 0.5) * 0.2; c.setRGB(R[0] * (g + f), R[1] * g, R[2] * (g - f)); if (d[4] === 2) { const w = [[0.9, 0.5, 0.36], [0.5, 0.66, 0.74], [0.86, 0.78, 0.6], [0.56, 0.64, 0.5]][(r4 * 4) | 0]; c.setRGB(w[0], w[1], w[2]); }
    for (const u of t.l) { M.toArray(u.instanceMatrix.array, n.s * 16); c.toArray(u.instanceColor.array, n.s * 3); } t.kirli = true;
  }
  // ---- yenileme sırası ----
  const ds = new Int32Array(PN * PN).fill(-1); let baslangic = true;
  function guncelle(P, butce = 5) {
    let is = 0; const sira = []; for (let i = 0; i < yamalar.length; i++) if (yamalar[i].s !== A.surum[i]) { const y = yamalar[i], dx = (y.pi + 0.5) * 6.4 - YARI - P[0], dz = (y.pj + 0.5) * 6.4 - YARI - P[2]; sira.push([dx * dx + dz * dz, i]); }
    if (sira.length) { sira.sort((a, b) => a[0] - b[0]); for (const [, i] of sira) { if (is >= butce * 2 && !baslangic) break; yamaKur(yamalar[i]); yamalar[i].s = A.surum[i]; is++; } }
    if (is < butce || baslangic) for (let i = 0; i < ds.length; i++) if (ds[i] !== A.surum[i] && yamalar[i].s === A.surum[i]) { for (const n of yamaN[i]) noktaKur(n); ds[i] = A.surum[i]; if (++is >= butce && !baslangic) break; }
    for (const t of tipler) if (t.kirli) { t.kirli = false; for (const o of t.l) { o.count = t.n; o.visible = t.n > 0; o.instanceMatrix.clearUpdateRanges(); o.instanceMatrix.addUpdateRange(0, t.n * 16); o.instanceMatrix.needsUpdate = true; o.instanceColor.clearUpdateRanges(); o.instanceColor.addUpdateRange(0, t.n * 3); o.instanceColor.needsUpdate = true; } } baslangic = false;
  }
  guncelle([0, 0, 0]); return { kok, guncelle, hepsi() { for (const y of yamalar) y.s = -1; ds.fill(-1); }, say: () => tipler.reduce((a, t) => a + t.n, 0), mat, mB };
}

// Trafik arabası paketinden örneklenebilir hurda araba: [dokulu gövde, köşe renkli kalan]
export function arabaParca(K, ad, mHurda, pas = 1) {
  const { motor } = K; if (!motor.varlik.var(ad)) return [{}]; const a = motor.arac(ad), dok = [], dig = []; a.kok.updateMatrixWorld(true);
  a.kok.traverse((o) => { if (!o.isMesh) return; const g = o.geometry; if (o.material.map) dok.push({ g, m: o.matrixWorld.clone(), mat: o.material }); else if (g.attributes.color && g.attributes.aMR) dig.push({ g, m: o.matrixWorld.clone(), hazir: 1 }); else { const c = o.material.transparent ? [0.05, 0.07, 0.08] : [0.5, 0.5, 0.5]; dig.push({ g, m: o.matrixWorld.clone(), renk: c, mr: [0.3, 0.25] }); } });
  const cik = []; const bir = K.birlestir;
  if (dok.length) { const m = dok[0].mat.clone(); m.userData = {}; m.roughness = 0.6; m.metalness = 0.25; pasla(m, K.D, pas); cik.push({ g: bir(dok, { uv: true }), m }); }
  if (dig.length) { const g = bir(dig.map((q) => ({ g: q.g, m: q.m, renk: q.renk || [1, 1, 1], mr: q.mr || [0, 0.6] })), { uv: false, renk: true }); let v = 0; const C = g.attributes.color, R = g.attributes.aMR; for (const q of dig) { const n = q.g.attributes.position.count; if (q.hazir) for (let i = 0; i < n; i++) { C.setXYZ(v + i, q.g.attributes.color.getX(i), q.g.attributes.color.getY(i), q.g.attributes.color.getZ(i)); R.setXY(v + i, q.g.attributes.aMR.getX(i), q.g.attributes.aMR.getY(i)); } v += n; } cik.push({ g, m: mHurda }); }
  a.kapat(); return cik;
}
export function pasla(m, D, guc = 1) {
  return yamala(m, 'pasli', (s) => { delikYama(s, D); lambaYama(s, D); Object.assign(s.uniforms, { uPasG: { value: guc }, tGp: { value: gurultuDokusu() } }); s.vertexShader = ekle(s.vertexShader, '#include <common>', 'varying vec3 vYer; varying float vUz;'); s.vertexShader = ekle(s.vertexShader, '#include <begin_vertex>', `vYer = position;
      #ifdef USE_INSTANCING
        vYer += instanceMatrix[ 3 ].xyz * 0.31;
      #endif`); s.vertexShader = ekle(s.vertexShader, '#include <project_vertex>', 'vUz = length( mvPosition.xyz );');
    s.fragmentShader = ekle(s.fragmentShader, '#include <common>', 'varying vec3 vYer; varying float vUz; uniform float uPasG; uniform sampler2D tGp; float sfPs;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', `if ( vUz < 1.1 && fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ) > smoothstep( 0.72, 1.02, vUz ) ) discard;
      { vec2 q = vYer.xz * 0.16 + vYer.y * vec2( 0.13, 0.21 ); float a = texture2D( tGp, q ).r, b = texture2D( tGp, q * 4.1 ).a, c = texture2D( tGp, q * 15.0 ).r; sfPs = smoothstep( 0.5, 0.66, a * 0.55 + b * 0.5 ) * uPasG; diffuseColor.rgb = mix( diffuseColor.rgb * ( 0.5 + 0.5 * b + 0.2 * c ), mix( vec3( 0.14, 0.05, 0.02 ), vec3( 0.4, 0.17, 0.065 ), c ), sfPs * 0.92 ); }`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <roughnessmap_fragment>', 'roughnessFactor = mix( roughnessFactor, 0.93, sfPs );'); s.fragmentShader = ekle(s.fragmentShader, '#include <metalnessmap_fragment>', 'metalnessFactor *= 1.0 - sfPs;'); });
}
// Babanın gök mavisi arabası: dokudaki canlı renkler gök mavisine çevrilir; beyaz, siyah ve krom kalır
export function gokAraba(motor) {
  const a = motor.arac('t_coupe_temporal', { renk: 0xffffff }); a.kok.traverse((o) => { const m = o.material; if (o.isMesh && m.map && !m.userData.gok) { m.userData.gok = 1; yamala(m, 'gok', (s) => { s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', '{ vec3 c = diffuseColor.rgb; float mx = max( c.r, max( c.g, c.b ) ), mn = min( c.r, min( c.g, c.b ) ), d = mx > 0.0 ? ( mx - mn ) / mx : 0.0; diffuseColor.rgb = mix( c, vec3( 0.16, 0.5, 0.76 ) * ( 0.8 + 0.45 * mx ), smoothstep( 0.25, 0.5, d ) * step( 0.02, mx ) ); }'); }); } }); return a;
}
