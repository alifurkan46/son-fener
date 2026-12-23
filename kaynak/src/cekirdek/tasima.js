// Taşıma katmanları: PeerJS (internet, sunucusuz) ve WebSocket (yerel ağ / yedek sunucu).
import { Peer } from 'peerjs';
const ONEK = 'sonfener-tr-v1-';
const PARCA = 14000;
const ALFABE = 'ABCDEFGHJKMNPRSTUVYZ23456789'; // karışan harfler yok
export const kodUret = () => Array.from(crypto.getRandomValues(new Uint32Array(6)), (x) => ALFABE[x % ALFABE.length]).join('');
export const kodDuzelt = (s) => String(s).toLocaleUpperCase('en-US').replace(/[^A-Z0-9]/g, '').slice(0, 6);

function benimJeton() {
  let j; try { j = sessionStorage.getItem('sf-jeton'); if (!j) sessionStorage.setItem('sf-jeton', (j = kodUret() + kodUret())); } catch { j = kodUret() + kodUret(); }
  return j;
}

class Temel {
  onac() {} onmesaj() {} onkapan() {} onhata() {}
  _al(metin) {
    if (typeof metin !== 'string') return;
    if (metin[0] === '#') { // parçalı: #son|veri
      this._tampon = (this._tampon || '') + metin.slice(2);
      if (this._tampon.length > 4e6) { this._tampon = ''; return; }
      if (metin[1] !== '1') return;
      metin = this._tampon; this._tampon = '';
    }
    let m; try { m = JSON.parse(metin); } catch { return; }
    if (m?.k === 'dolu') { this.kapandi = true; this.onhata({ tur: 'dolu' }); return; }
    this.onmesaj(m);
  }
  gonder(m) {
    const s = JSON.stringify(m);
    if (s.length <= PARCA) return this._yolla(s);
    for (let i = 0; i < s.length; ) {
      let j = Math.min(s.length, i + PARCA); const c = s.charCodeAt(j - 1); if (j < s.length && c >= 0xd800 && c < 0xdc00) j--; // emoji iki parçaya bölünmesin
      this._yolla('#' + (j >= s.length ? '1' : '0') + s.slice(i, j)); i = j;
    }
  }
}

