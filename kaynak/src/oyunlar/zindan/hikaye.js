// KARA ZİNDAN: oyuncunun gördüğü bütün hikâye metinleri. DOM/THREE yok.
import { sozSuresi } from '../../ses/sureler.js'; // seslendirme süreleri (DOM yok)
// kim: '0' | '1' = oyuncular (adları sınıfa göre çözülür), diğerleri KISILER içinde.

export const KISILER = {
  muhtar: { ad: 'Muhtar Rasim', renk: '#d9b36c' },
  naciye: { ad: 'Bohçacı Naciye', renk: '#e08fb0' },
  fisilti: { ad: 'Fısıltı', renk: '#8fb7c9' },
  mezarci: { ad: 'Mezarcı', renk: '#9aa86b' },
  kizil: { ad: 'Kızıl Muhafız', renk: '#e0664f' },
  mavi: { ad: 'Mavi Muhafız', renk: '#5f9be0' },
  katip: { ad: 'Kâtip', renk: '#b48ae8' },
  kral: { ad: 'Unutulan Kral', renk: '#e8c25a' },
  usta: { ad: 'İlyas Usta', renk: '#ffe3a0' },
};
// Her sınıfın iki adı var: iki oyuncu aynı sınıfı seçerse karışmasın.
export const KAHRAMAN_AD = {
  sovalye: ['Tuğrul', 'Selcen'], barbar: ['Boran', 'Umay'], buyucu: ['Ayzıt', 'Korkut'], avci: ['Sungur', 'Elvan'],
};
export const kahramanAdi = (sinif, kim) => (KAHRAMAN_AD[sinif] || ['Birinci', 'İkinci'])[kim === 1 ? 1 : 0];

export const KATLAR = [
  { ad: 'Kuyu Dibi', alt: 'Birinci Kat', ozet: 'İskeletler her gece köyün eski kuyusundan çıkıyor. Kaynağını bulun.' },
  { ad: 'Muhafız Salonları', alt: 'İkinci Kat', ozet: 'Birileri bu kapıların başına nöbetçi dikmiş. Ama nöbet hangi yöne tutuluyor?' },
  { ad: 'Kemik Kitaplık', alt: 'Üçüncü Kat', ozet: 'Köyün bütün defterleri burada. Bir sayfası yırtık.' },
  { ad: 'Eski Ocak', alt: 'Dördüncü Kat', ozet: 'Zindanın dibi zindan değil: bir maden ocağı.' },
];
export const PATRON_AD = { mezarci: 'Mezarcı', kizil: 'Kızıl Muhafız', mavi: 'Mavi Muhafız', katip: 'Kemik Büyücü', kral: 'Unutulan Kral' };
export const PATRON_ALT = {
  mezarci: 'Gömdüğünü bir daha gömen', muhafiz: 'Kalkanı içeriye dönük nöbetçiler',
  katip: 'Adları silen el', kral: 'Adı taştan kazınan',
};

