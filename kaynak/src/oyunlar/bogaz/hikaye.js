import { sozSuresi } from '../../ses/sureler.js';
// Boğaz Gecesi: oyuncunun gördüğü bütün metinler. Konuşma satırı: [kim, metin]
export const KISILER = {
  cem: { ad: 'Cem', renk: '#ffb066' }, defne: { ad: 'Defne', renk: '#6fe0d2' }, nermin: { ad: 'Nermin Abla (santral)', renk: '#ffd9ec' },
  husnu: { ad: 'Hüsnü Kaptan', renk: '#a9c7e8' }, eleni: { ad: 'Eleni Hanım', renk: '#e7c9ff' }, zehra: { ad: 'Fırıncı Zehra', renk: '#ffe0a3' },
  sabri: { ad: 'Sabri Öğretmen', renk: '#cfe8b4' }, feride: { ad: 'Avukat Feride', renk: '#f3f3f3' }, hasmet: { ad: 'Haşmet Bey', renk: '#ff6b6b' },
  neco: { ad: 'Neco Usta', renk: '#ffcf4d' }, polis: { ad: 'Polis telsizi', renk: '#8fb7ff' },
};

export const BOLUMLER = [
  { id: 'b1', ad: 'İlk Paket', ozet: 'Saat 01.10. Üç katı ücret, adı olmayan bir müşteri.', saat: '01.10', yer: 'Sahil yolu' },
  { id: 'b2', ad: 'Kırılacak Eşya', ozet: 'Bir sandık cam. İçinde ne olduğunu sormayın.', saat: '02.05', yer: 'Eski şehir' },
  { id: 'b3', ad: 'Siyah Arabalar', ozet: 'Paketin peşinde olan yalnız siz değilsiniz.', saat: '03.20', yer: 'Çevre yolu' },
  { id: 'b4', ad: 'İki Yol, Bir Köprü', ozet: 'Paket ikiye bölündü. Siz de.', saat: '04.30', yer: 'Tünel ve sahil' },
  { id: 'b5', ad: 'Son Teslimat', ozet: 'Bir zarf, bir kule, bir gün doğumu.', saat: '05.50', yer: 'Kule yolu ve köprü' },
];
export const YARISLAR = [
  { id: 'yaris_sahil', pist: 'sahil', ad: 'Serbest Yarış: Sahil Turu', ozet: 'Uzun düzlükler, tam gaz. 3 tur.' },
  { id: 'yaris_tunel', pist: 'tunel', ad: 'Serbest Yarış: Tünel Halkası', ozet: 'Dar, karanlık, bol virajlı. 3 tur.' },
  { id: 'yaris_tepe', pist: 'tepe', ad: 'Serbest Yarış: Yedi Tepe', ozet: 'Yokuşlar ve rampalar. 3 tur.' },
];
export const ZAMANLAR = [
  { id: 'zaman_sahil', pist: 'sahil', ad: 'Zamana Karşı: Sahil Turu', ozet: 'Ortak süre. Kendi renginizdeki kapılar saat kazandırır.' },
  { id: 'zaman_tunel', pist: 'tunel', ad: 'Zamana Karşı: Tünel Halkası', ozet: 'Ortak süre, dar yol, az hata payı.' },
  { id: 'zaman_tepe', pist: 'tepe', ad: 'Zamana Karşı: Yedi Tepe', ozet: 'Ortak süre, bol havalanma.' },
];

