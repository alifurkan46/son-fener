# SON FENER: Beş Hikâye. Teknik ve tasarım sözleşmesi

İki kişilik, tamamen Türkçe, online, ücretsiz tarayıcı oyun paketi. Tek çıktı: `../OYNA.html` (her şey içine gömülü, `file://` ile çift tıklayınca açılır; PC, klavye+fare, oyun kolu).
Hedef makine: GTX 1650 Ti 4 GB, Ryzen 4800H, 1920x1080 144 Hz. "Yüksek" ayarda en az 60 kare/sn, uyarlamalı çözünürlük açık.
Kod dili: düz ES modülleri, isimler Türkçe (ASCII), yorumlar kısa ve Türkçe. TypeScript yok. Yeni npm paketi ekleme.
Oyuncuya görünen HER metin düzgün Türkçe (ğ ü ş ı ö ç İ). Büyük harfe çevirirken `toLocaleUpperCase('tr')`; CSS `text-transform` için `<html lang="tr">`.

## Dosya sahipliği (başkasının dosyasını değiştirme; eksik/hatalıysa raporunda yaz)
- `src/cekirdek/` ağ + fizik çekirdeği (hazır): agsim.js, oturum.js, tasima.js, geo.js, sabitler.js. ÖNCE OKU.
- `src/motor/` grafik motoru · `src/ses/` ses · `src/arayuz/`, `src/odul/`, `src/main.js` menü/HUD/ödül
- `src/oyunlar/<id>/` her oyunun kendi klasörü: `sim.js` (DOM/THREE YOK), `hikaye.js` (metinler), `gorsel.js`, `index.js`
- `test/botlar/<id>.mjs` Node'da iki bot oyuncu; `araclar/` derleme ve tarayıcı düzeneği

## Ağ modeli
`AgSim` sınıfından türet. Kendi oyuncun yerelde anında ilerler; dünya yalnız host'ta. Host değişikliği `degis/ekle/sil/degisOrtak`, anlık olay `yay`, misafir isteği `istek` -> `istekGeldi` (gelen veriyi doğrula: tür, aralık, mesafe, bekleme süresi).
Gecikme 80-150 ms olabilir: kendi eyleminin görüntü/sesi hemen başlasın (`yerelOlay`), sonuç host'tan gelsin. Aynı-anda işleri 500 ms pencereyle kabul et. Çok sayıda düşman/nesnede her karede tüm konumu gönderme: hedef < 25 KB/sn; konumları 2 haneye yuvarla, saniyede 10 kez yolla.
Misafir kopup dönünce `tam` durumla devam eder: `ortak`, `v`, `ekDurum()` her şeyi anlatmalı. Sahne görseli yalnız bu durumdan kurulabilmeli (olaylara bağımlı kalıcı görsel yapma).
Bölüm geçişi sim içinde olur (yeniden 'basla' gerekmez).

## Oyun modülü (`index.js`)
```js
export default {
  id, ad, tur, ozet, sure, renk:'#hex',         // hub kartı
  paketler: ['zindan','animasyon','k_Knight'],  // varlik/ dosya adları (uzantısız)
  bolumler(kayit) { return [{ id, ad, ozet, acik:true|false }] },  // hub'da seçilir -> sim.secenek.bolum
  basarimlar: [{ id, ad, aciklama, gizli? }],   // 8-12 adet
  Sim,
  async gorsel(bag) { return { girdi(dt) {return gir}, kare(dt) {}, kapat() {} } }
}
```
`bag = { motor, ui, ses, girdi, sim, oturum, profil, ayar }`. Ana döngü (main.js): `gir = g.girdi(dt)`; sabit adımla `sim.adim(DT, gir)`; `g.kare(dt)`; `motor.ciz(dt)`.
`sim.secenek = { bolum, kayit, kozmetik:[..,..] }`; `kayit` = host'un bu oyun için sakladığı düz JSON.
Sim'in yaydığı ortak olaylar (main dinler):
- `kaydet` {veri}: iki tarafta da localStorage'a yazılır.
- `basarim` {id, kim?:0|1}
- `odul` {tane, neden}: anında "fener ışığı" (ortak para) kazandırır.
- `bolumSonu` {bolum, istatistik:{sure, ...}, madalya:'altin'|'gumus'|'bronz', toplanan, toplam, son:true|false}
- `oyunSonu` {son:'ad', metin}: final ekranı, sonra hub.

