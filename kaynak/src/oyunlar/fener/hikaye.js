import { sozSuresi } from '../../ses/sureler.js';
// SON FENER: bütün metinler. Satır: [kim, metin, saniye?]. kim: ela | kerem | riza | dalga | anlati
export const KISILER = {
  ela: { ad: 'Ela', renk: '#ffd48a' }, kerem: { ad: 'Kerem', renk: '#8fd0ff' }, riza: { ad: 'Rıza Kaptan', renk: '#b9c9a8' },
  dalga: { ad: 'Dalga', renk: '#7f9fb0' }, anlati: { ad: '', renk: '#e9e4d8' },
};
export const ROLLER = {
  ela: { ad: 'Ela', alt: 'Fener', ozet: 'Işığı sen tutarsın. Işık köprüleri katılaştırır, gölgeleri yakar, gizli yazıları gösterir.' },
  kerem: { ad: 'Kerem', alt: 'Yankı', ozet: 'Sesin sende. Sisten geçer, çanları çalar, kabukları kırar, Ela\'nın fenerini tazelersin.' },
};
export const ROL_CAKISTI = 'İkiniz de aynı kişiyi seçtiniz. Biriniz fikrini değiştirsin.';

export const DIYALOG = {
  // ---------- ortak ----------
  levha_kerem: [['kerem', 'Basıyorum, oralı değil. Eskimiş herhalde.'], ['ela', 'Çekil bakayım. Benimle anlaşır o.']],
  tahta_kirildi: [['ela', 'Az önce sen bastın oraya!'], ['kerem', 'Ben hafif bastım.'], ['ela', 'Zıpladın üstünde, Kerem.']],
  sembol_yanlis: [['kerem', 'Yanlış çaldım galiba. Sırayı baştan söyler misin?']],
  ilk_kabuk: [['kerem', 'Kabuğu çatladı! Şimdi, ışığı tut!']],
  hirsiz: [['ela', 'Fenerimin ışığını çaldı! Ufak tefek bir şey ama çok ayıp.']],
  bag_doldu: [['ela', 'Fener ısındı. Senin sesin de titriyor, duyuyor musun?'], ['kerem', 'Aynı anda yapalım. Küçükken yaptığımız gibi. Üç deyince.']],
  ela_suya: [['kerem', 'Su nasıl?'], ['ela', 'Islak.']],
  kerem_suya: [['ela', 'Sırılsıklam olman lazımdı.'], ['kerem', 'Çabuk kuruyorum ben.']],
  ela_dustu: [['kerem', 'Ela! Bekle, geliyorum. Kıpırdama.']],
  kerem_dustu: [['ela', 'Abi! Tut elimi. Tut, bırakmam.']],
  telsiz_cizirti: [['kerem', 'Alo? Rıza Abi?'], ['anlati', '(cızırtı)', 1.6]],
  telsiz_sessiz: [['anlati', '(Telsizden yalnız deniz sesi geliyor.)']],

  // ---------- 1. İskele ----------
  b1_selam: [['kerem', 'Geç kaldın.', 2.2], ['ela', 'On iki yıl kadar.', 2.4], ['kerem', 'Saymışsın.'], ['ela', 'Sen saymadın mı?'], ['kerem', 'Ben bekledim. O daha uzun sürüyor.']],
  b1_kopru: [
    ['ela', 'İskelenin yarısı gitmiş.'], ['kerem', 'Yarın sabah fenerin tamamı gidecek.'], ['ela', 'Kutuları alıp çıkacağım. Kavga etmeye gelmedim.'],
    ['kerem', 'İyi. Ben kavga edince acıkıyorum. Tut şu feneri, babam ne derdi verirken?'], ['ela', '"Nöbeti devrediyorum."'], ['kerem', 'Sen de?'], ['ela', '"Devraldım." Altı yaşındaydım, çok ciddiye alıyordum.'], ['kerem', 'Gece yemeğe bile fenerle inerdin.'],
  ],
  b1_sis: [['ela', 'Bu sis duvar gibi. Elim geçmiyor.'], ['kerem', 'Benimki geçiyor. Zayıfladım ben.'], ['ela', 'Gitme öyle birden.'], ['kerem', 'Karşıda çan var. Çalarım, gelirsin. Oyunumuz neydi? Ses ver...'], ['ela', '...buradayım. Hatırlıyorum, git hadi.']],
  b1_sis_gecti: [['kerem', 'Ses ver, Ela!'], ['ela', 'Buradayım! Çal şu çanı artık!']],
  b1_kapi: [['kerem', 'Bu kapı iki kişilik. Yerde bir levha, konteynerin tepesinde bir çan.'], ['ela', 'Tepeye sen çık. Ben ağırbaşlı biriyim, yerde dururum.'], ['kerem', 'Yükseklik korkun geçmedi yani.'], ['ela', 'Ağırbaşlıyım dedim.']],
  b1_kayalar: [['kerem', 'Taştan taşa. Son gelen balıkları ayıklar.'], ['ela', 'Otuzuma geldim, Kerem.'], ['kerem', 'Yirmi dokuz.'], ['ela', '...Sen de saymışsın.']],
  b1_dalgakiran: [['kerem', 'Dalgakıran lambası. Bunu yakarsak yol sudan çıkar.'], ['ela', 'Fenerin ışığı buna yetmez, erken biter.'], ['kerem', 'Yanında dururum. Sen azaldıkça ben seslenirim.']],
  b1_telsiz_ela: [['riza', 'Karayel... Karayel Feneri... Orada biri mi var?'], ['ela', 'Rıza Amca! Benim, Ela. Eşyaları almaya geldik.'], ['riza', 'Ela kızım. Hava bozuyor, çabuk ol. Tek başına oyalanma oralarda.'], ['ela', 'Tek değilim ki.'], ['anlati', '(cızırtı)', 1.6]],
  b1_telsiz_kerem: [['kerem', 'Rıza Abi! Kerem ben! Tanıdın mı?'], ['anlati', '(cızırtı)', 1.8], ['kerem', 'Küsmüş. Ona hâlâ otuz lira borcum var.']],
  b1_yol: [['ela', 'Yandı!'], ['kerem', 'Yol da çıktı. Bak, istersek oluyormuş.']],
  b1_fener_onu: [['ela', 'Ne kadar küçükmüş. Aklımda daha büyüktü.'], ['kerem', 'Sen büyümüşsün. Fener olduğu yerde duruyor.'], ['ela', 'Işığı niye hiç yakmadılar, biliyor musun?'], ['kerem', 'Bilmiyorum. Ben de sana soracaktım.']],
  b1_acildi: [['kerem', 'Aynı anda. Gördün mü? Hâlâ iyiyiz.'], ['ela', 'Fena değiliz.']],

  // ---------- 2. Batık Ev ----------
  b2_giris: [['ela', 'Burası fener değil. Burası bizim antre.'], ['kerem', 'Terliklere bak. Dört çift, sırasıyla.'], ['ela', 'Kerem, evi sattık biz. Yıllar önce.'], ['kerem', 'Kim sattı? Bana niye kimse söylemedi?']],
  b2_salon: [['ela', 'Duvarda bir şeyler var. Işık tutunca çıkıyor.'], ['kerem', 'Ben duvarda bir şey görmüyorum. Ama çanların üstünde resimler var.'], ['ela', 'Çanlar bomboş, Kerem.'], ['kerem', 'O zaman sen oku, ben çalayım.']],
  b2_curuk: [['ela', 'Döşeme çürümüş. Altı deniz.'], ['kerem', 'Hangisi çürük, belli oluyor. Üstleri çatlak.'], ['ela', 'Hiçbirinde çatlak yok ki.'], ['kerem', 'Var. Ben önden giderim, bastığım yere bas. Yok, bastığıma değil, gösterdiğime.']],
  b2_curuk_bitti: [['ela', 'Bu odada saklambaç oynardık.'], ['kerem', 'Sen hep perdenin arkasına saklanırdın. Ayakların görünürdü.'], ['ela', 'Niye söylemedin?'], ['kerem', 'Bir on dakika daha arardım. Hoşuna gidiyordu.']],
  b2_mutfak: [['ela', 'Su yükseliyor!'], ['kerem', 'Yine duvarları oku. Bu sefer dört işaret var, dağınık duruyorlar.'], ['ela', 'Annem görse, ayakkabıyla mutfağa girdiniz derdi.']],
  b2_mutfak_bitti: [['kerem', 'Çekiliyor. Merdiven açık.'], ['ela', 'Dizlerim titriyor. Sen niye ıslanmadın?'], ['kerem', 'Tezgâhın üstündeydim. Uyanıklık.']],
  b2_su_uyari: [['kerem', 'Ela, su göğsüne geldi. Yüksek bir yere çık.']],
  b2_su_basti: [['ela', 'Nefesim... Tamam. Tamam, bir daha.'], ['kerem', 'Acele yok. Baştan alırız, biliyoruz artık.']],
  b2_ust: [['ela', 'Burası kuru.'], ['kerem', 'Piyano duruyor. Akordu kaçmıştır.'], ['ela', 'Akordu hep kaçıktı. Biz öyle sanıyorduk şarkıyı.']],
  b2_ayna: [['kerem', 'Bu ayna da bozulmuş. Yalnız seni gösteriyor.'], ['ela', 'Yamuk duruyorsundur. Gel, geç hadi.']],
  b2_piyano_basi: [['ela', 'Dört el çalardık. Ben ince tarafı.'], ['kerem', 'Ben de kalın tarafı, çünkü kolaydı. Sen başla.']],
  b2_piyano_1: [['ela', 'Annem mutfaktan bağırırdı: "Bir kere de sonunu çalın!"']],
  b2_piyano_2: [['kerem', 'Sonunu hiç öğrenmedik ki.']],
  b2_piyano_3: [['ela', 'Gideceğini söylediğin akşam da çalıyorduk.'], ['kerem', 'Evet. Sen kapağı kapattın. Parmağım kaldı.']],
  b2_piyano_4: [['ela', '...Demek sonu böyleymiş.'], ['kerem', 'Güzelmiş.']],
  b2_cocuk: [['kerem', 'Odamız. Üst ranza benimdi.'], ['ela', 'Yalan. Yazı tura attık, ben kazandım.'], ['kerem', 'Para benimdi ama. Ela, su! Yukarı!']],
  b2_rafta: [['kerem', 'Tavan arasını sis kapamış. Bekle, içeride çan olacak.']],
  b2_cati: [['ela', 'İki kol. Tabii ki iki kol.'], ['kerem', 'Bu evde tek başına hiçbir şey açılmazdı. Kavanoz bile.']],

  // ---------- 3. Gölge Pazarı ----------
  b3_giris: [['kerem', 'Cuma pazarı. Gece vakti.'], ['ela', 'Tezgâhlar açık, satıcı yok.'], ['kerem', 'İndirim vardır, ona bakalım.'], ['ela', 'Büfedeki telsiz çalıyor.']],
  b3_telsiz_ela: [['riza', 'Ela? Fırtına kasabanın üstünde. Neredesin?'], ['ela', 'Pazardayız, Rıza Amca. Burada... insan gibi bir şeyler dolaşıyor.'], ['riza', 'Karanlıkta bırakılan söz kabuk bağlar kızım. Işık ona işlemez. Önce sesle çatlatacaksın.'], ['ela', 'Ses tarafı kolay. Yanımda hiç susmayan biri var.'], ['riza', '...Yanında mı?'], ['anlati', '(cızırtı)', 1.6]],
  b3_telsiz_kerem: [['kerem', 'Rıza Abi, bana da bir merhaba de be.'], ['anlati', '(cızırtı)', 1.8], ['kerem', 'Otuz lira için değer mi yani?']],
  b3_ilk_golge: [['ela', 'Şunun sırtı kabuk gibi. Işık kayıyor üstünden.'], ['kerem', 'Yaklaşıp seslenirim. Çatladığı anda sen yak.']],
  b3_pazar1_bitti: [['kerem', 'Üç tanesi birden! Küçükken bir hamamböceğinden kaçmıştın.'], ['ela', 'Uçuyordu o.']],
  b3_kanal: [['ela', 'Su sokağı kesmiş. Köprüyü ben tutarım.'], ['kerem', 'Karşıya geçip çanı bulurum. Klasik.']],
  b3_kanal_gecti: [['kerem', 'Bu sefer alkış istiyorum.'], ['ela', 'Çanı çal, düşünürüz.']],
  b3_pazar2: [['ela', 'Pazar fenerleri! Işık tutarsam yanarlar, gölgeler yaklaşamaz.'], ['kerem', 'Uzaktakiler fısıldıyor. Fısıltı üstüne geliyorsa yana kaç.']],
  b3_pazar2_bitti: [['kerem', 'İleride çay bahçesi var. Beş dakika otursak dünya batmaz.'], ['ela', 'Dünya zaten yarı batık.']],
  b3_bahce: [['ela', 'Çınar duruyor. Bankımız da.']],
  b3_cay: [
    ['kerem', 'İki çay koymuşlar.'], ['ela', 'Seninki soğumuş. Hiç dokunmadın.'], ['kerem', 'Canım istemiyor. Bir süredir hiç istemiyor.'],
    ['ela', 'O akşam için bir şey diyecektim.'], ['kerem', 'De.'], ['ela', '...Bilet almıştın. Bavulun kapının önündeydi. Bana en son sen söyledin.'], ['kerem', 'Senden korktum çünkü. Bir annemden bir senden.'],
    ['ela', 'Sonra hiç aramadın.'], ['kerem', 'Aramadım mı?'], ['ela', 'Aramadın.'], ['kerem', 'Garip. Ben o yolculuğu hiç hatırlamıyorum.'],
  ],
  b3_telsiz2_ela: [['riza', 'Ela kızım, bir şey soracağım. Telsizi açık unutmuşsun, demin seni duydum.'], ['ela', 'Çay içiyorduk.'], ['riza', 'Biriyle konuşuyordun. Sustun, bekledin, sonra güldün.'], ['ela', 'Kerem\'le konuşuyordum.'], ['riza', '...'], ['riza', 'Feneri bul kızım. Ben hattayım. Sabaha kadar hattayım.']],
  b3_tellal: [['dalga', 'DUYDUK DUYMADIK DEMEYİN!'], ['kerem', 'Kasabanın tellalı. Ama bu kadar uzun değildi.'], ['dalga', 'BİRİ GİTTİ! ARDINA BAKMADAN GİTTİ!'], ['ela', 'Kapat çeneni. Kapat!']],
  b3_t1: [['dalga', 'KIZ KARDEŞİ SÖYLEDİ! BİZİ BIRAKIP GİTTİ DEDİ!'], ['kerem', 'Ela? Kim için diyor bunu?']],
  b3_t2: [['dalga', 'KİMSE ARAMASIN! ARAYAN DÖNMEDİ!'], ['ela', 'Dinleme onu, abi. Çatlat kabuğunu!']],
  b3_tellal_bitti: [['kerem', 'Bağırdığı şey neydi?'], ['ela', 'Bir şey değil. Kasaba dedikodusu.'], ['kerem', 'Ela.'], ['ela', 'Fenerde anlatırım, söz. Hadi, gidelim.']],

  // ---------- 4. Kayık ----------
  b4_giris: [['kerem', 'Sen sol küreği al, ben sağı. Aynı anda çekersek düz gider.'], ['ela', 'Çekmezsek?'], ['kerem', 'Döneriz. Bir yaz boyunca dönmüştük.']],
  b4_ritim: [['kerem', 'İşte bu! Bir... iki... Kayık bizi tanıdı.']],
  b4_kayalar: [['ela', 'Kayalar! Işığı tutuyorum, bak!'], ['kerem', 'Ben seslenirim, uzaktakiler yankı verir. Sağdaysa sen çek, soldaysa ben.']],
  b4_samandira: [['ela', 'Şamandıra yandı. Su bile sakinledi yanında.']],
  b4_kurek_sesi: [['ela', 'Senin küreğin hiç ses çıkarmıyor.'], ['kerem', 'Ustalık.']],
  b4_dalgalar: [['kerem', 'Karşıdan büyük geliyor! Burnu ona çevir, sıkı tutun!'], ['ela', 'Tutunuyorum! Sen de tutun!']],
  b4_dalga_asildi: [['ela', 'Geçtik! Üstünden geçtik!'], ['kerem', 'Bağırma, arkadaşı duyacak.']],
  b4_kac: [['ela', 'Abi, arkana bakma.'], ['kerem', 'Bakmam. Ne var arkamda?'], ['ela', 'Deniz. Hepsi. Çek!']],
  b4_devrildi: [['kerem', 'Tuttum seni. Kayık da sağlam. Devam.']],
  b4_yakalandi: [['ela', 'Yetişti bize.'], ['kerem', 'Bir daha yetişemez. Birlikte çekelim, saymayı bırakma.']],
  b4_sakin: [['ela', 'Durdu. Birden durdu.'], ['kerem', 'Şu yıldızlara bak. Böyle gecelerde babam motoru kapatırdı.'], ['ela', 'Dinleyin çocuklar, derdi. Deniz uyuyor.']],
  b4_kayik_gorundu: [['ela', 'Orada bir kayık var. Boş.']],
  b4_eski_ela: [['ela', 'Yosun tutmuş. Yıllardır burada bu.'], ['ela', 'Yan tarafında yazı var. K... E...']],
  b4_eski_kerem: [['kerem', 'Bu benim kayığım.'], ['kerem', 'Boyasını ben yaptım. Mavisi tutmamıştı, bak, hâlâ akıyor.']],
  b4_eski_son: [['kerem', 'Ela, ben bunu nerede bıraktım?'], ['ela', '...'], ['kerem', 'Tek kürek var içinde.'], ['ela', 'Fenere gidelim, abi. Lütfen.'], ['kerem', 'Tamam. Çek bakalım.']],

  // ---------- 5. Son Fener ----------
  b5_giris: [['ela', 'Yine levha, yine lamba.'], ['kerem', 'Asansörü sen tut, ben çıkarım. Eskiden de çöpü hep ben çıkarırdım.']],
  b5_yukarida: [['kerem', 'Çıktım! Burada bir çan var. Çalınca asansör kendi gidip gelir.']],
  b5_kat2: [['ela', 'Babamın sınıfı. Bize burada yıldızları anlatırdı.'], ['kerem', 'Döşeme yine çürük. Tahtanın arkasında bir şey yazıyor mu, bak.']],
  b5_cozuldu: [['kerem', 'Kapı açıldı. Döşeme de yerine oturdu, rahat rahat gel.']],
  b5_nobet: [['ela', 'Nöbet odası.'], ['kerem', 'Yalnız değiliz. Sırt sırta verelim.']],
  b5_nobet_bitti: [['kerem', 'Masada nöbet defteri duruyor. Son sayfası açık.'], ['ela', 'Bakma ona şimdi.'], ['kerem', 'Telsiz çalıyor. Sana herhalde. Hep sana.']],
  b5_telsiz_ela: [
    ['riza', 'Ela kızım. Dinliyor musun?'], ['ela', 'Dinliyorum.'], ['riza', 'O gece kayık boş döndü. Üç gün aradık. Bunu sen de biliyorsun.'],
    ['ela', 'Biliyorum.'], ['riza', 'On iki yıldır herkese gitti diyorsun. Kimse de seni düzeltmedi. Ben de düzeltmedim. Ayıp ettim.'], ['ela', 'Rıza Amca, sus. Ne olur. Yanımda.'],
    ['riza', '...Yanındaysa ona da selam söyle kızım. Otuz lirayı helal ettim.'],
  ],
  b5_telsiz_kerem: [['kerem', 'Rıza Abi. Beni duyuyorsan bir şey de.'], ['anlati', '(cızırtı)', 2.2], ['kerem', 'Duymuyor. Değil mi?']],
  b5_balkon: [['ela', 'Peşimizden gelmiş.'], ['kerem', 'Ne istiyor bizden?'], ['dalga', 'Sen söyle, Ela. Ne demiştin onlara?']],
  b5_kalp: [['kerem', 'Eğildi! İçinde bir ışık var. Yaklaşıp çatlatacağım!']],
  b5_dalga_1: [['dalga', 'Bizi bırakıp gitti. Böyle dedin. Güzel cümleydi.']],
  b5_dalga_2: [['dalga', 'Fener niye sönüktü, Ela? Nöbet kimindi?']],
  b5_dalga_3: [['dalga', 'Ben seni korudum. Bilmezsen acımaz dedim.']],
  b5_degmedi: [['ela', 'Üstünden geçti. Sana değmedi bile.'], ['kerem', 'Değmedi. Bir tuhaflık var, Ela. Bende bir tuhaflık var.']],
  b5_faz2: [['kerem', 'Balkon fenerleri! Dördünü de yak, karanlıkta kalmasın!'], ['ela', 'Sen gölgeleri tut!']],
  b5_faz3: [['ela', 'Geri çekiliyor. Bütün denizi topluyor.'], ['kerem', 'Bana dokunamıyor. Öyleyse arkama geç.']],
  b5_arkama: [['kerem', 'Arkama geç, Ela! Tam arkama!']],
  b5_arkama_2: [['kerem', 'Yanımda değil, arkamda dur. Benden geçemiyor!']],
  b5_son_vurus: [['ela', 'Bir daha geliyor.'], ['kerem', 'Gelsin. Birlikte. Üç deyince.']],
  b5_dagildi: [['ela', 'Bitti mi?'], ['kerem', 'Deniz sustu.'], ['kerem', 'Gel, otur yanıma. Bacakların tutmuyor.']],
  b5_gercek: [
    ['kerem', 'Rıza Abi beni duymuyor.'], ['ela', 'Duymuyor.'], ['kerem', 'Levhalar da tanımadı. Su da ıslatmadı.'], ['ela', '...', 2.2],
    ['kerem', 'O gece defterde senin adın vardı. Fener sönüktü. Kapı açık. Seni denizde sandım.'],
    ['ela', 'Otogardaydım, abi. Sana kızmıştım, gideceksin diye. Nöbeti bırakıp çıktım.'], ['ela', 'Fırtına başlayınca koşarak döndüm. Kayık yoktu. Sen yoktun.'],
    ['kerem', '...Üşümüş müydün?', 2.6], ['ela', 'Ne?', 1.8], ['kerem', 'Otogarda. Çok soğuktu o gece. Montun burada kalmıştı.', 3.8],
    ['ela', 'Herkese gitti dedim. On iki yıl. Çünkü gittiysen kızabilirdim sana. Öbür türlüsünü yapamadım.', 5.6],
    ['kerem', 'Gidecektim zaten. Dört aylığına. Her limandan kartpostal atacaktım, çirkin çirkin.', 4.8],
    ['ela', 'Nöbeti bırakmasaydım...'], ['kerem', 'On yedi yaşındaydın Ela. Ben de yirmi birdim, o havada kayıkla çıktım. İkimiz de çocuktuk.', 5.4],
    ['kerem', 'Fırtınayı sen çıkarmadın.', 3.2], ['ela', '...', 2.4], ['kerem', 'Hadi. Şu feneri yakalım. Yarına kalmasın.', 3.4],
  ],
  b5_gecemiyor: [['kerem', 'Dur. Geçemiyorum.'], ['ela', 'Nasıl yani? Sis seni hiç durdurmadı ki.'], ['kerem', 'Bu sefer durduruyor.'], ['ela', 'O zaman ben de çıkmam.'], ['kerem', 'Çıkarsın. Basamaklar karanlık, biri aşağıdan ışık tutsun yeter. Feneri bana ver.']],
  b5_devir: [['ela', 'Nöbeti devrediyorum.', 3], ['kerem', 'Devraldım.', 2.6], ['kerem', 'Vay. Sıcakmış bu. Bunca zaman bunu mu taşıdın?', 3.6]],
  b5_tirman_1: [['kerem', 'Aşağı bakma. Işığa bak.'], ['ela', 'Bu merdivende hep elimi tutardın.']],
  b5_tirman_2: [['kerem', 'Sen benimkini tutardın.'], ['ela', 'Öyle miydi?'], ['kerem', 'Öyleydi. Kimseye söylemedim.']],
  b5_tepe: [['ela', 'Çıktım! Abi, lamba burada, sapasağlam!'], ['ela', 'Yakıyorum bak. Oyunumuzu oynayalım. Bu sefer ben sesleneyim.']],
  b5_sessiz: [['ela', 'Ses ver, abi.', 3.4], ['anlati', '(Yalnız deniz.)', 3.2], ['ela', '...Peki.', 3]],
};