export const KONUSMALAR = {
  // ---- 1. bölüm ----
  b1_basla: [['nermin', 'Çocuklar, uyanık mısınız? Gece işi var. Beş teslimat, sabaha kadar.'], ['cem', 'Beş mi? Müşteri kim, abla?'], ['nermin', 'Adını yazmamış. Ama parayı peşin yollamış. Üç katı.'], ['defne', 'Üç katı ödeyen adam ya çok acele ediyordur ya çok korkuyordur.']],
  b1_virajlar: [['cem', 'Depo virajları. Neco Usta burada bize kaç lastik yaktırmıştı, hatırlıyor musun?'], ['defne', '“Virajda acele eden, düzde ağlar.”'], ['cem', 'Aynen öyle derdi.']],
  b1_gise: [['nermin', 'İleride eski gişe var. İki kabin birden dolmadan kapı kalkmıyor. Yan yana girin.']],
  b1_sahil: [['defne', 'Arkama gir, rüzgârı ben keseyim.'], ['cem', 'Yedi yaşından beri aynı laf.'], ['defne', 'Yedi yaşından beri arkamdasın da ondan.']],
  b1_al: [['cem', 'Bu mu? Küçücük bir teneke kutu.'], ['defne', 'Şu düğüme bak. Çift ilmek, ucu içeride.'], ['cem', 'E, düğüm işte.'], ['defne', 'Öyle bağlayan bir tek kişi tanıdım.']],
  b1_yol: [['nermin', 'Alıcı Hüsnü Kaptan, balıkçı barınağı. Not düşmüşler: “Ağlar toplanmadan yetişsin.”'], ['cem', 'Hüsnü Kaptan mı? Bizim eski mahalleden Hüsnü Kaptan mı?'], ['nermin', 'Ben nereden bileyim oğlum, burada yalnız adres yazıyor.']],
  b1_eski: [['defne', 'Buradan sağa sapınca bizim sokak vardı.'], ['cem', 'Vardı. Şimdi otuz iki katlı bir şey var.'], ['defne', 'Kuyulu Mahallesi. İki yüz on dört ev. Bir baharda bitti.']],
  b1_son: [['husnu', 'Kim o, bu saatte? Siz... Kuyulu’nun çocukları değil misiniz siz?'], ['cem', 'Paketin var Kaptan. Kimden, bilmiyoruz.'], ['husnu', 'Gres yağı kokuyor bu kutu.'], ['husnu', 'Allah razı olsun. Sabaha işim çıktı. Hadi, siz gidin. Durmayın.'], ['defne', 'Adam ağlıyordu, Cem.']],
  // ---- 2. bölüm ----
  b2_basla: [['nermin', 'İkincisi bir sandık. Üstünde kırmızı kırmızı “kırılacak” yazıyor.'], ['cem', 'Kırılacak eşyayı bize mi verirler? Bizim adımız gürültü.'], ['nermin', 'Adam özellikle sizi istemiş. İkinizi, isim isim.']],
  b2_al: [['defne', 'Cam bu. İnce cam levhalar. Fotoğraf camı galiba.'], ['cem', 'Yavaş alalım öyleyse. Sen taşı, ben önünü açarım.'], ['defne', 'Yorulursam yanına gelirim, değişiriz.']],
  b2_sehir: [['cem', 'Not var mı bunda da?'], ['defne', '“Taşıyan arkasına bakmaz, açan önüne.”'], ['cem', 'Bunu kim yazıyorsa bizim gibi sürmeyi biliyor.']],
  b2_kepenk: [['nermin', 'Belediye tünelin kepenklerini indiriyormuş. Bakım. Kapanmadan geçin, yoksa bütün şehri dolanırsınız!']],
  b2_tunel: [['cem', 'Neco Usta’nın arabasını denizden çıkardıkları gün de böyle yağıyordu.'], ['defne', 'Arabayı çıkardılar. Onu çıkaramadılar.'], ['cem', 'Yedi yıl oldu, Defne.'], ['defne', 'Yedi yıl oldu, hâlâ anahtarı bende.']],
  b2_korna: [['defne', 'Bu saatte bu trafik ne?'], ['cem', 'Ben kornaya asılırım, sen aradan geç.']],
  b2_eski: [['nermin', 'Alıcı Eleni Hanım. Fotoğraf stüdyosu. Siz tanır mısınız?'], ['defne', 'Okul fotoğraflarımızı o çekmişti. Mahallede tek stüdyo onundu.'], ['cem', 'İki paket, ikisi de bizim sokaktan. Bu tesadüf değil.']],
  b2_son: [['eleni', 'Yavrum, bunlar benim camlarım. Ben bunları yandı sanıyordum.'], ['defne', 'Ne var üstlerinde?'], ['eleni', 'İmza günü. Herkes sıraya girmiş, elinde kalem. Kâğıtların üstü okunuyor. O gün okunmuyordu, bakın şimdi okunuyor.'], ['eleni', 'Siz bu gece dikkatli sürün. Bu camları isteyen başkaları da vardı.']],
  // ---- 3. bölüm ----
  b3_basla: [['nermin', 'Çocuklar... Santrali biri aradı. Kibar bir ses. “Kuryeleriniz nerede?” dedi.'], ['cem', 'Ne dedin?'], ['nermin', 'Yanlış numara dedim. Ama bana inanmadı.']],
  b3_al: [['cem', 'Kalın bir defter. Hesap defteri.'], ['defne', 'Adresi okusana.'], ['cem', 'Fırıncı Zehra. Tamam, artık şaşırmıyorum.']],
  b3_kara: [['defne', 'Aynana bak. Farları kapalı iki araba.'], ['cem', 'Bizi mi takip ediyorlar?'], ['defne', 'Seni değil. Paketi. Kimdeyse ona geliyorlar.'], ['cem', 'O zaman paket elden ele gezer.']],
  b3_otoyol: [['hasmet', 'İyi geceler, gençler. Frekansınızı bulmak kolay oldu.'], ['cem', 'Kimsin sen?'], ['hasmet', 'O defterin sahibiyim diyelim. Kenara çekin, iki maaş vereyim.'], ['defne', 'Bizim ücret üç katı, amca.']],
  b3_barikat: [['nermin', 'Sanayi yolunu kapatmışlar! Kasa kasa barikat kurmuşlar!'], ['defne', 'Paketi taşımayan önden girip kırsın. Öbürü arkasından.']],
  b3_rampa: [['cem', 'Üst geçidin ortası yok! Yıkmışlar!'], ['defne', 'Rampası duruyor ama. Gaza bas ve sakın düşünme!']],
  b3_sakin: [['cem', 'Yaşıyor muyuz?'], ['defne', 'Sen konuşuyorsun, demek ki evet.'], ['cem', 'Neco bunu görseydi önce döver, sonra sarılırdı.'], ['defne', 'Önce sarılırdı. Döverken unuturdu niye kızdığını.']],
  b3_son: [['zehra', 'Aaa, benim aslan parçalarım! Ekmek daha fırında, bekleyin.'], ['cem', 'Zehra Teyze, bu defterde ne var?'], ['zehra', 'Verdik dedikleri paralar var. Karşısında bizim adımız. Bir kuruşunu gören olmadı evladım.'], ['zehra', 'Yarın sabah dokuzda zaman aşımı doluyormuş. Kim yolladıysa bunu, saati de biliyor.'], ['defne', 'Demek o yüzden bu gece.']],
  // ---- 4. bölüm ----
  b4_basla: [['nermin', 'Dördüncü paket iki parça. Biri mühür, biri kütük defteri. “Aynı arabada gitmesin” diye üç kere yazmış.'], ['cem', 'Demek ki yollar ayrılıyor.']],
  b4_al: [['defne', 'Köprüde buluşuruz.'], ['cem', 'Geç kalan çay ısmarlar.'], ['defne', 'Geç kalan bütün mahalleye ısmarlar.']],
  b4_ayrim: [['nermin', 'Yollarda bariyer var. Birinizin geçtiği ışıklı kemer, öbürünün bariyerini açıyor. Birbirinizi bekletmeyin!']],
  b4_kapida: [['cem', 'Seni göremiyorum ama kapım açılıyor.'], ['defne', 'Güzel his, değil mi? Sen de benimkini aç.']],
  b4_polis: [['polis', 'Sahil yolunda iki araç, aşırı hız. Durdurun, zarar vermeyin.'], ['defne', 'Polise çarpmak yok. Atlatacağız, o kadar.'], ['cem', 'Onlar işini yapıyor. Biz de bizimkini.']],
  b4_ayrim2: [['nermin', 'Köprü bakıma kapanıyor. Görevliyle konuştum: ikiniz birden gelirseniz son bir kez açacak. Ayrı ayrı gelene açmaz!']],
  b4_kopru: [['cem', 'Defne, ben bir şey yaptım. Paketin kâğıdı yırtılmıştı, içine baktım.'], ['defne', 'Cem!'], ['cem', 'Kütük defterinin arasında bir fotoğraf var. Biz varız. Sen dokuz, ben on yaşındayım. Dükkânın önündeyiz.'], ['defne', 'O fotoğraf tek kopyaydı. Neco’nun cüzdanındaydı.'], ['cem', 'Arabayla beraber denize düşen cüzdanda.']],
  b4_neco: [['neco', 'Aynayı düzelt, Cem. Gözün yolda değil.'], ['cem', '...'], ['defne', 'Bu ses...'], ['neco', 'Ağlarken de sürülmez. İkinize de öğretmiştim.'], ['defne', 'Yedi yıl! Yedi yıl mezarına çiçek götürdük biz!'], ['neco', 'Biliyorum kızım. Karşı kaldırımdan baktım hep.']],
  b4_son: [['sabri', 'Geldi mi mühür? Ver bakayım. Hah. Bu, muhtarlığın gerçek mührü.'], ['cem', 'Öğretmenim, sen biliyor muydun? Neco Usta’yı?'], ['sabri', 'Bu gece öğrendim. Pencereme taş attı. Yedi yıldır ölü bir adam, taş atıyor.'], ['sabri', 'Oğlum, bazen insan utancından ölür. Mezarı olmaz. Gidin, dinleyin onu.']],
  // ---- 5. bölüm ----
  b5_basla: [['neco', 'Son iş bir zarf. Avukat Feride adliyede bekliyor. Dokuzda her şey biter.'], ['defne', 'Zarfta ne var?'], ['neco', 'Yolda anlatırım. Yüz yüze anlatamam zaten.']],
  b5_al: [['cem', 'İncecik bir şey. Bu kadar gürültü bunun için mi?'], ['neco', 'En hafif olan en ağır olandır bazen.']],
  b5_kule: [['hasmet', 'Kulemin önünden geçecek kadar cesursunuz demek.'], ['hasmet', 'O zarfı bana getirene daire vereceğim. Deniz gören. Tam sizin eski sokağın üstünde.'], ['defne', 'Biz orayı bedava seyrediyorduk.']],
  b5_ayrim: [['neco', 'Önünüz kapalı. Ayrılın! Kemerleri unutmayın, biriniz ötekine kapı açar.'], ['cem', 'Öğretirken de böyle bağırırdın.'], ['neco', 'Bağırmadan öğrenmiyordunuz.']],
  b5_patron: [['hasmet', 'Yeter. Bu işi kendim bitiririm.'], ['neco', 'Zırhlı o araba! Tek tek vurursanız çizilmez bile. İkiniz arka arkaya, hemen peş peşe vurun!']],
  b5_patron1: [['hasmet', 'Bu arabanın fiyatını biliyor musunuz siz?'], ['cem', 'Biz tamirini biliyoruz.']],
  b5_patron2: [['hasmet', 'Kapı... Kapı açılmıyor! Kapıyı açın!'], ['defne', 'Bir kere daha. Sonra eve.']],
  b5_patronSon: [['hasmet', 'Durun! O zarfta onun da adı var! Sorun ona! Sorun ustanıza!'], ['cem', 'Ne diyor bu adam, usta?']],
  b5_kopru1: [['neco', 'Doğru söylüyor.'], ['neco', 'Kâğıtlara şahit lazımdı. İki yüz on dört imzanın hepsinde benim adım var.'], ['defne', 'Okumadan mı imzaladın?'], ['neco', 'İlk gün okumadan. Dükkânın borcunu sileceklerdi. Sonra okudum. Okudum ve üç ay sustum.']],
  b5_kopru2: [['cem', 'Annem o evden çıkarken perdeleri yıkamıştı. “Yeni gelenler kirli bulmasın” diye.'], ['neco', 'Biliyorum. Ben taşıdım o perdeleri.'], ['neco', 'Utancımı bir arabaya koyup denize ittim. Utanç yüzme biliyormuş.']],
  b5_kopru3: [['neco', 'Zarfta itirafım var. Verirseniz dava da biter, ben de. Haşmet de yanar, yanında ben de.'], ['defne', 'Vermezsek?'], ['neco', 'Şahitler var, camlar var, defter var. Uzun sürer. Belki kazanırlar, belki kazanamazlar.'], ['neco', 'Köprünün sonunda yol ikiye ayrılıyor. Sol adliye. Sağ, bizim eski sokak. Ben orada bekliyorum.']],
  b5_kopru4: [['cem', 'Defne. Sen ne diyorsun?'], ['defne', 'Biraz daha süreyim. Gün doğuyor.'], ['cem', 'Yan yana?'], ['defne', 'Yan yana.']],
};

