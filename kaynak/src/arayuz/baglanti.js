// Bağlantı yöneticisi: internet (PeerTasima), aynı ağ (WsTasima), yerel deneme (YerelTasima).
// Tüm hataları oyuncunun anlayacağı Türkçe cümleye çevirir ve sıradaki adımı söyler. Sesli konuşma da burada.
import { PeerTasima, WsTasima, YerelTasima, kodUret, kodDuzelt } from '../cekirdek/tasima.js';
export { kodUret, kodDuzelt };
const HATIRLA = 'sf-oda';
export const WEB = 'https://alifurkan46.github.io/son-fener/'; // oyunun herkese açık adresi: dosyadan açan da arkadaşını buraya çağırabilir

const HATA = {
  'peer-unavailable': ['Bu kodla açık bir oda bulunamadı', 'Odayı kuran oyunu kapattıysa ya da yeniden açtıysa eski kod çalışmaz: ondan yeni davet iste. Kodu elle yazdıysan harf harf karşılaştır.'],
  dolu: ['Bu oda dolu', 'Odada zaten iki kişi var. Arkadaşından yeni bir oda kurmasını iste.'],
  surum: ['Oyun dosyalarınız farklı sürümde', 'Biriniz OYNA.html dosyasının güncel hâlini ötekine yeniden göndersin; ikiniz de o dosyayı açın.'],
  network: ['İnternete ulaşılamıyor', 'Wi-Fi ya da kablo bağlantını kontrol et. İnternet gelince “Yeniden dene”ye bas.'],
  baglanamadi: ['İki bilgisayar birbirine ulaşamadı', 'Okul, iş yeri ya da yurt ağları bunu engelleyebilir. Biriniz telefonunun internetini paylaşıp yeniden denesin. Aynı evdeyseniz “Aynı ağ” seçeneğini kullanın.'],
  cevapyok: ['Odadan cevap gelmedi', 'Kodu arkadaşınla harf harf karşılaştır; “Oda kur” ekranı onda açık kalmalı. Kod doğruysa ağlardan biri doğrudan bağlantıya izin vermiyor olabilir: birinizin telefonundan internet paylaşıp yeniden deneyin.'],
  zaman: ['Bağlantı geri gelmedi', 'Uzun süre denedik ama arkadaşına ulaşamadık. Fenere dönüp aynı odayı yeniden kurabilirsiniz; oyun ilerlemeniz kayıtlı.'],
  'browser-incompatible': ['Bu tarayıcı desteklenmiyor', 'OYNA.html dosyasını güncel Google Chrome ya da Microsoft Edge ile aç.'],
  aynag: ['Aynı ağ sunucusuna ulaşılamadı', 'Sunucu penceresi açık mı? Oyunu o pencerede yazan adresten aç, sonra yeniden dene.'],
  diger: ['Bağlantı kurulamadı', 'Birkaç saniye bekleyip yeniden dene. Sürerse ikiniz de sayfayı yenileyin.'],
};
for (const [a, b] of [['server-error', 'network'], ['socket-error', 'network'], ['socket-closed', 'network'], ['ssl-unavailable', 'browser-incompatible'], ['webrtc', 'baglanamadi']]) HATA[a] = HATA[b];
export const hataMetni = (tur, yol) => { const [baslik, metin] = (yol === 'ag' && (tur === 'zaman' || tur === 'network') && HATA.aynag) || HATA[tur] || HATA.diger; return { tur, baslik, metin }; };

