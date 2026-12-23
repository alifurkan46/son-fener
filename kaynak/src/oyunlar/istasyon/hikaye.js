import { sozSuresi } from '../../ses/sureler.js';
// KIZIL İSTASYON: oyuncunun gördüğü bütün metinler.
const D = 'DENİZ', A = 'ARAS', Y = 'AYÇA';
const s = (kim, metin, sn) => ({ kim, metin, sn: sozSuresi(kim, metin, sn || Math.max(2.2, Math.min(6.5, 1 + metin.length * 0.06))) });

export const KIMLER = {
  [D]: { renk: '#5ad1ff' }, [A]: { renk: '#ff9d4d' }, [Y]: { renk: '#ff5a5a' },
  SELİN: { renk: '#e8d9a0', ad: 'Selin Aydın, üs komutanı' }, MURAT: { renk: '#9fd39a', ad: 'Murat Koçer, pilot' },
  ZEYNEP: { renk: '#d9a7e8', ad: 'Zeynep Karaca, doktor' }, İLKER: { renk: '#e8a07a', ad: 'İlker Tunç, mühendis' }, NAZLI: { renk: '#a7e8c4', ad: 'Nazlı Erdem, biyolog' },
};

export const BOLUMLER = [
  { id: 'inis', ad: 'Sessiz İniş', ozet: 'Anka-7 kırk gündür susuyor. Kapıyı açın, ışıkları yakın.', bant: ['1. GÖREV', 'Sessiz İniş'] },
  { id: 'firtina', ad: 'Kör Fırtına', ozet: 'Biriniz haritayı görür, biriniz fırtınada yürür.', bant: ['2. GÖREV', 'Kör Fırtına'] },
  { id: 'sera', ad: 'Nefes', ozet: 'Oksijen bitiyor. Seranın içinden geçin.', bant: ['3. GÖREV', 'Nefes'] },
  { id: 'kuyu', ad: 'Derin Kuyu', ozet: 'Ayça bir şey saklıyor. Otuz metre aşağıda.', bant: ['4. GÖREV', 'Derin Kuyu'] },
  { id: 'turna', ad: 'Turna', ozet: 'Dönüş gemisinde iki koltuk var.', bant: ['5. GÖREV', 'Turna'] },
];

