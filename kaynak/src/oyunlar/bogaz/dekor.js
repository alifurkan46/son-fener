// Boğaz Gecesi: görsel için çevre yerleşimi (belirlenimli, DOM/THREE yok). Hiçbir nesne herhangi bir yolun üstüne düşmez.
import { kis, yumusak } from './yol.js';

export const DENIZ_Y = -3;           // su yüzeyi
export const YAZILAR = ['ÇAY', 'BALIK EKMEK', 'OTEL', 'ECZANE', 'LOKANTA', 'KIRAATHANE', 'OTO TAMİR', 'FIRIN', 'PASTANE', 'ÇORBACI', 'TERZİ', 'SAHAF', 'BERBER', 'DÜĞÜN SALONU', 'MANAV', 'GECE BÜFE'];
export const NEON = ['#ff4d6d', '#35e0ff', '#ffd23f', '#9b5cff', '#4dff9d', '#ff8a3d'];

const HUCRE = 32;
class Izgara { // yol örneklerinin uzay ızgarası
  constructor(ag) {
    this.ag = ag; this.h = new Map();
    ag.yollar.forEach((y, no) => { for (let i = 0; i < y.n; i += 3) { const k = this.k(y.X[i], y.Z[i]); let l = this.h.get(k); if (!l) this.h.set(k, (l = [])); l.push(no, i); } });
  }
  k(x, z) { return Math.floor(x / HUCRE) * 100003 + Math.floor(z / HUCRE); }
  // en yakın yol: { m: kenara uzaklık, no, i, d } (menzil içinde yoksa null)
  yakin(x, z, menzil, haric = null) {
    const r = Math.ceil(menzil / HUCRE), cx = Math.floor(x / HUCRE), cz = Math.floor(z / HUCRE); let en = null, em = menzil;
    for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const l = this.h.get((cx + a) * 100003 + cz + b); if (l) for (let q = 0; q < l.length; q += 2) { const y = this.ag.yollar[l[q]], i = l[q + 1]; if (haric && haric(y, l[q], i)) continue; const m = Math.hypot(y.X[i] - x, y.Z[i] - z) - y.W[i]; if (m < em) { em = m; en = { m, no: l[q], i }; } } }
    return en;
  }
}