export const SONLAR = {
  gun: { ad: 'Gün Işığı', renk: '#ffd9a0', satirlar: ['Saat sekiz kırk. İki araba adliyenin önünde durdu.', 'Merdivenlerde beş kişi vardı: bir balıkçı, bir fotoğrafçı, bir fırıncı, bir öğretmen, bir avukat.', 'Zarf okunurken arka kapı açıldı. İçeri gres yağı kokan bir adam girdi, adı okunmadan ayağa kalktı.', '“Şahit benim,” dedi. “Bu sefer okuyarak geldim.”', 'Neco Usta iki kış yattı. Her pazar iki ziyaretçisi oldu.', 'İlkbaharda Kuyulu Sokak’a ilk temel atıldı. Harcın içine bir anahtar düştü. Kimse çıkarmadı.'] },
  zarf: { ad: 'Kapalı Zarf', renk: '#ffb38a', satirlar: ['Eski sokakta tek bir duvar kalmıştı. Neco Usta onun dibinde bekliyordu.', 'Defne zarfı uzattı. Neco açmadı. Uzun uzun baktı üstündeki kendi yazısına.', 'Dava dört yıl sürdü. Camlar, defter ve mühür konuştu. Mahalle kazandı, ama bir isim hep eksik kaldı.', 'Dükkân yeniden açıldı. Tezgâhın altında kapalı bir zarf durur.', 'Cem ile Defne bilir. Neco da bildiklerini bilir. Çay koyarken elinin titremesi bundandır.', 'Kimse sormaz. Bazen sevgi, sorulmayan bir sorudur.'] },
  iki: { ad: 'Yarım İmza', renk: '#c9b8ff', satirlar: ['Biri sola saptı, biri sağa. Yıllar sonra ilk kez aynalarında birbirlerini göremediler.', 'Adliyede bir ses dedi ki: “Zarf yolda. Lütfen bekleyin.”', 'Eski sokakta öteki ses dedi ki: “Usta, seni bekliyorlar. Götürürüm. Ama sen bin.”', 'Saat dokuza dört kala salonda tek sandalye boştu.', 'Dokuza iki kala kapı açıldı. Neco Usta kapıda durdu, ayakkabılarını sildi, içeri girdi.', 'Zarfı kendi verdi. İmzanın eksik yarısı oydu.'] },
};

