// Beş görevin düzeni: kutular, modeller, ışıklar, kapılar, etkileşimler, adımlar. Saf veri.
// Kuzey = -z. Kutu: { k:[x0,y0,z0,x1,y1,z1], m:'malzeme' }  (m:'gorunmez' çizilmez)
export const OLCU = { // varlik/liste.json'dan: katı yapılan modeller
  'uzay/cargo_A': [-0.25, 0, -0.26, 0.25, 0.52, 0.26], 'uzay/cargo_B': [-0.25, 0, -0.26, 0.25, 0.52, 0.26],
  'uzay/cargo_A_stacked': [-0.51, 0, -0.51, 0.51, 1.01, 0.51], 'uzay/cargo_B_stacked': [-0.51, 0, -0.51, 0.51, 1.01, 0.51], 'uzay/cargo_A_packed': [-0.26, 0, -0.26, 0.26, 0.52, 0.26],
  'uzay/cargodepot_A': [-1.07, 0, -1.07, 1, 1.12, 1.01], 'uzay/cargodepot_B': [-1.07, 0, -1.11, 1.01, 1.02, 1.07], 'uzay/containers_A': [-0.25, 0, -0.25, 0.25, 0.2, 0.25],
  'uzay/basemodule_A': [-1.18, 0, -1, 1.07, 1, 1.18], 'uzay/basemodule_C': [-1, 0, -1, 1, 1, 1.21], 'uzay/basemodule_E': [-1.11, 0, -1.07, 1.11, 1.65, 1.21], 'uzay/basemodule_garage': [-1, 0, -1.1, 1, 1, 1.28],
  'uzay/lander_A': [-0.67, 0, -0.67, 0.7, 1.19, 0.75], 'uzay/lander_B': [-0.67, 0, -0.67, 0.7, 1.1, 0.75], 'uzay/drill_structure': [-0.88, 0, -0.88, 0.88, 2, 0.88],
  'uzay/structure_low': [-0.88, 0, -0.88, 0.88, 1, 0.88], 'uzay/structure_tall': [-0.88, 0, -0.88, 0.88, 2, 0.88], 'uzay/rocks_B': [-0.8, 0, -0.75, 0.8, 0.9, 0.75], 'uzay/rocks_A': [-0.7, 0, -0.7, 0.45, 0.3, 0.7],
  'uzay/rock_B': [-0.3, 0, -0.35, 0.3, 0.36, 0.35], 'uzay/spacetruck_large': [-0.25, -0.13, -0.57, 0.25, 0.55, 0.46], 'uzay/solarpanel': [-0.45, 0, -0.23, 0.45, 0.37, 0.22], 'uzay/windturbine_tall': [-0.1, 0, -0.1, 0.1, 3, 0.1],
  'mobilya/table_medium': [-1, 0, -1, 1, 1, 1], 'mobilya/table_medium_long': [-1.5, 0, -1, 1.5, 1, 1], 'mobilya/couch': [-1.5, 0, -0.8, 1.5, 0.7, 0.8], 'mobilya/cabinet_medium': [-1, 0, -0.5, 1, 1, 0.5], 'mobilya/bed_single_A': [-0.8, 0, -1.5, 0.8, 0.7, 1.5],
};
const PI = Math.PI;
class Yapi {
  constructor() { this.kutular = []; this.modeller = []; this.isiklar = []; this.kapilar = []; this.kopruler = []; this.etler = []; this.atlama = []; }
  k(x0, y0, z0, x1, y1, z1, m = 'duvar', ek) { this.kutular.push({ k: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)], m, ...ek }); return this; }
  zemin(x0, z0, x1, z1, y = 0, m = 'metal', kal = 0.5) { return this.k(x0, y - kal, z0, x1, y, z1, m); }
  // x boyunca duvar (z sabit). bosluk: [[merkez, genişlik, yükseklik]]
  dx(z, x0, x1, y0, y1, bosluk = [], m = 'duvar', t = 0.4) { this._d((a, b, c, d) => this.k(a, c, z - t / 2, b, d, z + t / 2, m), x0, x1, y0, y1, bosluk); return this; }
  dz(x, z0, z1, y0, y1, bosluk = [], m = 'duvar', t = 0.4) { this._d((a, b, c, d) => this.k(x - t / 2, c, a, x + t / 2, d, b, m), z0, z1, y0, y1, bosluk); return this; }
  _d(f, a, b, y0, y1, bosluk) { let u = a; for (const [c, g, h] of [...bosluk].sort((p, q) => p[0] - q[0])) { if (c - g / 2 > u + 0.01) f(u, c - g / 2, y0, y1); if (y0 + h < y1 - 0.01) f(c - g / 2, c + g / 2, y0 + h, y1); u = c + g / 2; } if (b > u + 0.01) f(u, b, y0, y1); }
  // kuzey/güney/doğu/batı: boşluk dizisi, ya da null (duvar yok)
  oda(x0, z0, x1, z1, y, h, { k = [], g = [], d = [], b = [], taban = 'metal', tavan = 'tavan', m = 'duvar' } = {}) {
    if (taban) this.zemin(x0, z0, x1, z1, y, taban); if (tavan) this.k(x0, y + h, z0, x1, y + h + 0.4, z1, tavan);
    if (k) this.dx(z0, x0, x1, y, y + h, k, m); if (g) this.dx(z1, x0, x1, y, y + h, g, m);
    if (d) this.dz(x1, z0, z1, y, y + h, d, m); if (b) this.dz(x0, z0, z1, y, y + h, b, m); return this;
  }
  // Her basamak 0.4 m yüksek, 1 m derin. yon: 'k' kuzeye çıkar, 'g' güneye
  merdiven(x0, x1, z, n, yon, y = 0, m = 'izgara') { for (let i = 0; i < n; i++) { const a = yon === 'k' ? z - i - 1 : z + i; this.k(x0, y, a, x1, y + 0.4 * (i + 1), a + 1, m); } return this; }
  kapi(id, x0, y0, z0, x1, y1, z1, ek) { this.kapilar.push({ id, k: [x0, y0, z0, x1, y1, z1], ...ek }); return this; }
  model(ad, x, y, z, s = 1, a = 0, kati = true) {
    const [paket, isim] = ad.split('/'); this.modeller.push({ paket, ad: isim, p: [x, y, z], a, s });
    if (kati) { const o = OLCU[ad]; if (!o) throw new Error('ölçü yok: ' + ad); const c = Math.round(Math.cos(a)), n = Math.round(Math.sin(a)); // 90° katları
      const xs = [o[0] * c + o[2] * n, o[3] * c + o[5] * n], zs = [-o[0] * n + o[2] * c, -o[3] * n + o[5] * c]; this.k(x + s * Math.min(...xs), y, z + s * Math.min(...zs), x + s * Math.max(...xs), y + s * o[4], z + s * Math.max(...zs), 'gorunmez', { model: ad }); }
    return this;
  }
  isik(x, y, z, renk = '#ffd9a8', guc = 12, menzil = 14, ek) { this.isiklar.push({ p: [x, y, z], renk, guc, menzil, ...ek }); return this; }
  et(id, tur, x, y, z, a = 0, ek) { this.etler.push({ id, tur, p: [x, y, z], a, ...ek }); return this; }
}
const SICAK = '#ffd2a0', SOGUK = '#9fd4ff', KIZIL = '#ff5038', YESIL = '#8dffb0', MOR = '#c79bff';
const tohumlu = (t) => () => { let x = (t += 0x6d2b79f5); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const segUzak = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u); };
export const yolUzak = (x, z, yol) => { let m = 1e9; for (let i = 1; i < yol.length; i++) m = Math.min(m, segUzak(x, z, yol[i - 1], yol[i])); return m; };