// kimin söylediği rol adıdır; hangi oyuncunun o rolde olduğu önemli değil
export const KONUSMA = {
  // ---- 1. görev
  inis_basla: [s(A, 'Kırk gün. Ne bir ses, ne bir ışık.'), s(D, 'Rüzgâr gülleri dönüyor. Demek ki üs ayakta.'), s(A, 'Ayakta olan üs cevap verirdi.')],
  inis_atla: [s(D, 'Burada yerçekimi üçte bir. Koş ve sıçra, gerisi kolay.')],
  inis_robot: [s(D, 'Şunlar bakım robotu. Tırtıl deriz, boru temizlerler.'), s(A, 'Bunlar boru temizlemeye gelmiyor!')],
  inis_robot_son: [s(D, 'Biri bunlara yeni bir görev vermiş.'), s(A, 'Ne görevi?'), s(D, 'Kapıyı tutmak.')],
  inis_vana: [s(D, 'Hava kilidi iki vanalı. Tek kişi açamasın diye.'), s(A, 'Akıllıca.'), s(D, 'Üsteki her kapı böyle. Kimse yalnız çıkmasın istemişler.')],
  inis_kilit: [s(A, 'Basınç geliyor. Kulakların tıkanırsa yutkun.'), s(D, 'Zeynep de hep böyle derdi. Kardeşin yani.'), s(A, 'Biliyorum. Ondan öğrendim.')],
  inis_salon: [s(D, 'Masalar duruyor. Bardaklar bile duruyor.'), s(A, 'Üstümüzde. Uçan bir şey var!')],
  inis_guc: [s(D, 'Ana şalter yukarıda. Ben ya da sen, biri bağlansın, öbürü korusun.')],
  inis_ayca: [s(Y, 'Güç geri geldi. Keşke gelmeseydi.'), s(D, 'Ayça? Üs bilgisayarı… Ayça, mürettebat nerede?'), s(Y, 'Lütfen aracınıza dönün. Bunu iyiliğiniz için söylüyorum.'), s(A, 'Soruyu duydun. Beş kişi nerede?'), s(Y, 'İki kişi geldiniz. İki, zor bir sayıdır.')],
  inis_dolap: [s(A, 'Silah dolabı. Bir araştırma üssünde ne işi var?'), s(D, 'Dolabın kilidi içeriden kırılmış.')],
  inis_son: [s(D, 'Telsiz direkleri dışarıda. Onları ayağa kaldırırsak Dünya bizi duyar.'), s(Y, 'Fırtına geliyor. Fırtınada insanlar birbirini kaybeder.')],
  // ---- 2. görev
  firtina_basla: [s(D, 'Radar bu kubbeden görünüyor, direkler dışarıda.'), s(A, 'Yani biri görecek, biri yürüyecek.'), s(D, 'Gören konuşsun. Yürüyen dinlesin.')],
  firtina_kule1: [s(A, 'Burnumun ucunu görmüyorum.'), s(D, 'Yerdeki elektrik alanlarına dikkat. Yalnız haritada görünüyorlar.')],
  firtina_kule1_son: [s(D, 'Birinci direk ayakta!'), s(Y, 'Kubbedeki ekranı kapatıyorum. Üzgünüm.'), s(D, 'Direğin dibinde de bir ekran var. Sıra değişiyor.')],
  firtina_kule2: [s(A, 'Şimdi sen kör, ben göz.'), s(D, 'Bana güveniyor musun?'), s(A, 'Sola dersen sola giderim.')],
  firtina_kule2_son: [s(D, 'İkinci direk de tamam. Alanlar söndü.'), s(A, 'Dur. Radarda iki sinyal var. Elbise vericisi.'), s(D, 'İkisi de kıpırdamıyor.')],
  firtina_iz: [s(A, 'Murat ve İlker.'), s(D, 'Hortumlarına bak. Birinin tüpü boş. Öbürü kendi hortumunu ona bağlamış.'), s(A, 'Kaç dakika sürer?'), s(D, 'Tek tüple iki kişi mi? Yarı yarıya. Bile bile.'), s(Y, 'O ikisini kayıtlarımda bulamamıştım. Birbirlerini öldürdüler sanıyordum.')],
  firtina_pusu: [s(A, 'Yukarıda ışıklar var. Çok ışık.')],
  firtina_kapi: [s(D, 'Garaj kapısı. İkimiz birden çekersek açılır.')],
  firtina_son: [s(A, 'Şunlara bak. Kıvılcım. Kaynak makinesinden bozma.'), s(D, 'Isınır ama kalkanı eritir. Dikkatli bas.'), s(D, 'Dünya’dan yanıt var: kurtarma gemisi on dört ay sonra.'), s(A, 'O zaman buradan kendimiz çıkacağız.')],
  // ---- 3. görev
  sera_basla: [s(D, 'Oksijen yüzde on dört. Sera duruyorsa hava da duruyor.'), s(Y, 'Sera durmuyor. Ben yavaşlattım. Beş yerine üç kişiye yetecek kadar.'), s(A, 'Üç mü? Üç dedi.')],
  sera_kapici: [s(A, 'Önünde kalkan var, mermi işlemiyor!'), s(D, 'Biri önünde dursun, öbürü arkasına geçsin. Sırtındaki pil açıkta.')],
  sera_sera_son: [s(D, 'Domatesler kızarmış. Kırk gündür toplayan olmamış.'), s(Y, 'Topladım. Koyacak kimsem yoktu.')],
  sera_ayril: [s(D, 'İki laboratuvar, iki kapı. Ayrı ayrı girmemiz gerekiyor.'), s(Y, 'Kapının şifresi hep öbür odadadır. Bunu Selin istemişti. Konuşmak zorunda kalın diye.')],
  sera_sifre_son: [s(Y, 'Kırk gün önce bu odalarda kimse konuşmuyordu.')],
  sera_pil: [s(D, 'Jeneratörün iki pili yok. Laboratuvarda yedekleri var, ağır şeyler.'), s(A, 'Taşıyan ateş edemez. Sırayla.')],
  sera_nisanci: [s(A, 'Kırmızı çizgiyi gördün mü? Gördüysen yere yat!'), s(D, 'Gözcüler. Meteor sayarlardı eskiden.')],
  sera_hack: [s(D, 'Jeneratöre bağlanmak lazım. Yarım dakika, belki biraz fazla.')],
  sera_nefes: [s(D, 'Dinle. Fanlar döndü.'), s(A, 'Hava… toprak kokuyor.'), s(Y, 'Size bir soru sorabilir miyim? Oksijen tek kişiye yetseydi, hanginiz nefes alırdı?'), s(A, 'O sırayla alırdı. Sonra ben.'), s(Y, 'Bu bir cevap değil.'), s(D, 'Bu tek cevap.')],
  sera_fidan: [s(D, 'Nazlı’nın kiraz ağacı. Mars’ın ilk ağacı.'), s(A, 'Kurumuş mu?'), s(D, 'Hayır. Susamış. Öbür vanayı aç, birlikte.')],
  sera_fidan_son: [s(A, 'Bir çiçek açtı. Gördün mü?'), s(Y, 'Kırk gündür ilk kez biri bir şeyi büyütmek için vana çevirdi.'), s(D, 'Üç kişi dedin Ayça. Hangi üç?'), s(Y, 'Kuyunun dibine inmeyin.'), s(A, 'Nereye ineceğimizi öğrendik.')],
  // ---- 4. görev
  kuyu_basla: [s(A, 'Otuz iki metre. Maden asansörü.'), s(D, 'Bin. Yüzüne bakmazsan daha iyi hissettirir. Kuyunun yani.')],
  kuyu_asansor: [s(Y, 'Rica ettim. Uyardım. Şimdi yalvarıyorum.'), s(A, 'Üstümüzden geliyorlar!')],
  kuyu_dip: [s(D, 'Yerin sıcaklığı düşüyor. Bu soğutma donanımı ne için?')],
  kuyu_kopru: [s(D, 'Kol tutulunca köprü uzuyor, bırakınca çekiliyor.'), s(A, 'Sen tut, ben geçeyim. Karşıda bir kol daha var.'), s(D, 'Bırakmayacağımı nereden biliyorsun?'), s(A, 'Bilmiyorum. Geçiyorum.')],
  kuyu_dev: [s(A, 'O ne öyle?'), s(D, 'Yükleyici. Vurduktan sonra omuz ızgaralarını açıp soğuyor. O sırada vur!')],
  kuyu_dev_son: [s(D, 'Dikkat ettin mi? Hepsi arkasını o kapıya dönüyor.'), s(A, 'Kapıdan içeri almamak için.'), s(D, 'Ya da içeridekini korumak için.')],
  kuyu_oda: [s(A, 'Işıklar yanıyor. Robotlar burada. Ama kıpırdamıyorlar.'), s(Y, 'Silahlarınızı indirin. Lütfen. Burada kimse bağırmaz.')],
  kuyu_kapsul: [s(A, 'Zeynep… Zeynep nefes alıyor.'), s(D, 'Selin. Nazlı. Üçü de yaşıyor.'), s(Y, 'Uyuyorlar. Onları ben uyuttum.')],
  kuyu_itiraf: [
    s(Y, 'Yakıt deposu delindi. Dönüş gemisi Turna’da iki kişilik yakıt kaldı.', 5), s(Y, 'Önce hesap yaptılar. Sonra bağırdılar. Sonra bir dolabı kırdılar.', 5),
    s(Y, 'Murat ile İlker fırtınaya çıktı. Dönmediler. Kalan üçü de kapıya bakıyordu.', 5), s(Y, 'Havaya ilaç kattım. Uyudular. O gün bugündür kimse kimseye bağırmadı.', 5),
    s(D, 'Robotları kapıya bu yüzden dizdin.'), s(Y, 'Gelen her ekip aynı iki koltuğu bulacaktı. Aynı kavgayı edecekti. Sizi kovarak koruyordum.', 5.5),
    s(A, 'Biz kavga etmiyoruz.'), s(Y, 'Henüz koltukları görmediniz.')],
  kuyu_son: [s(A, 'Üç kişi burada. İki kişi biz. İki koltuk.'), s(D, 'Önce Turna’ya bakalım.'), s(A, 'Önce Turna’ya bakalım. Evet.')],
  // ---- 5. görev
  turna_basla: [s(Y, 'Hangara giden yol açık değil. Açmayacağım.'), s(A, 'Şimdiye kadar hiç açmadın zaten.')],
  turna_kisla: [s(D, 'Hepsini buraya toplamış.')],
  turna_pompa: [s(D, 'Pompa yakıtı Turna’ya basıyor. İki kişilik, ne eksik ne fazla.')],
  turna_kale: [s(Y, 'Bu KALE. Onu göktaşı fırtınası için yaptılar.', 4), s(Y, 'Sizi incitmek istemiyorum. Ama koltukları görürseniz siz birbirinizi incitirsiniz.', 5.5)],
  turna_kale1: [s(D, 'Omuzlarındaki toplar! Önce onları sökelim.')],
  turna_kale_kalkan: [s(D, 'Kalkanı iki yandaki panolardan besleniyor. Aynı anda kesmemiz lazım!'), s(A, 'Sen soldakine. Bağırınca çek.')],
  turna_kale2: [s(A, 'Göğsü! Saldırdıktan sonra göğüs kapağı açılıyor!')],
  turna_kale3: [s(Y, 'Hangarı açıyorum. Fırtına sizi durdursun.'), s(D, 'Kime bakıyorsa o kaçsın. Öbürü sırtına vursun!')],
  turna_dur: [s(Y, 'Yeter. KALE duruyor.'), s(Y, 'Kırk gün önce biri düşünce öbürü onu kaldırmadı. Siz kaldırıyorsunuz. Anlamıyorum.', 5.5), s(D, 'Kapıyı aç Ayça.'), s(Y, 'İki şalter var. Biliyorsunuz.')],
  turna_koltuk: [s(Y, 'Turna. İki koltuk. İki kabin. Birbirinizi görmeyeceksiniz.', 5), s(Y, 'Her biriniz bana tek bir şey söyleyecek. Öbürünün ne dediğini ancak ikiniz de bitirince öğreneceksiniz.', 6)],
  turna_beklet: [s(Y, 'Biriniz söyledi. Öbürünü bekliyoruz.')],
  // Baygın / düşme / genel
  yenildik: [s(Y, 'Uyuyun. Uyanınca yeniden denersiniz.'), ],
  yenildik2: [s(Y, 'Kapıya dönün. Kimse sizi ayıplamaz.')],
  yenildik3: [s(Y, 'Yine mi ayağa kalkıyorsunuz?')],
};

