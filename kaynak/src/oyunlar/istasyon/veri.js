// KIZIL İSTASYON: bütün denge sayıları. DOM/THREE yok; hem oyun hem Node testleri kullanır.
const DER = Math.PI / 180;

export const OYUNCU = {
  yuru: 5.4, kos: 8.0, egil: 2.8, nisan: 3.7, yerde: 1.1, tasi: 4.4,
  zipla: 6.0, jet: 4.6, yercekimi: 9.0,          // Mars hafifliği: ~2 m tepe, ~1.3 sn havada
  ivme: 11, havaIvme: 15,
  kayHiz: 11.5, kaySure: 0.75, kayBekleme: 0.9,
  goz: 1.5, gozEgik: 1.0, gozYerde: 0.55,
  can: 100, zirh: 60, zirhBekleme: 4.5, zirhDolum: 24, canTaban: 45, canDolum: 5, // canı 45'e kadar kendiliğinden toparlar
  kaldirma: 2.4, kendiKalkma: 24, etMesafe: 2.4,
};

// tepme: atış başına [yukarı, yan] (derece). Dizi bitince son 4 öğe döner.
// sac: saçılma (derece). kalca/nisan taban, artis atış başına, en: üst sınır.
export const SILAH = {
  tufek: { no: 1, ad: 'Doğan', ozet: 'Dengeli piyade tüfeği', hasar: 13, hiz: 9, sarjor: 32, doldur: 1.7, menzil: 80, dusus: [28, 65, 0.6], tane: 1, zayif: 2, kalkan: 1, otomatik: true,
    sac: { kalca: 1.5, nisan: 0.28, artis: 0.2, en: 2.6 }, fov: 12,
    tepme: [[0.55, 0], [0.6, 0.1], [0.65, -0.08], [0.6, 0.18], [0.5, 0.3], [0.42, 0.34], [0.36, 0.2], [0.34, -0.1], [0.34, -0.34], [0.32, -0.42], [0.3, -0.2], [0.3, 0.22]] },
  sacma: { no: 2, ad: 'Kasırga', ozet: 'Yakında ezici saçma', hasar: 11, hiz: 1.35, sarjor: 7, doldur: 2.3, menzil: 26, dusus: [7, 20, 0.25], tane: 9, zayif: 1.5, kalkan: 1.1, otomatik: false,
    sac: { kalca: 4.2, nisan: 2.9, artis: 0, en: 4.6 }, fov: 6,
    tepme: [[3.4, 0.5], [3.4, -0.6], [3.5, 0.4], [3.5, -0.4]] },
  isin: { no: 3, ad: 'Kıvılcım', ozet: 'Isınan plazma; kalkan eritir', hasar: 17, hiz: 7, mermi: 62, isi: 0.062, sogu: 0.42, kilit: 1.8, menzil: 70, dusus: [70, 80, 1], tane: 1, zayif: 1.8, kalkan: 3.4, otomatik: true,
    sac: { kalca: 0.9, nisan: 0.25, artis: 0.1, en: 1.6 }, fov: 10,
    tepme: [[0.3, 0.1], [0.3, -0.12], [0.32, 0.15], [0.3, -0.15]] },
  keskin: { no: 4, ad: 'Ufuk', ozet: 'Ağır, tek tek; zayıf noktaya', hasar: 82, hiz: 1.15, sarjor: 5, doldur: 2.5, menzil: 160, dusus: [160, 200, 1], tane: 1, zayif: 2.6, kalkan: 1, otomatik: false,
    sac: { kalca: 2.6, nisan: 0.02, artis: 0, en: 3 }, fov: 34,
    tepme: [[2.6, 0.3], [2.6, -0.3], [2.7, 0.2], [2.7, -0.2]] },
  balyoz: { no: 5, ad: 'Balyoz', ozet: "Aras'ın ağır silahı", hasar: 70, hiz: 2.6, mermi: 34, agirlik: 5, patlama: 3.4, menzil: 90, dusus: [90, 100, 1], tane: 1, zayif: 1, kalkan: 1.6, otomatik: true,
    sac: { kalca: 0.8, nisan: 0.4, artis: 0.1, en: 1.5 }, fov: 6,
    tepme: [[2, 0.4], [2, -0.5], [2.1, 0.6], [2, -0.4]] },
};
export const SILAHLAR = ['tufek', 'sacma', 'isin', 'keskin'];
export const SILAH_SIRA = ['tufek', 'sacma', 'isin', 'keskin', 'balyoz'];

