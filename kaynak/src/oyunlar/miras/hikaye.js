import { sozSuresi } from '../../ses/sureler.js';
// KAYIP MİRAS: bütün metinler. Görsel yalnız buradan okur; sim yalnız kimlik yollar.
export const KISI = {
  ipek: { ad: 'İpek', renk: '#f2b36b' }, tuna: { ad: 'Tuna', renk: '#74c7d4' }, nuri: { ad: 'Nuri Dede', renk: '#e9ddc0' },
  sevda: { ad: 'Sevda Hanım', renk: '#c9a7e0' }, kazim: { ad: 'Kâzım Abi', renk: '#9fce7a' }, selim: { ad: 'Selim', renk: '#8fb7ff' },
};
export const GUN = [
  { ad: 'Birinci Gün', alt: 'Yığın', ozet: 'Dedenizden kalan tek şey: dağ gibi bir hurda yığını.' },
  { ad: 'İkinci Gün', alt: 'Buzdolabındaki Ses', ozet: 'Bazı şeyler tek kişiyle kalkmıyor.' },
  { ad: 'Üçüncü Gün', alt: 'Gök Mavisi Araba', ozet: 'Babanızın arabası yığının altında bekliyor.' },
  { ad: 'Dördüncü Gün', alt: 'Oyuncak Fabrikası', ozet: 'Yığının altında unutulmuş bir atölye var.' },
  { ad: 'Beşinci Gün', alt: 'Suna Vapuru', ozet: 'Kim bir vapuru gömer? Neden?' },
  { ad: 'Altıncı Gün', alt: 'Kara Delik', ozet: 'Kürek işlemeyen bir kabuk ve hiç de güvenli olmayan bir fikir.' },
  { ad: 'Yedinci Gün', alt: 'Doğru Kasa', ozet: 'Hurda Devi uyanıyor. Dip sizi bekliyor.' },
];

