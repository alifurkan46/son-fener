// KAYIP MİRAS: sabit veriler (yerleşim, katmanlar, eşyalar, makineler, gömülüler). DOM/THREE yok.
// Eksenler: x doğu, y yukarı, z güney. Kazı alanı kare: |x|,|z| <= 25.6. Avlu (düz, y=0) z > 25.6.

// ---- Katmanlar (cm cinsinden alt sınır) ----
// gerek: kazmak için gereken kürek gücü. taban: parça başına taban değer (₺)
export const KATMAN = [
  { ad: 'Ev Eşyası', alt: -100, gerek: 1, deger: 2, yamac: 64, renk: '#8a7458' },
  { ad: 'Araba Mezarlığı', alt: -600, gerek: 1.8, deger: 8, yamac: 68, renk: '#7d5a45' },
  { ad: 'Eski Fabrika', alt: -1200, gerek: 4, deger: 32, yamac: 76, renk: '#5d6066' },
  { ad: 'Vapur Çamuru', alt: -1900, gerek: 8, deger: 130, yamac: 84, renk: '#3f5a5c' },
  { ad: 'Dip', alt: -2500, gerek: 40, deger: 650, yamac: 88, renk: '#2c2f3d' },
];
export const katmanNo = (cm) => (cm > -100 ? 0 : cm > -600 ? 1 : cm > -1200 ? 2 : cm > -1900 ? 3 : 4);
export const PARCA_HACIM = 0.25;     // m3 başına parça: 1/0.25
export const ESYA_SINIR = 300;       // sahnedeki en çok serbest parça

// ---- Avlu yerleşimi ----
export const YER = {
  dogum: [[-1.6, 0, 27.6], [1.6, 0, 27.6]],
  firin: [0, 0, 31.8], dokum: [0, 0, 29], dokumR: 2.9,
  koruk: [[-2.6, 0, 32], [2.6, 0, 32]],
  okuyucu: [-7, 0, 36], kesim: [-9, 0, 29.5], kesimR: 3.6,
  devAlani: [-4, 0, 45], devR: 4.2,
  radyo: [-22, 0, 41.5], tezgah: [-18, 0, 34.5], raf: [-26.4, 0, 38],
  telefon: [-15.5, 0, 42.8], cay: [-20, 0, 38.5],
  kapi: [0, 0, 53], fabrika: [6, 28],           // fabrika ızgarasının sol üst köşesi (x0, z0)
};
export const SINIR = { x0: -30, x1: 32, z0: -25.3, z1: 53.5 };
// Katı kutular [x0,y0,z0,x1,y1,z1]
export const KATILAR = [
  [-1.6, 0, 30.7, 1.6, 3.4, 33.4],              // fırın
  [-7.9, 0, 35.5, -6.1, 0.9, 36.5],             // okuyucu masası
  [-29, 0, 44, -13.6, 4, 44.4],                 // atölye arka duvarı
  [-29.4, 0, 32, -29, 4, 44.4],                 // batı duvarı
  [-29, 0, 31.8, -21, 4, 32.2],                 // kuzey duvarı (yarım: önü açık)
  [-22.5, 0, 41, -21.5, 1, 42],                 // radyonun altındaki kasa!
  [-19.4, 0, 33.9, -16.6, 1, 35.1],             // tezgâh
  [-26.9, 0, 36, -26, 2.2, 40],                 // hazine rafı
];