export const ROLLER = {
  deniz: { ad: 'DENİZ', meslek: 'Teknisyen', renk: '#5ad1ff', ozet: 'Taret kurar, kalkan açar, onarır.',
    yetenek: [
      { id: 'taret', ad: 'Taret', bek: 26, ozet: '25 saniye ateş eden küçük taret kurar.' },
      { id: 'kalkan', ad: 'Kalkan', bek: 22, ozet: '8 saniyelik kubbe; düşman ateşini durdurur.' },
      { id: 'onarim', ad: 'Onarım', bek: 28, ozet: 'Yakındaki herkesi iyileştirir, düşen eşini kaldırır.' }] },
  aras: { ad: 'ARAS', meslek: 'Komando', renk: '#ff9d4d', ozet: 'Sersemletir, atılır, ağır silah taşır.',
    yetenek: [
      { id: 'bomba', ad: 'Sersemletme bombası', bek: 14, ozet: 'Patladığı yerdeki robotları dondurur, kalkanlarını düşürür.' },
      { id: 'atilma', ad: 'Atılma', bek: 4.5, ozet: 'Baktığın yöne şimşek gibi atılır, çarptığını devirir.' },
      { id: 'agir', ad: 'Balyoz', bek: 42, ozet: '9 saniye patlayıcı atan ağır silah.' }] },
};
export const YETENEK = {
  taret: { sure: 25, can: 220, menzil: 20, hiz: 5, hasar: 7, uzak: 6 },
  kalkan: { sure: 8, r: 3.4 },
  onarim: { r: 10, can: 50 },
  bomba: { hiz: 19, agirlik: 11, fitil: 1.5, r: 6.5, hasar: 35, sersem: 3.6 },
  atilma: { hiz: 27, sure: 0.22, hasar: 45, r: 1.7 },
  agir: { sure: 9 },
};

// govde: vuruş küreleri, YEREL eksen (ön = -z). hep: her zaman açık zayıf nokta.
export const DUSMAN = {
  surunen: { ad: 'Tırtıl', can: 58, hiz: 5.4, boy: 0.9, yaricap: 0.45, parca: 4, hasar: 15,
    kure: [{ b: 'zayif', p: [0, 0.52, -0.5], r: 0.23, hep: true }, { b: 'govde', p: [0, 0.45, 0], r: 0.5 }, { b: 'govde', p: [0, 0.4, 0.45], r: 0.36 }] },
  ucan: { ad: 'Eşekarısı', can: 62, hiz: 5, boy: 0.8, yaricap: 0.45, ucar: true, parca: 5, hasar: 10,
    kure: [{ b: 'zayif', p: [0, -0.05, -0.42], r: 0.21, hep: true }, { b: 'govde', p: [0, 0, 0], r: 0.46 }] },
  kalkanli: { ad: 'Kapıcı', can: 210, kal: 150, hiz: 2.3, boy: 2.0, yaricap: 0.6, parca: 11, hasar: 10,
    kalkan: { z: -0.85, x: 0.9, y0: 0.05, y1: 2.05 },
    kure: [{ b: 'zayif', p: [0, 1.25, 0.52], r: 0.33, hep: true }, { b: 'govde', p: [0, 1.0, 0], r: 0.6 }, { b: 'govde', p: [0, 1.7, 0], r: 0.38 }] },
  keskin: { ad: 'Gözcü', can: 115, hiz: 3.6, boy: 1.8, yaricap: 0.4, parca: 10, hasar: 38,
    kure: [{ b: 'zayif', p: [0, 1.58, -0.08], r: 0.26, hep: true }, { b: 'govde', p: [0, 0.98, 0], r: 0.45 }, { b: 'govde', p: [0, 0.42, 0], r: 0.38 }] },
  dev: { ad: 'Yükleyici', can: 2300, hiz: 1.9, boy: 3.3, yaricap: 1.2, buyuk: 1, parca: 45, hasar: 26, zirhli: 0.5,
    kure: [{ b: 'zayif', p: [-0.95, 2.85, 0.1], r: 0.5 }, { b: 'zayif', p: [0.95, 2.85, 0.1], r: 0.5 }, { b: 'govde', p: [0, 1.95, 0], r: 1.25 }, { b: 'govde', p: [0, 0.8, 0], r: 0.95 }] },
  kale: { ad: 'KALE', can: 2200, hiz: 2.6, boy: 6, yaricap: 2.2, buyuk: 2, parca: 150, hasar: 26, zirhli: 0.15,
    kure: [{ b: 'sol', p: [-2.6, 4.2, -0.3], r: 0.95 }, { b: 'sag', p: [2.6, 4.2, -0.3], r: 0.95 }, { b: 'cekirdek', p: [0, 3.0, -1.95], r: 0.85 }, { b: 'sirt', p: [0, 3.3, 1.95], r: 0.95 }, { b: 'govde', p: [0, 3.1, 0], r: 2.05 }, { b: 'govde', p: [0, 1.2, 0], r: 1.4 }] },
};
// Patron evreleri: can (kol evresinde kol başına), hangi noktalar açılır
export const KALE_EVRE = [null, { kol: 2200 }, { can: 4700 }, { can: 5000 }];