// Hedefler: baslik kısa emir, alt açıklama, ipucu 40 sn ilerleme olmazsa sırayla gelir.
export const HEDEF = {
  kaz: { baslik: 'Yığını kaz', alt: 'W A S D ile yaklaş, sol tuşu basılı tut.', ipucu: ['Yığın fırının tam karşısında. Yaklaş ve sol tuşu basılı tut.', 'Nişan noktasını yere ya da yamaca getir; çok uzaktan yetişmezsin.'] },
  topla: { baslik: 'Dökülen hurdayı topla', alt: 'Parçaların yanından geçmen yeter.', ipucu: ['Parçaların üstünden yürü, sepetine kendiliğinden girer.', 'Parça kalmadıysa biraz daha kaz.'] },
  erit: { baslik: 'Hurdayı fırına boşalt', alt: 'Fırının önündeki sarı alana gir. Shift ile koş.', ipucu: ['Fırın, bacasından duman çıkan yer. Önündeki sarı alanda dur.', 'Sepetin boşsa önce yığından parça topla.'] },
  ilk: { baslik: 'İlk geliştirmeni al', alt: 'Tab ile ağacı aç. Bilenmiş Kürek iyi bir başlangıç.', ipucu: ['Tab’a bas, parlayan düğümlerden birine tıkla.', 'Paran yetmiyorsa bir sepet daha hurda erit.'] },
  bes: { baslik: 'Beş geliştirme al', alt: 'Kaz, erit, geliştir. Ağaç ikinizin ortak malı.', ipucu: ['Paranız ortak. Biriniz kazarken diğeriniz taşıyabilir.', 'Büyük Sepet ve Kuru Odun, işi en çok hızlandıran iki düğüm.'] },
  kasa1: { baslik: 'Yığındaki uğultuyu bul', alt: 'İşaretli yeri kaz. Bir şey mırıldanıyor.', ipucu: ['Yaklaştıkça uğultu artar. İşaretin tam altını kaz.', 'Kasa göründüğünde yanına git ve E’ye bas.'] },
  oku1: { baslik: 'Kasayı okuyucuya götür', alt: 'Yeşil lambalı masa, atölyenin yanında.', ipucu: ['Kasayı E ile al, masanın yanında yine E’ye bas.', 'Kasayı düşürdüysen işaret yerini gösterir.'] },
  halat: { baslik: 'Halat Makarası’nı al', alt: 'Taşıma dalında. Bundan sonra yürümek yok.', ipucu: ['Tab, Taşıma dalı, Halat Makarası. Sonra R’ye bas.', 'Para için: yığından topla, fırına boşalt.'] },
  vakum: { baslik: 'Hurda Vakumu’nu al', alt: 'Sağ tuşu basılı tutunca parçaları çeker.', ipucu: ['Tab, Taşıma dalı. Önce Mıknatıslı Eldiven gerekiyor.'] },
  buzdolabi: { baslik: 'Buzdolabını kesim alanına taşıyın', alt: 'İki ucundan ikiniz de E ile tutun.', ipucu: ['Önce işaretli yeri kazıp buzdolabını ortaya çıkarın.', 'Biriniz bir ucuna, öbürünüz diğer ucuna geçin; ikiniz de E’ye basın.', 'Birlikte yürüyün ya da ikiniz de R’ye basın: halat ikinizi de taşır.'] },
  koruk: { baslik: 'Körüğü sırayla basın', alt: 'Biri solda, biri sağda. Sırayla E.', ipucu: ['Fırının iki yanında birer körük kolu var.', 'Aynı anda değil, sırayla basın: bir sen, bir o.'] },
  siparis: { baslik: 'Kâzım Abi’nin siparişini yetiştirin', alt: 'İstenen türden parçaları fırına boşaltın.', ipucu: ['Kamyonun üstünde ne istediği yazıyor.', 'Süre biterse üzülme, kamyon birazdan yine gelir.'] },
  ucelik: { baslik: 'Çelik Uç’u al', alt: 'Kazı dalında. İkinci katman ancak böyle açılır.', ipucu: ['Parlak parçalar çok daha değerlidir, onları kaçırma.', 'Para yavaş geliyorsa Fırın dalına da bak.'] },
  katman2: { baslik: 'Araba mezarlığını kaz', alt: 'Yığının dibine, zemin seviyesinin altına in.', ipucu: ['İşaretli yerde aşağı doğru kaz.', 'Toprağın rengi değişince ikinci katmandasın.'] },
  ehliyet: { baslik: 'Vinç Ehliyeti’ni al', alt: 'Fabrika dalı. Artık yığın kendi kendine kazılacak.', ipucu: ['Tab, Fabrika dalı, ilk düğüm.', 'Gömülü kasalar iyi para bırakır; uğultuyu takip et.'] },
  fabrika: { baslik: 'İlk hattı kurun', alt: 'B ile fabrikayı aç. “İlk Hat” planı her şeyi yerine koyar.', ipucu: ['Fabrika alanı fırının sağında. B’ye bas, “İlk Hat” planını seç.', 'Hat kuruldu ama satış yoksa: vinç, bant ve kasa aynı yöne bakmalı.'] },
  baba: { baslik: 'Gök mavisi arabayı çıkarın', alt: 'İki kişiyle kaldırın, kesim alanına götürün.', ipucu: ['Araba işaretin altında, ikinci katmanda.', 'İki uçtan tutun, sonra ikiniz de R’ye basın.'] },
  kazma: { baslik: 'Kırıcı Kazma’yı al', alt: 'Kazı dalında. Alttaki beton ancak böyle kırılır.', ipucu: ['Vincin hedefini derin çukurlara al: derin hurda daha değerli.', 'Presli hat, fabrikanın kazancını katlar.'] },
  katman3: { baslik: 'Eski fabrikaya in', alt: 'İşaretli yerde üçüncü katmanı kaz.', ipucu: ['Boru ve dişliler çıkmaya başladıysa doğru yerdesin.', 'Çukur kenarları kayıyorsa biraz genişten başla.'] },
  jenerator: { baslik: 'Jeneratörü birlikte çalıştırın', alt: 'İki kolu aynı anda basılı tutun (E).', ipucu: ['Önce jeneratörün üstünü açın.', 'Biriniz sol kola, biriniz sağ kola. E’yi birlikte basılı tutun.'] },
  oyuncak: { baslik: 'On kurmalı oyuncak üretin', alt: 'Oyuncak Kalıbı’nı alın, “Oyuncak Hattı” planını kurun.', ipucu: ['Fabrika dalından Levha Presi, Ayırıcı Masa ve Oyuncak Kalıbı gerekiyor.', 'B, “Oyuncak Hattı”. Oyuncak için hem levha hem plastik gelmeli.'] },
  delici: { baslik: 'Havalı Delici’yi al', alt: 'Kazı dalında. Aşağısı ıslak ve ağır.', ipucu: ['Oyuncak hattın çalışıyor mu? En çok parayı o getirir.', 'İkinci Vinç ve Hızlı Bant kazancı katlar.'] },
  guverte: { baslik: 'Aşağıdaki güverteyi bul', alt: 'İşaretli yeri kaz. Altta düz bir şey var.', ipucu: ['İşaretin tam altına in; kürek “tın” diyene kadar.', 'Boru Hattı alırsan sepet derdin kalmaz.'] },
  ambar: { baslik: 'Ambar kapağını birlikte kesin', alt: 'İki uçta durup E’yi basılı tutun.', ipucu: ['Kapağın iki ucunda birer kesme noktası var.', 'İkiniz de basılı tutmalısınız; biri bırakırsa durur.'] },
  kaptan: { baslik: 'Kaptan kasasını birlikte açın', alt: 'Biri çevirir, biri dinler. Dinleyen “tık”ı duyunca sol tuşa basar.', ipucu: ['Biriniz sol tarafta E: kadranı A ve D ile çevirir.', 'Diğeriniz sağda E: iğne titreyince hemen sol tuşa basar.', 'Yavaş çevirin. Yanlış basmanın cezası yok.'] },
  top: { baslik: 'Kara Delik Topu’nu al', alt: 'Çılgın İşler dalı. Adı üstünde.', ipucu: ['Suna’dan çıkan parçalar servet değerinde; vinçleri oraya çevir.', 'Maymuncuk alıp kalan kasaları okutmak da iyi para getirir.'] },
  safta: { baslik: 'Çelik kabuğa kadar in', alt: 'İşaretli yerde dördüncü katmanın dibine kaz.', ipucu: ['İşaretin altında kürek işlemeyen kara bir kabuk var. Oraya kadar in.'] },
  kabuk: { baslik: 'Kabuğu kara delikle delin', alt: 'Kabuğa nişan alın, ikiniz de Q’yu basılı tutun.', ipucu: ['Birbirinize yakın durun, ikiniz de Q’yu bırakmayın.', 'Top soğuyana kadar bekle, sonra yine dene.'] },
  devparca: { baslik: 'Devin parçalarını toplayın', alt: 'Bacaklar, kollar, kazan. Bir de 40 oyuncaktan bir kalp.', ipucu: ['Parçaları iki kişi taşıyın, avludaki yuvarlak platforma bırakın.', 'Kazan, vapurun ambarında duruyor.', 'Kalp için fabrikanın oyuncak üretmesi gerek.'] },
  devkur: { baslik: 'Hurda Devi’ni birlikte kurun', alt: 'Platformun iki yanında E’yi basılı tutun.', ipucu: ['Biriniz platformun solunda, biriniz sağında durun.'] },
  dipkaz: { baslik: 'Devle dibi yarın', alt: 'Biri bacaklar, biri kollar. Artık önünüzde hiçbir şey duramaz.', ipucu: ['Deve yaklaşıp E’ye basın. İlk binen yürütür, ikinci kazar.', 'İşaretli yerde kabuğun altına inin; sol tuşu basılı tutun.', 'Kara delik de dipte işe yarar.'] },
  dip: { baslik: 'En dipteki kasayı çıkarın', alt: 'Uğultu tam işaretin altında.', ipucu: ['Devle işaretin altını kazın, kayaya kadar.', 'Kasa göründüyse devden inip E ile alın.'] },
  dipoku: { baslik: 'Son kasayı okuyucuya götür', alt: 'Yığının en dibinden çıkan kasa bu.', ipucu: ['R ile yukarı çık, masaya bırak.'] },
  radyo: { baslik: 'Radyonun altındaki kasayı açın', alt: '“Doğru kasa konuşmaz. Üstündeki konuşur.”', ipucu: ['Atölyedeki radyo hep aynı şeyin üstünde duruyordu.', 'İki anahtar deliği var. İkiniz de E’yi aynı anda basılı tutun.'] },
  mektup: { baslik: 'Mektupları okuyun', alt: 'Acele yok.', ipucu: ['E ile sonraki mektuba geç.'] },
  secim: { baslik: 'Birlikte karar verin', alt: 'Satmak da kalmak da sizin hakkınız.', ipucu: ['İkiniz de seçince sonuç açıklanır.'] },
  serbest: { baslik: 'Yığın sizin', alt: 'Kalan hazineleri bulun, ağacı tamamlayın, keyfinize bakın.', ipucu: [] },
};