const MARS = { gok: { ust: '#3b2430', ufuk: '#e08a55', alt: '#6b2f22', yildiz: 0.25, bulut: 0.3 }, hdr: 'sunset', hdrGuc: 0.5, sis: { renk: '#c8744a', yogunluk: 0.011 }, gunes: { yon: [-0.5, 0.45, 0.6], renk: '#ffc79a', guc: 3, golgeAlani: 60 }, dolgu: { ust: '#d98a66', alt: '#4a1f18', guc: 0.7 }, toz: 0.35, pozlama: 1.05, parlama: 0.5, ton: { doygunluk: 1.1, kontrast: 1.08, sicaklik: 0.15, kose: 0.35 } };
const IC = { gok: { ust: '#0a0c14', ufuk: '#1a2030', alt: '#05060a', yildiz: 0 }, hdr: 'warehouse', hdrGuc: 0.35, sis: { renk: '#141b26', yogunluk: 0.014 }, gunes: null, dolgu: { ust: '#8fb0d0', alt: '#2a2230', guc: 0.45 }, toz: 0.15, pozlama: 1.1, parlama: 0.65, ton: { doygunluk: 1.05, kontrast: 1.1, sicaklik: -0.05, kose: 0.45 } };

// ================= 1. SESSİZ İNİŞ =================
function inis() {
  const y = new Yapi(), r = tohumlu(11);
  y.zemin(-24, 40, 24, 66, 0, 'kum', 10).zemin(-24, 0, 24, 35, 0, 'kum', 10);
  for (const x of [-1, 1]) for (let z = 66; z > 0; z -= 11) { const e = 3 + r() * 4, h = 8 + r() * 7; y.k(x * 24, -10, z - 11, x * (24 + e + 5), h, z, 'kaya'); }
  y.k(-30, -10, 66, 30, 10, 70, 'kaya').k(-24, 9, 0, 24, 40, 0.3, 'gorunmez').k(-24, -10.5, 35, 24, -9.5, 40, 'kaya');
  y.zemin(-5, 53, 5, 63, 0.3, 'metal', 0.3);
  y.model('uzay/lander_A', -11, 0, 59, 4.2, 0).model('uzay/windturbine_tall', 17, 0, 50, 3.2, 0.6).model('uzay/windturbine_tall', -18, 0, 22, 3.2, -0.4).model('uzay/rocks_B', 12, 0, 46, 2, 0).model('uzay/rocks_A', -8, 0, 47, 2.4, 0, false)
    .model('uzay/cargo_A_stacked', -7, 0, 25, 1.7).model('uzay/cargo_B_stacked', 7, 0, 21, 1.7).model('uzay/rocks_B', -14, 0, 14, 2.2).model('uzay/spacetruck_large', 13, 0.5, 13, 5, PI / 2, true).model('uzay/cargo_A', 0, 0, 14, 2.4).model('uzay/solarpanel', 18, 0, 30, 4, 0).model('uzay/solarpanel', 18, 0, 25, 4, 0)
    .model('uzay/cargo_B', -5, 0, 9, 2.4).model('uzay/lights', 6, 0.3, 54, 3, 0, false).model('uzay/lights', -6, 0.3, 62, 3, PI, false);
  // üs cephesi, hava kilidi
  y.dx(0, -24, 24, 0, 9, [[0, 4, 3.2]], 'duvarBeyaz', 0.6);
  y.kapi('d1', -2, 0, -0.2, 2, 3.2, 0.2);
  y.et('v1', 'vana', -5, 1.2, 0.35, 0).et('v2', 'vana', 5, 1.2, 0.35, 0);
  y.oda(-4, -9, 4, 0, 0, 4, { g: null, k: null, m: 'duvarBeyaz' });
  // salon
  y.oda(-14, -37, 14, -9, 0, 7, { g: [[0, 4, 3.2]], k: [[0, 4, 2.4]], d: [], b: [] });
  y.kapi('d2', -2, 0, -9.2, 2, 3.2, -8.8); y.kapi('d3', -2, 0, -37.2, 2, 2.4, -36.8);
  y.k(-11, 2.5, -37, 11, 2.8, -31, 'izgara').k(-14, 2.5, -37, -11, 2.8, -31, 'izgara').k(11, 2.5, -37, 14, 2.8, -31, 'izgara');
  y.k(-11, 2.8, -31.1, -2, 3.7, -30.9, 'cam').k(2, 2.8, -31.1, 11, 3.7, -30.9, 'cam');
  y.merdiven(-14, -11.2, -24, 7, 'k').merdiven(11.2, 14, -24, 7, 'k');
  for (const [x, z] of [[-7, -16], [7, -16], [-7, -26], [7, -26]]) y.k(x - 0.6, 0, z - 0.6, x + 0.6, 7, z + 0.6, 'metalKoyu');
  y.model('mobilya/table_medium_long', 0, 0, -18, 1).model('mobilya/couch', -11, 0, -13, 0.9, PI / 2).model('mobilya/couch', 11, 0, -13, 0.9, -PI / 2).model('uzay/cargo_A', 3, 0, -26, 2.2).model('uzay/cargo_B', -3.5, 0, -24, 2.2);
  y.et('t1', 'terminal', 0, 2.8, -35.6, 0);
  // tezgâh odası + asansör
  y.oda(-7, -49, 7, -37, 0, 3.6, { g: null, k: [[0, 4, 2.6]], m: 'duvarBeyaz' }).k(-7, 0, -37.2, -7, 3.6, -37);
  y.et('s1', 'dolap', -6.4, 0, -43, -PI / 2, { silah: 'sacma' }).et('tz1', 'tezgah', 6.2, 0, -43, PI / 2, { ak: true });
  y.kapi('d4', -2, 0, -49.2, 2, 2.6, -48.8).oda(-3, -55, 3, -49, 0, 3, { g: null, m: 'metalKoyu' });
  y.et('g1', 'gunluk', 9, 0.3, 41.8, 0, { ak: true }).et('g2', 'gunluk', 12.8, 0, -20, 0, { ak: true }).et('g3', 'gunluk', -5.5, 0, -47.6, 0, { ak: true });
  y.isik(0, 3, 1.5, KIZIL, 14, 12, { titrek: 0.4 }).isik(0, 3.4, -4.5, KIZIL, 12, 10).isik(-7, 5.5, -21, SOGUK, 9, 14, { guclu: true }).isik(7, 5.5, -21, SOGUK, 9, 14, { guclu: true }).isik(0, 5.8, -34, KIZIL, 16, 14).isik(0, 3, -43, SICAK, 14, 12).isik(0, 2.6, -52, SOGUK, 9, 8);
  return bitir(y, {
    id: 'inis', sinir: [-24, -55, 24, 66], dusme: -5, ortam: MARS, icOrtam: IC, icBolge: [-24, -5, -56, 24, 9, 0], statik: [],
    dogus: [[-2, 0.3, 58, 0], [2, 0.3, 58, 0]],
    atlama: [[-15, 40.5, 34.5], [0, 40.5, 34.5], [15, 40.5, 34.5]].map(([x, a, b]) => [[x, 0, a], [x, 0, b]]),
    hedefSure: [330, 480],
    adimlar: [
      { id: 'atla', tur: 'var', bolge: [-24, 0, 1.5, 24, 9, 34], isaret: [0, 2.7, 30], gorev: 'Yarığın üzerinden atla', alt: 'Üsse doğru ilerleyin', ipucu: ['Shift ile koş, kenarda Boşluk tuşuyla zıpla.', 'Havadayken Boşluk tuşuna bir daha basınca itici çalışır.'], konusB: 'inis_basla', orta: 'inis_atla', kayit: [[-2, 0.3, 58, 0], [2, 0.3, 58, 0]], ger: 0 },
      { id: 'tirtil', tur: 'dalga', gorev: 'Bakım robotlarını durdur', alt: 'Parlayan gözlerine nişan al', ipucu: ['Sağ tık ile nişan al. Gözlerine iki kat hasar verirsin.', 'Tırtıl sıçramadan önce çömelir; o an yana kaç.'], konusB: 'inis_robot', konusS: 'inis_robot_son', dogum: [[-16, 0, 8], [16, 0, 8], [-10, 0, 5], [10, 0, 5], [0, 0, 5]], dalgalar: [{ surunen: 3 }, { surunen: 5 }, { surunen: 6 }], esz: 5, kayit: [[-2, 0, 32, 0], [2, 0, 32, 0]], ger: 0.55 },
      { id: 'vana', tur: 'ikili', iki: ['v1', 'v2'], sure: 1.4, gorev: 'Kapının iki yanındaki vanaları birlikte tutun', alt: 'Biriniz sol, biriniz sağ', ipucu: ['Vananın önünde E’ye basılı tut. İkiniz aynı anda tutmalısınız.', 'Vanalar kapının solunda ve sağında, kırmızı ışığın altında.'], konusB: 'inis_vana', ac: ['d1'], kayit: [[-2, 0, 8, 0], [2, 0, 8, 0]], ger: 0.1 },
      { id: 'kilit', tur: 'var', bolge: [-4, 0, -8.6, 4, 4, -0.9], gorev: 'Hava kilidine girin', ipucu: ['İkiniz de içeri girince kapı kapanır.'], kapat: ['d1'], bekle: 3.5, konusS: 'inis_kilit', ac: ['d2'], kayit: [[-1.5, 0, 3, 0], [1.5, 0, 3, 0]], ger: 0.1 },
      { id: 'salon', tur: 'dalga', gorev: 'Salonu temizle', alt: 'Eşekarıları yavaş atar; hareket et', ipucu: ['Masaların ve sütunların arkası güvenli.', 'Eşekarısı ateş etmeden önce parlar.'], konusB: 'inis_salon', tetik: [-14, 0, -37, 14, 7, -10.5], dogum: [[-12, 0, -29], [12, 0, -29], [-4, 0, -34], [4, 0, -34], [-9, 2.8, -34], [9, 2.8, -34]], dalgalar: [{ surunen: 5 }, { ucan: 3, surunen: 3 }, { ucan: 3, surunen: 6 }], esz: 6, kayit: [[-1.5, 0, -6, 0], [1.5, 0, -6, 0]], ger: 0.6 },
      { id: 'guc', tur: 'hack', term: 't1', sure: 48, gorev: 'Ana gücü geri getir', alt: 'Biri bağlansın, öbürü onu korusun', ipucu: ['Terminal merdivenlerin üstünde, balkonda. E ile bağlan.', 'Bağlıyken ibre yeşil dilime gelince E’ye bas: çok hızlanır.'], konusB: 'inis_guc', dogum: [[-12, 0, -12], [12, 0, -12], [0, 0, -12], [-10, 0, -22], [10, 0, -22]], sizinti: { surunen: 3, ucan: 2 }, esz: 5, ara: 3.6, kapatRobot: true, konusS: 'inis_ayca', olay: 'guc', basarim: 'ist_isik', kayit: [[-1.5, 0, -14, 0], [1.5, 0, -14, 0]], ger: 0.7, ac: ['d3'] },
      { id: 'dolap', tur: 'al', et: 's1', gorev: 'Silah dolabından Kasırga’yı al', alt: 'Tezgâhta silahlarını geliştirebilirsin', ipucu: ['Dolap balkonun altındaki odada, solda. İkiniz de almalısınız.', '1 ve 2 tuşlarıyla silah değiştir.'], konusB: 'inis_dolap', ac: ['d4'], kayit: [[-1.5, 0, -39, 0], [1.5, 0, -39, 0]], ger: 0 },
      { id: 'cik', tur: 'var', bolge: [-3, 0, -55, 3, 3, -49.6], gorev: 'Asansöre binin', ipucu: ['Asansör tezgâh odasının sonunda.', 'İkiniz de binmelisiniz.'], konusB: 'inis_son', kapat: ['d4'], bekle: 2, kayit: [[-1.5, 0, -41, 0], [1.5, 0, -41, 0]], ger: 0 },
    ],
  });
}