// ---- Künyeler: 12 ad, kat başına 3 ----
export const KUNYELER = [
  { id: 'veli', ad: 'Veli', is: 'Kazmacı', metin: 'Kızına çıkışta bir taş bebek yontuyormuş. Bebeğin yüzü daha bitmemiş.' },
  { id: 'hamdi', ad: 'Hamdi', is: 'Arabacı', metin: 'Ocağın katırına kendi ekmeğinden verirmiş. Katırın adı da künyenin arkasında: Paşa.' },
  { id: 'dursun', ad: 'Dursun', is: 'Kazmacı', metin: 'On yedi yaşında, ilk haftası. Adını taşa ters yazmış, altına da "alışırım" diye eklemiş.' },
  { id: 'nuh', ad: 'Nuh', is: 'Tahkimatçı', metin: 'Her direğe bir çentik atmış ki kimse yolunu şaşırmasın. Çentikler hep yukarıyı gösteriyor.' },
  { id: 'yakup', ad: 'Yakup', is: 'Lağımcı', metin: 'Türkü söylemeden fitil yakmazmış. Künyesinde bir türkünün yalnız ilk dizesi var.' },
  { id: 'cemal', ad: 'Cemal', is: 'Kovacı', metin: 'Yukarıdakiler susuz diye kendi payını hep kuyuya geri dökermiş.' },
  { id: 'salih', ad: 'Salih', is: 'Demirci', metin: 'Künyelerin hepsini o dövmüş. Kendisininki en eğri olanı.' },
  { id: 'halil', ad: 'Halil', is: 'Kazmacı', metin: 'Duvara kırk bir çizgi atmış. Kırk ikinciyi başkası atmış.' },
  { id: 'ismail', ad: 'İsmail', is: 'Lambacı', metin: 'Son yağı on iki lambaya eşit bölmüş. Hepsi aynı gece sönmüş.' },
  { id: 'kadir', ad: 'Kadir', is: 'Kazmacı', metin: 'İkizi yukarıda kalmış. Kapıyı kapatanların arasındaymış.' },
  { id: 'temel', ad: 'Temel', is: 'Su Arayıcı', metin: 'Kulağını taşa dayar, suyu duyarmış. Duymuş da: "Buldum, kapıyı açın."' },
  { id: 'ilyas', ad: 'İlyas', is: 'Usta Başı', metin: 'Adı kazınmış, yalnız izi kalmış. Parmağınızla izi takip edince okunuyor.' },
];