// Konuşmalar: kimlik -> satırlar [kim, metin, saniye]
export const DIYALOG = {
  gun1: [['tuna', 'Vay be. Çocukken daha küçüktü bu.', 2.6], ['ipek', 'Biz daha küçüktük. Al şu küreği.', 2.6], ['sevda', 'Belediyeden Sevda ben. Yedi gün sonra alan kapanıyor, bilginiz olsun. Kolay gelsin.', 4.5]],
  ilkkaz: [['tuna', 'Dedemin vasiyeti kelimesi kelimesine neydi?', 2.6], ['ipek', '“Servetim yığının içinde. Doğru kasayı bulun.” Bu kadar.', 3.4], ['tuna', 'Doğru kasa. Demek yanlışı da var.', 2.4]],
  ilkerit: [['ipek', 'Fırın hâlâ çalışıyor. On yıldır kimse yakmamış bunu.', 3.2], ['tuna', 'Dedem “iyi alet küsmez” derdi.', 2.4]],
  ilkgelis: [['tuna', 'Bu kürek başka kürek oldu.', 2], ['ipek', 'Defterinde hepsinin çizimi var. Adam yıllarca bunu planlamış.', 3.4]],
  ugultu: [['ipek', 'Sus bi’. Duyuyor musun? Yığın mırıldanıyor.', 3], ['tuna', 'Yığın mırıldanmaz.', 1.8], ['ipek', 'Bu mırıldanıyor.', 1.8]],
  kasabul: [['tuna', 'Kasa! Bulduk! Bitti mi, zengin miyiz?', 2.6], ['ipek', 'Atölyedeki masada bir okuyucu var. Önce ne olduğuna bakalım.', 3.2]],
  gun1son: [['tuna', 'Kaset. Adam kasaya kaset koymuş.', 2.4], ['ipek', 'Bir tane değildir. Numarası var üstünde.', 2.6]],
  gun2: [['kazim', 'Alo, Nuri Usta’nın torunları mı? Ben Kâzım. Kamyonla uğrarım arada, hurda lazım olur.', 4.4], ['ipek', 'Başımız gözümüz üstüne Kâzım Abi.', 2.2]],
  buzbul: [['tuna', 'Buzdolabı. Tek başıma kaldırırım ben bunu.', 2.6], ['ipek', 'Kaldıramazsın.', 1.4], ['tuna', '…Bir ucundan tutsana.', 1.8]],
  buzac: [['ipek', 'İçinde kaset var. Buzdolabında.', 2.4], ['tuna', 'Serin yerde saklamış işte.', 2]],
  koruk: [['ipek', 'Küçükken bu körüğe ikimiz birden asılırdık.', 2.8], ['tuna', 'Sen asılırdın, ben sallanırdım.', 2.2]],
  gun3: [['sevda', 'Merhaba, yine ben. Arsa için bir teklif geldi, haberiniz olsun. Rakam… büyük.', 4.2], ['tuna', 'Ne kadar büyük?', 1.6], ['sevda', 'Telefonda söylenmeyecek kadar.', 2.2]],
  fabrika: [['tuna', 'Kendi kendine çalışıyor! Bak, elimi sürmüyorum!', 2.8], ['ipek', 'Elini zaten sürme, vinç o.', 2.2]],
  babagor: [['ipek', 'Tuna… Bu renk…', 2.2], ['tuna', 'Babamın arabası bu.', 2.4]],
  babaac: [['tuna', 'Hep “sattım” demişti.', 2.2], ['ipek', 'Dedem satmamış. Üstünü örtmüş. Koltuklarda hâlâ naylon var.', 3.6]],
  gun4: [['tuna', 'Babamı aradın mı?', 1.8], ['ipek', 'Açtı. “O adamın hurdasıyla işim olmaz” dedi, kapattı.', 3.2], ['tuna', 'Yani açtı.', 1.8]],
  atolyebul: [['ipek', 'Bunlar oyuncak. Hepsi. Yüzlerce.', 2.6], ['tuna', 'Dedem oyuncak mı yapıyormuş?', 2.2]],
  jenerator: [['ipek', 'Işıklar… Aşağıda koca bir atölye varmış.', 2.8], ['tuna', 'Tabelaya bak: “Nuri ile Oğlu”.', 2.8]],
  oyuncak: [['tuna', 'Yürüyor! Şuna bak, yürüyor!', 2.2], ['ipek', 'Otuz iki yıl sonra ilk kez.', 2.4]],
  gun5: [['kazim', 'Aşağıda vapur var diyorlar doğru mu? Vallahi Nuri Usta’dan beklerim.', 3.8], ['ipek', 'Vapur ne arar burada Kâzım Abi?', 2.4], ['kazim', 'Onu Suna Hanım’a soracaktınız kızım. Rahmetli bilirdi.', 3.4]],
  guverte: [['tuna', 'Tahta bu. Düz tahta. İpek, bu bir gemi!', 3], ['ipek', 'Bordada yazıyor: SUNA.', 2.4], ['tuna', 'Babaannem.', 2]],
  ambar: [['ipek', 'Yemek takımı, bavullar… Her şeyi olduğu gibi bırakmış.', 3.2]],
  kaptanac: [['tuna', 'İki kişilik kasa. Kendisi bile tek başına açamazmış.', 3], ['ipek', 'Belki de bunu istemiştir.', 2.4]],
  gun6: [['sevda', 'Teklifi yükselttiler. Bir de… kazı seslerinden şikâyet var. “Yer çekiliyor” diyorlar.', 4.2], ['ipek', 'Yer çekilmiyor Sevda Hanım.', 2], ['tuna', 'Henüz.', 1.4]],
  kabukgor: [['tuna', 'Kürek sekiyor. Bunun altı çelik.', 2.6], ['ipek', 'Defterin son sayfasında bir şey var. Yanına “sakın” yazmış. Altını da çizmiş.', 3.8]],
  karadelik: [['tuna', 'BUNU BİZ Mİ YAPTIK?', 2], ['ipek', 'Çayım da gitti.', 2]],
  gun7: [['ipek', 'Son gün.', 1.6], ['tuna', 'Defterde bir çizim daha var. Kolu, bacağı, kazanı olan bir şey.', 3.2], ['ipek', 'Bana bunu yapacağımızı söyleme.', 2.2], ['tuna', 'Bunu yapıyoruz.', 1.6]],
  devkur: [['tuna', 'Kalktı. KALKTI!', 2], ['ipek', 'Yüzü dedeme benziyor.', 2.4]],
  dipbul: [['ipek', 'Bu kadar. Altı kaya. Yığın bitti.', 2.8], ['tuna', 'Yani doğru kasa bu.', 2.2]],
  anahtar: [['tuna', 'İki anahtar ve bir kaset. Başka hiçbir şey yok.', 3], ['ipek', '“Üstündeki konuşur…” Tuna. Radyo neyin üstünde duruyor?', 4]],
  radyoac: [['tuna', 'Yedi gündür üstünde çay içiyoruz.', 2.8], ['ipek', 'Mektup bunlar. Hepsinin üstünde babamın adı.', 3.2]],
  secim: [['sevda', 'İmza için bekliyorum. İki yer var kâğıtta: “devredilmiştir” ya da “faaliyete devam”.', 4.6], ['ipek', 'Dürüst ol. Ne istiyorsun?', 2.4]],
  anlasmazlik: [['tuna', 'Sen ciddisin.', 1.8], ['ipek', 'Sen de. Bir çay daha koyayım, baştan konuşalım.', 3]],
  yazitura: [['ipek', 'Dedemin uğurlu parası bende.', 2.4], ['tuna', 'Peki. O ne derse o.', 2]],
  radyobos: [['ipek', 'Radyo hep bu istasyonda kalırdı.', 2.4], ['tuna', 'Altındaki kasa kilitli. Dedem bunu sehpa yapmış.', 3]],
  siparis: [['kazim', 'Kamyon kapıda çocuklar!', 2]],
  sipariston: [['kazim', 'Elinize sağlık. Nuri Usta’nın torunu olduğunuz belli.', 3]],
  siparisgec: [['kazim', 'Olsun, ben yine geçerim.', 2]],
  kedi: [['tuna', 'Bu kedi nereye gidiyor?', 2], ['ipek', 'Civata’ya güven. Bu yığını bizden iyi bilir.', 2.8]],
};