// ================= 2. KÖR FIRTINA =================
function firtina() {
  const y = new Yapi(), r = tohumlu(29);
  y.zemin(-56, -64, 56, 62, 0, 'kum', 2);
  for (const [a, b, c, d] of [[-62, -64, -56, 62], [56, -64, 62, 62], [-62, 62, 62, 66]]) y.k(a, -2, b, c, 14, d, 'kaya');
  y.k(-62, -2, -68, -12, 14, -46, 'kaya').k(12, -2, -68, 62, 14, -46, 'kaya');
  // Merkez kubbe
  y.oda(-8, 44, 8, 58, 0, 4.5, { k: [[0, 3.6, 2.8]], m: 'duvarBeyaz' }).kapi('d1', -1.8, 0, 43.8, 1.8, 2.8, 44.2);
  y.et('ks1', 'konsol', -5, 0, 50, PI / 2).model('mobilya/table_medium', 5, 0, 55, 0.9).model('uzay/cargo_A_stacked', 6, 0, 47, 1.4);
  // 1. direk ve kulübesi
  y.oda(-42, 0, -30, 10, 0, 3.6, { d: [[5, 3, 2.7]], k: [[-36, 3, 2.7]], m: 'duvarBeyaz' }).et('ks2', 'konsol', -40.6, 0, 5, PI / 2).model('uzay/cargo_B_stacked', -32, 0, 8, 1.4);
  y.k(-37, 0, -5, -35, 1, -3, 'metalKoyu').et('kl1', 'kule', -36, 0, -5.4, 0, { r: 3 });
  y.oda(30, -14, 42, -4, 0, 3.6, { b: [[-9, 3, 2.7]], k: [[36, 3, 2.7]], m: 'duvarBeyaz' }).model('uzay/cargo_A_stacked', 40, 0, -6, 1.4).model('mobilya/table_medium', 39.5, 0, -12, 0.9);
  y.k(35, 0, -19, 37, 1, -17, 'metalKoyu').et('kl2', 'kule', 36, 0, -19.4, 0, { r: 3 });
  // Garaj
  y.dx(-46, -12, 12, 0, 8, [[0, 8, 4]], 'duvarBeyaz', 0.6).kapi('d2', -4, 0, -46.2, 4, 4, -45.8).et('v1', 'vana', -6.5, 1.2, -45.5, 0).et('v2', 'vana', 6.5, 1.2, -45.5, 0);
  y.oda(-12, -64, 12, -46, 0, 6, { g: null }).model('uzay/spacetruck_large', 0, 0.65, -58, 5, 0).model('uzay/cargodepot_A', -8.5, 0, -60, 2);
  y.et('s1', 'dolap', 11.2, 0, -52, PI / 2, { silah: 'isin' }).et('tz1', 'tezgah', -11, 0, -52, -PI / 2, { ak: true });
  const yol1 = [[0, 45], [0, 38], [-12, 33], [-9, 20], [-22, 15], [-27, 5], [-30, 5]], yol2 = [[0, 45], [0, 38], [13, 32], [9, 17], [23, 9], [25, -8], [30, -9]];
  const yol1b = [[-36, 0], [-36, -6]], yol2b = [[36, -14], [36, -20]];
  const statik = [];
  for (let x = -50; x <= 50; x += 7.5) for (let z = -22; z <= 40; z += 7.5) {
    const a = x + (r() - 0.5) * 4, b = z + (r() - 0.5) * 4, R = 2.9 + r() * 1.3; let m = 1e9;
    for (const q of [yol1, yol2, yol1b, yol2b]) m = Math.min(m, yolUzak(a, b, q));
    if (m < R + 1.7 || (a > -44 && a < -28 && b > -12 && b < 12) || (a > 28 && a < 44 && b > -26 && b < -2)) continue;
    statik.push([+a.toFixed(2), +b.toFixed(2), +R.toFixed(2)]);
  }
  // kayalar: yolun ve alanların dışında, yön bulmaya yarayan işaret taşları
  const tas = [[-5, 26, 2.4], [6, 25, 2.2], [-16, 26, 2.6], [17, 22, 2.4], [-14, 9, 2.2], [14, 3, 2.6], [-20, -6, 3], [20, -14, 2.6], [-9, -18, 2.2], [10, -20, 2.4], [0, 8, 3], [-26, 26, 3], [28, 24, 3], [-46, 22, 3.4], [47, 12, 3.2], [-10, -34, 2.6], [11, -36, 2.4], [-4, -10, 2], [-44, -20, 3], [46, -30, 3]];
  for (const [x, z, s] of tas) if (yolUzak(x, z, yol1) > s + 1.2 && yolUzak(x, z, yol2) > s + 1.2) y.model('uzay/rocks_B', x, 0, z, s, 0);
  y.model('uzay/windturbine_tall', -18, 0, 40, 4, 0).model('uzay/windturbine_tall', 20, 0, 42, 4, 1);
  y.et('iz1', 'iz', 0, 0, -28, 0, { r: 3.4 });
  y.et('g4', 'gunluk', 6.8, 0, 45.6, 0, { ak: true }).et('g5', 'gunluk', -2.4, 0, -29, 0, { ak: true }).et('g6', 'gunluk', 2.4, 0, -29, 0, { ak: true });
  y.isik(0, 3.6, 51, SICAK, 13, 12).isik(-5, 2, 50, YESIL, 5, 6).isik(-36, 3, 5, SICAK, 11, 10).isik(36, 3, -9, SICAK, 11, 10).isik(0, 5, -44.5, KIZIL, 18, 16, { titrek: 0.3 }).isik(0, 5, -55, SICAK, 16, 16).isik(0, 1.6, -28, SOGUK, 8, 9);
  return bitir(y, {
    id: 'firtina', sinir: [-56, -64, 56, 62], dusme: -8, statik, yollar: [yol1, yol2],
    ortam: { ...MARS, gok: { ust: '#5a2f22', ufuk: '#a85a38', alt: '#4a2018', yildiz: 0, bulut: 1 }, sis: { renk: '#9a5232', yogunluk: 0.085 }, gunes: { yon: [-0.3, 0.6, 0.4], renk: '#ff9a68', guc: 0.9, golgeAlani: 40 }, dolgu: { ust: '#c0704a', alt: '#3a1810', guc: 0.8 }, toz: 1 },
    sisAcik: 0.03, // alanlar sönünce fırtına hafifler (ortak.statik === false)
    icOrtam: IC, icBolge: [-12, -1, -64, 12, 6, -46],
    dogus: [[-2, 0, 54, 0], [2, 0, 54, 0]], hedefSure: [420, 600],
    adimlar: [
      { id: 'kule1', tur: 'kule', kule: 'kl1', konsol: 'ks1', yol: 0, sembol: [2, 5, 1], hedef: 5, gorev: 'Biriniz radara geçsin, biriniz direğe yürüsün', alt: 'Direkteki simgeleri söyle; çanağın yönünü radardan öğren', ipucu: ['Radar kubbenin solunda. E ile başına geç, haritaya tıklayıp eşine işaret bırak.', 'Yürüyen: direkteki üç simgeyi söyle. Radardaki: simgeleri 1-5 ile gir, çanağın kaç çentik döneceğini söyle.'], konusB: 'firtina_basla', orta: 'firtina_kule1', konusS: 'firtina_kule1_son', acB: ['d1'], dogum: [[-20, 0, 22], [-14, 0, 14], [-26, 0, 9], [-3, 0, 34], [4, 0, 36]], sizinti: { surunen: 3, ucan: 1 }, esz: 4, ara: 6, kayit: [[-2, 0, 52, 0], [2, 0, 52, 0]], ger: 0.35 },
      { id: 'kule2', tur: 'kule', kule: 'kl2', konsol: 'ks2', yol: 1, sembol: [4, 3, 4], hedef: 2, gorev: 'Yer değiştirin: ikinci direğe öbürünüz yürüsün', alt: 'Yeni radar birinci direğin kulübesinde', ipucu: ['Birinci direğin yanındaki kulübede çalışan bir radar var.', 'Öbür oyuncu kubbeden çıkıp doğudaki direğe yürümeli. İşaret bırak.'], konusB: 'firtina_kule2', konusS: 'firtina_kule2_son', dogum: [[14, 0, 27], [10, 0, 18], [24, 0, 4], [24, 0, -4], [-28, 0, 7]], sizinti: { surunen: 2, ucan: 2 }, esz: 4, ara: 6, statikKapat: true, kayit: [[-2, 0, 52, 0], [2, 0, 52, 0]], kayitYer: true, ger: 0.4 },
      { id: 'iz', tur: 'oku', etl: ['iz1'], gorev: 'Kuzeydeki iki sinyali bulun', alt: 'Elektrik alanları söndü, yürümek güvenli', ipucu: ['Mavi ışık kuzeyde, iki direğin ortasında.'], ikisi: true, konusS: 'firtina_iz', bekle: 9, kayit: [[-2, 0, 0, 0], [2, 0, 0, 0]], kayitYer: true, ger: 0.05 },
      { id: 'pusu', tur: 'dalga', gorev: 'Pusuyu dağıt', alt: 'Sırt sırta verin', ipucu: ['Kayaların arkasına geç, tek tek düşür.', 'Eşinle aynı robota ateş edersen Çapraz Ateş hasarı eklenir.'], konusB: 'firtina_pusu', dogum: [[-12, 0, -26], [12, 0, -26], [-7, 0, -40], [7, 0, -40], [0, 0, -17]], dalgalar: [{ ucan: 5 }, { surunen: 7, ucan: 2 }, { surunen: 5, ucan: 5 }], esz: 7, kayit: [[-2, 0, -26, 0], [2, 0, -26, 0]], ger: 0.7 },
      { id: 'garaj', tur: 'ikili', iki: ['v1', 'v2'], sure: 1.4, gorev: 'Garaj kapısını birlikte açın', ipucu: ['Vanalar kapının iki yanında. Aynı anda E’ye basılı tutun.'], konusB: 'firtina_kapi', dogum: [[-14, 0, -30], [14, 0, -30]], sizinti: { surunen: 1 }, esz: 3, ara: 6, ac: ['d2'], kapatRobot: true, kayit: [[-2, 0, -36, 0], [2, 0, -36, 0]], ger: 0.4 },
      { id: 'dolap', tur: 'al', et: 's1', gorev: 'Kıvılcım’ı al', alt: 'Isınır ama kalkanları eritir', ipucu: ['Silah garajın sağ duvarında. İkiniz de alın.'], konusB: 'firtina_son', kayit: [[-2, 0, -49, 0], [2, 0, -49, 0]], ger: 0 },
      { id: 'cik', tur: 'var', bolge: [-5, 0, -64, 5, 4, -50.5], gorev: 'Araca binin', alt: 'Hazır olunca ikiniz de aracın yanına gelin', ipucu: ['Araç garajın ortasında.'], bekle: 1.5, kayit: [[-2, 0, -49, 0], [2, 0, -49, 0]], ger: 0 },
    ],
  });
}