## Motor API (`src/motor/index.js`)
```js
const motor = await motorKur(canvas, ayar)       // ayar.kalite: 'dusuk'|'orta'|'yuksek'|'ultra'
motor.THREE, .renderer, .kamera, .sahne          // sahne: etkin THREE.Scene
motor.yeniSahne()                                // eskisini tam boşaltır (dispose), yenisini verir
motor.ortam({ gok:{ust,ufuk,alt,yildiz:0..1,ay:{yon,renk,boy},gunes:{..},bulut:0..1}, hdr:'night|dawn|sunset|city|warehouse|sky', hdrGuc, sis:{renk,yogunluk}, gunes:{yon,renk,guc,golgeAlani}, dolgu:{ust,alt,guc}, yagmur:0..1, kar:0..1, toz:0..1, pozlama, parlama, golgeleme, ton:{doygunluk,kontrast,sicaklik,kose} })   // yeniden çağrılınca yumuşak geçer: ortam(opt, {sure})
motor.simsek()                                   // ekran+gökyüzü çakması (ışığa duyarlılık ayarına uyar)
motor.su({ y, boyut, renk, derinRenk, dalga, kopuk }) -> { mesh, y, yukseklik(x,z,t) }
motor.islakZemin(mesh|material)                  // yağmurlu yansıma
motor.varlik.yukle(adlar, ilerleme); .al(paket, ad) -> klon; .yigin(paket, ad, matrisler) -> InstancedMesh grubu; .olcu(paket, ad) -> [min,max]; .hdr(ad); .normal(ad)
motor.karakter(ad, { esya:['1H_Sword'], renk, olcek }) -> { kok, oynat(klip,{hiz,gecis}), birKez(klip,{hiz,sonra,ust:true}), esya([...]), vurul(), solgun(0..1), kemik(ad), guncelle(dt), kapat() }
    // klip adları varlik/liste.json -> animasyon. ust:true = yalnız üst gövde (koşarken saldırı)
motor.parcacik(tur, p, { yon, renk, adet, guc })  // 'kivilcim','duman','toz','isik','ates','su','kan'(koyu toz, gerçekçi kan yok),'patlama','konfeti','buz','iyilesme'
motor.surekli(tur, nesne|p, opt) -> { dur() }     // ateş, duman, ışık zerresi
motor.isik({ p, renk, guc, menzil, titrek, golge }) -> havuzlu nokta/spot ışık { p, guc, kapat() }
motor.iz(p, yon, tur)                             // decal: yanık, mermi izi, lastik
motor.sars(0..1); motor.vurusDur(sn); motor.fovVur(derece)
motor.ucuncuSahis({ mesafe, yukseklik, omuz }) / motor.birinciSahis() / motor.takipArac() / motor.ustten() -> { yaw, pitch, guncelle(dt, hedef, katilar), nisanNoktasi() }
motor.ekrana(p) -> { x, y, gorunur }              // HTML işaretçileri için
motor.ciz(dt); motor.istatistik() -> { fps, ms, cagri, ucgen, olcek }
```
## Arayüz API (`src/arayuz/index.js` -> `ui`)
```js
ui.hud(html) -> kök eleman (oyuna özel HUD; kapanınca silinir) ; ui.stil(css)
ui.altyazi(kim, metin, sn) ; ui.diyalog([{kim, metin, sn}]) -> Promise ; ui.gorev(baslik, alt) ; ui.bildirim(metin, tur) ; ui.ipucu(tus, metin|null)
ui.bant(ustMetin, altMetin)  // bölüm adı girişi ; ui.sinema(true|false) siyah bantlar
ui.secim(baslik, [{id, ad, alt}], { bekle:'Diğer oyuncu seçiyor' }) -> Promise<id>
ui.isaretci(id, { p, metin, tur, kenar:true }) | ui.isaretci(id, null)
ui.can(kim, oran, ad) ; ui.nisangah(tur|null) ; ui.vurdu() ; ui.hasar(yon) ; ui.karart(renk, sn) ; ui.pencere(html, { kapat }) -> { kok, kapat() }  // fare serbest kalır
```
Ağdan gelen her metin `textContent` ile yazılır.
## Girdi (`src/arayuz/girdi.js` -> `girdi`)
`girdi.tus(eylem)` basılı mı, `girdi.basildi(eylem)` bu karede mi, `girdi.eksen()` -> [x, ileri], `girdi.fare()` -> [dx, dy] (kare başına, hassasiyet uygulanmış), `girdi.imlec()`, `girdi.kilitle(true|false)`.
Eylemler: ileri geri sol sag zipla(Space) kos(Shift) egil(Ctrl/C) etkiles(E) yetenek1(Q) yetenek2(R) yetenek3(F) ates(sol tık) nisan(sağ tık) isaret(orta tık/G) envanter(Tab/I) duraklat(Esc) 1..5 sohbet(Enter) ifade(T). Oyun kolu eşlemesi dahil.
Ortak "İşaret" (G): baktığın yeri eşe gösterir; ui + main halleder (oyun `nisanNoktasi` verir).
## Ses API (`src/ses/index.js` -> `ses`)
`ses.cal(ad, { p, guc, perde, gecikme })` (plinkfx adları), `ses.dongu(ad, { p, guc }) -> { guc(x), perde(x), p(x), dur() }`, `ses.muzik(tema, { gerilim:0..1 })` + `ses.gerilim(x)`, `ses.dinleyici(p, yaw)`, `ses.ayar({ana,muzik,efekt})`.
Temalar: menu, fener_huzun, fener_firtina, fener_final, miras_radyo, zindan, zindan_patron, istasyon, istasyon_savas, bogaz, bogaz_kovalama, kazandin, veda. Tümü kodla üretilen müzik.