// Nuri Dede'nin kasetleri. oyku: hikâyede kesin bulunur.
export const KASET = {
  1: { ad: 'Kaset 1: Ses Deneme', metin: ['Bir, iki… Kırmızı yanıyor, demek ki çekiyor.', 'İpek, Tuna. Bunu dinliyorsanız ben çayı ocakta unutmuşumdur.', 'Yığında çok kasa var. Hepsi birbirine benzer, mahsus öyle yaptım.', 'Doğru olanı şöyle bilirsiniz: Doğru kasa konuşmaz… (cızırtı)', 'Hay Allah, kaset mi sarıyor bu?'] },
  2: { ad: 'Kaset 2: Buzdolabı', metin: ['Bu buzdolabını Suna’yla taksitle almıştık. Yirmi dört ay.', 'Tek başına kaldıran adam tanımadım. Kaldırmaya kalkan çok tanıdım.', 'İnatçılık bizde soydan gelir. Birinizin “tut şunun ucundan” demesi lazım.'] },
  3: { ad: 'Kaset 3: Gök Mavisi', metin: ['Selim bu arabayı kendi parasıyla aldı. On dokuz yaşındaydı.', 'O gece kavga ettik. Anahtarı masaya bıraktı, yürüyerek gitti.', 'Satamadım. Döner de lazım olur dedim. İki baharda bir aküsünü değiştirdim.', 'On altı akü etti.'] },
  4: { ad: 'Kaset 4: Nuri ile Oğlu', metin: ['Aşağıdaki atölyeyi gördünüzse saklamanın manası kalmadı.', 'Selim oyuncak yapmak istiyordu. Eli de yatkındı, gözüm gibi bilirim.', 'Ben “oyuncakla karın doymaz” dedim. Bir cümle. Otuz iki yıl sürdü.', 'O gidince şalteri indirdim. Üstüne de hurdayı yığdım, görmeyeyim diye.'] },
  5: { ad: 'Kaset 5: Suna', metin: ['Babaannenizle bu vapurda tanıştık. Çayımı üstüme döktü, özür de dilemedi.', 'Vapuru hurdaya çıkardıklarında gittim, satın aldım. Herkes güldü.', 'Bu vapurun bir vidasını sökemedim. İnsan bazı şeyleri eritemiyor.', 'Suna son gün bana “oğlana yaz” dedi. Yazdım. Yedi tane yazdım.'] },
  6: { ad: 'Kaset 6: Sakın', metin: ['Defterin son sayfasını açtınız değil mi? Kesin açtınız.', 'O topu bir kere denedim. Bizim Civata üç gün yüzüme bakmadı.', 'Yapacaksanız birlikte yapın. Biri tutar, biri nişan alır.'] },
  7: { ad: 'Kaset 7: Dipteki', metin: ['Eğer bunu dinliyorsanız yığının dibine kadar inmişsiniz. Birlikte.', 'Kusura bakmayın, sizi kandırdım. Dipte servet yok.', 'Ben sizi yedi gün yan yana getirmek istedim. Babanızla bana yedi gün yeterdi.', 'Doğru kasa konuşmaz çocuklar. Üstündeki konuşur.', 'Hadi yukarı çıkın. Çay soğumasın.'] },
  8: { ad: 'Kaset 8: Civata', metin: ['Bu kediyi motorun içinden çıkardım. Adını da oradan aldı.', 'Fareyle işi yok ama gömülü bir şey oldu mu üstüne oturur. Bir bildiği var.'] },
  9: { ad: 'Kaset 9: Usta', metin: ['Bana “hurdacı” derler, gocunmam. Hurda dediğin, sırası gelmemiş maldır.', 'Atılan her şeyin bir ikinci sorusu vardır: Başka ne olabilirsin?'] },
  10: { ad: 'Kaset 10: Vardiya', metin: ['Fabrikada gece vardiyasında radyo dinlerdik. Selim altı yaşında, sandıkta uyurdu.', 'Makinenin sesine alışmış; durunca uyanırdı.'] },
  11: { ad: 'Kaset 11: Telefon', metin: ['Bugün numarayı sonuna kadar çevirdim. Çaldı. “Alo” dedi.', 'Kapattım. Sesi kalınlaşmış.'] },
  12: { ad: 'Kaset 12: Tarif', metin: ['Fırın için: üç kürek kuru meşe, bir avuç kireç, biraz sabır.', 'Çay için: iki kaşık, demini alana kadar kimseyi kırma.'] },
};
// Hangi kaset hangi hikâye olayından gelir (sim kullanır): 1 kasa1, 2 buzdolabı, 3 araba, 4 oyuncak, 5 kaptan, 6 top, 7 dip