export class Baglanti {
  // olay(ad, veri): 'hata' {baslik,metin,tur}, 'yavas' {metin}, 'hazir', 'kod', 'ses'
  constructor(oturum, olay) {
    this.o = oturum; this.olay = olay; this.yol = 'internet'; this.kod = ''; this.host = false; this.agVar = false; this.tasima = null;
    this.konus = { acik: false, es: false, durum: 'kapali', dinle: false }; this._deneme = this._dolu = 0;
    oturum.on('hata', (h) => this._hata(h)); oturum.on('durum', (d) => this._durum(d)); oturum.on('lobi', (v) => { if (v?.tur === 'ses') { this.konus.es = !!v.acik; this._konusBak(true); } });
  }
  // Sayfa sunucu.mjs'ten açıldıysa aynı ağ yolunu sun. Var olmayan odaya katılmayı denemek yan etkisizdir.
  agYokla() {
    if (!/^https?:$/.test(location.protocol)) return Promise.resolve(false);
    return new Promise((r) => { let w; const son = (v) => { clearTimeout(z); this.agVar = v; try { w?.close(); } catch { /* */ } r(v); }; const z = setTimeout(() => son(false), 2500); try { w = new WebSocket(`${this._adres()}/ag?oda=YOKLAMA&host=0`); w.onmessage = (e) => son(String(e.data).startsWith('!')); w.onerror = () => son(false); } catch { son(false); } });
  }
  _adres() { return location.origin.replace(/^http/, 'ws'); }
  kur(kod = kodUret(), yol = this.yol) { this._dolu = 0; this._ac(true, kod, yol); }
  katil(kod, yol = this.yol) { this._dolu = 0; this._bulSon = Date.now() + 30000; this._ac(false, kodDuzelt(kod), yol); }
  _ac(host, kod, yol) {
    this._birak(); this.host = host; this.kod = kod; this.yol = yol; this.hazir = false; this.olay('kod', kod);
    const S = yol === 'ag' ? WsTasima : yol === 'yerel' ? YerelTasima : PeerTasima; let t;
    try { t = yol === 'ag' ? new S(host, kod, this._adres()) : new S(host, kod); } catch { this.olay('hata', hataMetni('browser-incompatible')); return; }
    this.tasima = t; t.onhazir = () => { if (this.tasima !== t) return; this.hazir = true; this._deneme = 0; clearTimeout(this._yz); this.olay('hazir'); };
    t.onarama = (a) => this._arama(a);
    this.o.bagla(t, host, kod); this._hatirla();
    this._yz = setTimeout(() => { if (this.tasima === t && !this.hazir) this.olay('yavas', { metin: navigator.onLine === false ? 'İnternet bağlantın yok gibi görünüyor. Bağlantı gelince kendiliğinden devam edeceğiz.' : 'Buluşma noktasına ulaşmak uzun sürüyor. Denemeye devam ediyoruz…' }); }, 7000);
    this._yz2 = setTimeout(() => { if (this.tasima === t && !this.hazir) this._hata({ tur: 'network' }); }, 32000);
    // Buluşma noktasına varıldı ama odadan ses yok: misafir sonsuza dek beklemesin. (Kuran taraf istediği kadar bekleyebilir.)
    clearTimeout(this._yz3); if (!host) this._yz3 = setTimeout(() => { if (this.tasima === t && this.o.durum === 'baglaniyor') this._hata({ tur: this._geri ? 'zaman' : 'cevapyok' }); }, this._geri ? 90000 : 45000);
  }
  _hata(h) {
    const tur = h?.tur; if (!this.tasima) return;
    // Oda kodu hâlâ eski sekmede görünüyorsa: geri dönüşte aynı kodu birkaç kez dene, yeni odada yeni kod üret.
    if (tur === 'unavailable-id' && this.o.durum !== 'bagli') { if (this._deneme++ < (this._geri ? 30 : 12)) { const k = this._geri ? this.kod : kodUret(); clearTimeout(this._gz); this._gz = setTimeout(() => this._ac(true, k, this.yol), this._geri ? 2500 : 100); return; } }
    // Sekmesini kapatıp hemen dönen oyuncunun eski yeri birkaç saniye dolu görünür: biraz bekleyip yeniden dene.
    if (tur === 'dolu' && !this.host && this.o.durum === 'baglaniyor' && this._dolu < 6) { this._dolu++; clearTimeout(this._gz); this._gz = setTimeout(() => this._ac(false, this.kod, this.yol), 2500); this.olay('yavas', { metin: 'Oda şu an dolu görünüyor. Birkaç saniye sonra yeniden bakıyoruz…' }); return; }
    // Kuranın hattı bir anlığına düşmüş ya da oda henüz açılmamış olabilir: hemen pes etme, biraz ara.
    if (tur === 'peer-unavailable' && !this._geri && !this.host && this.o.durum === 'baglaniyor' && Date.now() < (this._bulSon || 0)) { clearTimeout(this._gz); this._gz = setTimeout(() => this._ac(false, this.kod, this.yol), 2000); this.olay('yavas', { metin: `${this.kod} kodlu oda henüz görünmüyor, aramaya devam ediyoruz. Arkadaşının oyunu açık olmalı…` }); return; }
    // İkisi de sayfayı yenilediyse misafir kurandan önce dönebilir: oda yeniden açılana dek bekle.
    if (tur === 'peer-unavailable' && this._geri && !this.host && this.o.durum === 'baglaniyor' && Date.now() < this._geriSon) { clearTimeout(this._gz); this._gz = setTimeout(() => this._ac(false, this.kod, this.yol), 2000); this.olay('yavas', { metin: 'Arkadaşın henüz odaya dönmedi. O dönünce kendiliğinden bağlanacaksınız…' }); return; }
    if (this.o.durum === 'koptu' && tur !== 'zaman' && tur !== 'surum') { if (tur === 'dolu' && this.yol === 'internet') { /* yerimize başkası girmiş */ } else return; } // geri dönüş denemeleri sürüyor
    if (this.o.durum === 'bagli' && tur !== 'surum') return;
    this.birak(); this.olay('hata', hataMetni(tur, this.yol));
  }
  _durum({ durum, neden }) {
    if (durum === 'bagli') { clearTimeout(this._yz3); clearTimeout(this._yz); clearTimeout(this._yz2); this._geri = false; if (neden === 'geri') this._aramaBitir(); if (this.konus.acik) this.o.gonder({ k: 'lobi', v: { tur: 'ses', acik: true } }); this._konusBak(); }
    else if (durum === 'koptu') { this.konus.es = false; this._aramaBitir(); this._konusBak(); } else if (neden === 'ayrildi') { this.konus.es = false; this._aramaBitir(); this._konusBak(); }
  }
  _hatirla() { try { if (this.kod && this.yol !== 'yerel') sessionStorage.setItem(HATIRLA, JSON.stringify({ kod: this.kod, host: this.host, yol: this.yol, an: Date.now() })); } catch { /* */ } }
  hatirlanan() { try { const h = JSON.parse(sessionStorage.getItem(HATIRLA)); return h?.kod && Date.now() - h.an < 45 * 60e3 ? h : null; } catch { return null; } }
  unut() { try { sessionStorage.removeItem(HATIRLA); } catch { /* */ } }
  geriDon(h) { this._geri = true; this._geriSon = Date.now() + 120e3; this._deneme = 0; if (h.host) this.kur(h.kod, h.yol); else this.katil(h.kod, h.yol); }
  _birak() { clearTimeout(this._yz3); clearTimeout(this._yz); clearTimeout(this._yz2); clearTimeout(this._gz); if (this.tasima) { const t = this.tasima; this.tasima = null; t.onac = t.onmesaj = t.onkapan = t.onhata = () => {}; if (this.o.tasima === t) this.o.kapat(); else t.kapat(); } }
  birak() { this.konusKapat(true); this._birak(); this.unut(); this._geri = false; }

