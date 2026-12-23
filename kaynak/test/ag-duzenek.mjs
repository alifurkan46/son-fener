// Bağlantı testleri için: sanal saat + sahte PeerJS aracısı (dış ağ yok, gerçek beklemeler yok).
// Her zamanlayıcı ve mesaj bir "kişi"ye aittir; kişi dondurulabilir (ana iş parçacığı takılması) ya da ağı kesilebilir.
import esbuild from 'esbuild'; import path from 'path'; import { fileURLToPath } from 'url';
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const D = { an: 1.7e12, kim: '?', is: [], no: 0, don: {}, ag: {}, sunucu: true, peer: new Map(), hat: [], depo: {} };
const ekle = (sn, kim, fn, sira = 1, ara = 0) => { const e = { t: D.an + sn, kim, fn, sira, ara, no: ++D.no }; D.is.push(e); return e; };
globalThis.setTimeout = (f, ms = 0, ...a) => ekle(ms, D.kim, () => f(...a), 0); globalThis.setInterval = (f, ms, ...a) => ekle(ms, D.kim, () => f(...a), 0, ms);
globalThis.clearTimeout = globalThis.clearInterval = (e) => { if (e) { e.iptal = true; D.is = D.is.filter((x) => x !== e); } }; Date.now = () => D.an;
const vakit = (e) => Math.max(e.t, D.don[e.kim] || 0);
export function ileri(ms) { // olay sırası: zaman, sonra (donma bitince) zamanlayıcılar mesajlardan önce
  const son = D.an + ms;
  for (;;) { let en = null; for (const e of D.is) if (vakit(e) <= son && (!en || vakit(e) < vakit(en) || (vakit(e) === vakit(en) && (e.sira < en.sira || (e.sira === en.sira && e.no < en.no))))) en = e; if (!en) break; D.an = Math.max(D.an, vakit(en)); if (en.ara) en.t = D.an + en.ara; else D.is.splice(D.is.indexOf(en), 1); const o = D.kim; D.kim = en.kim; try { en.fn(); } finally { D.kim = o; } }
  D.an = son;
}
export const olarak = (kim, fn) => { const o = D.kim; D.kim = kim; try { return fn(); } finally { D.kim = o; } };
class Olay { _d = {}; on(a, f) { (this._d[a] ||= []).push(f); return this; } emit(a, ...v) { for (const f of this._d[a] || []) f(...v); } }
const kesik = (k) => !!D.ag[k]; const G = 60; // tek yön gecikme
class Hat extends Olay { // veri kanalının bir ucu
  constructor(sahip, peer, meta) { super(); this.sahip = sahip; this.kim = sahip.kim; this.peer = peer; this.metadata = meta; this.open = false; this.kuyruk = []; }
  send(m) { if (!this.open) return; const e = this.es; if (typeof m === 'string') m = m.toWellFormed(); if (kesik(this.kim) || kesik(e.kim)) { this.kuyruk.push(m); return; } ekle(G, e.kim, () => e.open && e.emit('data', m)); }
  _bosalt() { for (const m of this.kuyruk.splice(0)) this.send(m); }
  close(sessiz) { if (this.kapali) return; this.kapali = true; const a = this.open; this.open = false; if (a) this.emit('close'); const e = this.es; if (e && !e.kapali && !sessiz && !kesik(this.kim)) ekle(G, e.kim, () => e.close(true)); }
}
export class Peer extends Olay {
  constructor(id) { super(); if (typeof id !== 'string') id = 'rs' + ++D.no; this._son = id; this.jeton = ++D.no; this.kim = D.kim; this.open = false; this.disconnected = false; this.destroyed = false; this.hatlar = []; this._ac(); D.peerler = (D.peerler || 0) + 1; }
  _ac() { this.disconnected = false; this.id = this._son; ekle(3 * G, this.kim, () => { if (this.destroyed || this.disconnected) return; if (kesik(this.kim) || !D.sunucu) { ekle(D.sunucu ? 0 : 5000, this.kim, () => { if (this.destroyed || this.disconnected) return; this.emit('error', { type: 'network' }); this._kop(); }); return; } const v = D.peer.get(this.id); if (v && v !== this) { this.emit('error', { type: 'unavailable-id' }); if (this.acildi) this._kop(); else this.destroy(); return; } D.peer.set(this.id, this); this.acildi = this.open = true; this.emit('open', this.id); }); }
  _kop() { if (this.disconnected) return; this.disconnected = true; this.open = false; if (D.peer.get(this.id) === this) D.peer.delete(this.id); this.id = null; this.emit('disconnected'); }
  aracidanKop() { olarak(this.kim, () => { this.emit('error', { type: 'network' }); this._kop(); }); }
  reconnect() { if (this.destroyed) throw new Error('yok edilmiş'); if (this.disconnected) this._ac(); }
  connect(hedef, o) {
    const c = new Hat(this, hedef, o.metadata); this.hatlar.push(c); const kod = D.kapaliNat;
    ekle(4 * G, this.kim, () => { const p = D.peer.get(hedef); if (this.destroyed || c.kapali || kesik(this.kim)) return; if (!p || kesik(p.kim)) { ekle(5000, this.kim, () => { if (!this.destroyed && !c.open) this.emit('error', { type: 'peer-unavailable' }); }); return; } if (kod) return;
      const e = new Hat(p, this.id, o.metadata); c.es = e; e.es = c; p.hatlar.push(e); D.hat.push([c, e]); ekle(0, p.kim, () => { if (p.destroyed) return; p.emit('connection', e); ekle(2 * G, p.kim, () => { if (e.kapali) return; e.open = true; e.emit('open'); }); ekle(2 * G + 5, this.kim, () => { if (c.kapali) return; c.open = true; c.emit('open'); }); }); });
    return c;
  }
  destroy() { if (this.destroyed) return; this._kop(); for (const c of this.hatlar) c.close(); this.destroyed = true; }
}
globalThis.__SahtePeer = Peer;
// Ağ kesintisi: 25 sn'yi aşarsa veri kanalı ölür (ICE failed); aracı bağlantısı da düşer.
export function agKes(kim, ms) { D.ag[kim] = true; const k = D.hat.filter(([a, b]) => a.kim === kim || b.kim === kim); if (ms > 25000) ekle(25000, 'ag', () => { if (D.ag[kim]) for (const [a, b] of k) { olarak(a.kim, () => a.close(true)); olarak(b.kim, () => b.close(true)); } }); if (ms > 10000) ekle(10000, 'ag', () => { for (const p of [...D.peer.values()]) if (p.kim === kim) p.aracidanKop(); }); ekle(ms, 'ag', () => { D.ag[kim] = false; for (const [a, b] of k) { a._bosalt(); b._bosalt(); } }); }
export const sekmeKapat = (kim) => { D.is = D.is.filter((e) => e.kim !== kim); for (const p of [...D.peer.values()]) if (p.kim === kim) { D.peer.delete(p.id); p.destroyed = true; } for (const [a, b] of D.hat) for (const c of [a, b]) if (c.kim === kim) { c.kapali = true; c.open = false; } };
globalThis.sessionStorage = { getItem: (k) => D.depo[D.kim]?.[k] ?? null, setItem: (k, v) => { (D.depo[D.kim] ||= {})[k] = String(v); }, removeItem: (k) => { delete D.depo[D.kim]?.[k]; } }; globalThis.location = { protocol: 'file:', hostname: '', origin: 'null' };
export async function yukle(girisler) {
  const s = await esbuild.build({ stdin: { contents: girisler, resolveDir: kok }, bundle: true, write: false, format: 'esm', target: 'node20', logLevel: 'error', plugins: [{ name: 'p', setup(b) { b.onResolve({ filter: /^peerjs$/ }, () => ({ path: 'p', namespace: 'p' })); b.onLoad({ filter: /.*/, namespace: 'p' }, () => ({ contents: 'export const Peer = globalThis.__SahtePeer;' })); } }] });
  return import('data:text/javascript;base64,' + Buffer.from(s.outputFiles[0].text).toString('base64'));
}