// ---- Serbest parçalar: c = dizideki sıra ----
// mat: m metal, p plastik, e elektronik, b bez/ahşap. k: katman, carp: taban değerin katı, ol: görsel
export const ESYA = [
  { ad: 'Teneke', mat: 'm', k: 0, carp: 0.8, pay: 5, ol: 'zindan/plate_small' },
  { ad: 'Kırık Sandalye', mat: 'b', k: 0, carp: 0.9, pay: 4, ol: 'mobilya/chair_B_wood' },
  { ad: 'Leğen', mat: 'p', k: 0, carp: 0.8, pay: 4, ol: 'zindan/plate' },
  { ad: 'Yastık', mat: 'b', k: 0, carp: 0.6, pay: 2, ol: 'mobilya/pillow_A' },
  { ad: 'Cam Şişe', mat: 'p', k: 0, carp: 1, pay: 3, ol: 'zindan/bottle_A_green' },
  { ad: 'Eski Televizyon', mat: 'e', k: 0, carp: 2.4, pay: 2, ol: 'proc/televizyon' },
  { ad: 'Lastik', mat: 'p', k: 1, carp: 0.8, pay: 4, ol: 'proc/lastik' },
  { ad: 'Kaput', mat: 'm', k: 1, carp: 1, pay: 4, ol: 'proc/kaput' },
  { ad: 'Jant', mat: 'm', k: 1, carp: 1.2, pay: 4, ol: 'proc/jant' },
  { ad: 'Akü', mat: 'e', k: 1, carp: 1.8, pay: 2, ol: 'proc/aku' },
  { ad: 'Direksiyon', mat: 'p', k: 1, carp: 1, pay: 2, ol: 'proc/direksiyon' },
  { ad: 'Koltuk', mat: 'b', k: 1, carp: 0.8, pay: 2, ol: 'mobilya/armchair' },
  { ad: 'Dişli', mat: 'm', k: 2, carp: 1.1, pay: 5, ol: 'proc/disli' },
  { ad: 'Boru', mat: 'm', k: 2, carp: 0.9, pay: 4, ol: 'proc/boru' },
  { ad: 'Bobin', mat: 'e', k: 2, carp: 1.9, pay: 2, ol: 'proc/bobin' },
  { ad: 'Oyuncak Parçası', mat: 'p', k: 2, carp: 1, pay: 4, ol: 'proc/oyuncakparca' },
  { ad: 'Fabrika Sandığı', mat: 'b', k: 2, carp: 0.9, pay: 2, ol: 'zindan/box_small' },
  { ad: 'Motor Bloğu', mat: 'm', k: 2, carp: 1.6, pay: 1, ol: 'proc/motor' },
  { ad: 'Perçinli Sac', mat: 'm', k: 3, carp: 1, pay: 5, ol: 'proc/sac' },
  { ad: 'Lombar Çerçevesi', mat: 'm', k: 3, carp: 1.4, pay: 3, ol: 'proc/lombar' },
  { ad: 'Can Simidi', mat: 'p', k: 3, carp: 0.9, pay: 4, ol: 'proc/simit' },
  { ad: 'Pirinç Vana', mat: 'e', k: 3, carp: 1.8, pay: 2, ol: 'proc/vana' },
  { ad: 'Halat Kangalı', mat: 'b', k: 3, carp: 0.8, pay: 3, ol: 'proc/kangal' },
  { ad: 'Yolcu Bavulu', mat: 'b', k: 3, carp: 1.2, pay: 2, ol: 'zindan/trunk_small_A' },
  { ad: 'Kara Çelik', mat: 'm', k: 4, carp: 1, pay: 5, ol: 'proc/karacelik' },
  { ad: 'Camlaşmış Cüruf', mat: 'p', k: 4, carp: 0.9, pay: 4, ol: 'proc/curuf' },
  { ad: 'Bakır Damar', mat: 'e', k: 4, carp: 1.8, pay: 2, ol: 'proc/damar' },
  { ad: 'Taşlaşmış Kütük', mat: 'b', k: 4, carp: 0.9, pay: 2, ol: 'proc/kutuk' },
];
export const MAT_AD = { m: 'metal', p: 'plastik', e: 'elektronik', b: 'ahşap ve bez' };
export const ESYA_KATMAN = KATMAN.map((_, k) => { const l = []; ESYA.forEach((e, c) => { if (e.k === k) for (let i = 0; i < e.pay; i++) l.push(c); }); return l; });

