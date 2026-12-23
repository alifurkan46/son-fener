// Günlük görev havuzu ve fenerin kendi başarımları.
export const GOREVLER = [
  { id: 'bolum1', ad: 'Bir bölüm bitirin', olay: 'bolum', hedef: 1, odul: 35 },
  { id: 'bolum2', ad: 'İki bölüm bitirin', olay: 'bolum', hedef: 2, odul: 55 },
  { id: 'iki_oyun', ad: 'İki farklı oyunda bölüm bitirin', olay: 'farkliOyun', hedef: 2, odul: 70 },
  { id: 'altin', ad: 'Bir altın madalya alın', olay: 'altin', hedef: 1, odul: 60 },
  { id: 'isik', ad: '100 ışık toplayın', olay: 'isik', hedef: 100, odul: 40 },
  { id: 'isaret', ad: 'Eşine 10 yer işaretle', olay: 'isaret', hedef: 10, odul: 30 },
  { id: 'ifade', ad: '5 ifade gönder', olay: 'ifade', hedef: 5, odul: 25 },
  { id: 'sure', ad: 'Birlikte 20 dakika oynayın', olay: 'dakika', hedef: 20, odul: 50 },
  { id: 'basarim', ad: 'Bir başarım aç', olay: 'basarim', hedef: 1, odul: 50 },
  { id: 'topla', ad: 'Bölümlerde 5 saklı eşya bulun', olay: 'toplanan', hedef: 5, odul: 45 },
  { id: 'fener', ad: 'Son Fener’de bir bölüm bitirin', olay: 'bolum:fener', hedef: 1, odul: 45, oyun: 'fener' },
  { id: 'miras', ad: 'Kayıp Miras’ta 15 dakika kazın', olay: 'dakika:miras', hedef: 15, odul: 45, oyun: 'miras' },
  { id: 'zindan', ad: 'Kara Zindan’da bir kat temizleyin', olay: 'bolum:zindan', hedef: 1, odul: 45, oyun: 'zindan' },
  { id: 'istasyon', ad: 'Kızıl İstasyon’da bir görev tamamlayın', olay: 'bolum:istasyon', hedef: 1, odul: 45, oyun: 'istasyon' },
  { id: 'bogaz', ad: 'Boğaz Gecesi’nde bir sürüşü bitirin', olay: 'bolum:bogaz', hedef: 1, odul: 45, oyun: 'bogaz' },
];

const s = (d, a) => d.sayac[a] || 0;
const altinlar = (d) => Object.values(d.madalya).reduce((n, o) => n + Object.values(o).filter((x) => x === 'altin').length, 0);
export const FENER_BASARIMLARI = [
  { id: 'ilk_oda', ad: 'İki Kişilik Işık', aciklama: 'Bir arkadaşınla ilk kez aynı odada buluş.', kosul: (d) => s(d, 'bulusma') >= 1 },
  { id: 'ilk_bolum', ad: 'Fitil Yandı', aciklama: 'İlk bölümünü bitir.', kosul: (d) => s(d, 'bolum') >= 1 },
  { id: 'bolum_10', ad: 'Gece Uzun', aciklama: 'Toplam 10 bölüm bitir.', kosul: (d) => s(d, 'bolum') >= 10 },
  { id: 'hepsini_dene', ad: 'Beş Pencereden Bakmak', aciklama: 'Beş oyunun her birinde en az bir bölüm bitir.', kosul: (d) => ['fener', 'miras', 'zindan', 'istasyon', 'bogaz'].every((o) => s(d, 'bolum:' + o) >= 1) },
  { id: 'altin_1', ad: 'Parlak Pirinç', aciklama: 'İlk altın madalyanı al.', kosul: (d) => altinlar(d) >= 1 },
  { id: 'altin_10', ad: 'Kuyumcu Vitrini', aciklama: '10 bölümde altın madalya al.', kosul: (d) => altinlar(d) >= 10 },
  { id: 'isik_1000', ad: 'Bin Mumluk Lamba', aciklama: 'Toplam 1000 ışık kazan.', kosul: (d) => d.toplamIsik >= 1000 },
  { id: 'isik_5000', ad: 'Ufuktan Görünen', aciklama: 'Toplam 5000 ışık kazan.', kosul: (d) => d.toplamIsik >= 5000 },
  { id: 'alisveris_1', ad: 'İskele Pazarı', aciklama: 'Dükkândan ilk eşyanı al.', kosul: (d) => s(d, 'alisveris') >= 1 },
  { id: 'alisveris_15', ad: 'Sandık Doldu', aciklama: 'Dükkândan 15 eşya al.', kosul: (d) => s(d, 'alisveris') >= 15 },
  { id: 'seri_3', ad: 'Üç Gece Nöbeti', aciklama: 'Üç gün üst üste fenere uğra.', kosul: (d) => d.gunluk.seri >= 3 },
  { id: 'seri_7', ad: 'Haftanın Bekçisi', aciklama: 'Yedi gün üst üste fenere uğra.', kosul: (d) => d.gunluk.seri >= 7 },
  { id: 'gorev_10', ad: 'Seyir Defteri', aciklama: '10 günlük görev tamamla.', kosul: (d) => s(d, 'gorev') >= 10 },
  { id: 'isaret_50', ad: 'Orada, Bak!', aciklama: 'Eşine 50 yer işaretle.', kosul: (d) => s(d, 'isaret') >= 50 },
  { id: 'saat_5', ad: 'Demli Çay', aciklama: 'Birlikte toplam 5 saat oyna.', kosul: (d) => s(d, 'dakika') >= 300 },
  { id: 'fener_tam', ad: 'Son Fener Yanıyor', aciklama: 'Beş hikâyeyi de bitir.', gizli: true, kosul: (d) => ['fener', 'miras', 'zindan', 'istasyon', 'bogaz'].every((o) => d.biten[o]) },
];
