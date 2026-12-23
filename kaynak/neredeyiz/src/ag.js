// Ağ: yıldız düzeni. Odayı kuran (Kuran) herkesi dinler, durumun tamamını yollar; ötekiler (Misafir) yalnız istek yollar.
import { Peer } from 'peerjs';
import { SURUM, EN_COK } from './oyun.js';
const ONEK = 'neredeyiz-tr-v1-', ALFABE = 'ABCDEFGHJKMNPRSTUVYZ23456789', PARCA = 14000, KOPUK = 9000;
export const kodUret = () => Array.from(crypto.getRandomValues(new Uint32Array(5)), (x) => ALFABE[x % ALFABE.length]).join('');
export const kodDuzelt = (s) => String(s ?? '').toLocaleUpperCase('en-US').replace(/[^A-Z0-9]/g, '').slice(0, 5);

// Kısılmayan saat: pencere küçültülünce tarayıcı sayfa zamanlayıcılarını yavaşlatır, işçi (Worker) saatini yavaşlatmaz.
export function saatKur(ms, is) {
  let w, z; const gor = () => { if (!document.hidden) is(); };
  try { w = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`]))); w.onmessage = is; w.onerror = () => { w?.terminate(); w = null; z ||= setInterval(is, ms); }; } catch { z = setInterval(is, ms); }
  document.addEventListener('visibilitychange', gor); return () => { w?.terminate(); clearInterval(z); document.removeEventListener('visibilitychange', gor); };
}
// Uzun mesajları parçalar: '#0' devamı var, '#1' son parça.
const yolla = (c, m) => { if (!c?.open) return; const s = typeof m === 'string' ? m : JSON.stringify(m); if (s.length <= PARCA) { c.send(s); return; } for (let i = 0; i < s.length;) { let j = Math.min(s.length, i + PARCA); const k = s.charCodeAt(j - 1); if (j < s.length && k >= 0xd800 && k < 0xdc00) j--; c.send('#' + (j >= s.length ? '1' : '0') + s.slice(i, j)); i = j; } };
const okuyucu = (is) => { let t = ''; return (m) => { if (typeof m !== 'string') return; if (m[0] === '#') { t += m.slice(2); if (t.length > 2e6) { t = ''; return; } if (m[1] !== '1') return; m = t; t = ''; } let v; try { v = JSON.parse(m); } catch { return; } if (v && typeof v === 'object') is(v); }; };

// Aynı bilgisayarda sekmeler arası deneme hattı (#yol=yerel): PeerJS'in kullanılan kısmını taklit eder.
class YerelHat { constructor(k, ben, es) { this.k = k; this.ben = ben; this.peer = es; this.open = false; this._d = {}; this.metadata = {}; } on(a, f) { (this._d[a] ||= []).push(f); return this; } ol(a, v) { for (const f of this._d[a] || []) f(v); } send(m) { if (this.open) this.k.postMessage([this.ben, this.peer, 'veri', m]); } close() { if (!this.open) return; this.open = false; this.k.postMessage([this.ben, this.peer, 'kapa']); this.ol('close'); } }
class YerelPeer {
  constructor(id) { this.id = typeof id === 'string' ? id : 'y' + Math.random().toString(36).slice(2); this._d = {}; this.hat = new Map(); this.k = new BroadcastChannel('neredeyiz-yerel'); this.open = false; this.disconnected = this.destroyed = false;
    this.k.onmessage = ({ data: [kim, kime, tur, v] }) => { if (kime !== this.id || this.destroyed) return; let c = this.hat.get(kim); if (tur === 'ac') { c = new YerelHat(this.k, this.id, kim); c.metadata = v; this.hat.set(kim, c); this.ol('connection', c); c.open = true; this.k.postMessage([this.id, kim, 'acildi']); c.ol('open'); } else if (tur === 'acildi' && c && !c.open) { c.open = true; c.ol('open'); } else if (tur === 'veri') c?.open && c.ol('data', v); else if (tur === 'kapa' && c?.open) { c.open = false; c.ol('close'); } };
    setTimeout(() => { if (this.destroyed) return; this.open = true; this.ol('open', this.id); }, 20); }
  on(a, f) { (this._d[a] ||= []).push(f); return this; } ol(a, v) { for (const f of this._d[a] || []) f(v); }
  connect(es, o) { const c = new YerelHat(this.k, this.id, es); this.hat.set(es, c); this.k.postMessage([this.id, es, 'ac', o?.metadata]); setTimeout(() => { if (!c.open && !this.destroyed) this.ol('error', { type: 'peer-unavailable' }); }, 700); return c; }
  reconnect() {} destroy() { if (this.destroyed) return; for (const c of this.hat.values()) c.close(); this.destroyed = true; setTimeout(() => this.k.close(), 50); }
}
const peerAc = (yol, id) => (yol === 'yerel' ? new YerelPeer(id) : id ? new Peer(id, { debug: 0 }) : new Peer({ debug: 0 }));
// Buluşma sunucusunda canlı tut; düşmüşse aynı kodla geri bağlan.
const canliTut = (t) => { const p = t.peer; if (!p || p.destroyed) return; if (p.disconnected) { if (Date.now() - (t._gb || 0) > 3500) { t._gb = Date.now(); try { p.reconnect(); } catch { /* bağlanıyor */ } } } else if (p.open) try { p.socket?.send?.({ type: 'HEARTBEAT' }); } catch { /* sonraki vuruşta */ } };

export class Kuran {
  // olaylar: hazir(), hata({tur}), geldi(id, profil) -> kişi|null, gitti(id, tamamen), istek(id, ad, v), sohbet...
  constructor(kod, yol, olay) { this.kod = kod; this.yol = yol; this.olay = olay; this.hat = new Map(); this.acildi = false; this.kapandi = false; this.deneme = 0; this.atilan = new Set(); this._kur(); let n = 0; this._dur = saatKur(1000, () => { this.olay.tik?.(); if (++n % 4 === 0) canliTut(this); if (n % 2 === 0) this._nabiz(); }); }
  _kur() {
    if (this.kapandi) return; this.peer?.destroy(); const p = (this.peer = peerAc(this.yol, ONEK + this.kod));
    p.on('open', () => { if (this.peer !== p) return; this.acildi = true; this.deneme = 0; this.olay.hazir?.(); });
    p.on('connection', (c) => this._yeni(c));
    p.on('disconnected', () => setTimeout(() => { if (!this.kapandi && !p.destroyed && p.disconnected) try { p.reconnect(); } catch { /* */ } }, 1500));
    p.on('error', (e) => {
      if (this.kapandi || this.peer !== p) return; const tur = e.type; if (tur === 'peer-unavailable' || tur === 'webrtc') return;
      if (tur === 'browser-incompatible' || tur === 'ssl-unavailable') { this.olay.hata?.({ tur }); return; }
      if (tur === 'unavailable-id' && !this.acildi && !this.geri) { this.olay.hata?.({ tur }); return; }
      if (++this.deneme > (this.acildi || this.geri ? 90 : 12)) { if (![...this.hat.values()].some((h) => h.c.open)) this.olay.hata?.({ tur }); return; }
      clearTimeout(this._tz); this._tz = setTimeout(() => { if (!this.kapandi && (this.peer.destroyed || !this.peer.open) && !this.canliVar) this._kur(); }, 2000);
    });
  }
  get canliVar() { return [...this.hat.values()].some((h) => h.c.open); }
  _yeni(c) {
    let id = null; const kapa = (m) => { yolla(c, m); setTimeout(() => c.close(), 600); };
    const oku = okuyucu((m) => {
      if (this.kapandi) return; if (id === null) {
        if (m.k !== 'merhaba') return; if (m.surum !== SURUM) { kapa({ k: 'red', tur: 'surum' }); return; }
        const j = String(m.j ?? '').slice(0, 40); if (j.length < 8) return; const cihaz = String(m.c ?? '').slice(0, 40); if (this.atilan.has(j) || (cihaz && this.atilan.has(cihaz))) { kapa({ k: 'red', tur: 'atildi' }); return; }
        // Sekmesini kapatıp davetten yeniden giren aynı cihaz, boş duran kendi yerine oturur.
        if (cihaz && !this.kimlik?.[j]) { const e = Object.keys(this.cihaz || {}).find((i) => this.cihaz[i] === cihaz && this.olay.var?.(i) && !(Date.now() - (this.hat.get(i)?.son ?? 0) < 5000)); if (e) (this.kimlik ||= {})[j] = e; }
        const kim = this.jeton(j); const p = this.olay.geldi(kim, m); if (!p) { kapa({ k: 'red', tur: 'dolu' }); return; }
        id = kim; const eski = this.hat.get(id); this.hat.set(id, { c, son: Date.now(), j }); (this.cihaz ||= {})[id] = cihaz; if (eski && eski.c !== c) { yolla(eski.c, { k: 'red', tur: 'baska' }); setTimeout(() => { try { eski.c.close(); } catch { /* */ } }, 500); }
        yolla(c, { k: 'buyur', id }); this.olay.taze?.(id); return;
      }
      const h = this.hat.get(id); if (!h || h.c !== c) return; h.son = Date.now();
      if (m.k === 'i') { try { this.olay.istek(id, String(m.ad), m.v); } catch (e) { console.warn('geçersiz istek', e); } } else if (m.k === 'nabiz') yolla(c, { k: 'yanit', t: m.t }); else if (m.k === 'hosca') this._gitti(id, c, true);
    });
    c.on('data', oku); c.on('close', () => id !== null && this._gitti(id, c)); c.on('error', () => id !== null && this._gitti(id, c));
  }
  // Kimlik: misafirin gizli jetonu ötekilere gitmesin diye kısa bir numaraya çevrilir.
  jeton(j) { this.kimlik ||= {}; return (this.kimlik[j] ||= 'k' + (Object.keys(this.kimlik).length + 1)); }
  _gitti(id, c, tamamen) { const h = this.hat.get(id); if (!h || h.c !== c) return; this.hat.delete(id); try { c.close(); } catch { /* */ } this.olay.gitti(id, tamamen); }
  _nabiz() { const an = Date.now(); if (an - (this._sn || an) > 6000) for (const h of this.hat.values()) h.son = an; /* biz uyuduk: kimseyi kopmuş sayma */ this._sn = an; for (const [id, h] of [...this.hat]) if (an - h.son > KOPUK) this._gitti(id, h.c); }
  herkese(m) { const s = JSON.stringify(m); for (const h of this.hat.values()) yolla(h.c, s); }
  birine(id, m) { yolla(this.hat.get(id)?.c, m); }
  at(id) { const h = this.hat.get(id), jl = Object.keys(this.kimlik || {}).filter((x) => this.kimlik[x] === id); for (const j of jl) this.atilan.add(j); if (this.cihaz?.[id]) this.atilan.add(this.cihaz[id]); if (!h) { this.olay.gitti(id, true); return; } yolla(h.c, { k: 'red', tur: 'atildi' }); const c = h.c; this.hat.delete(id); setTimeout(() => c.close(), 500); this.olay.gitti(id, true); }
  // Sayfa kapanıyor ya da yenileniyor: karşı taraf hattın ölümünü beklemesin.
  birak() { for (const h of this.hat.values()) try { h.c.close(); } catch { /* */ } }
  kapat() { if (this.kapandi) return; this.herkese({ k: 'kapandi' }); this.kapandi = true; clearTimeout(this._tz); this._dur(); const p = this.peer; setTimeout(() => p?.destroy(), 300); }
}

export class Misafir {
  // olaylar: buyur(id), mesaj(m), durum('bagli'|'araniyor'|'koptu', metin), hata({tur})
  constructor(kod, yol, profil, jeton, olay) { Object.assign(this, { kod, yol, profil, j: jeton, olay }); this.bagli = false; this.oldu = false; this.kapandi = false; this.son = Date.now(); this.bas = Date.now(); this.gecikme = 0; this._kur(); let n = 0; this._dur = saatKur(1000, () => { if (++n % 4 === 0) canliTut(this); if (n % 2 === 0) this._nabiz(); }); }
  _kur() {
    if (this.kapandi) return; this.peer?.destroy(); const p = (this.peer = peerAc(this.yol));
    p.on('open', () => { if (this.peer === p && !this.bagli) this._baglan(); });
    p.on('error', (e) => { if (this.kapandi || this.peer !== p || this.bagli) return; const tur = e.type; if (tur === 'browser-incompatible' || tur === 'ssl-unavailable') { this.olay.hata({ tur: 'tarayici' }); return; } this._yine(tur === 'peer-unavailable' ? 'yok' : 'ag'); });
  }
  _baglan() {
    const c = (this.c = this.peer.connect(ONEK + this.kod, { reliable: true, serialization: 'raw' })); if (!c) { this._yine('ag'); return; }
    const oku = okuyucu((m) => { if (this.c !== c || this.kapandi) return; this.son = Date.now(); if (m.k === 'buyur') { this.bagli = true; this.oldu = true; clearTimeout(this._bz); this.olay.durum('bagli'); this.olay.buyur(m.id); } else if (m.k === 'red') { this.kapandi = true; this._bitir(); this.olay.hata({ tur: m.tur }); } else if (m.k === 'kapandi') { this.kapandi = true; this._bitir(); this.olay.hata({ tur: 'kapandi' }); } else if (m.k === 'yanit') this.gecikme = Date.now() - m.t; else this.olay.mesaj(m); });
    c.on('open', () => { if (this.c === c) yolla(c, { k: 'merhaba', surum: SURUM, j: this.j, ...this.profil() }); }); c.on('data', oku);
    const kop = () => { if (this.c === c && !this.kapandi) this._koptu(); }; c.on('close', kop); c.on('error', kop);
    clearTimeout(this._bz); this._bz = setTimeout(() => { if (this.c === c && !this.bagli) this._yine('ulasilamadi'); }, 14000);
  }
  _koptu() { if (this.bagli) { this.bagli = false; this.bas = Date.now(); this.olay.durum('koptu'); } this._yine('yok'); }
  _yine(neden) {
    if (this.kapandi) return; if (Date.now() - this.bas > (this.oldu ? 100000 : neden === 'yok' ? 30000 : 45000)) { this.kapandi = true; this._bitir(); this.olay.hata({ tur: this.oldu ? 'geridonmedi' : neden }); return; }
    if (!this.oldu) this.olay.durum('araniyor', neden); clearTimeout(this._tz); this._tz = setTimeout(() => { if (this.kapandi || this.bagli) return; if (this.peer?.open && !this.peer.disconnected) this._baglan(); else this._kur(); }, 1800);
  }
  _nabiz() { const an = Date.now(); if (!this.bagli) return; if (an - (this._sn || an) > 6000) this.son = an; this._sn = an; if (an - this.son > KOPUK) { const c = this.c; this.c = null; try { c?.close(); } catch { /* */ } this._koptu(); return; } yolla(this.c, { k: 'nabiz', t: an }); }
  istek(ad, v) { yolla(this.c, { k: 'i', ad, v }); }
  _bitir() { clearTimeout(this._tz); clearTimeout(this._bz); this._dur?.(); const p = this.peer; setTimeout(() => p?.destroy(), 300); }
  birak() { try { this.c?.close(); } catch { /* */ } }
  kapat() { if (this.kapandi) return; yolla(this.c, { k: 'hosca' }); this.kapandi = true; this._bitir(); }
}
export { EN_COK };