// Oyuncular hızlı giderse sıradaki laflar atlanabilir; bunlar asla atlanmaz
export const ONEMLI = new Set(['b1_selam', 'b1_telsiz_ela', 'b3_telsiz_ela', 'b3_cay', 'b3_telsiz2_ela', 'b3_t1', 'b3_t2', 'b3_tellal_bitti', 'b4_kac', 'b4_eski_ela', 'b4_eski_kerem', 'b4_eski_son', 'b5_telsiz_ela', 'b5_degmedi', 'b5_faz2', 'b5_faz3', 'b5_dagildi', 'b5_gercek', 'b5_gecemiyor', 'b5_devir', 'b5_tirman_1', 'b5_tepe', 'b5_sessiz']);
// Yazılan süre ile gerçek ses kaydının uzunu: replik kendinden sonrakince kesilmesin (iki tarafta da aynı tablo)
const _sureler = new WeakMap();
export const satirSuresi = (s) => { let t = _sureler.get(s); if (t === undefined) { const yaz = s[2] ?? Math.max(1.7, Math.round((1 + s[1].length * 0.056) * 10) / 10); t = Math.round(Math.max(yaz, sozSuresi(KISILER[s[0]]?.ad || '', s[1], 0) - 0.2) * 100) / 100; _sureler.set(s, t); } return t; };
export const diyalogSuresi = (id) => Math.round((DIYALOG[id].reduce((t, s) => t + satirSuresi(s), 0) + 0.3) * 100) / 100;
// Diyaloğun şu anki satırı: { no, kim, metin, kalan } | null (yeniden bağlanan ekran da doğru satırı bulur)
export function satirBul(id, gecen) {
  let t = 0; const l = DIYALOG[id]; if (!l) return null;
  for (let i = 0; i < l.length; i++) { const sn = satirSuresi(l[i]); if (gecen < t + sn) return { no: i, kim: l[i][0], metin: l[i][1], kalan: t + sn - gecen }; t += sn; }
  return null;
}