export const MEKTUP = [
  { yil: 'Birinci yıl', metin: 'Selim, oğlum. Haklı olduğumu yazacaktım. Üç sayfa yazdım, sobaya attım. Arabanın yağını değiştirdim. Baban.' },
  { yil: 'Üçüncü yıl', metin: 'Evlendiğini Kâzım’dan duydum. Gelecektim, takım elbisemi bile ütüledim. Kapıda oturdum, giyinik, akşama kadar.' },
  { yil: 'Altıncı yıl', metin: 'Kızın olmuş, adı İpek’miş. Bir beşik yaptım, sallanınca müzik çalıyor. Nasıl göndereceğimi bilemedim. Atölyede duruyor.' },
  { yil: 'On dördüncü yıl', metin: 'Çocukları bana bıraktığın o yaz için sağ ol. İçeri girmedin ama kornaya iki kere bastın. Ben onu selam saydım.' },
  { yil: 'Yirmi birinci yıl', metin: 'Annen gitti. Cenazede yan yana durduk, konuşmadık. Elimi omzuna koyacaktım. Elim havada kaldı, sen görmedin.' },
  { yil: 'Yirmi sekizinci yıl', metin: 'Senin çizdiğin tavşanı yaptım. Hani kulakları dönen. İlkinde sola gidiyordu, dişliyi ters takmışım. Şimdi düz yürüyor. Haklıymışsın, oyuncakla karın doyuyor. Başka türlü.' },
  { yil: 'Son mektup', metin: 'Atölyenin tapusu bu zarfta. Otuz iki yıldır senin üstüne kayıtlı. Söylemedim, çünkü söylersem dönmen için sanırsın. Dönme. Ama kapıyı açık bıraktım. Baban, Nuri.' },
];
export const SECIM = {
  baslik: 'Kâğıtta iki yer var.',
  sat: { ad: 'Alanı sat', alt: 'Para ikinizin. Mektuplar babanıza gider.' },
  ac: { ad: 'Atölyeyi aç', alt: 'Para az, iş çok. Tabelanın ışığı yanar.' },
};
export const SON = {
  sat: { ad: 'Devredilmiştir', metin: ['Yığın üç haftada kalktı. Yerine ağaçlı bir park yapıldı; bankların demiri dökme, tanıdık bir demir.', 'Mektupları babanıza elden verdiniz. Hepsini ayakta okudu. Sonra oturdu.', 'Gök mavisi araba ilk marşta çalıştı.', 'Radyo İpek’in mutfağında. Hep aynı istasyonda.'] },
  ac: { ad: 'Nuri ile Oğlu', metin: ['İlk ay üç oyuncak sattınız. İkinci ay kırk.', 'Bir pazar sabahı kapıda bir korna duyuldu. İki kere.', 'Babanız içeri girdi, tabelaya baktı, bir şey demedi. Tezgâhın başına geçip kulakları dönen bir tavşan kurdu.', 'Tavşan düz yürüdü.'] },
};

