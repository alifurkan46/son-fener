// Geliştirme ağacı: 82 düğüm. etki: [[alan, işlem, değer]] işlem: '+' ekle, '*' çarp, '=' ata
// konum: dal içinde sütun (x) ve satır (y); görsel ağaç bunu çizer.
export const DALLAR = {
  kazi: { ad: 'Kazı', renk: '#e0a040' }, tasima: { ad: 'Taşıma', renk: '#58b0d8' }, firin: { ad: 'Fırın', renk: '#e8663c' },
  fabrika: { ad: 'Fabrika', renk: '#8fc25a' }, kasa: { ad: 'Kasa ve Hazine', renk: '#c69be8' }, ekip: { ad: 'Kardeşlik', renk: '#f0c4b0' }, dev: { ad: 'Çılgın İşler', renk: '#7f8cf0' },
};
export const BAZ = {
  kazHiz: 1.8, kazR: 0.78, kazDerin: 0.36, guc: 1, menzil: 3.6, verim: 1, parlak: 0.02, parlakKat: 8, sok: 0,
  canta: 20, toplaR: 1.7, vakum: 0, vakumHiz: 14, vakumAci: 0.8, yuru: 1, zipla: 1, jet: 0, halat: 0, halatSure: 1.7, boru: 0,
  firinHiz: 3.5, firinDeger: 1, korukGuc: 0.11, isiDus: 0.028, seri: 0,
  fabHiz: 2, fabDeger: 1, vincR: 1.15, vincDerin: 0.8, vincSure: 5, vincGuc: 1.8, vincYuk: 5, vincSayi: 1, oyuncakDeger: 1,
  sezgi: 8, okuSure: 8, kasaDeger: 1, kasaHiz: 0.6, isaret: 0, hazineEtki: 0.02,
  omuz: 0, omuzMenzil: 9, cak: 0, cakSure: 60, kaldir: 0.62, kesici: 0, siparis: 1, genel: 1,
  kara: 0, karaR: 3.6, karaBekle: 32, karaTek: 0, devHiz: 1, devR: 2.6, devSure: 1.1, devMiknatis: 6,
};
const D = (id, dal, x, y, ad, acik, fiyat, on, etki, gun = 1) => ({ id, dal, x, y, ad, acik, fiyat, on, etki, gun });
export const DUGUM = [
  // KAZI
  D('k1', 'kazi', 0, 0, 'Bilenmiş Kürek', 'Her vuruş üçte bir daha derine iner.', 35, [], [['kazDerin', '*', 1.35]]),
  D('k2', 'kazi', 1, 0, 'Geniş Ağız', 'Kürek daha geniş bir parça koparır.', 200, ['k1'], [['kazR', '*', 1.2]]),
  D('k3', 'kazi', 1, 1, 'Çevik Bilek', 'Yüzde yirmi beş daha hızlı kazarsın.', 1000, ['k1'], [['kazHiz', '*', 1.25]]),
  D('k5', 'kazi', 2, 1, 'Uzun Sap', 'Daha uzağa yetişirsin.', 1800, ['k3'], [['menzil', '+', 1.2]]),
  D('k6', 'kazi', 2, 2, 'Keskin Göz', 'Parlak parçalar iki kat sık çıkar.', 2500, ['k3'], [['parlak', '+', 0.02]]),
  D('k4', 'kazi', 2, 0, 'Çelik Uç', 'Araba katmanını kazabilirsin.', 2600, ['k2'], [['guc', '=', 2]], 2),
  D('k8', 'kazi', 3, 1, 'Omuzdan Güç', 'Vuruşlar bir kat daha derine işler.', 6000, ['k4'], [['kazDerin', '*', 1.4]], 2),
  D('k9', 'kazi', 3, 2, 'Motorlu Kürek', 'Üçte bir daha hızlı kazarsın.', 13000, ['k6', 'k4'], [['kazHiz', '*', 1.3]], 2),
  D('k7', 'kazi', 3, 0, 'Kırıcı Kazma', 'Eski fabrika katmanını kazabilirsin.', 43000, ['k4'], [['guc', '=', 4.5]], 3),
  D('k10', 'kazi', 4, 1, 'Kepçe Ağzı', 'Çok daha geniş kazarsın.', 68000, ['k7'], [['kazR', '*', 1.3]], 3),
  D('k12', 'kazi', 4, 2, 'Şok Dalgası', 'Her beşinci vuruş iki kat geniş patlar.', 110000, ['k9', 'k7'], [['sok', '=', 1]], 3),
  D('k11', 'kazi', 4, 0, 'Havalı Delici', 'Vapur çamurunu kazabilirsin.', 1300000, ['k7'], [['guc', '=', 9]], 4),
  D('k13', 'kazi', 5, 0, 'Elmas Uç', 'Vuruşlar yarı yarıya daha derine iner.', 2600000, ['k11'], [['kazDerin', '*', 1.5]], 4),
  D('k14', 'kazi', 5, 2, 'Altın Burun', 'Parlak parçalar daha sık ve daha değerli.', 2100000, ['k12'], [['parlak', '+', 0.03], ['parlakKat', '+', 7]], 4),
  D('k15', 'kazi', 5, 1, 'Bereketli Toprak', 'Aynı kazıdan yüzde otuz fazla parça.', 8200000, ['k10'], [['verim', '*', 1.3]], 5),
  D('k16', 'kazi', 6, 0, 'Titan Kepçe', 'Kürek değil, iş makinesi.', 26000000, ['k13'], [['kazR', '*', 1.35]], 5),
  // TAŞIMA
  D('t1', 'tasima', 0, 0, 'Büyük Sepet', 'Sırtında 40 parça taşırsın.', 90, [], [['canta', '=', 40]]),
  D('t2', 'tasima', 1, 1, 'Mıknatıslı Eldiven', 'Parçalar sana daha uzaktan gelir.', 260, ['t1'], [['toplaR', '+', 1.3]]),
  D('t5', 'tasima', 1, 0, 'Halat Makarası', 'R ile çukurdan fırına, fırından çukura uçarsın.', 380, ['t1'], [['halat', '=', 1]]),
  D('t3', 'tasima', 2, 1, 'Hurda Vakumu', 'Sağ tuşu basılı tut: parçaları içine çeker.', 750, ['t2'], [['vakum', '=', 6.5]]),
  D('t6', 'tasima', 2, 2, 'Hafif Bot', 'Yüzde on beş hızlı yürürsün.', 1800, ['t2'], [['yuru', '*', 1.15]]),
  D('t4', 'tasima', 2, 0, 'Sırt Çerçevesi', 'Sırtında 90 parça taşırsın.', 2600, ['t5'], [['canta', '=', 90]]),
  D('t7', 'tasima', 3, 1, 'Güçlü Motor', 'Vakum iki kat hızlı ve daha uzun.', 5200, ['t3'], [['vakum', '=', 9], ['vakumHiz', '*', 2]], 2),
  D('t8', 'tasima', 3, 0, 'Römork Sırtlık', 'Sırtında 220 parça taşırsın.', 10000, ['t4'], [['canta', '=', 220]], 2),
  D('t10', 'tasima', 3, 2, 'Yaylı Taban', 'Çok daha yükseğe zıplarsın.', 3600, ['t6'], [['zipla', '*', 1.35]], 2),
  D('t9', 'tasima', 4, 0, 'Hızlı Makara', 'Halat yolculuğu yarı sürede biter.', 32000, ['t8'], [['halatSure', '*', 0.55]], 3),
  D('t12', 'tasima', 4, 1, 'Siklon Başlık', 'Vakum çok daha geniş bir alanı çeker.', 54000, ['t7'], [['vakumAci', '=', 0.5], ['vakumHiz', '*', 2]], 3),
  D('t11', 'tasima', 5, 0, 'Basınçlı Depo', 'Sırtında 700 parça taşırsın.', 160000, ['t9'], [['canta', '=', 700]], 3),
  D('t13', 'tasima', 5, 1, 'Boru Hattı', 'Topladığın her şey doğrudan fırına akar.', 860000, ['t12', 't11'], [['boru', '=', 1]], 4),
  D('t14', 'tasima', 4, 2, 'Sırt Jeti', 'Havadayken boşluğu basılı tut: uçarsın.', 490000, ['t10'], [['jet', '=', 1]], 4),
  D('t15', 'tasima', 6, 1, 'Fırtına Vakumu', 'Yirmi adım ötedeki parça bile kaçamaz.', 10000000, ['t13'], [['vakum', '=', 15], ['vakumHiz', '*', 2.5]], 5),
  // FIRIN
  D('f1', 'firin', 0, 0, 'Kuru Odun', 'Fırın yüzde altmış hızlı eritir.', 130, [], [['firinHiz', '*', 1.6]]),
  D('f2', 'firin', 1, 0, 'Temiz Maden', 'Her parça yüzde yirmi beş fazla eder.', 520, ['f1'], [['firinDeger', '*', 1.25]]),
  D('f3', 'firin', 1, 1, 'Deri Körük', 'Körüğe her basış daha çok ısıtır.', 1400, ['f1'], [['korukGuc', '*', 1.6]]),
  D('f4', 'firin', 2, 0, 'Tuğla Astar', 'Fırın iki kat hızlı eritir.', 3200, ['f2'], [['firinHiz', '*', 2]]),
  D('f7', 'firin', 2, 1, 'Sıcak Tut', 'Fırın ısısını iki kat uzun korur.', 2400, ['f3'], [['isiDus', '*', 0.5]], 2),
  D('f5', 'firin', 3, 0, 'Cüruf Süzgeci', 'Her parça yüzde otuz fazla eder.', 7600, ['f4'], [['firinDeger', '*', 1.3]], 2),
  D('f6', 'firin', 4, 0, 'İkinci Ağız', 'Fırın iki buçuk kat hızlı eritir.', 23000, ['f5'], [['firinHiz', '*', 2.5]], 3),
  D('f11', 'firin', 3, 1, 'Seri Döküm', 'Ara vermeden besle: kazanç yüzde kırka kadar artar.', 36000, ['f7'], [['seri', '=', 0.4]], 3),
  D('f8', 'firin', 5, 0, 'Alaşım Defteri', 'Her parça yüzde otuz beş fazla eder.', 130000, ['f6'], [['firinDeger', '*', 1.35]], 3),
  D('f9', 'firin', 6, 0, 'Ark Fırını', 'Üç kat hız, yüzde yirmi değer.', 1700000, ['f8'], [['firinHiz', '*', 3], ['firinDeger', '*', 1.2]], 4),
  D('f10', 'firin', 6, 1, 'Nuri’nin Karışımı', 'Dedenin gizli tarifi: yüzde elli fazla değer.', 12000000, ['f9'], [['firinDeger', '*', 1.5]], 5),
  D('f12', 'firin', 7, 0, 'Güneş Potası', 'Üç kat hız, yarı yarıya fazla değer.', 49000000, ['f10'], [['firinHiz', '*', 3], ['firinDeger', '*', 1.5]], 6),
  // FABRİKA
  D('a1', 'fabrika', 0, 0, 'Vinç Ehliyeti', 'Vinç, bant, huni ve satış kasası kurabilirsin.', 14000, [], [], 3),
  D('a2', 'fabrika', 1, 1, 'Dişli Yağı', 'Bütün fabrika yarı yarıya hızlanır.', 20000, ['a1'], [['fabHiz', '+', 1]], 3),
  D('a3', 'fabrika', 1, 0, 'Levha Presi', 'Pres kurabilirsin: metal levha olur.', 29000, ['a1'], [], 3),
  D('a5', 'fabrika', 2, 2, 'Büyük Kepçe', 'Vinç daha geniş kazar, daha çok yük alır.', 50000, ['a2'], [['vincR', '*', 1.3], ['vincYuk', '+', 3]], 3),
  D('a4', 'fabrika', 2, 0, 'Ayırıcı Masa', 'Ayırıcı kurabilirsin: metal, plastik, elektronik.', 76000, ['a3'], [], 3),
  D('a10', 'fabrika', 2, 1, 'Çelik Halat', 'Vinç eski fabrika katmanına iner.', 90000, ['a2'], [['vincGuc', '=', 4.5]], 3),
  D('a8', 'fabrika', 3, 0, 'Oyuncak Kalıbı', 'Oyuncak makinesi kurabilirsin.', 300000, ['a4'], [], 4),
  D('a7', 'fabrika', 3, 1, 'Ergitme Potası', 'Bakır ve külçe üretebilirsin.', 460000, ['a4'], [], 4),
  D('a6', 'fabrika', 3, 2, 'İkinci Vinç', 'Aynı anda iki vinç çalışır.', 620000, ['a5'], [['vincSayi', '=', 2]], 4),
  D('a9', 'fabrika', 4, 1, 'Hızlı Bant', 'Fabrika iki adım daha hızlı döner.', 1000000, ['a10'], [['fabHiz', '+', 2]], 4),
  D('a12', 'fabrika', 4, 0, 'Boya Atölyesi', 'Boyalı oyuncak yüzde yetmiş fazla eder.', 1600000, ['a8'], [['oyuncakDeger', '*', 1.7]], 4),
  D('a13', 'fabrika', 5, 1, 'Derin Kepçe', 'Vinç vapur çamuruna iner, daha derin kazar.', 5800000, ['a9'], [['vincGuc', '=', 9], ['vincDerin', '*', 1.5]], 5),
  D('a14', 'fabrika', 5, 2, 'Gece Vardiyası', 'Vinçler üçte bir daha sık iner.', 6600000, ['a6'], [['vincSure', '*', 0.66]], 5),
  D('a15', 'fabrika', 5, 0, 'Kurma Kolu', 'Fabrikanın bütün satışları yarı yarıya artar.', 10000000, ['a12'], [['fabDeger', '*', 1.5]], 5),
  D('a11', 'fabrika', 6, 2, 'Üçüncü Vinç', 'Aynı anda üç vinç çalışır.', 24000000, ['a14'], [['vincSayi', '=', 3]], 6),
  // KASA VE HAZİNE
  D('s1', 'kasa', 0, 0, 'Dinleme Külahı', 'Gömülü kasaları daha uzaktan duyarsın.', 1100, [], [['sezgi', '+', 6]]),
  D('s2', 'kasa', 1, 0, 'Kasa Arabası', 'Kasa taşırken yavaşlamazsın.', 2400, ['s1'], [['kasaHiz', '=', 1]], 2),
  D('s3', 'kasa', 1, 1, 'Hızlı Okuyucu', 'Kasa okuma süresi yarıya iner.', 2800, ['s1'], [['okuSure', '*', 0.5]], 2),
  D('s4', 'kasa', 2, 0, 'Maymuncuk', 'Kasalardan yüzde elli fazla para çıkar.', 9600, ['s2'], [['kasaDeger', '*', 1.5]], 2),
  D('s5', 'kasa', 2, 1, 'Pırıltı Gözlüğü', 'Yakındaki gömülü kasa ve hazineleri görürsün.', 45000, ['s3'], [['isaret', '=', 1]], 3),
  D('s6', 'kasa', 3, 1, 'Rezonans', 'Külah ve gözlük çok daha uzağa ulaşır.', 570000, ['s5'], [['sezgi', '+', 10]], 4),
  D('s7', 'kasa', 3, 0, 'Koleksiyoncu', 'Raftaki her hazine iki kat kazandırır.', 1100000, ['s4'], [['hazineEtki', '*', 2]], 4),
  D('s8', 'kasa', 4, 0, 'Eski Dost', 'Kasalar iki kat para verir.', 7700000, ['s7'], [['kasaDeger', '*', 2]], 5),
  // KARDEŞLİK
  D('e1', 'ekip', 0, 0, 'Omuz Omuza', 'Yan yana çalışırken yüzde yirmi fazla kazanırsınız.', 440, [], [['omuz', '=', 0.2]]),
  D('e2', 'ekip', 1, 0, 'Çak Bakalım', 'Yan yanayken ikiniz de F’ye basın: bir dakika moral.', 2100, ['e1'], [['cak', '=', 1]]),
  D('e3', 'ekip', 1, 1, 'Kuvvetli Bel', 'Büyük parçaları koşar adım taşırsınız.', 2000, ['e1'], [['kaldir', '=', 0.95]], 2),
  D('e6', 'ekip', 2, 0, 'Kâzım Abi’nin Hatırı', 'Kamyon siparişleri iki kat öder.', 14000, ['e2'], [['siparis', '*', 2]], 2),
  D('e4', 'ekip', 2, 1, 'Plazma Kesici', 'Büyük parçayı yerinde kes: F’yi basılı tut.', 58000, ['e3'], [['kesici', '=', 1]], 3),
  D('e5', 'ekip', 3, 0, 'Çay Molası', 'Moral iki buçuk dakika sürer.', 120000, ['e6'], [['cakSure', '*', 2.5]], 3),
  D('e7', 'ekip', 3, 1, 'Telsiz Uyumu', 'Omuz Omuza her uzaklıkta çalışır, yüzde otuza çıkar.', 1000000, ['e4'], [['omuzMenzil', '=', 999], ['omuz', '=', 0.3]], 4),
  D('e8', 'ekip', 4, 0, 'Kardeş Payı', 'Kazandığınız her şey yüzde yirmi beş artar.', 5900000, ['e5'], [['genel', '*', 1.25]], 5),
  // ÇILGIN İŞLER
  D('g1', 'dev', 0, 0, 'Kara Delik Topu', 'İkiniz de Q’yu basılı tutun: her şeyi yutan bir delik.', 49000000, [], [['kara', '=', 1]], 6),
  D('g2', 'dev', 1, 0, 'Büyük Ufuk', 'Kara delik çok daha geniş açılır.', 37000000, ['g1'], [['karaR', '*', 1.3]], 6),
  D('g3', 'dev', 1, 1, 'Soğutma Bobini', 'Top iki kat çabuk soğur.', 31000000, ['g1'], [['karaBekle', '*', 0.5]], 6),
  D('g4', 'dev', 2, 1, 'Tek Elle', 'Topu tek başına da ateşleyebilirsin.', 54000000, ['g3'], [['karaTek', '=', 1]], 6),
  D('g5', 'dev', 0, 2, 'Uzun Adım', 'Hurda Devi yarı yarıya hızlı yürür.', 18000000, [], [['devHiz', '*', 1.5]], 7),
  D('g6', 'dev', 1, 2, 'Pençe Kepçe', 'Devin avucu büyür.', 31000000, ['g5'], [['devR', '*', 1.3]], 7),
  D('g7', 'dev', 2, 2, 'Çift Motor', 'Dev üçte bir daha hızlı kazar.', 36000000, ['g6'], [['devSure', '*', 0.68]], 7),
  D('g8', 'dev', 3, 2, 'Mıknatıs Göğüs', 'Dev, çevresindeki her parçayı çeker.', 27000000, ['g6'], [['devMiknatis', '=', 14]], 7),
];
export const DNO = Object.fromEntries(DUGUM.map((d, i) => [d.id, i]));
export function hesapla(alinan) {
  const s = { ...BAZ };
  // önce ata, sonra ekle, sonra çarp: alış sırası sonucu değiştirmesin
  const hep = []; for (const i of alinan) { const d = DUGUM[i]; if (d) for (const e of d.etki) hep.push([e, d.fiyat]); }
  for (const [e] of hep.filter((h) => h[0][1] === '=').sort((a, b) => a[1] - b[1])) s[e[0]] = e[2];
  for (const [e] of hep) if (e[1] === '+') s[e[0]] += e[2];
  for (const [e] of hep) if (e[1] === '*') s[e[0]] *= e[2];
  return s;
}
// Düğümün durumu: 'alindi' | 'alinir' | 'pahali' | 'kilitli' (ön koşul) | 'gun' (hikâye günü gelmedi)
export function dugumDurum(d, alinan, para, gun) {
  if (alinan.includes(DNO[d.id])) return 'alindi';
  if (gun < d.gun) return 'gun';
  if (d.on.some((o) => !alinan.includes(DNO[o]))) return 'kilitli';
  return para >= d.fiyat ? 'alinir' : 'pahali';
}