// Hedefler: metin (ikisi ya da {ela, kerem}), ela/kerem (role özel alt satır), ipucu (40 ve 80. saniyeden sonra; metin ya da {ela, kerem})
export const HEDEFLER = {
  b1_bulus: { metin: { ela: 'İskeledeki kişinin yanına git', kerem: 'Ela geldi, yanına git' }, ela: 'Biri seni bekliyor.', kerem: 'İskelenin başında duruyor.', ipucu: ['Birbirinize doğru yürüyün.'] },
  b1_yuru: { metin: 'İskelenin ucuna yürüyün', ipucu: ['İskele fenere doğru uzanıyor. Sokak lambalarını izleyin.'] },
  b1_kopru: { metin: 'Kırık yeri ışıkla geçin', ela: 'Boşluğa fener tut. Işık köprüyü katılaştırır.', kerem: 'Ela ışık tutarken karşıya geç.', ipucu: ['Fener: sol tık. Işık çekilince köprü birkaç saniye daha dayanır.', { ela: 'Yürürken de ışığı önüne tutabilirsin.', kerem: 'Köprü parlak ve doluyken yürü, sönmeden karşıda ol.' }] },
  b1_sis: { metin: 'Sis duvarını dağıtın', ela: 'Sis seni geçirmiyor. Kerem çanı çalsın.', kerem: 'Sisin içinden geç, çana seslen.', ipucu: ['Kerem sisin içinden yürüyüp geçebilir.', { ela: 'Boş durma: barakanın çatısında bir şey parlıyor.', kerem: 'Çanın yakınında Q ile seslen.' }] },
  b1_kapi: { metin: 'Demir kapıyı birlikte açın', ela: 'Yerdeki levhanın üstünde dur.', kerem: 'Konteynerin tepesindeki çanı çal.', ipucu: ['Levha basılıyken çan çalmalı.', { ela: 'Levha solda. Üstünden inme.', kerem: 'Sandıklardan konteynere zıpla, çana yaklaşıp Q\'ya bas.' }] },
  b1_kayalar: { metin: 'Kayalardan dalgakırana geçin', ipucu: ['Son boşlukta sal gidip geliyor. Yanaşmasını bekleyin.', 'Koşarak zıplayınca daha uzağa gidersiniz. Suya düşmek önemli değil.'] },
  b1_lamba: { metin: 'Dalgakıran lambasını doldurun', ela: 'Lambaya aralıksız ışık tut.', kerem: 'Ela\'nın dibinde dur, feneri azalınca seslen.', ipucu: ['Tek fener yetmez. Kerem\'in sesi Ela\'nın fenerini tazeler.', { ela: 'Fenerin bitmeden Kerem\'i yanına çağır.', kerem: 'Ela\'ya yakınken her saniye Q\'ya basabilirsin.' }] },
  b1_yol: { metin: 'Sudan çıkan yoldan fenere gidin', ipucu: ['Yol dalgakıranın ucunda.'] },
  b1_fener_kapisi: { metin: 'Fenerin kapısını açın', ela: 'Sağdaki levhaya çık, oradan kapı lambasını doldur.', kerem: 'Soldaki sisli odada bir çan var.', ipucu: ['Üç şey aynı anda gerek: levha, lamba, çan.', { ela: 'Sağdaki boşluğa ışık tut, köprüden geç. Levhanın üstünden inmeden lambaya ışık tut.', kerem: 'Sisli odaya gir. Ela lamba dolunca haber versin, sonra çanı çal.' }] },
  b1_gir: { metin: 'Fenere girin', ipucu: ['Kapı açık. İkiniz de içeri girin.'] },

  b2_antre: { metin: 'Eve göz atın', ipucu: ['Salonun kapısı karşıda.'] },
  b2_salon: { metin: 'Üç işareti sırasıyla çalın', ela: 'Karşı duvara ışık tut, işaretleri soldan sağa Kerem\'e söyle.', kerem: 'Çanların üstündeki işaretleri yalnız sen görüyorsun. Ela\'nın sırasıyla çal.', ipucu: ['Yazılar duvarda, resimler çanlarda. Birbirinize anlatın.', { ela: 'İşaretler kapının solundaki duvarda.', kerem: 'Çalmak istediğin çanın dibinde dur, sonra Q\'ya bas. Yanlışta sıra baştan başlar.' }] },
  b2_curuk: { metin: 'Çürük döşemeyi geçin', ela: 'Kerem sağlam tahtaları görüyor. Onu izle.', kerem: 'Çatlak tahtaları yalnız sen görüyorsun. Ela\'ya yolu göster.', ipucu: ['Kerem sağlam tahtanın üstünde dursun, Ela oraya geçsin.', { ela: 'Çürük tahta hemen kırılmaz, hızlı davranırsan kurtulursun.', kerem: 'G ile sağlam tahtayı işaretle.' }] },
  b2_mutfaga: { metin: 'Mutfağa geçin', ipucu: ['Kapı koridorun sonunda.'] },
  b2_mutfak: { metin: 'Su yükselmeden dört işareti çalın', ela: 'Dört işaret dört ayrı duvarda. Yanlarındaki noktalar sırayı gösteriyor.', kerem: 'Ela işaretleri buldukça sırayla çal.', ipucu: ['Bir nokta birinci, dört nokta dördüncü işaret.', { ela: 'Dördüncü işaret girdiğiniz duvarın içinde, sol üstte.', kerem: 'Su seni yavaşlatmıyor. Çanlar arasında sen koş.' }] },
  b2_yukari: { metin: 'Merdivenden yukarı çıkın', ipucu: ['Merdiven mutfağın sağ köşesinde.'] },
  b2_piyano: { metin: 'Piyanonun başına oturun', ipucu: ['İkiniz de piyanoya yaklaşıp E\'ye basın.'] },
  b2_cal: { metin: 'Dört el çalın', ela: 'Sıra sendeyse yanan tuşa bas (1-4).', kerem: 'Sıra sendeyse yanan tuşa bas (1-4).', ipucu: ['Acele yok, yanlış tuş bir şey bozmaz. Yanan tuşu izleyin.'] },
  b2_cocuk_git: { metin: 'Açılan odaya geçin', ipucu: ['Piyanonun arkasındaki kapı açıldı.'] },
  b2_tirman: { metin: 'Su yükselmeden tavan arasına çıkın', ela: 'Rafların arasına ışık tut, sonra sen geç.', kerem: 'Ela ışık tutarken karşı rafa geç, sisin arkasındaki çanı bul.', ipucu: ['Ranza, gardırop, raf: soldan tırmanın.', { ela: 'Sol raftan karşı rafa doğru ışık tut.', kerem: 'Karşı raftan tavan arasına zıpla, çanın yanında Q\'ya bas.' }] },
  b2_kollar: { metin: 'İki kolu birlikte çekin', ipucu: ['Biriniz sağdaki, biriniz soldaki kolda E\'ye basılı tutun.'] },

  b3_telsiz: { metin: 'Büfedeki telsize cevap verin', ela: 'Telsiz çalıyor. Yaklaşıp E\'ye bas.', kerem: 'Telsiz çalıyor.', ipucu: ['Telsiz solda, büfenin içinde. Ela cevap versin.'] },
  b3_pazara: { metin: 'Pazara girin', ipucu: ['Işıklı sokaktan ileri yürüyün.'] },
  b3_dovus: { metin: 'Gölgeleri dağıtın', ela: 'Kabuğu kırılan gölgeye ışık tut.', kerem: 'Yaklaş ve seslen, kabukları kır.', ipucu: ['Önce Kerem\'in sesi, hemen ardından Ela\'nın ışığı.', 'Geri çekilmek serbest. Yere düşeni E ile kaldırın.'] },
  b3_kanal: { metin: 'Su basan sokağı geçin', ela: 'Köprüye ışık tut.', kerem: 'Karşıya geç, sisin arkasındaki çanı çal.', ipucu: ['Önce Kerem geçsin, sisi dağıtsın, sonra Ela.'] },
  b3_dovus2: { metin: 'Pazar meydanını temizleyin', ela: 'Pazar fenerlerini yak, gölgeler onların yanında zayıflar.', kerem: 'Kabukları kır, Ela\'nın fenerini tazele.', ipucu: ['Bağ dolunca ikiniz birlikte F\'ye basın.', 'Fısıltılar yavaş gelir, yana kaçın.'] },
  b3_cay: { metin: 'Çınarın altındaki banka oturun', ipucu: ['İkiniz de banka yaklaşıp E\'ye basın.'] },
  b3_meydan: { metin: 'Meydana çıkın', ela: 'Telsiz yine çalıyor. İstersen önce ona bak.', ipucu: ['Demir kapı açıldı.'] },
  b3_tellal: { metin: 'Tellal\'ı susturun', ela: 'Üç kabuk da kırılınca yak.', kerem: 'Üç kez seslen, üç kabuğu da kır.', ipucu: ['Yere vurunca halka yayılır. Üstünden zıplayın.', 'Kabuk geri gelmeden Bağ\'ı kullanın: birlikte F.'] },
  b3_iskele: { metin: 'Kayığa binin', ipucu: ['Meydanın arkasındaki iskelede bir kayık bağlı.'] },

  b4_kurek: { metin: 'Birlikte kürek çekin', ela: 'Sol kürek sende. Her çekiş için W\'ye bir kez bas. Geri: S.', kerem: 'Sağ kürek sende. Her çekiş için W\'ye bir kez bas. Geri: S.', ipucu: ['Aynı anda çekince kayık hem düz hem hızlı gider.', 'Kayık sola dönüyorsa Ela, sağa dönüyorsa Kerem daha çok çeksin.'] },
  b4_kayalar: { metin: 'Kayaların arasından geçin', ela: 'Şamandıralara ışık tut: kayığı onarır.', kerem: 'Sesin uzaktaki kayaları gösterir.', ipucu: ['Döneceğiniz yönün tersindeki kürek çeker.', 'S ile ters kürek çekince kayık yerinde döner.'] },
  b4_dalgalar: { metin: 'Dev dalgaları burundan karşılayın', ela: 'Dalga gelince E\'ye basılı tut.', kerem: 'Dalga gelince E\'ye basılı tut.', ipucu: ['Kayığın burnu dalgaya baksın ve ikiniz de tutunun.'] },
  b4_kac: { metin: 'Arkadaki dalgadan kaçın', ela: 'Ritmi bozma.', kerem: 'Yoldaki enkaza seslen, dağılsın.', ipucu: ['Durmadan, birlikte çekin. Enkazı Kerem\'in sesi kırar.'] },
  b4_sakin: { metin: 'Fenere doğru kürek çekin', ipucu: ['Deniz sakin. Düz devam edin.'] },
  b4_eski: { metin: 'Boş kayığa bakın', ipucu: ['Yaklaşın ve ikiniz de E\'ye basın.'] },
  b4_bekle: { metin: '...' },

  b5_kat1: { metin: 'Yukarı çıkmanın yolunu bulun', ela: 'Levhanın üstünde dur, duvardaki lambayı doldur.', kerem: 'Asansöre bin.', ipucu: ['Levha ve lamba birlikte asansörü kaldırır.', { ela: 'Işığı lambadan çekersen asansör iner.', kerem: 'Ortadaki asansörde bekle, Ela seni çıkarsın.' }] },
  b5_can: { metin: 'Ela\'yı yukarı alın', ela: 'Kerem çanı arıyor.', kerem: 'Bu kattaki çanı çal.', ipucu: ['Çan üst katın sol arka köşesinde.'] },
  b5_bin: { metin: 'Ela asansöre binsin', ela: 'Asansör artık kendi gidip geliyor.', kerem: 'Ela geliyor.', ipucu: ['Asansör aşağı inince üstüne çık.'] },
  b5_kat2: { metin: 'Dört işareti çalın', ela: 'Yazı kara tahtanın arka yüzünde. Çürük döşemeyi geç.', kerem: 'Ela\'ya sağlam tahtaları göster, sonra işaretleri çal.', ipucu: ['Kerem tahtaların üstünde yolu göstersin.', { ela: 'Kara tahtanın öbür yüzüne ışık tut, sırayı soldan sağa söyle.', kerem: 'Çanın dibinde dur, sonra Q\'ya bas.' }] },
  b5_merdiven: { metin: 'Merdivenden nöbet odasına çıkın', ipucu: ['Sağ duvardaki demir kapı açıldı.'] },
  b5_dovus: { metin: 'Nöbet odasını temizleyin', ipucu: ['Duvar fenerlerini yakın, sırt sırta durun.', 'Bağ dolunca birlikte F\'ye basın.'] },
  b5_telsiz: { metin: 'Telsize cevap verin', ela: 'Masadaki telsiz çalıyor.', kerem: 'Telsiz Ela\'yı istiyor.', ipucu: ['Telsiz masanın üstünde. Ela cevap versin.'] },
  b5_cati: { metin: 'Balkona çıkın', ipucu: ['Sol duvardaki kapı açıldı.'] },
  b5_dalga: { metin: 'Dalga\'nın kalbini açın', ela: 'Kabuk kırılınca kalbe ışık tut.', kerem: 'Kalp eğilince yaklaş ve üç kez seslen.', ipucu: ['Yerdeki halkadan çekilin, üstünüze gelen sudan zıplayın.', 'Kalp yalnız Dalga eğilince açılır. Korkuluğun dibinde bekleyin.'] },
  b5_fenerler: { metin: 'Dört balkon fenerini yakın', ela: 'Dört köşedeki fenerleri doldur.', kerem: 'Gölgeleri Ela\'dan uzak tut, fenerini tazele.', ipucu: ['Yanan fener sönmez. Teker teker yakın.', 'Dördü de yanınca Dalga eğilir.'] },
  b5_arkama: { metin: 'Seli Kerem\'in arkasında karşılayın', ela: 'Kerem\'in tam arkasında dur.', kerem: 'Ela ile Dalga\'nın arasında dur.', ipucu: ['Sel kuzeyden, denizden gelir. Kerem önde, Ela arkada.', 'Selden sonra Kerem seslensin, Ela kalbe ışık tutsun.'] },
  b5_bag: { metin: 'Birlikte bitirin', ela: 'Kerem\'le aynı anda F\'ye bas.', kerem: 'Ela\'yla aynı anda F\'ye bas.', ipucu: ['İkiniz de bir buçuk saniye içinde F\'ye basın.'] },
  b5_otur: { metin: { ela: 'Kerem\'in yanına otur', kerem: 'Ela\'nın yanına otur' }, ela: 'Banka yaklaşıp E\'ye bas.', kerem: 'Banka yaklaşıp E\'ye bas.', ipucu: ['Bank balkonun güney tarafında.'] },
  b5_dinle: { metin: '...' },
  b5_tepeye: { metin: 'Lamba odasına çıkın', ipucu: ['Son merdiven balkonun denize bakan tarafında.'] },
  b5_ver: { metin: { ela: 'Feneri Kerem\'e ver', kerem: 'Feneri Ela\'dan al' }, ela: 'Kerem\'in yanında E\'ye bas.', kerem: 'Ela sana feneri uzatacak.', ipucu: ['Ela, Kerem\'e yaklaşıp E\'ye bassın.'] },
  b5_tirman: { metin: 'Son basamaklar', ela: 'Kerem\'in ışığını izle, yukarı çık.', kerem: 'Fener sende. Basamaklara ışık tut (sol tık).', ipucu: [{ ela: 'Basamak parlayınca zıpla.', kerem: 'Ela\'nın önündeki basamağı aydınlat, sonra bir üstünü.' }] },
  b5_tepede: { metin: '...' },
  b5_seslen: { metin: { ela: 'Kerem\'e seslen', kerem: '' }, ela: 'Q', kerem: '', ipucu: [{ ela: 'Q ile seslen.', kerem: '...' }] },
  b5_cevap: { metin: '' },
};
export const hedefAl = (id, rol) => { const h = HEDEFLER[id]; return h ? { metin: typeof h.metin === 'string' ? h.metin : h.metin[rol], alt: h[rol] || '' } : null; };
export function ipucuAl(ipucu, rol) { // sim.ortak.ipucu -> metin | null
  const l = ipucu && HEDEFLER[ipucu.hedef]?.ipucu; if (!l?.length) return null; const x = l[Math.min(ipucu.no, l.length) - 1]; return typeof x === 'string' ? x : x[rol];
}