export function dekorKur(S) {
  if (S._dekor) return S._dekor;
  let t = [...S.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const rs = () => { t = (t + 0x6d2b79f5) >>> 0; let x = Math.imul(t ^ (t >>> 15), t | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const ag = S.ag, iz = new Izgara(ag), D = { binalar: [], agaclar: [], lambalar: [], tabelalar: [], oklar: [], konteynerler: [], vincler: [], tekneler: [], siluetler: [], kopruKuleleri: [], tunelAgizlari: [], tunelLambalari: [], buyukKule: null };
  const bos = (x, z, r) => { const q = iz.yakin(x, z, r + 1); return !q || q.m > r; };
  const dolu = new Map(), cak = (x, z, r) => { const cx = Math.floor(x / 60), cz = Math.floor(z / 60); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of dolu.get((cx + a) + ':' + (cz + b)) || []) if (Math.hypot(q[0] - x, q[1] - z) < (q[2] + r) * 0.8) return true; return false; }, isle = (x, z, r) => { const k = Math.floor(x / 60) + ':' + Math.floor(z / 60); if (!dolu.has(k)) dolu.set(k, []); dolu.get(k).push([x, z, r]); };
  const bina = (no, s, taraf, geri, en, boy, der, tip, on) => {
    const y = ag.yollar[no], o = y.ornek(s), p = y.yer(s, taraf * (o.w + geri + der / 2)), r = Math.hypot(en, der) / 2; if (!bos(p[0], p[2], der / 2 + 1.2) || cak(p[0], p[2], r)) return false;
    // köşeler de yolun dışında mı
    const cs = Math.cos(o.yaw), sn = Math.sin(o.yaw); for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const x = p[0] + sn * a * en / 2 - cs * b * der / 2, z = p[2] + cs * a * en / 2 + sn * b * der / 2; if (!bos(x, z, 1)) return false; }
    isle(p[0], p[2], r * 0.85); const yazi = on && rs() < (tip === 'eski' ? 0.4 : 0.28) ? YAZILAR[(rs() * YAZILAR.length) | 0] : null;
    D.binalar.push({ x: p[0], y: o.y - 0.3, z: p[2], yaw: o.yaw + (taraf > 0 ? Math.PI / 2 : -Math.PI / 2), en, boy, der, tip, ton: rs(), isik: 0.15 + rs() * 0.5, on: !!on, yazi, neon: yazi ? NEON[(rs() * NEON.length) | 0] : null, yol: no, s }); return true;
  };
  ag.yollar.forEach((y, no) => {
    for (const taraf of [-1, 1]) {
      let s = 6, s2 = 20;
      while (s < y.uz - 4) { // ön sıra
        const b = y.bolge(s), yan = taraf < 0 ? b.sol : b.sag; let adim = 12;
        if (yan === 'sehir') { const en = 11 + rs() * 9; bina(no, s + en / 2, taraf, 5 + rs() * 1.5, en, 14 + rs() * 24, 12 + rs() * 5, 'sehir', true); adim = en + 0.8 + (rs() < 0.12 ? 9 : 0); }
        else if (yan === 'eski') { const en = 7 + rs() * 5; bina(no, s + en / 2, taraf, 3.2, en, 7 + rs() * 8, 9 + rs() * 3, 'eski', true); adim = en + 0.3 + (rs() < 0.1 ? 6 : 0); }
        else if (yan === 'sanayi') { const en = 18 + rs() * 16; bina(no, s + en / 2, taraf, 8 + rs() * 5, en, 7 + rs() * 6, 18 + rs() * 8, 'depo', true); adim = en + 5 + rs() * 10; }
        else if (yan === 'kule') { const en = 24 + rs() * 12; bina(no, s + en / 2, taraf, 16 + rs() * 8, en, 60 + rs() * 90, en, 'gokdelen', true); adim = en + 14 + rs() * 12; }
        else if (yan === 'yesil') { const o = y.ornek(s), p = y.yer(s, taraf * (o.w + 6 + rs() * 16)); if (bos(p[0], p[2], 4)) D.agaclar.push({ x: p[0], y: o.y - 0.2, z: p[2], olcek: 0.8 + rs() * 0.9, tur: rs() < 0.6 ? 'cam' : 'cinar', yaw: rs() * 6.28, yol: no, s }); adim = 9 + rs() * 9; }
        else if (yan === 'liman') { const o = y.ornek(s), p = y.yer(s, taraf * (o.w + 9)); if (bos(p[0], p[2], 6)) { const kat = 1 + ((rs() * 4) | 0); for (let k = 0; k < kat; k++) D.konteynerler.push({ x: p[0], y: o.y + k * 2.6, z: p[2], yaw: o.yaw, renk: ['#a4452f', '#2f6f8f', '#b88a2c', '#3f7d58', '#7a7f87'][(rs() * 5) | 0], yol: no, s }); if (rs() < 0.12) { const q = y.yer(s, taraf * (o.w + 34)); if (bos(q[0], q[2], 12)) D.vincler.push({ x: q[0], y: o.y, z: q[2], yaw: o.yaw }); } } adim = 14.5; }
        s += adim;
      }
      while (s2 < y.uz - 10) { // arka sıra: ufuk çizgisi
        const b = y.bolge(s2), yan = taraf < 0 ? b.sol : b.sag; let en = 18 + rs() * 14;
        if (yan === 'sehir' || yan === 'eski' || yan === 'kule') bina(no, s2, taraf, 34 + rs() * 45, en, (yan === 'eski' ? 12 : 26) + rs() * (yan === 'eski' ? 14 : 46), en, yan === 'eski' ? 'eski' : 'sehir', false); else if (yan === 'yesil' && rs() < 0.6) bina(no, s2, taraf, 60 + rs() * 60, en, 18 + rs() * 40, en, 'sehir', false);
        s2 += en + 6 + rs() * 16;
      }
    }
    // direkler: 34 m'de bir, sırayla sağ/sol; köprüde iki yanda; tünelde tavanda
    for (let s = 12, i = 0; s < y.uz - 6; s += 34, i++) {
      const b = y.bolge(s), o = y.ornek(s); if (b.tur === 'tunel') { for (const k of [0, 17]) { const p = y.yer(Math.min(y.uz, s + k), 0, 6.1); D.tunelLambalari.push({ x: p[0], y: p[1], z: p[2], yaw: o.yaw, yol: no, s: s + k }); } continue; }
      for (const tr of b.tur === 'kopru' || b.tur === 'otoyol' ? [-1, 1] : [i % 2 ? 1 : -1]) { const p = y.yer(s, tr * (o.w + 0.9)); if (!bos(p[0], p[2], 0.4) || !ag.korkulukVar(no, s, tr)) continue; D.lambalar.push({ x: p[0], y: p[1], z: p[2], yaw: o.yaw + (tr > 0 ? Math.PI / 2 : -Math.PI / 2), taraf: tr, renk: b.tur === 'eski' || b.tur === 'sahil' ? '#ffb060' : b.tur === 'kopru' ? '#ff5470' : '#ffd9a8', yol: no, s }); }
    }
    // viraj okları (dış kenar)
    for (let s = 20; s < y.uz - 20; s += 14) { const o = y.ornek(s); if (Math.abs(o.k) < 1 / 135) continue; const tr = o.k > 0 ? 1 : -1; if (!ag.korkulukVar(no, s, tr)) continue; const p = y.yer(s, tr * (o.w + 0.5)); D.oklar.push({ x: p[0], y: p[1], z: p[2], yaw: o.yaw, yon: -tr, yol: no, s }); }
    // bölge geçişleri: tünel ağızları
    y.bolgeler.forEach((b, i) => { if (b.tur !== 'tunel') return; if (y.bolgeler[i - 1]?.tur !== 'tunel') { const o = y.ornek(b.s0); D.tunelAgizlari.push({ x: o.x, y: o.y, z: o.z, yaw: o.yaw, w: o.w, yol: no, s: b.s0, giris: true }); } if (y.bolgeler[i + 1]?.tur !== 'tunel') { const o = y.ornek(b.s1); D.tunelAgizlari.push({ x: o.x, y: o.y, z: o.z, yaw: o.yaw, w: o.w, yol: no, s: b.s1, giris: false }); } });
    // köprü kuleleri
    const kb = y.bolgeler.filter((b) => b.tur === 'kopru'); if (kb.length) { const a = kb[0].s0, z = kb[kb.length - 1].s1; for (const f of [0.26, 0.74]) { const s = a + (z - a) * f, o = y.ornek(s); D.kopruKuleleri.push({ x: o.x, y: o.y, z: o.z, yaw: o.yaw, w: o.w, h: 62, yol: no, s, bas: a, son: z }); } }
    // deniz: tekneler ve uzak siluetler
    for (let s = 60; s < y.uz; s += 170) { const b = y.bolge(s), tr = b.sol === 'deniz' || b.sol === 'bosluk' ? -1 : b.sag === 'deniz' ? 1 : 0; if (!tr || no) continue; const o = y.ornek(s), m = 60 + rs() * 230, p = y.yer(s, tr * (o.w + m)); if (bos(p[0], p[2], 40)) D.tekneler.push({ x: p[0], y: DENIZ_Y, z: p[2], yaw: rs() * 6.28, tur: m > 180 ? 'vapur' : rs() < 0.5 ? 'balikci' : 'sandal', isik: NEON[(rs() * 6) | 0] }); }
    for (let s = 200; s < y.uz; s += 520) { const b = y.bolge(s); if (no || !(b.sol === 'deniz' || b.sol === 'bosluk')) continue; const o = y.ornek(s), p = y.yer(s, -(o.w + 620 + rs() * 260)); const q = iz.yakin(p[0], p[2], 260); if (q) continue; D.siluetler.push({ x: p[0], y: DENIZ_Y, z: p[2], yaw: o.yaw + Math.PI / 2, olcek: 0.8 + rs() * 0.7, tur: ['kubbe', 'kule', 'yamac', 'kubbe', 'sur'][(rs() * 5) | 0] }); }
  });
  for (const q of S.tabelalar) { const y = ag.yollar[q.yol], o = y.ornek(q.s); D.tabelalar.push({ x: o.x, y: o.y, z: o.z, yaw: o.yaw, w: o.w, metin: q.metin, tur: q.tur, s: q.s, yol: q.yol }); }
  if (S.id === 'b5') { const y = ag.ana, s = S.etiket.b1 + 150, o = y.ornek(s); for (const [tr, geri] of [[1, 60], [-1, 60], [1, 90], [-1, 90]]) { const p = y.yer(s, tr * (o.w + geri)); if (bos(p[0], p[2], 40)) { D.binalar = D.binalar.filter((b) => Math.hypot(b.x - p[0], b.z - p[2]) > 48); D.buyukKule = { x: p[0], y: o.y, z: p[2], yaw: o.yaw, en: 44, boy: 210 }; break; } } }
  // arazi: (x,z) noktasındaki zemin yüksekliği. Yol kenarında yol kotu, uzaklaşınca tabana iner; deniz tarafında suya dalar.
  D.zemin = (x, z) => {
    const q = iz.yakin(x, z, 220, (y, no, i) => { const b = y.bolge(i * y.adim).tur; return b === 'tunel' || b === 'kopru'; }); if (!q) return DENIZ_Y - 5; const y = ag.yollar[q.no], s = q.i * y.adim, b = y.bolge(s), p = y.izdusum(x, z, s, {}), yan = p.d < 0 ? b.sol : b.sag, u = Math.max(0, q.m), h = y.Y[q.i] - 0.35;
    if (yan === 'deniz' || yan === 'bosluk') return h + (DENIZ_Y - 5 - h) * yumusak((u - 4) / 14); return h + (Math.min(h, 2) - h) * yumusak((u - 30) / 150);
  };
  S._dekor = D; return D;
}
// Yol boyunca yan şerit kesiti: her iki kenar için [kenardan uzaklık, yola göre yükseklik] noktaları. Görsel bunlardan şerit örgü çıkarır.
export const YAN_PROFIL = {
  deniz: [[0, 0.02], [0.4, 0.9], [0.9, 0.9], [1, 0.1], [4.5, 0.1], [6, -2], [14, -8]], sehir: [[0, 0.02], [0.3, 0.18], [4.8, 0.18], [40, 0.18], [130, -0.3]], eski: [[0, 0.02], [0.25, 0.16], [3, 0.16], [40, 0.16], [110, -0.3]],
  sanayi: [[0, 0.02], [0.4, 0.1], [8, 0.05], [60, 0], [130, -0.3]], yesil: [[0, 0.02], [0.4, 0.7], [0.8, 0.7], [1, 0], [20, 0.6], [80, 0.3], [140, -0.3]], liman: [[0, 0.02], [0.3, 0.12], [50, 0.1], [90, -0.3]],
  kule: [[0, 0.02], [0.3, 0.2], [14, 0.2], [70, 0.2], [130, -0.3]], tunel: [[0, 0], [0, 4.2], [-2.5, 6.6]], bosluk: [[0, 0], [0.2, 1.1], [0.6, 1.1], [0.8, -0.6]],
};
export { kis };