  // ---- davet ----
  davetLinki() { if (!/^https?:$/.test(location.protocol)) return null; if (/^(localhost|127\.|\[::1\])/.test(location.hostname)) return null; if (this.yol !== 'ag' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(location.hostname)) return null; /* ev içi adres internetten açılmaz */ return `${location.origin}${location.pathname}#yol=${this.yol === 'ag' ? 'ag' : 'internet'}&oda=${this.kod}&rol=katil`; }
  davet(ad) {
    const l = this.davetLinki(); const kim = ad ? `${ad} seni Son Fener’e çağırıyor!` : 'Seni Son Fener’e çağırıyorum!';
    if (l) return `${kim}\nİki kişilik, Türkçe bir oyun. Bilgisayarında şu adresi aç, adını yaz, gel:\n${l}\nOda kodu: ${this.kod}`;
    if (this.yol === 'ag') return `${kim}\nİki kişilik, Türkçe bir oyun. Yapacakların:\n1) Benimle aynı Wi-Fi’ye bağlan.\n2) Tarayıcında sana söyleyeceğim adresi aç, adını yaz.\n3) “Odaya katıl”a bas, şu kodu gir: ${this.kod}\nBekliyorum!`;
    return `${kim}\nİki kişilik, Türkçe bir oyun. Bilgisayarında Chrome ya da Edge ile şu adresi aç, adını yaz, gel:\n${WEB}#yol=internet&oda=${this.kod}&rol=katil\nAdres açılmazsa: sana yolladığım OYNA.html dosyasını aç, “Odaya katıl”a bas ve şu kodu gir: ${this.kod}`;
  }