// Kasetler: her bölümde 3 adet
export const KASETLER = {
  b1: ['“Motor dinlenir, evlat. Kulağını kaputa daya. Yalan söylemeyen tek şey odur.” Arkada iki çocuk gülüyor.', '“Bugün Defne ilk kez kendi başına park etti. Kaldırıma. Ama kendi başına.”', '“Cem arabaya isim takmış. Palamut. Balığa benziyormuş. Benzemiyor da, ağzımı açmadım.”'],
  b2: ['“Takım elbiseli biri geldi dükkâna. Ayakkabısı yağ olmasın diye kapıda durdu. Kapıda duran adamdan iş çıkmaz.”', '“Borç defterini sakladım çocuklardan. Defne bulmuş, altını toplamış. Toplaması da doğru.”', '“Eleni camlara fotoğraf çekiyor. ‘Kâğıt solar, cam solmaz Neco’ dedi. Haklı kadın.”'],
  b3: ['“Bugün şahit yazdılar beni. Kalem güzeldi, ağırdı. İnsan kalemin ağırlığına aldanıyor.”', '“Zehra bu sabah ekmek parası almadı. ‘Müjde verdin, yeni evimiz olacak’ dedi. Yutamadım ekmeği.”', '“Defteri gördüm. Verilmemiş paraların karşısında bir şahit adı. Benim adım.”'],
  b4: ['“Üç aydır konuşmuyorum. Kimse fark etmedi. Cem etti. ‘Usta, motorun tekliyor’ dedi.”', '“Bir araba batsa, herkes içindekini de battı sanır. Bunu düşündüm bu gece. Düşünmek bile ayıptı.”', '“Fotoğrafı cüzdana koydum. Islanmasın diye naylona sardım. Demek ki dönmeyi düşünmüşüm.”'],
  b5: ['“Mezar taşımı gördüm bugün. ‘Ustamız’ yazmışlar. Baba yazsalar dayanamazdım, iyi ki yazmamışlar.”', '“Beş paket yaptım. Düğümleri titreyerek attım. Defne anlar. Umarım anlar.”', '“Kaset bitiyor. Şunu söyleyeyim: Sizi yarıştırdım hep, hanginiz geçerse öteki öğrensin diye. Yan yana sürmeyi öğretemedim. Onu siz öğrendiniz.”'],
};