// On hatıra: birlikte okununca gerçek tamamlanır
export const HATIRALAR = {
  h1: { ad: 'Bisiklet zili', bolum: 'b1', metin: 'Kerem\'in bisikletinden sökülmüş, paslı ama hâlâ çalıyor. Ela arkada otururdu, zili o çalardı.' },
  h2: { ad: 'Yıkım ilanı', bolum: 'b1', metin: '"On iki yıldır hizmet dışı olan Karayel Feneri yarın 08.00\'de yıkılacaktır." Altına biri kurşun kalemle yazmış: "Neden sönük olduğunu soran olmadı."' },
  h3: { ad: 'Boy cetveli', bolum: 'b2', metin: 'Kapı pervazında iki sıra çizgi var. Ela\'nınkiler devam ediyor, Kerem\'inkiler yirmi bir yaşında duruyor.' },
  h4: { ad: 'Dört tabak', bolum: 'b2', metin: 'Sofra dört kişilik kurulmuş, tabaklardan biri tertemiz. Annesi o tabağı yıllarca her akşam koymuş, her gece kaldırmış.' },
  h5: { ad: 'Kayıp ilanı', bolum: 'b3', metin: '"21 yaşında, üzerinde lacivert kazak. Son görüldüğü yer: Karayel İskelesi." Adın yazdığı köşe yırtılmış.' },
  h6: { ad: 'Gemiye katılış belgesi', bolum: 'b3', metin: 'Stajyer gemici Kerem, dört aylık sefer. Katılış tarihi fırtınanın ertesi günü, imza yeri boş.' },
  h7: { ad: 'Tek kürek', bolum: 'b4', metin: 'Sapına K harfi kazınmış. Çifti hiçbir zaman bulunamadı.' },
  h8: { ad: 'Islak not', bolum: 'b4', metin: '"Ela nöbette yok, montu burada. Denize inmiş olmasın, bakıp geliyorum. K."' },
  h9: { ad: 'Nöbet defteri', bolum: 'b5', metin: 'Son sayfada on yedi yaşında birinin el yazısı: "Nöbetçi: Ela." Saatlerin yanı boş, o gece lamba hiç yakılmamış.' },
  h10: { ad: 'Kerem\'in yağmurluğu', bolum: 'b5', metin: 'On iki yıldır aynı çivide asılı. Cebinde küçük bir kâğıt var: "Kavga etmeyelim. Dönünce konuşuruz."' },
};