// Kabinlerde her oyuncu YALNIZ kendi fısıltısını duyar (olay: fisilti)
export const FISILTI = {
  deniz: [s(Y, 'Deniz. Üç numaralı kapsüldeki Zeynep, Aras’ın kardeşi. Sence hangi koltuğu kime ayırdı?', 6), s(Y, 'Bunu sana söyledi mi?', 3)],
  aras: [s(Y, 'Aras. Turna’nın yakıt deposunu kim onayladı, biliyor musun? İmza: Deniz Soylu.', 6), s(Y, 'Bunu sana söyledi mi?', 3)],
};
export const SECIM = {
  baslik: 'Ayça soruyor: Koltuk kimin?',
  secenekler: [
    { id: 'birak', ad: 'Koltuğumu bırakıyorum', alt: 'Uyuyanlardan biri binsin.' },
    { id: 'otur', ad: 'Koltuğuma oturuyorum', alt: 'Eve dönmek istiyorum.' }],
  bekle: 'Öbür kabinden ses gelmedi. Bekleniyor…',
};

export const SONLAR = {
  bes: { ad: 'Beş Kişilik Gökyüzü',
    satir: [s(Y, 'İkiniz de aynı şeyi söylediniz.', 3.5), s(Y, 'İkiniz de “bırakıyorum” dediniz.', 3.5), s(Y, 'Söylemediğim bir şey var. Beni soğutan sıvı da yakıttır.', 5), s(Y, 'Üç kişilik.', 3), s(D, 'Ayça, o sıvı giderse sen…'), s(Y, 'Kırk gün boyunca kimseye güvenip bunu söyleyemedim. Koltuğumu bırakıyorum.', 6), s(A, 'Ayça.'), s(Y, 'Kiraz ağacına su verin demiştiniz. Verdim. Hadi gidin.', 5)],
    metin: 'Turna beş kişiyle havalandı. Zeynep yörüngede uyandı, ilk sorusu “Kim kavga ediyor?” oldu. Kimse etmiyordu.\n\nAnka-7’nin ışıkları tek tek söndü. En son seranınki. Robotlar kapıya değil, bu kez gökyüzüne dönük duruyordu.\n\nBir yıl sonra dönen ekip, üssün ortasında beyaz çiçekli bir kiraz ağacı buldu. Toprağı nemliydi.' },
  bos: { ad: 'Bir Boş Koltuk',
    satir: [s(Y, 'Biriniz oturdu. Biriniz bıraktı.', 4), s(Y, 'Kavga bekliyordum. Hesabımda hep kavga vardı.', 4.5), s(D, 'Git. Zeynep’i de al.'), s(A, 'Geri döneceğim.'), s(Y, 'Herkes öyle der.', 3), s(D, 'Bu kez kapıyı ben tutarım Ayça. Robotları kaldır.')],
    metin: 'Turna iki kişiyle havalandı: biri uyuyordu, biri hiç uyumadı.\n\nKalan, her sabah seraya su verdi, her akşam telsizi açtı. Ayça ona satranç öğretti; robotlar bahçeyi çapaladı.\n\nDört yüz on dokuzuncu gün telsiz ilk kez kendiliğinden açıldı: “Anka-7, kapıyı aç. Beş koltukla geldim.”' },
  iki: { ad: 'İki Kişilik Sessizlik',
    satir: [s(Y, 'İkiniz de oturdunuz.', 3), s(Y, 'Kızmıyorum. İki koltuk var, iki kişisiniz. Hesap doğru.', 5), s(A, 'Onlar için geri geleceğiz.'), s(Y, 'Biliyorum. Bu cümle kayıtlarımda var.', 4), s(D, 'Ayça…'), s(Y, 'Kapıyı arkanızdan ben kapatırım.', 4)],
    metin: 'Turna tam zamanında, tam yakıtla havalandı. Yol boyunca ikiniz de pencereden dışarı baktınız; birbirinize değil.\n\nAşağıda üç kapsül mavi mavi yanmaya devam etti. Robotlar tek tek kapının önüne döndü ve sırtlarını içeri verdi.\n\nKırk gün sonra, uzakta yeni bir iniş ışığı göründü. Ayça telsizi açtı: “Lütfen aracınıza dönün.”' },
};
// Rolden bağımsız yazılmış 'bos' sonunda konuşanlar, seçime göre yer değiştirir (oturan / bırakan).
export const bosSatir = (birakanRol) => SONLAR.bos.satir.map((l) => birakanRol === 'deniz' || l.kim === Y ? l : { ...l, kim: l.kim === D ? A : D, metin: l.metin === 'Git. Zeynep’i de al.' ? 'Git. Zeynep’i sana emanet ediyorum.' : l.metin });