// ---- Büyük parçalar (iki kişilik) ----
export const BUYUK = {
  buzdolabi: { ad: 'Buzdolabı', deger: 160, boy: [1, 1.9, 0.9], ol: 'proc/buzdolabi' },
  camasir: { ad: 'Çamaşır Makinesi', deger: 130, boy: [0.9, 1, 0.9], ol: 'proc/camasir' },
  araba: { ad: 'Hurda Araba', deger: 1300, boy: [1.8, 1.4, 4], ol: 't_sedan_granito' },
  babaaraba: { ad: 'Gök Mavisi Araba', deger: 2500, boy: [1.8, 1.4, 4], ol: 't_coupe_temporal' },
  tezgahpres: { ad: 'Pres Gövdesi', deger: 9000, boy: [1.6, 2, 1.6], ol: 'proc/pres' },
  capa: { ad: 'Gemi Çapası', deger: 60000, boy: [1.8, 0.8, 2.6], ol: 'proc/capa' },
  pervane: { ad: 'Pervane', deger: 75000, boy: [2.4, 0.7, 2.4], ol: 'proc/pervane' },
  bacak: { ad: 'Hidrolik Bacaklar', deger: 0, boy: [1.6, 1.6, 2.2], ol: 'proc/devbacak', dev: 0 },
  kol: { ad: 'Vinç Kolları', deger: 0, boy: [1.2, 1, 3], ol: 'proc/devkol', dev: 1 },
  kazan: { ad: 'Vapur Kazanı', deger: 0, boy: [1.8, 1.8, 2.4], ol: 'proc/devgovde', dev: 2 },
};

// ---- Fabrika ----
export const FAB = { en: 12, boy: 8, hucre: 2 };
export const YON = [[1, 0], [0, 1], [-1, 0], [0, -1]];    // 0 doğu, 1 güney, 2 batı, 3 kuzey
// harf: ağdaki kod. dugum: hangi geliştirme açar
export const MAKINE = {
  bant: { harf: 'b', ad: 'Bant', fiyat: 80, dugum: 'a1', acik: 'Parçayı ok yönünde taşır.' },
  satis: { harf: 's', ad: 'Satış Kasası', fiyat: 400, dugum: 'a1', acik: 'Gelen her şeyi paraya çevirir.' },
  vinc: { harf: 'v', ad: 'Vinç', fiyat: 1800, dugum: 'a1', acik: 'Hedeflediğin yeri kendi kendine kazar, önüne bırakır.' },
  huni: { harf: 'n', ad: 'Huni', fiyat: 900, dugum: 'a1', acik: 'Fırının önüne boşalttığın hurdayı banda aktarır. Taşan fırına gider.' },
  pres: { harf: 'p', ad: 'Pres', fiyat: 7500, dugum: 'a3', acik: 'Metali levha yapar: 2,4 kat değer.' },
  ayirici: { harf: 'a', ad: 'Ayırıcı', fiyat: 15000, dugum: 'a4', acik: 'Metali öne, plastiği sola, elektroniği sağa verir.' },
  ergitici: { harf: 'e', ad: 'Ergitme Potası', fiyat: 27000, dugum: 'a7', acik: 'Elektronikten bakır (4 kat), metalden külçe (2,8 kat) çıkarır.' },
  oyuncakci: { harf: 'o', ad: 'Oyuncak Makinesi', fiyat: 45000, dugum: 'a8', acik: 'Bir levha + bir plastik = bir kurmalı oyuncak (10 kat).' },
};
export const HARF = Object.fromEntries(Object.entries(MAKINE).map(([k, v]) => [v.harf, k]));
// Banttaki parça kodları: değer = ham pay x katsayı; pay = kaç ham parça eder
export const URUN = {
  h: { ad: 'Karışık Hurda', kat: 1, pay: 1 }, m: { ad: 'Metal', kat: 1.5, pay: 1 }, p: { ad: 'Plastik', kat: 1.2, pay: 1 },
  e: { ad: 'Elektronik', kat: 2.2, pay: 1 }, l: { ad: 'Levha', kat: 2.4, pay: 1 }, k: { ad: 'Külçe', kat: 2.8, pay: 1 },
  c: { ad: 'Bakır', kat: 4, pay: 1 }, o: { ad: 'Kurmalı Oyuncak', kat: 5, pay: 2 },
};
// Dedenin hazır planları: [makine, x, z, yön]
export const PLAN = {
  ilk: { ad: 'İlk Hat', ozet: 'Vinç, üç bant ve satış kasası.', dugum: ['a1'], parca: [['vinc', 5, 0, 1], ['bant', 5, 1, 1], ['bant', 5, 2, 1], ['bant', 5, 3, 1], ['satis', 5, 4, 1]] },
  pres: { ad: 'Presli Hat', ozet: 'Önce ayır, sonra presle.', dugum: ['a1', 'a3', 'a4'], parca: [['vinc', 5, 0, 1], ['bant', 5, 1, 1], ['bant', 4, 1, 0], ['huni', 6, 1, 2], ['ayirici', 5, 2, 1], ['pres', 5, 3, 1], ['bant', 5, 4, 1], ['bant', 5, 5, 1], ['bant', 5, 6, 1], ['satis', 5, 7, 1],
    ['bant', 6, 2, 1], ['bant', 6, 3, 1], ['bant', 6, 4, 1], ['bant', 6, 5, 2], ['bant', 4, 2, 1], ['bant', 4, 3, 1], ['bant', 4, 4, 1], ['bant', 4, 5, 0]] },
  oyuncak: { ad: 'Oyuncak Hattı', ozet: 'Levha ve plastik birleşir, kurmalı oyuncak çıkar.', dugum: ['a1', 'a3', 'a4', 'a8'], parca: [['vinc', 5, 0, 1], ['bant', 5, 1, 1], ['bant', 4, 1, 0], ['huni', 6, 1, 2], ['ayirici', 5, 2, 1], ['pres', 5, 3, 1], ['bant', 5, 4, 1], ['oyuncakci', 5, 5, 1], ['bant', 5, 6, 1], ['satis', 5, 7, 1],
    ['bant', 6, 2, 1], ['bant', 6, 3, 1], ['bant', 6, 4, 1], ['bant', 6, 5, 2], ['bant', 4, 2, 1], ['bant', 4, 3, 1], ['bant', 4, 4, 1], ['bant', 4, 5, 1], ['bant', 4, 6, 1], ['bant', 4, 7, 0]] },
};