// Gizli seçim. İki oyuncu birbirinin ne seçtiğini görmez.
export const SECIM = {
  baslik: { ela: 'Lamba önünde. Kibrit elinde.', kerem: 'Fener elinde. Ela yukarıda.' },
  bekle: 'Diğeri düşünüyor...',
  ela: [{ id: 'birak', ad: 'BIRAK', alt: 'Lambayı yak. Gece bitsin.' }, { id: 'tut', ad: 'TUT', alt: 'Yakma. Bu gece bitmesin.' }],
  kerem: [{ id: 'birak', ad: 'BIRAK', alt: 'Nöbeti ona devret.' }, { id: 'tut', ad: 'TUT', alt: 'Kal. Biraz daha kal.' }],
};

// Sonlar. gorsel: sahneyi kuran tarafa ipucu (kamera/ışık). sn: ekranda kalma süresi.
const s = (gorsel, kim, metin, sn) => ({ gorsel, kim, metin, sn: sn ?? satirSuresi([kim, metin]) + 0.6 });
const HATIRA_EK = [s('yagmurluk', 'anlati', 'Yağmurluğun cebindeki kâğıt: "Kavga etmeyelim. Dönünce konuşuruz."', 5), s('yagmurluk', 'ela', 'Konuştuk, abi.', 4)];
export const SONLAR = {
  safak: { ad: 'Şafak', metin: 'Fener yandı. Kayıklar döndü. Kapıdaki levhada artık iki isim yazıyor: Ela ve Kerem.' },
  dongu: { ad: 'Fırtına', metin: 'Kimse kimseyi bırakmadı. Sabah da olmadı. Bu gece bir kez daha yaşanabilir, başka türlü.' },
  isik: { ad: 'Açıktaki Işık', metin: 'Fener her gece denizi dolaşıyor. Açıkta küçük bir ışık ona iki kez göz kırpıyor.' },
};
export const SON_SAHNE = {
  safak: [
    s('lamba_karanlik', 'kerem', 'Nöbeti devrediyorum, Ela.', 4), s('lamba_kibrit', 'ela', 'Devraldım.', 4), s('lamba_yanar', 'anlati', '', 4.5),
    s('fener_doner', 'riza', 'Karayel Feneri! Karayel Feneri, burası Yunus-3! Işığını gördük! Dönüyoruz!', 5.5), s('fener_doner', 'ela', 'Burası Karayel Feneri. Buradayım.', 4.5),
    s('safak_deniz', 'anlati', 'O gece fırtınada kalan üç kayık, ışığa bakıp limanı buldu.', 5), s('safak_iskele', 'anlati', 'Sabah sekizde iş makineleri geldi. Fener hâlâ yanıyordu. Kimse şalteri indirmedi.', 6),
    s('safak_defter', 'anlati', 'Ela deftere on iki yıl önce boş kalan satırı yazdı.', 4.5), s('safak_defter', 'ela', '"Nöbetçi: Ela. Lamba yandı. Kayıklar döndü. Abim beni aramaya çıktı."', 7), s('safak_ufuk', 'anlati', 'Kimseye "gitti" demedi bir daha.', 5),
  ],
  dongu: [
    s('iskele_gece', 'anlati', '', 2.5), s('iskele_gece', 'anlati', 'Lamba yanmadı. Fırtına geri geldi.', 4.5), s('iskele_yagmur', 'anlati', 'İskelede biri bekliyordu.', 4),
    s('iskele_karsilasma', 'kerem', 'Geç kaldın.', 3.5), s('iskele_karsilasma', 'ela', 'On iki yıl kadar.', 4), s('iskele_uzak', 'anlati', '', 3),
  ],
  isik_ela: [
    s('lamba_kibrit', 'ela', 'Yakıyorum, abi. Görüyor musun?', 4.5), s('lamba_yanar', 'anlati', '', 4), s('deniz_kucuk_isik', 'kerem', 'Görüyorum. Ben biraz daha buradan bakayım.', 5),
    s('safak_deniz', 'anlati', 'Fener o gece yandı. Yıkım durdu.', 4.5), s('deniz_kucuk_isik', 'anlati', 'Ama ışık açıktan her geçişinde, küçük bir fener ona iki kez göz kırpıyor.', 6), s('deniz_kucuk_isik', 'ela', 'Buradayım.', 4), s('safak_ufuk', 'anlati', 'Ela bazı akşamlar cevap veriyor. Bazı akşamlar yalnızca bakıyor.', 6),
  ],
  isik_kerem: [
    s('lamba_karanlik', 'kerem', 'Nöbeti devrediyorum, Ela.', 4), s('lamba_karanlik', 'ela', '...', 3.5), s('lamba_karanlik', 'kerem', '"Devraldım" diyeceksin.', 4), s('lamba_kibrit', 'ela', 'Diyemiyorum.', 3.8), s('deniz_kucuk_isik', 'kerem', 'Acelesi yok. Ben açıkta beklerim, sen hazır olunca yakarsın.', 5.5),
    s('lamba_yanar', 'anlati', 'Ela lambayı sabaha karşı yaktı. Elleri titreyerek, ama yaktı.', 5.5), s('deniz_kucuk_isik', 'anlati', 'Açıkta küçük bir ışık iki kez göz kırptı.', 5), s('safak_ufuk', 'ela', 'Buradayım.', 4.5),
  ],
};
for (const l of [...Object.values(SON_SAHNE), HATIRA_EK]) for (const q of l) if (q.metin) q.sn = Math.max(q.sn, Math.round((sozSuresi(KISILER[q.kim]?.ad || '', q.metin, 0) + 0.7) * 100) / 100); // sonlarda her cümlenin ardında nefes payı
export const sonSahnesi = (hal, tum) => (tum && hal !== 'dongu' ? [...SON_SAHNE[hal], ...HATIRA_EK] : SON_SAHNE[hal]);
export const sonSuresi = (hal, tum) => sonSahnesi(hal, tum).reduce((t, q) => t + q.sn, 0) + 2;
export function sonSatiri(hal, tum, gecen) { let t = 0; for (const q of sonSahnesi(hal, tum)) { if (gecen < t + q.sn) return { ...q, gecen: gecen - t }; t += q.sn; } return null; }