## Test
- Sim: `node test/botlar/<id>.mjs` -> `sahteCift(Sim)` ile iki bot HER bölümü/sonu baştan sona GERÇEK girdilerle oynar (durumu elle değiştirmek yok), 80 ms gecikmeyle, bölüm başına < 60 sn işlemci süresi. Host/misafir durumu uyuşuyor mu, yeniden bağlanma çalışıyor mu, takılma (soft-lock) var mı denetle. Rolleri ters çevirip de dene.
- Bölümler bağımsızsa ayrı süreçlerde paralel koştur.
- Tarayıcı: `node araclar/iki-oyuncu.mjs` (bkz. dosya başı). Aynı anda en çok 2 tarayıcı oturumu (araç kilitliyor); iş bitince tarayıcı açık kalmasın.
- Ekran görüntülerine GERÇEKTEN bak (Read ile) ve güzelleştir: boş, düz, karanlık, okunmayan sahne kabul değil.

## Tasarım kuralları (araştırmadan)
1. İki oyuncunun fiili farklı ve ikisi de eğlenceli; ana yoldaki hiçbir kapı tek başına geçilemez. Kimse boş beklemez.
2. Mekanik eskimeden değişir: öğret, geliştir, birleştir, doruk, sonra 45-90 sn sakinlik.
3. Başarısızlık en fazla ~45 sn kaybettirir. Yere düşeni eşi kaldırır; ikisi de düşerse son kayıt noktası.
4. Hikâye yürürken anlatılır; kilitli sahne en çok 20-25 sn ve atlanabilir (iki oyuncu da basınca).
5. Mikrofonsuz da oynanabilsin: G işareti, ifadeler, net semboller.
6. İlk 30 saniyede oyuncu eylemde. Duvar gibi metin yok. Her sistem küçük ilk örnekle öğretilir.
7. Karakterler temayı yüksek sesle açıklamaz; kısa, doğal Türkçe konuşur.
8. Her vuruş, toplama, zıplama: görüntü + ses + küçük kamera tepkisi. Titreme/çakma ayardan kısılabilir; saniyede 3'ten fazla parlak çakma yok.
9. Özgün ol: başka oyunların karakter, metin, sahnesi alınmaz.
10. Gerçek kişi/marka yok; kan ve vahşet yok (iskelet, robot, gölge düşmanlar).