// ================= 3. NEFES =================
function sera() {
  const y = new Yapi();
  y.oda(-3, 30, 3, 44, 0, 3.4, { k: null, m: 'duvarBeyaz' });
  y.oda(-16, -8, 16, 30, 0, 9, { g: [[0, 6, 3.4]], k: [[-8, 3, 2.7], [8, 3, 2.7]], taban: 'metal', tavan: 'cam', m: 'duvarBeyaz' });
  for (const x of [-9, 0, 9]) for (const [z0, z1] of [[2, 9], [13, 22]]) { y.k(x - 1.5, 0, z0, x + 1.5, 1.05, z1, 'toprak'); }
  y.k(-16, 2.9, -2, -13, 3.2, 20, 'izgara').k(13, 2.9, -2, 16, 3.2, 20, 'izgara'); y.merdiven(-16, -13, 28, 8, 'k').merdiven(13, 16, 28, 8, 'k');
  y.model('uzay/cargo_A_stacked', -4.5, 0, 25, 1.3).model('uzay/cargo_B_stacked', 5, 0, 11, 1.3).model('uzay/cargo_A', -5, 0, 0, 2.2).model('uzay/cargo_B', 4.5, 0, -1, 2.2);
  // iki laboratuvar, arada cam
  y.kapi('d2', -9.5, 0, -8.2, -6.5, 2.7, -7.8).kapi('d3', 6.5, 0, -8.2, 9.5, 2.7, -7.8);
  y.oda(-14, -24, 0, -8, 0, 4, { g: null, d: null, k: [[-8, 3, 2.7]], m: 'duvarBeyaz' }).oda(0, -24, 14, -8, 0, 4, { g: null, b: null, k: [[8, 3, 2.7]], m: 'duvarBeyaz' }).dz(0, -24, -8, 0, 4, [], 'cam', 0.3);
  y.kapi('d4', -9.5, 0, -24.2, -6.5, 2.7, -23.8).kapi('d5', 6.5, 0, -24.2, 9.5, 2.7, -23.8);
  y.et('pb', 'pano', -4.6, 1.3, -23.6, 0, { ekran: 'eb' }).et('pd', 'pano', 4.6, 1.3, -23.6, 0, { ekran: 'ed' });
  y.model('mobilya/table_medium_long', -9, 0, -16, 0.9).model('mobilya/table_medium_long', 9, 0, -16, 0.9).model('mobilya/bed_single_A', -12.5, 0, -11.5, 0.8).model('mobilya/cabinet_medium', 12, 0, -9.2, 1);
  // oksijen salonu
  y.oda(-14, -50, 14, -24, 0, 7, { g: null, k: [[0, 3.6, 2.7]] }).kapi('d6', -1.8, 0, -50.2, 1.8, 2.7, -49.8);
  y.k(-14, 2.9, -50, -3, 3.2, -45, 'izgara').k(3, 2.9, -50, 14, 3.2, -45, 'izgara').merdiven(-14, -11.5, -37, 8, 'k').merdiven(11.5, 14, -37, 8, 'k');
  y.k(-1.6, 0, -39.6, 1.6, 3.4, -36.4, 'metalKoyu').k(-9, 0, -30, -7, 1.2, -29, 'metalKoyu').k(7, 0, -30, 9, 1.2, -29, 'metalKoyu').k(-9, 0, -42, -6, 1.2, -41, 'metalKoyu').k(6, 0, -42, 9, 1.2, -41, 'metalKoyu').k(-4, 0, -32, -2.6, 1.2, -31, 'metalKoyu').k(2.6, 0, -32, 4, 1.2, -31, 'metalKoyu');
  y.et('yv1', 'yuva', -2.1, 0.9, -38, PI / 2).et('yv2', 'yuva', 2.1, 0.9, -38, -PI / 2).et('t1', 'terminal', 0, 0, -35.9, PI);
  // fidanlık
  y.oda(-8, -64, 8, -50, 0, 5, { g: null, k: [[0, 3, 2.6]], tavan: 'cam', m: 'duvarBeyaz' }).k(-1.6, 0, -58.6, 1.6, 0.6, -55.4, 'toprak');
  y.et('v1', 'vana', -7.4, 1.1, -57, -PI / 2).et('v2', 'vana', 7.4, 1.1, -57, PI / 2).et('s1', 'dolap', -7.2, 0, -61.5, -PI / 2, { silah: 'keskin' }).et('tz1', 'tezgah', 7, 0, -61.5, PI / 2, { ak: true });
  y.kapi('d7', -1.5, 0, -64.2, 1.5, 2.6, -63.8).oda(-3, -70, 3, -64, 0, 3, { g: null, m: 'metalKoyu' });
  y.et('g7', 'gunluk', -14.5, 3.2, 6, 0, { ak: true }).et('g8', 'gunluk', -10.4, 0, -12, 0, { ak: true }).et('g9', 'gunluk', 12.8, 3.2, -47.5, 0, { ak: true });
  y.isik(0, 2.8, 38, KIZIL, 10, 10, { titrek: 0.5 }).isik(-9, 5, 14, MOR, 15, 15).isik(9, 5, 14, MOR, 15, 15).isik(0, 6, 3, MOR, 13, 15).isik(-7, 3.2, -16, SOGUK, 11, 11).isik(7, 3.2, -16, SICAK, 11, 11).isik(0, 5, -34, SOGUK, 15, 16).isik(0, 4.4, -45, KIZIL, 11, 12).isik(0, 4, -57, YESIL, 14, 12).isik(0, 2.6, -67, SOGUK, 8, 8);
  return bitir(y, {
    id: 'sera', sinir: [-16, -70, 16, 44], dusme: -5, statik: [], ortam: { ...IC, sis: { renk: '#1c1a2c', yogunluk: 0.012 }, ton: { ...IC.ton, doygunluk: 1.15 } }, agac: [0, 0.6, -57], ekranlar: [{ id: 'eb', p: [12.8, 1.8, -20], a: PI / 2, oda: 'doğu' }, { id: 'ed', p: [-12.8, 1.8, -20], a: -PI / 2, oda: 'batı' }],
    dogus: [[-1.2, 0, 42, 0], [1.2, 0, 42, 0]], hedefSure: [420, 600],
    adimlar: [
      { id: 'sera1', tur: 'dalga', tetik: [-16, 0, -8, 16, 9, 28.5], gorev: 'Serayı geç', alt: 'Bitki yatakları siper olur', ipucu: ['Koridorun sonundaki seraya girin.'], konusB: 'sera_basla', dogum: [[-11, 0, -4], [11, 0, -4], [0, 0, -5], [-14.5, 3.2, 2], [14.5, 3.2, 2]], dalgalar: [{ surunen: 5, ucan: 2 }, { surunen: 5, ucan: 4 }], esz: 6, kayit: [[-1.2, 0, 34, 0], [1.2, 0, 34, 0]], ger: 0.55 },
      { id: 'kapici', tur: 'dalga', gorev: 'Kapıcıyı kuşat', alt: 'Biri önünde oyalasın, öbürü sırtına ateş etsin', ipucu: ['Kalkanı yalnız önündedir. Arkasındaki turuncu pile vur.', 'Kıvılcım (3) ya da sersemletme bombası kalkanı düşürür.'], konusB: 'sera_kapici', konusS: 'sera_sera_son', dogum: [[0, 0, -5], [-11, 0, -4], [11, 0, -4]], dalgalar: [{ kalkanli: 1 }, { kalkanli: 2, ucan: 2 }, { kalkanli: 2, surunen: 6 }], esz: 6, kayit: [[-3, 0, 27, 0], [3, 0, 27, 0]], ger: 0.7 },
      { id: 'ayril', tur: 'var', bolgeler: [[-14, 0, -24, -0.3, 4, -9.4], [0.3, 0, -24, 14, 4, -9.4]], gorev: 'Ayrı laboratuvarlara girin', alt: 'Biri batı, biri doğu', ipucu: ['Seranın kuzeyinde iki kapı var. Her kapıdan biriniz girsin.'], konusB: 'sera_ayril', acB: ['d2', 'd3'], kapat: ['d2', 'd3'], bekle: 1, kayit: [[-3, 0, -5, 0], [3, 0, -5, 0]], ger: 0.05 },
      { id: 'sifre', tur: 'sifre', panolar: ['pb', 'pd'], kod: { pb: [3, 1, 4, 2], pd: [5, 2, 2, 1] }, gorev: 'Eşinin ekranındaki şifreyi öğren', alt: 'Senin kapının şifresi onun odasında', ipucu: ['Odandaki büyük ekranda dört simge var. Sırayla eşine söyle.', 'Kapının yanındaki panoda E’ye bas, simgeleri 1-5 ile gir. Mikrofon yoksa sohbeti (Enter) kullan.'], konusS: 'sera_sifre_son', ac: ['d4', 'd5'], kayit: [[-8, 0, -13, 0], [8, 0, -13, 0]], kayitRol: true, ger: 0.05 },
      { id: 'pil', tur: 'tasi', piller: [[-10, 0, -21], [10, 0, -21]], yuvalar: ['yv1', 'yv2'], gorev: 'İki pili jeneratöre tak', alt: 'Taşıyan ateş edemez, koru', ipucu: ['Piller laboratuvarların kuzey köşesinde. E ile sırtla.', 'Jeneratör salonun ortasında; yuvaları iki yanında.'], konusB: 'sera_pil', dogum: [[-10, 0, -34], [10, 0, -34], [-10, 0, -44], [10, 0, -44], [0, 0, -47]], sizinti: { surunen: 4, ucan: 2, kalkanli: 1 }, esz: 5, ara: 3.4, kayit: [[-7, 0, -26, 0], [7, 0, -26, 0]], ger: 0.6 },
      { id: 'gozcu', tur: 'dalga', gorev: 'Gözcüleri indir', alt: 'Kırmızı çizgiyi görünce sipere geç', ipucu: ['Gözcü nişan alırken kırmızı çizgi çizer; çizgi donunca ateş eder.', 'Biri siperde beklesin, öbürü merdivenden çıkıp yandan vursun.'], konusB: 'sera_nisanci', dogum: [[-8, 3.2, -47], [8, 3.2, -47], [-12, 3.2, -48], [12, 3.2, -48], [0, 0, -47]], dalgalar: [{ keskin: 2 }, { keskin: 2, surunen: 5 }, { keskin: 2, kalkanli: 1, ucan: 3 }], esz: 6, kayit: [[-3, 0, -29, 0], [3, 0, -29, 0]], ger: 0.65 },
      { id: 'hava', tur: 'hack', term: 't1', sure: 50, gorev: 'Oksijen jeneratörünü çalıştır', alt: 'Biri bağlansın, öbürü korusun', ipucu: ['Terminal jeneratörün güney yüzünde.', 'İbre yeşil dilimdeyken E’ye bas.'], konusB: 'sera_hack', dogum: [[-10, 0, -44], [10, 0, -44], [-8, 3.2, -47], [8, 3.2, -47], [-12, 0, -27], [12, 0, -27]], sizinti: { surunen: 4, ucan: 3, kalkanli: 1, keskin: 1 }, esz: 6, ara: 3.4, kapatRobot: true, konusS: 'sera_nefes', olay: 'nefes', ac: ['d6'], kayit: [[-3, 0, -29, 0], [3, 0, -29, 0]], ger: 0.8 },
      { id: 'fidan', tur: 'ikili', iki: ['v1', 'v2'], sure: 3, gorev: 'Kiraz ağacını birlikte sulayın', alt: 'Acele yok', ipucu: ['Vanalar odanın iki yanında. Aynı anda E’ye basılı tutun.'], konusB: 'sera_fidan', konusS: 'sera_fidan_son', olay: 'cicek', basarim: 'ist_kiraz', bekle: 4, kayit: [[-1.5, 0, -52, 0], [1.5, 0, -52, 0]], ger: 0 },
      { id: 'dolap', tur: 'al', et: 's1', gorev: 'Ufuk’u al', alt: 'Uzun namlu, ağır mermi', ipucu: ['Dolap fidanlığın sol arka köşesinde.'], ac: ['d7'], kayit: [[-3, 0, -53, 0], [3, 0, -53, 0]], ger: 0 },
      { id: 'cik', tur: 'var', bolge: [-3, 0, -70, 3, 3, -64.6], gorev: 'Kuyu asansörüne geçin', ipucu: ['Kapı ağacın arkasında.'], bekle: 1.5, kapat: ['d7'], kayit: [[-3, 0, -53, 0], [3, 0, -53, 0]], ger: 0 },
    ],
  });
}