// ---- Diyaloglar. Yürürken akar, oyunu durdurmaz. ----
export const DIYALOG = {
  k1_giris: [
    { kim: 'muhtar', metin: 'İndiniz mi? İp sağlamdı, değil mi? Sağlamdır canım!', sn: 3.2 },
    { kim: '0', metin: 'Sağlamdı muhtar. Biz inene kadar.', sn: 2.4 },
    { kim: 'muhtar', metin: 'Silahlar kaidelerde. Dedelerimizden kalma. Seçin birer tane.', sn: 3.4 },
  ],
  k1_sinif: [
    { kim: '1', metin: 'Dedelerin kuyunun dibinde neden silah saklamış ki?', sn: 2.8 },
    { kim: 'muhtar', metin: 'Yankı yapıyor, duymuyorum!', sn: 2.2 },
  ],
  k1_ilk: [
    { kim: '0', metin: 'Bunlar bize saldırmadı sanki. Merdivene koşuyorlardı.', sn: 3 },
    { kim: '1', metin: 'Biz de merdivenin önündeydik. Aynı kapıya çıkıyor.', sn: 2.8 },
  ],
  k1_kunye: [
    { kim: '1', metin: 'Künye bu. Asker künyesi gibi ama üstünde "kazmacı" yazıyor.', sn: 3.2 },
    { kim: '0', metin: 'Al yanına. Yukarıda birinin dedesi çıkar.', sn: 2.6 },
  ],
  k1_ayin: [
    { kim: '0', metin: 'Bu ocak sönmüş ama taşı ılık.', sn: 2.4 },
    { kim: '1', metin: 'Birimiz yaksın, öbürümüz beklesin. Karanlıkta ayak sesi var.', sn: 3 },
  ],
  k1_kuyu: [
    { kim: 'naciye', metin: 'Aa, canlı müşteri! Gelin gelin, bozuk para da geçer.', sn: 3 },
    { kim: '1', metin: 'Teyze sen burada ne arıyorsun?', sn: 2 },
    { kim: 'naciye', metin: 'Dedemi. Ama siz mendil de alabilirsiniz.', sn: 2.8 },
  ],
  k1_patron: [
    { kim: 'mezarci', metin: 'Yatırıyorum, kalkıyorlar. Yatırıyorum, kalkıyorlar.', sn: 3 },
    { kim: 'mezarci', metin: 'Siz de yatın. Yer çok.', sn: 2.4 },
  ],
  k1_patron_ortu: [{ kim: 'mezarci', metin: 'Karanlık iyidir. Karanlıkta kimse kalkmaz.', sn: 2.8 }],
  k1_patron_yari: [{ kim: 'mezarci', metin: 'Bana "üstlerini ört" dediler. Örttüm. Yetmedi.', sn: 3.2 }],
  k1_patron_son: [
    { kim: 'mezarci', metin: 'Oh... Kürek ne ağırmış.', sn: 2.6 },
    { kim: '1', metin: 'Taşların hiçbirinde ad yok. Fark ettin mi?', sn: 2.8 },
    { kim: '0', metin: 'Fark ettim. Aşağı inelim.', sn: 2.2 },
  ],
  k2_giris: [
    { kim: '0', metin: 'Muhtar kovayla not indirmiş.', sn: 2.2 },
    { kim: '1', metin: 'Güzel haberse sen oku, kötüyse ben okurum.', sn: 2.6 },
  ],
  k2_nobet: [
    { kim: '1', metin: 'Levhaya basınca dikenler iniyor.', sn: 2.2 },
    { kim: '0', metin: 'O zaman sen dur, ben geçeyim. Sonra ben dururum.', sn: 2.8 },
  ],
  k2_kacis: [
    { kim: '0', metin: 'Geliyorlar! Bir sürü!', sn: 1.8 },
    { kim: '1', metin: 'Dur. Ellerinde silah yok.', sn: 2.2 },
  ],
  k2_kacis_dost: [
    { kim: '1', metin: 'Yanımızdan geçip gittiler. Dönüp bakmadılar bile.', sn: 2.8 },
    { kim: '0', metin: 'Bir şeyden kaçıyorlar. Biz de ona doğru gidiyoruz.', sn: 3 },
  ],
  k2_kacis_vurdu: [
    { kim: '1', metin: 'Hiç karşılık vermediler.', sn: 2.2 },
    { kim: '0', metin: '...Biliyorum.', sn: 1.8 },
  ],
  k2_kuyu: [
    { kim: 'naciye', metin: 'Aşağıdaki ikizlere selam söyleyin. Söylemeyin, vazgeçtim.', sn: 3.2 },
    { kim: '0', metin: 'Deden nöbetçi miydi?', sn: 2 },
    { kim: 'naciye', metin: 'Yok, kazmacı. Bir gün işe gitmiş. Annem "gelir" derdi.', sn: 3.2 },
  ],
  k2_patron: [
    { kim: 'kizil', metin: 'Dur. Bu kapı açılmaz.', sn: 2.2 },
    { kim: 'mavi', metin: 'Ne içeriden, ne dışarıdan.', sn: 2.2 },
    { kim: '1', metin: 'Kalkanları içeriye dönük. İçeriyi koruyorlar... bizden değil.', sn: 3.2 },
  ],
  k2_patron_yari: [{ kim: 'mavi', metin: 'Kardeşim, sıkı tut. Vuruyorlar yine.', sn: 2.6 }, { kim: 'kizil', metin: 'Doksan yıldır vuruyorlar.', sn: 2.4 }],
  k2_patron_tek: [{ kim: 'kizil', metin: 'Kalk! Nöbet bitmedi!', sn: 2 }],
  k2_patron_son: [
    { kim: 'mavi', metin: 'Nöbet... bitti mi?', sn: 2.4 },
    { kim: '0', metin: 'Bitti.', sn: 1.4 },
    { kim: '1', metin: 'Kapının iç yüzü tırnak izi dolu.', sn: 2.8 },
  ],
  k3_giris: [
    { kim: '1', metin: 'Bir köy neden defterlerini yerin üç kat altında saklar?', sn: 3 },
    { kim: '0', metin: 'Rutubet iyi gelmiştir.', sn: 2 },
  ],
  k3_run: [
    { kim: '0', metin: 'Bir tarafta işaretler, öbür tarafta taşlar.', sn: 2.4 },
    { kim: '1', metin: 'Ben sırayı göstereyim, sen dokun.', sn: 2.2 },
  ],
  k3_defter: [
    { kim: '1', metin: '"Otuz sekizinci gün. Kuyu kurudu. On iki kişi suya kadar kazacak."', sn: 3.6 },
    { kim: '0', metin: 'Sonraki sayfa?', sn: 1.6 },
    { kim: '1', metin: 'Yırtık.', sn: 1.4 },
  ],
  k3_kuyu: [
    { kim: 'naciye', metin: 'Bizim köyün suyu tatlıdır, bilirsiniz. Doksan yıldır hiç kesilmedi.', sn: 3.4 },
    { kim: '0', metin: 'Ondan önce?', sn: 1.6 },
    { kim: 'naciye', metin: 'Ondan öncesini kimse anlatmaz.', sn: 2.4 },
  ],
  k3_patron: [
    { kim: 'katip', metin: 'Okuma bilen var mı aranızda? Ne yazık.', sn: 2.6 },
    { kim: 'katip', metin: 'Ben yazmadım. Yalnızca sildim.', sn: 2.4 },
  ],
  k3_patron_kalkan: [{ kim: 'katip', metin: 'Her göz kendi rengini görsün.', sn: 2.4 }],
  k3_patron_yari: [{ kim: 'katip', metin: 'Hangimiz doğruyu yazıyor? Biriniz görüyor. Öbürü inanacak mı?', sn: 3.4 }],
  k3_patron_silme: [{ kim: 'katip', metin: 'Yerinizi bilin. Yoksa sizi de silerim.', sn: 2.6 }],
  k3_patron_son: [
    { kim: 'katip', metin: 'Yırttığım sayfa... cebimdeydi. Hep cebimdeydi.', sn: 3 },
    { kim: '1', metin: '"Kırk birinci gün. Suyu buldular. Kapıyı açmadık."', sn: 3.4 },
    { kim: '0', metin: 'Neden?', sn: 1.4 },
    { kim: '1', metin: '"Çıkarlarsa anlatırlar. Paylarını istemiştik, onları vermiştik."', sn: 3.6 },
  ],
  k4_giris: [
    { kim: '0', metin: 'Muhtar biliyordu.', sn: 1.8 },
    { kim: '1', metin: 'Belki o da yarısını biliyordu. Yarısı hep yırtıktır.', sn: 3 },
  ],
  k4_su: [
    { kim: '0', metin: 'Su sesi.', sn: 1.4 },
    { kim: '1', metin: 'Köyün suyu. Buradan çıkıyor. Onlar çıkarmış.', sn: 2.8 },
  ],
  k4_kuyu: [
    { kim: 'naciye', metin: 'Buradan ötesine gelemem. Dizlerim.', sn: 2.4 },
    { kim: '1', metin: 'Dedenin adı neydi?', sn: 1.8 },
    { kim: 'naciye', metin: 'Veli. Bana bir taş bebek borcu varmış, annem öyle derdi.', sn: 3.4 },
  ],
  k4_patron: [
    { kim: 'kral', metin: 'Yukarıdan geldiniz. Yine kapatmaya geldiniz.', sn: 2.8 },
    { kim: 'kral', metin: 'On bir kişiye söz verdim. Çıkacaklar.', sn: 2.6 },
  ],
  k4_patron_zincir: [{ kim: 'kral', metin: 'Bu zincirleri siz taktınız!', sn: 2.2 }, { kim: '0', metin: 'Zincirleri sökelim. İkimiz aynı anda!', sn: 2.4 }],
  k4_patron_dur: [
    { kim: 'kral', metin: 'Ben... kimdim?', sn: 2.4 },
    { kim: '1', metin: 'Vurma artık. Künyesi ikiye kırılmış, bak: iki yanda.', sn: 3 },
    { kim: '0', metin: 'Birini sen al, birini ben. Götürelim.', sn: 2.4 },
  ],
  k4_patron_son: [
    { kim: '0', metin: 'İl... yas. İlyas Usta.', sn: 2.6 },
    { kim: 'usta', metin: 'İlyas. Evet. Üstünde usta yazardı.', sn: 3 },
    { kim: 'usta', metin: 'On bir kişi arkamda. Kaç gün oldu?', sn: 2.8 },
    { kim: '1', metin: 'Doksan yıl.', sn: 2 },
    { kim: 'usta', metin: 'Su... yetti mi köye?', sn: 2.6 },
    { kim: '0', metin: 'Yetti usta. Hâlâ akıyor.', sn: 2.6 },
  ],
  secim: [
    { kim: 'usta', metin: 'Şurada mühür var. Yenilerseniz bir daha kalkmayız. Köy de hiç duymaz.', sn: 3.8 },
    { kim: 'usta', metin: 'Şurada da kapı. İçeriden açılmıyor. Doksan yıl denedik.', sn: 3.6 },
  ],
  farkli: [{ kim: 'usta', metin: 'Biriniz mühürde, biriniz kapıda. Acele etmeyin. Biz bekleriz.', sn: 3.4 }],
  son_muhur: [
    { kim: 'usta', metin: 'Peki. Alışığız.', sn: 2.4 },
    { kim: 'muhtar', metin: 'Bitti mi? Kapandı mı? Oh! Bu akşam herkese benden çorba!', sn: 3.4 },
    { kim: '1', metin: 'Su ister misin?', sn: 1.8 },
    { kim: '0', metin: 'Hayır.', sn: 2 },
  ],
  son_kapi: [
    { kim: 'usta', metin: 'Sırayla. İtişmeyin. Dursun, sen önden.', sn: 3 },
    { kim: 'naciye', metin: 'Bir tanesi önümde durdu. Avucuma taştan bir bebek bıraktı.', sn: 3.8 },
    { kim: '1', metin: 'Muhtar nerede?', sn: 1.8 },
    { kim: '0', metin: 'Meydanda. Adları taşa kazıyor. Elleri titriyor ama kazıyor.', sn: 3.4 },
  ],
  // koşullu, tek seferlik
  duello_dus: [{ kim: '1', metin: 'Dayan, geliyorum!', sn: 1.6 }],
  birlesim_ilk: [{ kim: '0', metin: 'İkimizinki birleşince başka bir şey oluyor!', sn: 2.4 }],
  gizli_ilk: [{ kim: '1', metin: 'Duvar çatlakmış. Arkası boş!', sn: 2 }],
};

