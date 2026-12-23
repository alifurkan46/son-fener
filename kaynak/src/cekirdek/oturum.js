// Oturum: iki oyuncu arasındaki bağlantının üstündeki katman (oda, hazır olma, sohbet, kopma/geri dönme).
import { SURUM } from './sabitler.js';

export class Oturum {
  constructor(profil) {
    this.profil = profil;            // { ad, kozmetik }
    this.esProfil = null; this.host = false; this.ben = 0;
    this.kod = ''; this.durum = 'bos'; // bos | bekliyor | baglaniyor | bagli | koptu
    this.dinleyen = {}; this.tasima = null; this.sim = null;
    this.oyun = null;                // { id, secenek, tohum, no }
    this.no = 0; this.hazir = [false, false]; this.gecikme = 0;
    this._son = 0; this._saat = null;
  }
  on(ad, fn) { (this.dinleyen[ad] ||= []).push(fn); return () => { this.dinleyen[ad] = this.dinleyen[ad].filter((f) => f !== fn); }; }
  _ol(ad, v) { for (const f of this.dinleyen[ad] || []) f(v); }
  _durum(d, neden) { if (this.durum !== d) { this.durum = d; this._ol('durum', { durum: d, neden }); } }

  // tasima: { gonder(nesne), kapat(), onac, onmesaj, onkapan, onhata }
  bagla(tasima, host, kod) {
    this.tasima = tasima; this.host = host; this.ben = host ? 0 : 1; this.kod = kod;
    this._durum(host ? 'bekliyor' : 'baglaniyor');
    tasima.onac = () => {
      this._taze = true;                 // sayfayı yenileyen eş de 'geri döndü' sayılır
      this._son = Date.now();
      this._merhaba();
    };
    tasima.onmesaj = (m) => { this._son = Date.now(); this._isle(m); };
    tasima.onkapan = () => this._kopus();
    tasima.onhata = (h) => this._ol('hata', h);
    clearInterval(this._saat); let tik = Date.now();
    this._saat = setInterval(() => {
      const an = Date.now(), ara = an - tik; tik = an;
      if (this.durum !== 'bagli') return;
      if (ara > 4000) this._son = Math.max(this._son, an - 3000); // biz donmuştuk (yükleme, uyku): bekleyen mesajlar okunmadan eşi kopmuş sayma
      this.gonder({ k: 'nabiz', t: Date.now() });
      if (an - this._son > 9000) this._kopus();
    }, 1500);
  }
  _kopus() {
    if (this.durum !== 'bagli') return;
    if (this.sim) this.sim.bagli = false;
    this.hazir[1 - this.ben] = false;
    this._durum('koptu');
    this.tasima?.yenidenDene?.();
  }
  _merhaba(ek) { this.gonder({ k: 'merhaba', surum: SURUM, yapi: this.yapi, ...this.profil, ...ek }); }
  // El sıkışma tamam (ilk kez ya da kopmadan sonra). Süren oyun varsa kuran misafiri yeniden içeri alır.
  _baglandi() {
    const geri = this.durum === 'koptu' || this.durum === 'bagli';
    if (this.sim) this.sim.bagli = false; this.hazir[1 - this.ben] = false;
    this.durum = 'yenileniyor';
    this._durum('bagli', geri ? 'geri' : 'ilk');
    if (this.host) this.gonder(this.oyun ? { k: 'basla', ...this.oyun, geri: true } : { k: 'bitir', neden: 'yok' }); // kuranın oyunu yoksa misafir eski oyunda takılı kalmasın
  }
  // 'koptu' sanırken aynı hattan mesaj geldi: hat sağlam. Yeni bağlantı beklemeden devam et.
  _canlan() { this.tasima.canlandi?.(); this._baglandi(); if (!this.host) this._merhaba({ yeniden: 1 }); }
  gonder(m) { this.tasima?.gonder(m); }
  kapat() { clearInterval(this._saat); this.gonder({ k: 'hoscakal' }); this.tasima?.kapat(); this.tasima = null; this.sim = null; this.oyun = null; this._durum('bos'); }