export const KASA_NOT = [ // sıradan kasalardan çıkan notlar (sırayla)
  'Not: “Bu değil.”', 'Not: “Bu da değil ama yaklaştınız.” Yaklaşmamışsınız.', 'İçinden daha küçük bir kasa çıktı. Onun içinden de bu para.',
  'Not: “Şifreyi buraya yazmıştım, kasa kilitliyken okunmuyor.”', 'Suna’nın dikiş kutusu. Tabii ki bisküvi yok.', 'Not: “Acele eden kasayı değil, belini açar.”',
  'Bir tavla takımı ve bir borç defteri. Kâzım Abi hâlâ borçluymuş.', 'Not: “Burayı kazdınız ya, helal olsun.”', 'Yirmi yıllık bir piyango bileti. Çıkmamış.',
  'Not: “Tuna bunu tekmeyle açmaya çalıştıysa gülerim.”', 'Üç düdük, bir de nota: “Yengeniz duymasın.”', 'Not: “İpek bunu okuyorsa Tuna uyuyordur.”',
  'İlk maaş bordrosu. Çerçeveletilmiş.', 'Not: “Doğru kasayı aradığınıza emin misiniz?”', 'Bir avuç eski bilet: Karaköy, Kadıköy, Karaköy…', 'Not: “Mola verin. Ciddiyim.”',
  'Gemici düğümleri kitabı. İçi oyulmuş, para dolu.', 'Not: “Selim bunu altı yaşında açmıştı.”', 'Boş bir kavanoz. Etiketi: “Karadeniz havası”.', 'Not: “Hâlâ kazıyor musunuz? Bana çekmişsiniz.”',
  'Bir saat. Durmuş ama günde iki kere doğru.', 'Not: “Buradan sonrası dip. Dip iyidir, zemini vardır.”', 'Pırıl pırıl bir madalya: “Yılın Hurdacısı”. Kendisi yapmış.',
];
export const HAZINE = [ // katman sırasıyla (6, 6, 5, 4, 3)
  ['Gümüş Çay Kaşığı', 'Dokuz kaşıklık takımın onuncusu.'], ['Kristal Düğme', 'Bir paltodan kopmuş, bir balodan kalmış.'], ['Pirinç Zil', 'Kapısı yok ama hâlâ misafir bekliyor.'], ['Mavi Nazar Boncuğu', 'Yığına da nazar değmiştir belki.'], ['Kurşun Asker', 'Tek bacaklı. Yine de nöbette.'], ['Gramofon Kolu', 'Son plağın son notasında durmuş.'],
  ['Altın Buji', 'Bir yarıştan. Kim kazanmış, yazmıyor.'], ['Kaplan Kafalı Vites Topuzu', 'Dişleri biraz aşınmış.'], ['Kırmızı Plaka: 001', 'Şehrin ilk arabası burada yatıyor.'], ['Taksi Lambası', 'Fişe takınca hâlâ “boş” diyor.'], ['Dikiz Aynası', 'Baktığında arkanda daha genç bir yol var.'], ['Yolluk Termos', 'İçindeki çay… bunu açmayalım.'],
  ['Kulakları Dönen Tavşan', 'Bir kulağı ters takılmış.'], ['Teneke Robot', 'Kurunca selam veriyor.'], ['Usta Mührü', '“N. ile S.” Araya bir de çizik atılmış.'], ['Bronz Dişli', 'Hiçbir makineye uymuyor. Belki de anahtardır.'], ['Müzikli Beşik Kolu', 'Çevirince yarım bir ninni.'],
  ['Kaptan Düdüğü', 'Tek nefeste üç liman öteden duyulur.'], ['Pirinç Pusula', 'Hep atölyeyi gösteriyor.'], ['Porselen Fincan', 'Dibinde çay lekesi. Meşhur çay.'], ['Yolcu Defteri', 'Aynı sayfada iki isim: Nuri, Suna.'],
  ['Kara İnci', 'Çamurun en sevdiği.'], ['Taşlaşmış Kozalak', 'Yığından önce burada bir orman varmış.'], ['Gök Taşı Parçası', 'Yığına en son katılan, en uzaktan gelen.'],
];
export const BILDIRIM = { // sim'in yolladığı kısa bildirim kimlikleri
  vakumyok: 'Vakumunuz yok. Tezgâhtan alabilirsiniz.', halatyok: 'Halat makaranız yok. Tezgâhtan alabilirsiniz.',
  sert: 'Bu katman için daha güçlü bir kürek gerek.', kabuk: 'Çelik kabuk. Buna kürek işlemez.', dolu: 'Sepetin dolu. Fırına boşalt.', para: 'Paranız yetmiyor.', bekle: 'Diğer ucundan da tutulmalı.',
  yanlis: 'Tık yok. Devam edin.', vincsinir: 'Aynı anda daha fazla vinç çalıştıramazsınız.', satisyok: 'Bandın sonu boş. Bir satış kasası koyun.', yerdolu: 'Orada zaten bir makine var.', soguyor: 'Top soğuyor.', esbekle: 'Eşin de Q’yu basılı tutmalı.', esuzak: 'Birbirinize yaklaşın.', vincderin: 'Vinç bu katmana inemiyor.',
};
export const ETKILESIM = { // E ipucu metinleri: sim.hedef.metin bu kimliktir
  kasa: 'Kasayı al', koy: 'Kasayı okuyucuya koy', birak: 'Yere bırak', hazine: 'Hazineyi al', kaset: 'Kaseti al', kaldir: 'Bu uçtan tut', birakbuyuk: 'Bırak', kes: 'Kes (F basılı tut)', koruk: 'Körüğe bas',
  jenerator: 'Kolu tut (basılı)', ambar: 'Kapağı kes (basılı)', devkur: 'Devi kur (basılı)', radyokasa: 'Anahtarı çevir (basılı)', cevir: 'Kadranın başına geç', dinle: 'Kasayı dinle', ayril: 'Kalk', bin: 'Deve bin', in: 'Devden in', radyo: 'Radyoyu dinle', tezgah: 'Geliştirmelere bak', raf: 'Hazinelere bak', mektup: 'Sonraki mektup',
};
export const BASARIM = [
  { id: 'ilkses', ad: 'Mırıldanan Yığın', aciklama: 'İlk kasayı okut.' }, { id: 'ucundan', ad: 'Tut Şunun Ucundan', aciklama: 'Buzdolabını birlikte taşıyın.' },
  { id: 'onalti', ad: 'On Altı Akü', aciklama: 'Gök mavisi arabayı çıkarın.' }, { id: 'vardiya', ad: 'Gece Vardiyası', aciklama: '200 kurmalı oyuncak üretin.' },
  { id: 'suna', ad: 'Suna’ya Selam', aciklama: 'Kaptan kasasını birlikte açın.' }, { id: 'sakin', ad: 'Sakın', aciklama: 'İlk kara deliği açın.' },
  { id: 'dev', ad: 'Dedeme Benziyor', aciklama: 'Hurda Devi’ni kurun.' }, { id: 'pirilti', ad: 'Göz Alıcı', aciklama: '50 parlak parça toplayın.' },
  { id: 'kasetler', ad: 'Bütün Kasetler', aciklama: '12 kasetin hepsini bulun.' }, { id: 'raf', ad: 'Dolu Raf', aciklama: '24 hazinenin hepsini bulun.' },
  { id: 'agac', ad: 'Defterin Sonu', aciklama: 'Bütün geliştirmeleri alın.' }, { id: 'miras', ad: 'Asıl Miras', aciklama: 'Hikâyeyi bitirin.', gizli: true },
];

// Gerçek ses süreleri: sıradaki replik öncekinin sözünü kesmesin.
export const kasetSn = (m) => sozSuresi('', m, 1.1 + m.length * 0.055);
for (const l of Object.values(DIYALOG)) for (const q of l) q[2] = sozSuresi('', q[1], q[2] || 0) || q[2];