export const MUHTAR_NOT = [
  'Yiğitler, iki gün dayanın yeter. Köyde herkes uyuyor sanıyor, siz gürültü etmeyin. Muhtar Rasim',
  'İkinci kattaki kapıyı AÇMAYIN demiştim değil mi? Dememişsem şimdi diyorum. Muhtar Rasim',
  'Kitaplıkta ne bulursanız okumadan yakın. Nemden bozulmuştur zaten. Muhtar Rasim',
  'Rica ediyorum, geri dönün. Dedem de rica etmişti, ona da kulak asmamışlar. Rasim',
];
export const YAZITLAR = [
  ['Taş mezar. Üstünde ad yok, yalnız bir sayı: 12.', 'Duvara çizilmiş bir ok. Yukarıyı gösteriyor.'],
  ['Nöbet kâğıdı: "İçeriden ses gelirse cevap verme."', 'Kalkanların tokmağı içeride. Kapı dışarıdan sürgülenmiş.'],
  ['"Kuraklığın 30. günü. Çocuklar toprağı yalıyor."', '"Su payı: maden ustalarına yarım." Altı çizilmiş.'],
  ['Kırk iki çizgi. Son çizgi titrek.', 'Kazınmış: "Suyu bulduk. Duyan var mı?"'],
];