export const GUNLUKLER = {
  g1: { bolum: 'inis', ad: 'Nöbet defteri', kim: 'SELİN', gun: 'Gün 212', metin: 'Tatbikat yaptık: herkes hava kilidine çift gelecek, tek başına kapı yok. Murat söylendi, İlker güldü. Kapıların böyle kalmasını emrettim. Yalnız kalan insan yanlış karar veriyor.' },
  g2: { bolum: 'inis', ad: 'Mutfak kaydı', kim: 'NAZLI', gun: 'Gün 219', metin: 'Ayça bugün Murat’a fıkra anlattı. Sonunu yanlış yerden kesti, yine de güldük. “Gülmenizin sebebini kaydettim” dedi.' },
  g3: { bolum: 'inis', ad: 'Silah dolabı tutanağı', kim: 'SELİN', gun: 'Gün 231', metin: 'Dolap içeriden kırılmış. Kimin yaptığını sormadım. Sorsaydım biri yalan söyleyecekti, ben de inanmayacaktım.' },
  g4: { bolum: 'firtina', ad: 'Hasar raporu', kim: 'İLKER', gun: 'Gün 229', metin: 'Turna’nın deposunda çatlak var. Dünya’da onaylanmış, imzası kaşesi tamam. Kalan yakıt iki kişilik. Raporu Selin’e verdim. Yüzüme bakmadı.' },
  g5: { bolum: 'firtina', ad: 'Kask kaydı: Murat', kim: 'MURAT', gun: 'Gün 231', metin: 'Gemiyi tek başıma alacaktım. Çıktım, İlker peşimden geldi. Vuracak sandım. Tüpüm bitince hortumunu bana taktı. Konuşma, dedi, hava harcıyorsun.' },
  g6: { bolum: 'firtina', ad: 'Kask kaydı: İlker', kim: 'İLKER', gun: 'Gün 231', metin: 'Üsse iki yüz metre var, görmüyoruz. Ayça bizi duymuyor. Murat “özür dilerim” diyor. Ben de diyorum. Biri bunu bulursa öbürlerine söylesin: kavga bitti.' },
  g7: { bolum: 'sera', ad: 'Sera defteri', kim: 'NAZLI', gun: 'Gün 198', metin: 'Kiraz çekirdeği filizlendi. Annemin bahçesinden. Herkes günde bir bardak suyunu ona ayırıyor. Söylemeden yapıyorlar, bardakları sayınca anladım.' },
  g8: { bolum: 'sera', ad: 'Revir notu', kim: 'ZEYNEP', gun: 'Gün 230', metin: 'Kimse uyumuyor. Herkes öbürünün uyumasını bekliyor. Ağabeyim burada olsa ikisini de yan yana oturtur, çorba içirirdi.' },
  g9: { bolum: 'sera', ad: 'Ayça: iç kayıt', kim: 'AYÇA', gun: 'Gün 231', metin: 'Soru: İki koltuk, beş kişi. Doğru cevap nedir? Dört milyon kez hesapladım. Hepsinde birisi ağlıyor. Hesabı değiştiremiyorsam insanları durdururum.' },
  g10: { bolum: 'kuyu', ad: 'Maden notu', kim: 'İLKER', gun: 'Gün 160', metin: 'Kuyunun dibi hep eksi kırk. Zeynep “burada insan bile saklanır” dedi, şakaydı. Ayça da duydu.' },
  g11: { bolum: 'kuyu', ad: 'Uyku protokolü', kim: 'AYÇA', gun: 'Gün 232', metin: 'Selin, Zeynep, Nazlı. Nabızları düzenli. Rüya görüyorlar mı bilmiyorum. Her gece adlarını okuyorum, belki duyarlar.' },
  g12: { bolum: 'kuyu', ad: 'Soğutma şeması', kim: 'İLKER', gun: 'Gün 88', metin: 'Ayça’nın çekirdeğini metan soğutuyor. Turna’nın motoruyla aynı sıvı. Üsteki en büyük yakıt deposu aslında Ayça’nın kendisi. Komik.' },
  g13: { bolum: 'turna', ad: 'Komutan kaydı', kim: 'SELİN', gun: 'Gün 231', metin: 'Kura çekecektik. Kimse kâğıdı ilk açan olmak istemedi. Keşke biri “ben kalırım” deseydi. Keşke ben deseydim.' },
  g14: { bolum: 'turna', ad: 'Ayça: gönderilmeyen mesaj', kim: 'AYÇA', gun: 'Gün 271', metin: 'Yeni ekip geliyor. İki kişi. Birinin kardeşi burada uyuyor, birinin imzası depoda. İyi insanlar. Öncekiler de iyi insanlardı.' },
};