export const BOLUM_METIN = {
  b1: { ad: 'İskele', ozet: 'On iki yıl sonra ilk karşılaşma. Fırtına yaklaşıyor.' }, b2: { ad: 'Batık Ev', ozet: 'Çocukluk eviniz suyun altında kalmış.' }, b3: { ad: 'Gölge Pazarı', ozet: 'Kasabanın pazarı bu gece başkalarına kurulmuş.' },
  b4: { ad: 'Kayık', ozet: 'İki kürek, tek kayık, büyük deniz.' }, b5: { ad: 'Son Fener', ozet: 'Kulenin tepesinde söndürülmüş bir lamba var.' },
};
export const bolumListesi = (kayit) => ['b1', 'b2', 'b3', 'b4', 'b5'].map((id, i) => ({ id, ...BOLUM_METIN[id], acik: i === 0 || i < (kayit?.enIleri || 1) }));
export const BASARIMLAR = [
  { id: 'bolum_b1', ad: 'Fenerin Kapısı', aciklama: 'İskele bölümünü bitirin.' }, { id: 'bolum_b2', ad: 'Kuru Yer Yok', aciklama: 'Batık Ev bölümünü bitirin.' }, { id: 'bolum_b3', ad: 'Pazar Dağıldı', aciklama: 'Gölge Pazarı bölümünü bitirin.' }, { id: 'bolum_b4', ad: 'İki Kürek', aciklama: 'Kayık bölümünü bitirin.' }, { id: 'bolum_b5', ad: 'Son Basamak', aciklama: 'Lamba odasına çıkın.' },
  { id: 'kardes_eli', ad: 'Kardeş Eli', aciklama: 'Yere düşen eşini kaldır.' }, { id: 'bag', ad: 'Üç Deyince', aciklama: 'Bağ\'ı birlikte patlatın.' }, { id: 'dort_el', ad: 'Şarkının Sonu', aciklama: 'Piyanoyu birlikte çalıp bitirin.' }, { id: 'tek_yurek', ad: 'Tek Yürek', aciklama: 'Art arda 25 kez aynı anda kürek çekin.' },
  { id: 'samandiralar', ad: 'Işıklı Yol', aciklama: 'Bütün şamandıraları yakın.' }, { id: 'dalga_ustasi', ad: 'Burundan Karşıla', aciklama: 'Dört dev dalgayı da hasarsız aşın.' }, { id: 'ayakta', ad: 'Hiç Düşmedik', aciklama: 'Gölge Pazarı\'nı kimse yere düşmeden bitirin.' },
  { id: 'butun_camlar', ad: 'Deniz Camı Kavanozu', aciklama: 'Otuz deniz camının hepsini toplayın.' }, { id: 'on_hatira', ad: 'Bütün Hikâye', aciklama: 'On hatıranın hepsini bulun.' },
  { id: 'son_safak', ad: 'Şafak', aciklama: 'Bir gece bitti.', gizli: true }, { id: 'son_dongu', ad: 'Fırtına', aciklama: 'Bir gece bitmedi.', gizli: true }, { id: 'son_isik', ad: 'Açıktaki Işık', aciklama: 'Biri kaldı, biri yaktı.', gizli: true }, { id: 'uc_son', ad: 'Üç Sabah', aciklama: 'Üç sonu da görün.', gizli: true },
];
// Hiç açıklanmayan ipuçları; görsel taraf uygular
export const IPUCLARI = ['kerem_golge_yok', 'kerem_ayak_izi_yok', 'kerem_su_sicratmaz', 'kerem_aynada_yok', 'kerem_su_yansimasi_yok', 'kerem_kuregi_sessiz', 'piyanoda_yalniz_ela_tusu_iner', 'kerem_nefes_buhari_yok', 'kerem_yagmur_damlasi_sekmez'];