// Kısa sürüş lafları (olay: 'laf'). Anahtar -> konuşan karaktere göre
export const LAFLAR = {
  makas: { cem: ['Kâğıt geçmez aradan!', 'Aynası hâlâ yerinde mi?', 'Bir santim. Yeter de artar.'], defne: ['Gördün mü onu?', 'Nefesimi tuttum, geçti.', 'Boya bile değmedi.'] },
  kaza: { cem: ['İyiyim! Kaput değil ama.', 'Bunu Neco görmesin.'], defne: ['İyiyim, iyiyim! Devam et.', 'Yarın o duvarla konuşacağım.'] },
  aktar: { cem: ['Al, sende!', 'Tut, sıkı tut!'], defne: ['Bende! Çekil yanımdan!', 'Al bakalım, sıra sende!'] },
  nitro: { cem: ['Al benden biraz, bas gitsin!', 'Benimki sana helal.'], defne: ['Sana can yolluyorum!', 'Al, geç şunları!'] },
  darbe: { cem: ['Yavaş! Paket var burada!', 'Kutudan ses geldi!'], defne: ['Dikkat, paket!', 'Bir daha vurursan içini sen süpürürsün.'] },
  kara: { cem: ['Bir eksik!', 'Hurdacıya selam söyle!'], defne: ['Biri gitti!', 'Bu bir daha gelmez.'] },
  hava: { cem: ['Uçuyoruz!'], defne: ['Yol nerede? Yol bitti!'] },
  geride: { cem: ['Bekle beni, geliyorum!'], defne: ['Yetişiyorum, yavaşla biraz!'] },
};