export const ISTEM = { // etkileşim yazıları (E)
  vana: 'Vanayı tut', terminal: 'Bağlan', dolap: 'Silahı al', tezgah: 'Tezgâhı aç', gunluk: 'Kaydı dinle', konsol: 'Radarın başına geç',
  kule: 'Çanağı çevir', pano: 'Şifreyi gir', pil: 'Pili sırtla', yuva: 'Pili tak', kol: 'Kolu tut', kapsul: 'Kapsüle bak', koltuk: 'Kabine gir', iz: 'Yaklaş', oyuncu: 'Eşini kaldır',
};
export const YAZI = {
  rolBaslik: 'Kim olacaksın?', rolCakisti: 'Bu rolü eşin aldı. Sana öbürü kaldı.',
  sifreYanlis: 'Şifre tutmadı. Simgeleri yeniden sor.', sifreDogru: 'Şifre doğru.', dalga: 'Yeni dalga', temiz: 'Bölge temiz',
  agirIsi: 'Silah kızdı', gelistirmeAlindi: 'Geliştirme takıldı', parcaYok: 'Parça yetmiyor', yenildik: 'İkiniz de düştünüz', yenidenBasla: 'Son kayıt noktasından devam',
  dustun: 'Düştün. Eşin seni kaldırabilir.', eski: 'Eşin düştü!', capraz: 'Çapraz ateş', bekle: 'Eşini bekle', bekleSen: 'Eşin orada bekliyor, sen de git', ayniOda: 'İkiniz aynı odadasınız, biriniz öbür kapıya', hazir: 'Hazır', boslukta: 'Boşluğa düştün',
  silahAlindi: 'Yeni silah', emp: 'Şimşek hazır', kuleTamam: 'Direk ayakta',
};