// ---- Görev metinleri: [başlık, alt, takılınca ipucu] ----
export const GOREV = {
  sinif: ['Silahını seç', 'Bir kaideye yaklaş ve E ile al', 'Dört kaide var: kılıç, balta, asa, yay. Birine yaklaşıp E tuşuna bas.'],
  ocak: ['Yola çıkın', 'İkiniz de kapıya gelin', 'Kapı ikiniz de yanına gelince açılır. İşareti takip edin.'],
  sonraki: ['İlerleyin', 'Açılan kapıdan geçin', 'Parlayan işaret bir sonraki odayı gösterir.'],
  bekle: ['Eşini bekle', 'Oda ikiniz de girince uyanır', 'İkiniz de odanın içine doğru birkaç adım atın.'],
  savas: ['Odayı temizleyin', 'Kalan düşman: {n}', 'Bazı düşmanlar uzakta durur. Köşelere ve sütunların arkasına bakın.'],
  levha: ['İki levhaya birden basın', 'Her levhada biriniz dursun', 'Yerdeki iki taş levhanın üstünde aynı anda durun ve kımıldamayın.'],
  nobet: ['Sırayla geçin', 'Levhada duran, eşinin önündeki dikenleri indirir', 'Biriniz levhada beklesin, öbürü dikenli yoldan geçip karşı levhaya bassın. Sonra yer değiştirin.'],
  kollar: ['İki kolu aynı anda çekin', 'Kollar odanın iki ucunda', 'Her kolun başına biriniz geçsin. İkiniz de E tuşunu aynı anda basılı tutun.'],
  run: ['Rün kilidini çözün', 'Duvardaki sırayı öğrenin, taşlara o sırayla dokunun', 'Sıra bir uçta yazılı, taşlar öbür uçta. Biriniz sırayı işaretlesin (G), öbürü taşlara dokunsun. Yanlışta baştan başlar.'],
  ayin: ['Ocağı yakın', 'Biriniz E ile ocağı beslesin, öbürü korusun', 'Ocağın başında E tuşunu basılı tutun. Vurulursanız iş durur ama silinmez.'],
  kacis: ['Kenara çekilin', 'Üstünüze koşuyorlar', 'Silahları yok. Vurmak zorunda değilsiniz.'],
  kuyu: ['Hazırlanın', 'İksir doldurun, alışveriş yapın, sonra kapıya gelin', 'Patron kapısı ikiniz de önünde durunca açılır.'],
  mezarci: ['Mezarcı\'yı yenin', 'Kürek kalkınca yana kaçın (Boşluk)', 'Yerdeki kırmızı alan dolunca vurur. Dolmadan çıkın.'],
  mezarci_fener: ['İki feneri birden yakın', 'Karanlıkta ona bir şey olmaz', 'İki fener karşılıklı duruyor. Biriniz birine, biriniz öbürüne gidip E tuşunu birlikte basılı tutun.'],
  gomulu: ['Eşini topraktan çıkar', 'Yanında E tuşunu basılı tut', 'Gömülen kişi kendi başına zor çıkar. Yanına git ve E tuşunu basılı tut.'],
  muhafiz: ['İkiz Muhafızları yenin', 'Önleri kalkanlı: sırtlarından vurun', 'Muhafız kime bakıyorsa öbürünüz arkasından vursun. Saldırdıktan hemen sonra önü de açılır.'],
  muhafiz_tek: ['Öbürünü de çabuk yıkın', 'Kardeşini kaldıracak: {n} sn', 'Biri düşünce süre başlar. Bütün gücünüzü kalana verin.'],
  katip: ['Kemik Büyücü\'yü yenin', 'Mermilerin arasından geçin', 'Hep hareket hâlinde kalın. Işınlandıktan hemen sonra vurun.'],
  katip_kure: ['Kendi renginizdeki küreyi kırın', 'Her küreyi yalnız kendi rengindeki oyuncu kırabilir', 'Altın küre birinci oyuncunun, turkuaz küre ikinci oyuncunun. Yalnız kendi rengine vur.'],
  katip_kopya: ['Gerçek olanı bulun', 'Yalnız biriniz görebiliyor: G ile göster', 'Gerçeği gören oyuncunun ekranında altın halka var. O vursun ya da işaretlesin. Kopyaya vurmak patlatır.'],
  katip_daire: ['İki daireye birer kişi', 'Biriniz bir dairede, öbürünüz ötekinde dursun', 'Yerde iki altın renkli daire var. Süre dolmadan her birinde bir kişi olmalı.'],
  kral: ['Unutulan Kral\'a ulaşın', 'Halka dalga gelince içinden yuvarlanın', 'Halka size değeceği an Boşluk ile yuvarlanın. Yere vurduktan sonra yorulur.'],
  kral_zincir: ['Zincirleri sökün', 'Parlayan iki zinciri aynı anda çekin', 'Parlayan iki zincirin başına birer kişi gidin ve E tuşunu birlikte basılı tutun.'],
  kral_yarim: ['Künyenin iki yarısını götürün', 'Yarıyı al, Kral\'ın yanında E tuşunu basılı tut', 'Kral\'a vurmak işe yaramıyor. İki yanda duran yarımları alın, ikiniz birden yanına gidip E tuşunu tutun.'],
  merdiven: ['Aşağı inin', 'İkiniz de merdivene gelin', 'Merdiven odanın ortasında açıldı. İkiniz de yanında durun.'],
  secim: ['Birlikte karar verin', 'Mühür ya da kapı: ikiniz aynı yerde E tuşunu basılı tutun', 'Mühür ile kapı karşılıklı duruyor, işaretlerde adları yazıyor. İkiniz de aynısının başına geçip E tuşunu tutun.'],
  oku: ['Adlarını okuyun', 'Sıra {kim}: E ile oku', 'Sırası gelen oyuncu E tuşuna basar.'],
  son: ['', '', ''],
};