  _isle(m) {
    if (!m || typeof m !== 'object') return;
    if (this.durum === 'koptu' && m.k !== 'merhaba' && m.k !== 'hoscakal') this._canlan();
    switch (m.k) {
      case 'merhaba': {
        if (m.surum !== SURUM) { this._ol('hata', { tur: 'surum' }); return; }
        const metin = (x, n) => String(x ?? '').slice(0, n);
        this.esProfil = { ad: metin(m.ad, 18) || 'Oyuncu', kozmetik: m.kozmetik && typeof m.kozmetik === 'object' ? m.kozmetik : {} };
        const taze = this._taze; this._taze = false;
        this.esYapi = metin(m.yapi, 24);
        if (this.durum !== 'bagli' || taze || m.yeniden) this._baglandi();
        this._ol('es', this.esProfil);
        break;
      }
      case 'nabiz': this.gonder({ k: 'yanit', t: m.t }); break;
      case 'yanit': this.gecikme = Math.round(this.gecikme * 0.7 + (Date.now() - m.t) * 0.3); break;
      case 'basla': if (!this.host) this._basla(m); break;
      case 'hazir': if (this.oyun && m.no === this.oyun.no) { this.hazir[1 - this.ben] = true; this._esOlay = m.olay; this._hazirBak(); } break;
      case 'devam': if (!this.host && this.sim) { this.sim.bagli = true; this._ol('devam'); } break;
      case 'bitir': if (!this.host && (this.oyun || m.neden !== 'yok')) this._bitir(m.neden); break;
      case 's': if (this.sim && this.oyun && m.no === this.oyun.no) this.sim.al(m.m); break;
      case 'sohbet': this._ol('sohbet', { kim: 1 - this.ben, metin: String(m.metin ?? '').slice(0, 160) }); break;
      case 'lobi': this._ol('lobi', m.v); break;   // hub içi serbest mesaj (seçim, ifade...)
      case 'hoscakal': this.sim = null; this.oyun = null; this.esProfil = null; this._durum(this.host ? 'bekliyor' : 'bos', 'ayrildi'); break;
    }
  }
  // --- host oyunu başlatır; iki taraf yükler; ikisi hazır olunca 'devam' ---
  oyunBaslat(id, secenek = {}) {
    if (!this.host || this.durum !== 'bagli') return;
    const o = { id, secenek, tohum: (Math.random() * 1e9) | 0, no: ++this.no };
    this._basla(o); this.gonder({ k: "basla", ...o });
  }
  _basla(o) {
    const ayni = this.oyun && this.oyun.no === o.no && this.oyun.tohum === (o.tohum | 0) && this.oyun.id === o.id && this.sim; // kuran sayfayı yenilediyse no yeniden 1'den başlar
    this.oyun = { id: String(o.id), secenek: o.secenek || {}, tohum: o.tohum | 0, no: o.no | 0 };
    this.hazir = [false, false];
    if (ayni) this.benHazir(); else this._ol('basla', this.oyun);
  }
  // Oyun yüklenince arayüz: sim oluşturur, kur() çağırır ve bunu çağırır.
  simBagla(sim) {
    const no = this.oyun.no;
    this.sim = sim; sim.bagli = false;
    sim.gonder = (m) => this.gonder({ k: 's', no, m });
    this.benHazir();
  }
  benHazir() { this.hazir[this.ben] = true; this.gonder({ k: 'hazir', no: this.oyun.no, olay: this.sim?.sonOlay ?? undefined }); this._hazirBak(); }
  _hazirBak() {
    if (!this.host || !this.hazir[0] || !this.hazir[1] || !this.sim) return;
    this.sim.bagli = true; this.sim.tamGonder(); this.sim.kacanGonder?.(this._esOlay);
    this.gonder({ k: 'devam' }); this._ol('devam');
  }
  oyunBitir(neden) { if (this.host) { this.gonder({ k: 'bitir', neden }); this._bitir(neden); } }
  _bitir(neden) { this.sim = null; this.oyun = null; this._ol('bitir', neden); }
  sohbet(metin) { metin = String(metin).trim().slice(0, 160); if (metin) { this.gonder({ k: 'sohbet', metin }); this._ol('sohbet', { kim: this.ben, metin }); } }
}