// ---- Gömülü hikâye nesneleri ----
export const VAPUR = { x0: -14, x1: 10, z0: -9.5, z1: -2.5, guverte: -1300, ambar: { x0: -7, x1: 3, z0: -8.3, z1: -3.7, taban: -1640 } };
export const HEDEF_YER = {
  kasa1: [-5, 15], buzdolabi: [6, 14.5], baba: [-11, 8], jenerator: [-9, 13, -900],
  bacak: [12, 3, -1000], kol: [-14, 1.5, -1560], ambarKapak: [-2, -6], kaptan: [1.4, -6], kazan: [-5, -6],
  dip: [5, 9, -2420], kabuk: [5, 9],
};
export const KASA_SAYI = [6, 6, 5, 4, 2];                 // katman başına (kasa 1, kaptan ve dip hariç)
export const KASA_DEGER = [140, 1100, 9000, 70000, 600000];
export const HAZINE_SAYI = [6, 6, 5, 4, 3];
export const BUYUK_DAGILIM = [['buzdolabi', 0, 2], ['camasir', 0, 3], ['araba', 1, 6], ['tezgahpres', 2, 4], ['capa', 3, 2], ['pervane', 3, 2]];
export const KASET_GOMULU = [[8, 0], [9, 1], [10, 2], [11, 3], [12, 3]]; // [kaset no, katman]

// ---- Oyuncu ----
export const HIZ = 5.2, KOS = 1.38, ZIPLA = 7.2, G = 19, YARICAP = 0.36, BOY = 1.7, GOZ = 1.55, TIRMAN = 2.45;