export const SONLAR = {
  muhur: {
    ad: 'Sessiz Kuyu',
    metin: 'Mühür tuttu. O geceden sonra Yelkaya\'da kimse ayak sesi duymadı. Kuyunun suyu yine tatlıydı. İkiniz de bir daha içmediniz.',
  },
  kapi: {
    ad: 'On İki Ad',
    metin: 'Kapı içeriden değil, dışarıdan açılıyormuş. Sabaha karşı on iki kişi köy meydanına yürüdü ve güneş değince toz oldu. Şimdi orada on iki taş var. {adlar}',
    tam: 'Hepsinin üstünde ad yazıyor.', eksik: '{n} taşın üstü hâlâ boş. Arayan olursa diye.',
    merhamet: ' Kaçanlara dokunmadığınızı da unutmadılar: eşiğinizde bir kova su var, her sabah.',
  },
};
export const BIRLESIM_AD = {
  parcalanma: ['Parçalanma', 'Donmuş düşmana ağır vuruş'],
  alevseli: ['Alev Seli', 'Yağ ateşle buluştu'],
  sekme: ['Seken Ok', 'Ok, kalkandan sekti'],
  kasirga: ['Ateş Kasırgası', 'Dönen balta alev aldı'],
  buzkalkan: ['Buz Kalkanı', 'Kalkan ayazla kaplandı'],
  ors: ['Örs ve Çekiç', 'Sersemlemiş düşmana ağır balta'],
  avlanma: ['Son Av', 'İşaretli düşmana ağır darbe'],
  ikili: ['İkili Darbe', 'Aynı düşmana aynı anda'],
};

// Diyaloğu gösterime hazırlar: [{ kim, metin, sn, renk }]
export function diyalogCoz(id, siniflar = []) {
  return (DIYALOG[id] || []).map((s) => {
    const o = s.kim === '0' || s.kim === '1';
    return { kim: o ? kahramanAdi(siniflar[+s.kim], +s.kim) : KISILER[s.kim].ad, oyuncu: o ? +s.kim : -1, metin: s.metin, sn: sozSuresi(o ? '' : KISILER[s.kim].ad, s.metin, s.sn), renk: o ? null : KISILER[s.kim].renk };
  });
}
// { id, n?, kim? } -> [başlık, alt]
export function gorevMetni(g, adlar = ['Birinci', 'İkinci']) {
  const m = GOREV[g?.id]; if (!m) return ['', ''];
  return [m[0], m[1].replace('{n}', g.n ?? '').replace('{kim}', g.kim >= 0 ? adlar[g.kim] : '')];
}
export const ipucuMetni = (id) => GOREV[id]?.[2] || '';
export const DIYALOG_SURE = (id) => (DIYALOG[id] || []).reduce((t, s) => t + sozSuresi('', s.metin, s.sn), 0);