export const NEDENLER = { sure: 'Süre doldu', paket: 'Paket dağıldı', yakalandi: 'Kıstırıldınız', gec: 'Köprüye aynı anda varamadınız', patron: 'Haşmet Bey kaçtı' };
export const MADALYA_AD = { altin: 'Altın', gumus: 'Gümüş', bronz: 'Bronz' };

export const METIN = {
  garaj: 'Arabanı seç, hazır ol', garajAlt: 'İkiniz de hazır olunca gece başlar',
  yetis: 'Eşin ilerledi: motorun güçlendi, yetiş ona', onde: 'Eşin çok geride kaldı, onu bekle', ters: 'Ters yöndesin', sifirla: 'R: yola dön', beklenen: 'Eşin geliyor, burada bekle',
  yol: 'Diğer yola alındın: ikiniz ayrı yollardan gitmelisiniz', saskin: 'Peşindekiler şaşırdı', yarisHedef: '3 tur. Önce bitiren kazanır', zamanHedef: 'Kendi renginizdeki kapılardan geçin, ortak süreyi uzatın',
  hazirBekle: 'Diğer oyuncu bekleniyor',
};

export const BASARIMLAR = [
  { id: 'bgz_ilk', ad: 'Üç Katı Ücret', aciklama: 'İlk teslimatı tamamla.' },
  { id: 'bgz_cam', ad: 'Cam Gibi', aciklama: 'Kırılacak sandığı en az yüzde 90 sağlam teslim et.' },
  { id: 'bgz_patates', ad: 'Sıcak Patates', aciklama: 'Tek bir kovalamacada paketi 3 kez elden ele geçir.' },
  { id: 'bgz_ayni', ad: 'Saat Gibi', aciklama: 'Köprüye eşinle 1,5 saniyeden az farkla var.' },
  { id: 'bgz_makas', ad: 'Kâğıt Geçmez', aciklama: 'Tek bölümde 25 kıl payı geçiş yap.' },
  { id: 'bgz_drift', ad: 'Yağmurda Dans', aciklama: 'Tek bir driftte 4 saniye kay.' },
  { id: 'bgz_hiz', ad: 'Tam Gaz', aciklama: 'Saatte 255 kilometreyi geç.' },
  { id: 'bgz_yan', ad: 'Yan Yana', aciklama: 'Son köprünün çoğunu eşinle yan yana sür.' },
  { id: 'bgz_kaset', ad: 'Neco’nun Sesi', aciklama: '15 kasetin hepsini bul.' },
  { id: 'bgz_gece', ad: 'Gün Doğdu', aciklama: 'Hikâyeyi bitir.' },
  { id: 'bgz_uc_son', ad: 'Üç Sabah', aciklama: 'Üç sonu da gör.', gizli: true },
  { id: 'bgz_tur', ad: 'Fotofiniş', aciklama: 'Bir yarışı 1 saniyeden az farkla bitirin.' },
];

export const satirSn = (m) => sozSuresi('', m, Math.max(1.6, 0.9 + m.length * 0.052)); // gerçek ses süresinden kısa olmaz
export const konusma = (id) => (KONUSMALAR[id] || []).map(([kim, metin]) => ({ kim, ad: KISILER[kim].ad, renk: KISILER[kim].renk, metin, sn: +satirSn(metin).toFixed(2) }));

// Hub'daki bölüm listesi (index.js: bolumler(kayit) { return bolumListesi(kayit); })
export const bolumListesi = (kayit) => [
  ...BOLUMLER.map((b, i) => ({ id: b.id, ad: `${i + 1}. ${b.ad}`, ozet: b.ozet, acik: i === 0 || (kayit?.acik | 0) >= i })),
  ...YARISLAR.map((b) => ({ id: b.id, ad: b.ad, ozet: b.ozet, acik: true })), ...ZAMANLAR.map((b) => ({ id: b.id, ad: b.ad, ozet: b.ozet, acik: true })),
];