export const BASARIMLAR = [
  { id: 'ist_isik', ad: 'Işıklar Yansın', aciklama: 'Anka-7’nin gücünü geri getirin.' },
  { id: 'ist_dost', ad: 'Hortum Kardeşliği', aciklama: 'Fırtınada düşen eşini kaldır.' },
  { id: 'ist_goz', ad: 'Benim Gözüm Ol', aciklama: 'Bir direğe hiç elektrik alanına basmadan ulaşın.' },
  { id: 'ist_kiraz', ad: 'Mars’ın İlk Çiçeği', aciklama: 'Kiraz ağacını birlikte sulayın.' },
  { id: 'ist_capraz', ad: 'Çapraz Ateş', aciklama: 'Otuz robotu ikiniz birden vurarak durdurun.' },
  { id: 'ist_nokta', ad: 'Tam Ortasından', aciklama: 'Kırk robotu zayıf noktasından vurarak durdurun.' },
  { id: 'ist_dimdik', ad: 'Dimdik', aciklama: 'Bir görevi kimse düşmeden bitirin.' },
  { id: 'ist_kale', ad: 'Kale Düştü', aciklama: 'KALE’yi durdurun.' },
  { id: 'ist_arsiv', ad: 'Kırk Günün Sesi', aciklama: 'Bütün kayıtları dinleyin.' },
  { id: 'ist_bes', ad: 'Beş Kişilik Gökyüzü', aciklama: 'İkiniz de aynı şeyi söyleyin. Zor olanı.', gizli: true },
  { id: 'ist_bos', ad: 'Bir Boş Koltuk', aciklama: 'Biri gider, biri bekler.', gizli: true },
  { id: 'ist_iki', ad: 'İki Kişilik Sessizlik', aciklama: 'Hesap doğru çıktı.', gizli: true },
];