// ================= 4. DERİN KUYU =================
function kuyu() {
  const y = new Yapi(), T = -32;
  y.oda(-9, 9, 9, 24, 0, 6, { k: null, taban: 'metal' }).model('uzay/drill_structure', -6, 0, 20, 1.8).model('uzay/cargodepot_B', 5.5, 0, 20.5, 2);
  // kuyu boşluğu
  y.k(-9.4, T - 1, -9.4, -9, 12, 9, 'kaya').k(9, T - 1, -9.4, 9.4, 12, 9, 'kaya').k(-9, T - 1, 9, 9, -0.5, 9.4, 'kaya').k(-9, 6, 9, 9, 12, 9.4, 'kaya').k(-9, 12, -9, 9, 12.4, 9, 'metalKoyu').k(-9, T - 1, -9, 9, T - 0.5, 9, 'metalKoyu');
  y.dx(-9.2, -9, 9, T - 1, 12, [[0, 8, 6]], 'kaya');
  // mağara
  y.zemin(-22, -20, 22, -9.4, T, 'kaya', 20).zemin(-22, -70, 22, -44, T, 'kaya', 20).k(-22, T - 20.5, -44, 22, T - 19.5, -20, 'kaya');
  y.k(-24, T - 20, -70, -22, T + 14, -9, 'kaya').k(22, T - 20, -70, 24, T + 14, -9, 'kaya').k(-24, T + 14, -70, 24, T + 16, -9.4, 'kaya').k(-22, T, -9.4, -9, T + 14, -9, 'kaya').k(9, T, -9.4, 22, T + 14, -9, 'kaya');
  y.dx(-70, -22, 22, T, T + 14, [[0, 4, 3]], 'kaya', 0.8).kapi('d1', -2, T, -70.2, 2, T + 3, -69.8);
  y.kopruler.push({ id: 'k1', k: [-2.5, T - 0.4, -44, 2.5, T, -20] });
  y.et('ka', 'kol', -6, T, -18, 0).et('kb', 'kol', 6, T, -46, PI).et('v1', 'vana', -4.2, T + 1.2, -69.4, 0).et('v2', 'vana', 4.2, T + 1.2, -69.4, 0);
  for (const [x, z, s] of [[-14, -14, 2.4], [15, -13, 2.2], [-14, -52, 2.6], [13, -50, 2.4], [-9, -62, 2.2], [10, -63, 2.4], [0, -56, 2]]) y.model('uzay/rocks_B', x, T, z, s, 0);
  y.model('uzay/drill_structure', 17, T, -58, 2.4).model('uzay/structure_tall', -18, T, -60, 2.2).model('uzay/cargo_A_stacked', 6, T, -53, 1.5).model('uzay/cargo_B_stacked', -6, T, -50, 1.5);
  // kapsül odası
  y.oda(-10, -92, 10, -70, T, 6, { g: null, k: [[0, 3.6, 2.7]], m: 'duvarBeyaz' }).kapi('d2', -1.8, T, -92.2, 1.8, T + 2.7, -91.8);
  y.et('kp1', 'kapsul', -5, T, -84, 0, { kim: 'SELİN' }).et('kp2', 'kapsul', 0, T, -86, 0, { kim: 'ZEYNEP' }).et('kp3', 'kapsul', 5, T, -84, 0, { kim: 'NAZLI' });
  for (const [x, z] of [[-5, -84.9], [0, -86.9], [5, -84.9]]) y.k(x - 0.8, T, z - 0.6, x + 0.8, T + 2.4, z + 0.5, 'cam', { kapsul: true });
  y.et('tz1', 'tezgah', 9, T, -80, PI / 2, { ak: true }).oda(-3, -98, 3, -92, T, 3, { g: null, m: 'metalKoyu' });
  y.et('g10', 'gunluk', 7.8, 0, 14, 0, { ak: true }).et('g11', 'gunluk', -8.6, T, -76, 0, { ak: true }).et('g12', 'gunluk', -19, T, -47, 0, { ak: true });
  y.isik(0, 5, 17, SICAK, 14, 14).isik(-8, 0, 0, KIZIL, 12, 14).isik(8, -12, 0, SICAK, 12, 14).isik(-8, -24, 0, KIZIL, 12, 14).isik(0, T + 5, -14, SOGUK, 14, 16).isik(-10, T + 7, -50, SICAK, 15, 18).isik(10, T + 7, -60, SOGUK, 15, 18).isik(0, T + 4, -69, KIZIL, 12, 12).isik(-5, T + 3, -82, SOGUK, 12, 10).isik(5, T + 3, -82, SOGUK, 12, 10).isik(0, T + 2.6, -95, SICAK, 8, 8);
  const as = { id: 'as1', x0: -7, z0: -7, x1: 7, z1: 8.9, y0: 0, y1: T, hiz: 0.56, kalin: 0.5, siper: [[-5, 0, 3.4, -3.6, 1.2, 4.8], [3.6, 0, 3.4, 5, 1.2, 4.8], [-5, 0, -4.8, -3.6, 1.2, -3.4], [3.6, 0, -4.8, 5, 1.2, -3.4]] };
  return bitir(y, {
    id: 'kuyu', sinir: [-22, -98, 22, 24], dusme: T - 9, dusmeUst: null, statik: [], asansorler: [as],
    ortam: { ...IC, sis: { renk: '#0e141d', yogunluk: 0.016 } }, sessizRobot: [[-8, T, -74, -PI / 2], [8, T, -76, PI / 2], [-8, T, -80, -PI / 2], [-8, T, -88, -PI / 2], [8, T, -88, PI / 2]], // yalnız görsel: kapsül odasında kıpırdamayan robotlar
    dogus: [[-2, 0, 21, 0], [2, 0, 21, 0]], hedefSure: [420, 600],
    adimlar: [
      { id: 'bin', tur: 'var', bolge: [-6.5, -1, -6.5, 6.5, 4, 7.5], gorev: 'Maden asansörüne binin', ipucu: ['Asansör odanın kuzeyindeki büyük platform.'], konusB: 'kuyu_basla', kayit: [[-2, 0, 18, 0], [2, 0, 18, 0]], ger: 0.05 },
      { id: 'asansor', tur: 'asansor', asansor: 'as1', gorev: 'Asansör inerken dayanın', alt: 'Kenarlardan uzak durun', ipucu: ['Kutuların arkası siper. Birbirinizin arkasını kollayın.', 'Tırtıllar platforma atlar; Kasırga (2) yakında çok güçlü.'], konusB: 'kuyu_asansor', sizinti: { ucan: 3, surunen: 3 }, esz: 7, ara: 2.1, kapatRobot: true, konusS: 'kuyu_dip', kayit: [[-1.5, 0, 0, 0], [1.5, 0, 0, 0]], ger: 0.8 },
      { id: 'kopru', tur: 'kol', a: 'ka', b: 'kb', kopru: 'k1', gorev: 'Biri kolu tutsun, öbürü köprüden geçsin', alt: 'Kol bırakılırsa köprü çekilir', ipucu: ['Kol uçurumun solunda. E’ye basılı tut.', 'Karşıya geçen öbür kolu tutunca köprü kalıcı olur.'], konusB: 'kuyu_kopru', kayit: [[-3, T, -13, 0], [3, T, -13, 0]], ger: 0.2 },
      { id: 'karsi', tur: 'var', bolge: [-22, T, -68, 22, T + 9, -46], gorev: 'Karşıya geçin', ipucu: ['Köprü artık sabit, ikiniz de geçin.'], kayit: [[-3, T, -13, 0], [3, T, -13, 0]], ger: 0.2 },
      { id: 'dev', tur: 'dalga', gorev: 'Yükleyiciyi durdur', alt: 'Saldırdıktan sonra omuz ızgaraları açılır', ipucu: ['Yere vurmadan önce kollarını kaldırır. Zıpla, dalga altından geçer.', 'Omuzları parlarken vur; kapalıyken mermi işlemez.'], konusB: 'kuyu_dev', konusS: 'kuyu_dev_son', dogum: [[0, T, -66], [-14, T, -66], [14, T, -66], [-18, T, -54], [18, T, -50]], dalgalar: [{ dev: 1, surunen: 3 }, { surunen: 7, ucan: 3 }, { dev: 1, kalkanli: 1, ucan: 3 }], esz: 6, kayit: [[-3, T, -47, 0], [3, T, -47, 0]], ger: 0.85 },
      { id: 'kapi', tur: 'ikili', iki: ['v1', 'v2'], sure: 1.6, gorev: 'Kapıyı birlikte açın', ipucu: ['Vanalar büyük kapının iki yanında.'], ac: ['d1'], kayit: [[-3, T, -62, 0], [3, T, -62, 0]], ger: 0.05 },
      { id: 'kapsul', tur: 'oku', etl: ['kp1', 'kp2', 'kp3'], gorev: 'Kapsüllere bakın', alt: 'Robotlar kıpırdamıyor', ipucu: ['Üç kapsül odanın sonunda. Her birine yaklaşıp E’ye bas.'], konusB: 'kuyu_oda', konusS: 'kuyu_kapsul', bekle: 8, kayit: [[-2, T, -73, 0], [2, T, -73, 0]], ger: 0 },
      { id: 'itiraf', tur: 'bekle', sn: 50, gorev: 'Ayça’yı dinle', alt: 'İkiniz de E’ye basarsanız geçilir', ipucu: [], konusB: 'kuyu_itiraf', atla: true, ac: ['d2'], kayit: [[-2, T, -78, 0], [2, T, -78, 0]], ger: 0 },
      { id: 'cik', tur: 'var', bolge: [-3, T, -98, 3, T + 3, -92.6], gorev: 'Yukarı çıkan asansöre binin', alt: 'Yanda bir tezgâh var', ipucu: ['Asansör kapsüllerin arkasında.'], konusB: 'kuyu_son', kapat: ['d2'], bekle: 1.5, kayit: [[-2, T, -78, 0], [2, T, -78, 0]], ger: 0 },
    ],
  });
}