  // ---- sesli konuşma (kapalı başlar; iki taraf da açınca kurulur) ----
  get sesOlur() { return this.yol === 'internet' && this.tasima instanceof PeerTasima; }
  _konusDurum(d, metin) { this.konus.durum = d; this.olay('ses', { ...this.konus, metin }); }
  async konusAc(yalnizDinle = false) {
    if (!this.sesOlur) { this._konusDurum('kapali', 'Sesli konuşma yalnız internet üzerinden kurulan odalarda çalışır. Yazışma ve işaretler açık.'); return false; }
    const c = this.konus; if (c.acik) return true;
    if (yalnizDinle) { const b = new AudioContext(); c.bag = b; c.akis = b.createMediaStreamDestination().stream; c.dinle = true; }
    else {
      if (!navigator.mediaDevices?.getUserMedia) { this._konusDurum('kapali', 'Bu tarayıcı mikrofona izin vermiyor. Oyunu Chrome ya da Edge ile aç.'); return false; }
      this._konusDurum('izin', 'Tarayıcı mikrofon izni soruyor. “İzin ver”e bas.'); const istek = (c.istek = {});
      try { const a = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); if (c.istek !== istek || !this.sesOlur) { a.getTracks().forEach((t) => t.stop()); return false; } c.akis = a; c.dinle = false; }
      catch (e) { if (c.istek !== istek) return false; const red = e?.name === 'NotAllowedError' || e?.name === 'SecurityError'; this._konusDurum('reddedildi', red ? 'Mikrofon izni verilmedi. Adres çubuğundaki mikrofon simgesinden izin verebilir ya da yalnız dinleyebilirsin.' : e?.name === 'NotFoundError' ? 'Bağlı bir mikrofon bulunamadı. Yalnız dinleyebilirsin.' : 'Mikrofon açılamadı; başka bir uygulama kullanıyor olabilir.'); return false; }
    }
    c.acik = true; this.o.gonder({ k: 'lobi', v: { tur: 'ses', acik: true } }); this._konusBak(); return true;
  }
  konusKapat(sessiz) { const c = this.konus; c.istek = null; if (!c.acik && c.durum === 'kapali') return; c.acik = false; c.dinle = false; c.akis?.getTracks().forEach((t) => t.stop()); c.akis = null; c.bag?.close?.(); c.bag = null; this._aramaBitir(); if (!sessiz) this.o.gonder({ k: 'lobi', v: { tur: 'ses', acik: false } }); this._konusDurum('kapali'); }
  _aramaBitir() { try { this._ara?.close(); } catch { /* */ } this._ara = null; if (this._ses) { this._ses.srcObject = null; this._ses = null; } this._olcer = null; }
  _konusBak(esDegisti) {
    const c = this.konus; if (!c.acik) { if (!c.es) this._aramaBitir(); this._konusDurum(c.durum === 'reddedildi' ? 'reddedildi' : 'kapali', esDegisti && c.es ? 'es-acti' : undefined); return; }
    if (this.o.durum !== 'bagli' || !c.es) { this._aramaBitir(); this._konusDurum('bekliyor'); return; }
    if (this.host && (!this._ara || esDegisti)) { this._aramaBitir(); try { const a = this.tasima.ara(c.akis); if (a) this._hat(a); } catch { this._konusDurum('bekliyor'); } } if (!this._ses) this._konusDurum('baglaniyor');
  }
  _arama(a) { if (!this.konus.acik) { a.close(); return; } this._aramaBitir(); a.answer(this.konus.akis); this._hat(a); }
  _hat(a) {
    this._ara = a; a.on('stream', (s) => { if (this._ara !== a || this._ses) return; const h = (this._ses = new Audio()); h.srcObject = s; h.volume = this.sesGucu ?? 1; h.play?.().catch(() => {}); try { const b = (this._olcBag ||= new AudioContext()); const k = b.createMediaStreamSource(s), an = b.createAnalyser(); an.fftSize = 256; k.connect(an); this._olcer = { an, d: new Uint8Array(128) }; } catch { /* gösterge yok */ } this._konusDurum('konusuluyor'); });
    a.on('close', () => { if (this._ara === a) { this._aramaBitir(); if (this.konus.acik) this._konusDurum('bekliyor'); } }); a.on('error', () => { if (this._ara === a) this._aramaBitir(); });
  }
  sesSeviyesi() { const o = this._olcer; if (!o) return 0; o.an.getByteFrequencyData(o.d); let t = 0; for (let i = 2; i < 40; i++) t += o.d[i]; return Math.min(1, t / 38 / 110); }
  sesGuc(v) { this.sesGucu = v; if (this._ses) this._ses.volume = v; }
}