export const GELISTIRME = [
  { id: 'tufekHasar', ad: 'Doğan: sert çekirdek', ozet: 'Doğan %14 daha sert vurur.', bedel: [40, 80, 130], silah: 'tufek' },
  { id: 'sarjor', ad: 'Uzun şarjör', ozet: 'Bütün şarjörler %25 daha çok mermi alır.', bedel: [45, 95] },
  { id: 'denge', ad: 'Denge yayı', ozet: 'Geri tepme %22 azalır.', bedel: [35, 75] },
  { id: 'doldurma', ad: 'Hızlı eller', ozet: 'Şarjör %18 daha çabuk değişir.', bedel: [35, 70] },
  { id: 'sacmaHasar', ad: 'Kasırga: çelik saçma', ozet: 'Kasırga %15 daha sert vurur.', bedel: [45, 90, 140], silah: 'sacma' },
  { id: 'sogutma', ad: 'Kıvılcım: buz kanalı', ozet: 'Kıvılcım %22 daha az ısınır.', bedel: [50, 95], silah: 'isin' },
  { id: 'keskinHasar', ad: 'Ufuk: ağır namlu', ozet: 'Ufuk %18 daha sert vurur.', bedel: [60, 110], silah: 'keskin' },
  { id: 'zirh', ad: 'Kat kat zırh', ozet: 'Zırhın 20 puan artar.', bedel: [40, 85, 130] },
  { id: 'yetenek', ad: 'Çabuk devre', ozet: 'Yeteneklerin %12 daha hızlı dolar.', bedel: [50, 100, 150] },
  { id: 'ozel', ad: 'Ustalık', ozet: 'Deniz: taret çift namlulu olur. Aras: bomba iki kat uzun sersemletir.', bedel: [120] },
];

export const sarjorBoy = (s, gel) => Math.round((SILAH[s].sarjor || 0) * (1 + 0.25 * (gel?.sarjor || 0)));
export const zirhBoy = (gel) => OYUNCU.zirh + 20 * (gel?.zirh || 0);
export const bekleme = (rol, n, gel) => ROLLER[rol].yetenek[n].bek * (1 - 0.12 * (gel?.yetenek || 0));

// Atıcı tarafı (tahmin) ile host (gerçek) AYNI işlevi kullanır.
export function hasarHesap(silah, mesafe, bolge, gel, tur, acik) {
  const s = SILAH[silah], d = DUSMAN[tur]; if (!s || !d) return 0;
  const [a, b, enAz] = s.dusus;
  let h = s.hasar * (mesafe <= a ? 1 : mesafe >= b ? enAz : 1 + ((enAz - 1) * (mesafe - a)) / (b - a));
  const art = { tufek: 0.14 * (gel?.tufekHasar || 0), sacma: 0.15 * (gel?.sacmaHasar || 0), keskin: 0.18 * (gel?.keskinHasar || 0) }[silah] || 0;
  h *= 1 + art;
  if (bolge === 'kalkan') return h * s.kalkan;
  if (bolge === 'govde') return h * (d.zirhli || 1);
  if (tur === 'kale') return acik ? h * 1.25 : 0;       // patronun parçaları: yalnız açıkken
  return acik ? h * s.zayif : h * (d.zirhli || 1);
}
export const tepmeAl = (silah, i) => { const t = SILAH[silah].tepme; const q = i < t.length ? t[i] : t[t.length - 4 + ((i - t.length) % 4)]; return [q[0] * DER, q[1] * DER]; };
export { DER };

// Ses adları için öneri; görünüm yazarı isterse değiştirir.
export const SEMBOL = ['Üçgen', 'Daire', 'Dalga', 'Yıldız', 'Kare']; // şifre simgeleri 1..5