// ================= 5. TURNA =================
function turna() {
  const y = new Yapi();
  y.oda(-4, 42, 4, 56, 0, 3.6, { k: null, m: 'metalKoyu' });
  y.oda(-14, 16, 14, 42, 0, 6, { g: [[0, 8, 3.6]], k: [[0, 6, 4]], taban: 'metal' });
  y.k(-14, 2.9, 16, -10.5, 3.2, 28, 'izgara').k(10.5, 2.9, 16, 14, 3.2, 28, 'izgara').merdiven(-14, -10.8, 36, 8, 'k').merdiven(10.8, 14, 36, 8, 'k');
  for (const [x, z] of [[-5, 34], [5, 34], [0, 28], [-6, 22], [6, 22]]) y.k(x - 1.3, 0, z - 0.5, x + 1.3, 1.2, z + 0.5, 'metalKoyu');
  y.model('uzay/cargo_A_stacked', -8.5, 0, 38, 1.4).model('uzay/cargo_B_stacked', 8.5, 0, 38, 1.4);
  y.et('tz1', 'tezgah', 3.4, 0, 50, PI / 2, { ak: true }).et('t1', 'terminal', 0, 0, 17.4, 0).kapi('d1', -3, 0, 15.8, 3, 4, 16.2);
  // hangar
  y.oda(-22, -34, 22, 16, 0, 16, { g: null, k: [[0, 8, 5]], taban: 'uyari', tavan: null });
  y.k(-22, 16, -34, -8, 16.5, 16, 'metalKoyu').k(8, 16, -34, 22, 16.5, 16, 'metalKoyu').k(-8, 16, 4, 8, 16.5, 16, 'metalKoyu').k(-8, 16, -34, 8, 16.5, -24, 'metalKoyu').k(-8, 16, -24, 8, 16.5, 4, 'gorunmez', { tavanKapak: true });
  y.dx(16, -22, -14, 0, 16, []).dx(16, 14, 22, 0, 16, []).dx(16, -14, 14, 6, 16, []);
  for (const [x, z] of [[-11, 2], [11, 2], [-11, -20], [11, -20]]) y.k(x - 1.3, 0, z - 1.3, x + 1.3, 16, z + 1.3, 'metalKoyu');
  y.model('uzay/cargo_A_stacked', -17, 0, 11, 1.8).model('uzay/cargo_B_stacked', 17, 0, 11, 1.8).model('uzay/cargo_A_stacked', -17, 0, -28, 1.8).model('uzay/cargo_B_stacked', 17, 0, -28, 1.8);
  y.et('v1', 'vana', -21.4, 1.2, -9, -PI / 2).et('v2', 'vana', 21.4, 1.2, -9, PI / 2);
  y.kapi('d2', -4, 0, -34.2, 4, 5, -33.8).et('v3', 'vana', -6, 1.2, -33.5, 0).et('v4', 'vana', 6, 1.2, -33.5, 0);
  // Turna'nın peronu ve iki kabin
  y.oda(-16, -64, 16, -34, 0, 14, { g: null, tavan: null, taban: 'metal', m: 'duvarBeyaz' }).model('uzay/landingpad_large', 0, -1.6, -54, 5, 0, false).model('uzay/lander_B', 0, 0.9, -54, 6, 0);
  for (const s of [-1, 1]) { y.k(s * 8 - 2.5, 0, -46.2, s * 8 + 2.5, 3.2, -45.8, 'metalKoyu').k(s * 5.5 - 0.2, 0, -46, s * 5.5 + 0.2, 3.2, -40, 'metalKoyu').k(s * 10.5 - 0.2, 0, -46, s * 10.5 + 0.2, 3.2, -40, 'metalKoyu').k(s * 8 - 2.7, 3.2, -46.2, s * 8 + 2.7, 3.5, -40, 'metalKoyu'); y.isik(s * 8, 2.7, -43, s < 0 ? SOGUK : SICAK, 9, 7); }
  y.et('kt1', 'koltuk', -8, 0, -45.2, 0).et('kt2', 'koltuk', 8, 0, -45.2, 0);
  y.et('g13', 'gunluk', -12.5, 3.2, 18, 0, { ak: true }).et('g14', 'gunluk', 20, 0, -31, 0, { ak: true });
  y.isik(0, 2.8, 49, KIZIL, 10, 10).isik(-8, 4.6, 30, SICAK, 13, 14).isik(8, 4.6, 24, KIZIL, 13, 14).isik(-14, 9, -4, SOGUK, 24, 26).isik(14, 9, -4, SOGUK, 24, 26).isik(0, 11, -26, KIZIL, 22, 24, { titrek: 0.2 }).isik(0, 9, -54, SICAK, 26, 26);
  const B = { patron: true, kayit: [[-4, 0, 12, 0], [4, 0, 12, 0]] };
  return bitir(y, {
    id: 'turna', sinir: [-22, -64, 22, 56], dusme: -5, statik: [], ortam: { ...IC, sis: { renk: '#1b1a24', yogunluk: 0.009 }, dolgu: { ust: '#b0b8d8', alt: '#3a2a30', guc: 0.55 } }, firtinaOrtam: { ...MARS, sis: { renk: '#a05a3a', yogunluk: 0.02 }, toz: 1 }, turna: [0, 0.9, -54],
    dogus: [[-1.5, 0, 53, 0], [1.5, 0, 53, 0]], hedefSure: [480, 720], arena: [-22, 0, -34, 22, 16, 16],
    adimlar: [
      { id: 'kisla', tur: 'dalga', tetik: [-14, 0, 16, 14, 6, 41], gorev: 'Kışlayı geç', alt: 'Bütün robotlar burada', ipucu: ['Tezgâh koridorun sağında; önce silahlarını geliştir.', 'Kapıcı için Kıvılcım, Gözcü için Ufuk.'], konusB: 'turna_basla', orta: 'turna_kisla', dogum: [[-12, 3.2, 18], [12, 3.2, 18], [-8, 0, 18], [8, 0, 18], [0, 0, 19]], dalgalar: [{ surunen: 6, ucan: 3 }, { kalkanli: 2, keskin: 2, ucan: 2 }, { keskin: 2, surunen: 7, kalkanli: 2 }], esz: 7, kayit: [[-1.5, 0, 46, 0], [1.5, 0, 46, 0]], ger: 0.7 },
      { id: 'pompa', tur: 'hack', term: 't1', sure: 52, gorev: 'Yakıt pompasını çalıştır', alt: 'Biri bağlansın, öbürü korusun', ipucu: ['Terminal kuzey kapısının önünde.', 'İbre yeşil dilimdeyken E’ye bas.'], konusB: 'turna_pompa', dogum: [[-12, 3.2, 18], [12, 3.2, 18], [-12, 0, 39], [12, 0, 39], [0, 0, 40]], sizinti: { surunen: 4, ucan: 3, kalkanli: 2, keskin: 1 }, esz: 7, ara: 3, kapatRobot: true, ac: ['d1'], kayit: [[-2, 0, 30, 0], [2, 0, 30, 0]], ger: 0.85 },
      { id: 'hangar', tur: 'var', bolge: [-22, 0, -34, 22, 16, 13], gorev: 'Hangara girin', ipucu: ['Kapı pompanın arkasında.'], kapat: ['d1'], bekle: 0.5, konusS: 'turna_kale', kayit: [[-2, 0, 21, 0], [2, 0, 21, 0]], ger: 0.3 },
      { id: 'kale1', tur: 'patron', evre: 1, gorev: 'KALE’nin omuz toplarını sök', alt: 'Alçak ışını zıplayarak geç', ipucu: ['Gövdesi zırhlı. Omuzlarındaki kırmızı toplara vur.', 'Yerdeki kırmızı halkalardan çık. Dönen ışın gelince zıpla ya da sütun arkasına geç.'], konusB: 'turna_kale1', ek: { surunen: 3 }, dogum: [[-19, 0, -31], [19, 0, -31]], ger: 0.9, ...B },
      { id: 'kalekalkan', tur: 'ikili', iki: ['v1', 'v2'], sure: 1.8, patron: true, gorev: 'İki yandaki panoyu aynı anda kes', alt: 'Biri batı duvarı, biri doğu duvarı', ipucu: ['Panolar uzun duvarların ortasında, mavi kabloların ucunda.', 'KALE kalkanda beklerken saldırmaz; önce tırtılları temizleyin.'], konusB: 'turna_kale_kalkan', dogum: [[-19, 0, -31], [19, 0, -31], [0, 0, -31]], sizinti: { surunen: 3, ucan: 1 }, esz: 4, ara: 4.5, ger: 0.8, kayit: B.kayit },
      { id: 'kale2', tur: 'patron', evre: 2, gorev: 'KALE’nin göğüs çekirdeğine vur', alt: 'Kapak yalnız saldırıdan sonra açılır', ipucu: ['Üstüne koşarsa yana atıl; sütuna çarparsa sersemler.', 'Yere vurunca zıpla: dalga yerden gider.'], konusB: 'turna_kale2', ek: { surunen: 3 }, dogum: [[-19, 0, -31], [19, 0, -31]], ger: 0.95, ...B },
      { id: 'kale3', tur: 'patron', evre: 3, gorev: 'Biri oyalasın, öbürü sırtına vursun', alt: 'KALE kime bakıyorsa o kaçar', ipucu: ['Ekranında HEDEF yazıyorsa sana bakıyor: kaç, sütunların çevresinde dön.', 'Sana bakmıyorsa arkasına geç, sırtındaki çekirdeğe vur.'], konusB: 'turna_kale3', olayB: 'firtina', ek: { ucan: 2 }, dogum: [[-19, 0, -31], [19, 0, -31]], ger: 1, ...B },
      { id: 'dur', tur: 'ikili', iki: ['v3', 'v4'], sure: 2, gorev: 'Kapıyı birlikte açın', alt: 'Son kapı', ipucu: ['Vanalar kuzeydeki büyük kapının iki yanında.'], konusB: 'turna_dur', ac: ['d2'], kayit: [[-3, 0, -28, 0], [3, 0, -28, 0]], ger: 0.1 },
      { id: 'koltuk', tur: 'secim', koltuklar: ['kt1', 'kt2'], gorev: 'Ayrı kabinlere girin', alt: 'Söylediğini yalnız Ayça duyar', ipucu: ['Turna’nın önünde iki kabin var. Biriniz sola, biriniz sağa.', 'Kabinde E’ye bas ve Ayça’ya cevap ver.'], konusB: 'turna_koltuk', kayit: [[-2, 0, -38, 0], [2, 0, -38, 0]], ger: 0 },
    ],
  });
}

function bitir(y, h) {
  h.kutular = y.kutular.filter((q) => q.k[3] - q.k[0] > 1e-3 && q.k[5] - q.k[2] > 1e-3 && q.k[4] - q.k[1] > 1e-3); h.modeller = y.modeller; h.isiklar = y.isiklar; h.kapilar = y.kapilar; h.kopruler = y.kopruler; h.etler = y.etler;
  h.asansorler ||= []; h.atlama ||= []; h.katilar = h.kutular.map((q) => q.k); h.gunlukler = y.etler.filter((e) => e.tur === 'gunluk').map((e) => e.id);
  return h;
}
const URET = { inis, firtina, sera, kuyu, turna }, HAZIR = {};
export const SIRA = ['inis', 'firtina', 'sera', 'kuyu', 'turna'];
export const bolumAl = (id) => (HAZIR[id] ||= URET[id]());