// Kısılmayan saat: pencere küçültülünce tarayıcı sayfa zamanlayıcılarını dakikada bire düşürür, işçi (Worker) saati etkilenmez.
function nabizKur(ms, is) {
  let w, z; const el = globalThis.document, gor = () => { if (!el.hidden) is(); };
  try { const u = URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`])); w = new Worker(u); w.onmessage = is; w.onerror = () => { w.terminate(); w = null; z ||= setInterval(is, ms); }; } catch { z = setInterval(is, ms); z.unref?.(); }
  el?.addEventListener?.('visibilitychange', gor);
  return () => { w?.terminate(); clearInterval(z); el?.removeEventListener?.('visibilitychange', gor); };
}

// Aracı sunucu (PeerJS) yalnız buluşturur; veri doğrudan iki bilgisayar arasında akar. Aracı düşerse süren oyuna dokunulmaz.
export class PeerTasima extends Temel {
  constructor(host, kod) {
    super(); this.host = host; this.kod = kod; this.kapandi = false; this.deneme = 0;
    this._kur(); this._nabizDur = nabizKur(4000, () => this._nabiz());
  }
  // Odayı aracıda canlı tutar: "buradayım" sinyali; hat düşmüşse aynı kodla hemen geri bağlanır.
  _nabiz() {
    const p = this.peer; if (this.kapandi || !p || p.destroyed) return;
    if (p.disconnected) { if (!this.canli && this.acildi && Date.now() - (this._gb || 0) > 3500) { this._gb = Date.now(); try { p.reconnect(); } catch { /* hâlâ bağlanıyor */ } } } else if (p.open) try { p.socket?.send?.({ type: 'HEARTBEAT' }); } catch { /* sonraki vuruşta */ }
  }
  get canli() { return !!this.c?.open && !this.kopuk; }
  _kur() {
    if (this.kapandi) return;
    this.peer?.destroy();
    const p = (this.peer = this.host ? new Peer(ONEK + this.kod, { debug: 0 }) : new Peer({ debug: 0 }));
    p.on('open', () => { if (this.kapandi || this.peer !== p) return; this.acildi = true; if (this.host) this.deneme = 0; this.onhazir?.(); if (!this.host && !this.canli) this._baglan(); });
    p.on('connection', (c) => {
      const jeton = String(c.metadata?.j || '');
      c.on('open', () => {
        // Oda iki kişilik: üçüncü kişi giremez, ama aynı oyuncu (sayfayı yenileyen) hemen geri döner.
        if (!this.host || this.kapandi || (this.canli && jeton !== this.esJeton)) { c.send('{"k":"dolu"}'); setTimeout(() => c.close(), 500); return; }
        this.esJeton = jeton; const eski = this.c; this.c = c; if (eski) try { eski.close(); } catch { /* zaten kapalı */ }
        this._acik();
      });
      this._dinle(c);
    });
    p.on('call', (arama) => this.onarama?.(arama));
    p.on('disconnected', () => { if (!this.kapandi && !p.destroyed) setTimeout(() => { if (!this.kapandi && !p.destroyed && p.disconnected) p.reconnect(); }, this.canli ? 4000 : 1500); });
    p.on('error', (e) => {
      if (this.kapandi || this.peer !== p || this.canli) return; // veri yolu sağlam: aracıya sessizce yeniden bağlanılır
      const tur = e.type;
      if (this.kopuk || (tur === 'unavailable-id' && this.acildi) /* davet edilen kod değişmesin */ || tur === 'network' || tur === 'server-error' || tur === 'socket-error' || tur === 'socket-closed') { this._tekrar(tur); return; }
      this.onhata({ tur, mesaj: String(e.message || '') });
    });
  }
  _tekrar(tur) {
    if (++this.deneme > (this.oldu ? 150 : this.acildi ? 60 : 8)) { this.onhata({ tur: tur || 'zaman' }); return; }
    clearTimeout(this._tz);
    this._tz = setTimeout(() => { if (this.kapandi || this.canli) return; if (this.host && this.peer && !this.peer.destroyed && !this.peer.disconnected) return; if (!this.host && this.peer?.open) this._baglan(); else this._kur(); }, 2000);
  }
  _baglan() {
    const c = this.peer.connect(ONEK + this.kod, { reliable: true, serialization: 'raw', metadata: { j: benimJeton() } }); if (!c) { this._tekrar(); return; }
    const eski = this.c; this.c = c; if (eski) try { eski.close(); } catch { /* zaten kapalı */ }
    c.on('open', () => { if (this.c === c) this._acik(); }); this._dinle(c);
    clearTimeout(this._bz);
    this._bz = setTimeout(() => { if (!this.c?.open && !this.kapandi) { if (this.kopuk) this._tekrar(); else this.onhata({ tur: 'baglanamadi' }); } }, 20000);
  }
  _acik() { clearTimeout(this._bz); clearTimeout(this._tz); this.kopuk = false; this.oldu = true; this.deneme = 0; this._tampon = ''; this.onac(); }
  _dinle(c) {
    c.on('data', (d) => { if (this.c === c) this._al(d); });
    c.on('close', () => { if (this.c === c && !this.kapandi) this.onkapan(); });
    c.on('error', () => { if (this.c === c && !this.kapandi) this.onkapan(); });
  }
  yenidenDene() { this.kopuk = true; if (!this.host) this._tekrar(); }
  canlandi() { this.kopuk = false; this.deneme = 0; clearTimeout(this._tz); } // kopmuş sanılan hat aslında çalışıyormuş
  _yolla(s) { if (this.c?.open) this.c.send(s); }
  ara(akis) { return this.c ? this.peer.call(this.c.peer, akis) : null; } // sesli konuşma
  kapat() { this.kapandi = true; clearTimeout(this._tz); clearTimeout(this._bz); this._nabizDur?.(); const p = this.peer; setTimeout(() => p?.destroy(), 200); }
}

export class WsTasima extends Temel {
  constructor(host, kod, adres) { super(); this.host = host; this.kod = kod; this.adres = adres; this.kapandi = false; this.deneme = 0; this._kur(); }
  _kur() {
    if (this.kapandi) return;
    const w = (this.w = new WebSocket(`${this.adres}/ag?oda=${encodeURIComponent(this.kod)}&host=${this.host ? 1 : 0}`)); this.esYok = false;
    w.onopen = () => { if (this.w === w) this.onhazir?.(); };
    w.onmessage = (e) => {
      if (this.w !== w) return;
      if (e.data === '!var') { this._tampon = ''; this.deneme = 0; this.oldu = true; this.esYok = false; this.onac(); } else if (e.data === '!yok') { this.esYok = true; this.onkapan(); }
      else if (e.data === '!dolu' || e.data === '!bulunamadi') { if (this.oldu) return; /* eski hattımız ya da eşimiz henüz dönmedi: onclose yeniden dener */ this.kapandi = true; this.onhata({ tur: e.data === '!dolu' ? 'dolu' : 'peer-unavailable' }); }
      else this._al(e.data);
    };
    w.onclose = () => { if (this.kapandi || this.w !== w) return; this.onkapan(); this._sonra(); };
  }
  _sonra() { if (++this.deneme > (this.oldu ? 150 : 40)) { this.kapandi = true; this.onhata({ tur: 'zaman' }); return; } clearTimeout(this._tz); this._tz = setTimeout(() => this._kur(), 1500); }
  // Hat açık görünüyor ama ses yok (Wi-Fi gitti geldi): hattı yenile. Eş ayrıldıysa sunucu haber verene dek bekle.
  yenidenDene() { const w = this.w; if (this.kapandi || this.esYok || w.readyState !== 1) return; this.w = null; w.close(); this._sonra(); }
  _yolla(s) { if (this.w?.readyState === 1) this.w.send(s); }
  kapat() { this.kapandi = true; clearTimeout(this._tz); this.w?.close(); }
}

// Aynı bilgisayarda iki sekme/pencere (deneme ve otomatik test için).
export class YerelTasima extends Temel {
  constructor(host, kod) {
    super(); this.host = host; this.kapandi = false; this.bagli = false; this.kim = Math.random().toString(36).slice(2);
    this.k = new BroadcastChannel('sonfener-' + kod);
    this.k.onmessage = ({ data: [tur, kim, veri] }) => {
      if (kim === this.kim || (this.es && kim !== this.es && tur !== 'selam')) return;
      if (tur === 'selam') { if (this.host) this.k.postMessage(['kabul', this.kim, '']); else return; }
      if (tur === 'selam' || tur === 'kabul') { if (tur === 'kabul' && this.host) return; this.es = kim; this.bagli = true; this._tampon = ''; this.onac(); } else if (tur === 'veri') this._al(veri); else if (tur === 'git') { this.bagli = false; this.es = null; this.onkapan(); if (!this.host) this.yenidenDene(); }
    };
    setTimeout(() => { this.onhazir?.(); if (!host) this.yenidenDene(); }, 0);
  }
  yenidenDene() { if (this.host || this.kapandi) return; clearInterval(this._z); const f = () => { if (this.bagli || this.kapandi) clearInterval(this._z); else this.k.postMessage(['selam', this.kim, '']); }; this._z = setInterval(f, 500); f(); }
  _yolla(s) { if (this.bagli) this.k.postMessage(['veri', this.kim, s]); }
  kapat() { this.kapandi = true; clearInterval(this._z); this.k.postMessage(['git', this.kim, '']); setTimeout(() => this.k.close(), 100); }
}
