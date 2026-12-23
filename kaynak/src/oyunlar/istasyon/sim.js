// KIZIL İSTASYON: iki kişilik birinci şahıs nişancı. Kurallar ve ağ; DOM/THREE yok.
// Kendi oyuncun (hareket, nişan, isabet testi) yerelde; robotlar, can ve görevler host'ta.
import { AgSim } from '../../cekirdek/agsim.js';
import { tasi, bakis, kis } from '../../cekirdek/geo.js';
import { OYUNCU as O, SILAH, SILAHLAR, SILAH_SIRA, ROLLER, YETENEK, DUSMAN, GELISTIRME, sarjorBoy, zirhBoy, bekleme, hasarHesap, tepmeAl, DER } from './veri.js';
import { Ag, isinDunya, isinDusman, gorus } from './fizik.js';
import { SIRA, bolumAl } from './bolumler.js';
import { BOLUMLER, SONLAR, GUNLUKLER } from './hikaye.js';
import * as Y from './yapay.js';
import * as G from './adimlar.js';

const y2 = (x) => Math.round(x * 100) / 100;
export const yuvP = (p) => [y2(p[0]), y2(p[1]), y2(p[2])];
const ROL = ['deniz', 'aras'];
const TUT = new Set(['vana', 'kol']), BAG = new Set(['terminal', 'konsol', 'kule', 'pano', 'koltuk']);
const sayi = (x) => typeof x === 'number' && Number.isFinite(x);
const nokta = (p) => Array.isArray(p) && p.length === 3 && p.every(sayi);
// Bölüme ilk girişte elde olması gereken silahlar
const SILAH_BOLUM = { inis: 1, firtina: 2, sera: 3, kuyu: 4, turna: 4 };

export function kayitDuzelt(k) {
  k = k && typeof k === 'object' ? k : {};
  const gel = (r) => { const c = {}; for (const g of GELISTIRME) { const n = k.gel?.[r]?.[g.id] | 0; if (n > 0) c[g.id] = Math.min(n, g.bedel.length); } return c; };
  const dz = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string').slice(0, 40) : []);
  return { acik: kis(k.acik | 0, 0, 4), gel: { deniz: gel('deniz'), aras: gel('aras') }, parca: { deniz: Math.max(0, k.parca?.deniz | 0), aras: Math.max(0, k.parca?.aras | 0) },
    gunluk: dz(k.gunluk), sonlar: dz(k.sonlar), bolumler: k.bolumler && typeof k.bolumler === 'object' ? k.bolumler : {}, say: { capraz: k.say?.capraz | 0, nokta: k.say?.nokta | 0 }, rol: ROL.includes(k.rol) ? k.rol : null };
}

const yeniOyuncu = (no) => ({
  no, p: [0, 0, 0], v: [0, 0, 0], yaw: 0, pitch: 0, yer: true, kos: false, egil: false, kay: 0, kayB: 0, nisan: 0, goz: O.goz,
  silah: 'tufek', sarj: {}, isi: 0, isiK: 0, dol: 0, dolT: 1, ates: 0, at: 0, tep: [0, 0], tepI: 0, sac: 0, son: 9, jet: true, jetT: 0, dal: 0, dalY: [0, 0], agir: 0,
  bek: [0, 0, 0], isn: 0, et: null, bag: null, hk: null, bagT: 0, coy: 0, zipT: 0, gp: [0, 0, 0], gyaw: 0, gpitch: 0, taze: true, hizY: 0,
});

export class IstasyonSim extends AgSim {
  // ================= kurulum =================
  kur() {
    this.kayit = kayitDuzelt(this.secenek.kayit);
    this.oy = [yeniOyuncu(0), yeniOyuncu(1)];
    this.gor = new Map(); this.tehlike = []; this.mermi = []; this._once = {}; this._dolumT = 0; this._dk = []; this._imza = ''; this._tum = []; this.guvenli = [0, 0, 0]; this._guvT = 0; this._statT = 0; this._mno = 0; this.yakin = null; this._asK = new Map();
    let b = this.secenek.bolum; if (typeof b === 'number') b = SIRA[b]; if (!SIRA.includes(b)) b = 'inis';
    this._bolumYukle(b);
    if (!this.host) return;
    this.beyin = new Map(); this.tehKayit = new Map(); this.isler = []; this.gizli = [null, null];
    this.oh = [0, 1].map(() => ({ sonHasar: 9, bek: [0, 0, 0], hak: {}, statT: 0, vurT: 0, dusT: 0, hz: [0, 0], sp: null }));
    this.yon = { zor: 1, stres: 0 }; this.takH = -9; this.takT = 0; this.say = { ...this.kayit.say };
    this.degisOrtak({ asama: 'rol', rol: [null, null], bolum: b, adim: -1, gorev: '', alt: '', ipucu: null, ger: 0, kalan: 0, dalga: null, silahlar: SILAHLAR.slice(0, SILAH_BOLUM[b]), gel: [{}, {}], parca: [0, 0], gunluk: [...this.kayit.gunluk], statik: true, yenik: false, hazir: [false, false], olay: [], icerde: 0, son: null, araT: 0, isaretle: false, secildi: [false, false] });
    for (const k of [0, 1]) this.ekle({ id: 'o' + k, t: 'oyuncu', kim: k, can: O.can, zir: O.zirh, zm: O.zirh, yer: false, dir: 0, kt: 0, isn: 1, ip: this.harita.dogus[k], bk: [0, 0, 0] });
    for (const k of [0, 1]) { this.oy[k].p = this.harita.dogus[k].slice(0, 3); this.oy[k].gp = [...this.oy[k].p]; }
    this._bolumKur(b);
  }
  _bolumYukle(id) { // iki tarafta: sabit dünya
    const h = (this.harita = bolumAl(id)); this.bolum = id;
    this._ag = null; this._imza = '?'; this.tehlike.length = 0; this.mermi.length = 0; this.gor.clear();
    this.kova = new Map(); // oyuncu çarpışması için 4 m'lik kovalar
    for (const k of h.katilar) for (let x = Math.floor((k[0] - 2) / 4); x <= Math.floor((k[3] + 2) / 4); x++) for (let z = Math.floor((k[2] - 2) / 4); z <= Math.floor((k[5] + 2) / 4); z++) { const a = x * 4096 + z; let l = this.kova.get(a); if (!l) this.kova.set(a, (l = [])); l.push(k); }
    if (this.host) this.agAl();
    this.yerelOlay('bolumYuklendi', { bolum: id });
  }
  agAl() { if (!this._ag) { this._ag = new Ag([...this.harita.katilar, ...this.harita.kopruler.map((k) => k.k)], this.harita.sinir, this.harita.atlama); this._agImza = ''; this._agGuncelle(); } return this._ag; }
  _agGuncelle() { // kapalı kapı ve çekik köprü düğümleri
    if (!this._ag || this._agImza === this._imza) return; this._agImza = this._imza; this._ag.kapali.fill(0);
    for (const v of this.v.values()) if ((v.t === 'kapi' && !v.acik) || (v.t === 'kopru' && !v.acik)) this._ag.kapat(v.t === 'kopru' ? [v.k[0], v.k[1], v.k[2] + 0.5, v.k[3], v.k[4], v.k[5] - 0.5] : v.k, true);
  }
  _bolumKur(id) { // host: varlıklar
    this.alan = null; this.alanN = null;
    for (const v of [...this.v.values()]) if (v.t !== 'oyuncu') this.sil(v.id);
    this.beyin.clear(); this.tehKayit.clear(); this.isler = []; const h = this.harita, o = '_' + id;
    for (const k of h.kapilar) this.ekle({ id: k.id + o, t: 'kapi', ad: k.id, k: k.k, acik: false });
    for (const k of h.kopruler) this.ekle({ id: k.id + o, t: 'kopru', ad: k.id, k: k.k, acik: false, sabit: false });
    for (const a of h.asansorler) this.ekle({ id: a.id + o, t: 'asansor', ad: a.id, y: a.y0, y0: a.y0, y1: a.y1, t0: 0, hiz: a.hiz, git: false });
    for (const e of h.etler) { if (e.tur === 'gunluk' && this.ortak.gunluk.includes(e.id)) continue; this.ekle({ id: e.id + o, t: 'et', ad: e.id, tur: e.tur, p: e.p, a: e.a || 0, r: e.r || O.etMesafe, ak: !!e.ak, il: 0, ...(e.silah ? { silah: e.silah, alan: [false, false] } : null), ...(e.kim ? { kim: e.kim } : null), ...(e.ekran ? { ekran: e.ekran } : null) }); }
    this._dinamik(); this.basla = this.t; this.bolumDus = 0; this.bolumOldur = 0;
    this.degisOrtak({ statik: h.statik.length > 0, olay: [], yenik: false, hazir: [false, false], isaretle: false });
    for (const k of [0, 1]) { this.isinla(k, h.dogus[k]); this.canla(k); }
  }
  etAl(ad) { return this.v.get(ad + '_' + this.bolum); }
  // ================= katılar =================
  _dinamik() { // kapı, köprü, asansör kutuları
    let im = this.bolum; const d = [];
    for (const v of this.v.values()) {
      if (v.t === 'kapi') { im += v.acik ? 'a' : 'k'; if (!v.acik) d.push(v.k); }
      else if (v.t === 'kopru') { im += v.acik ? 'u' : 'c'; if (v.acik) d.push(v.k); }
      else if (v.t === 'asansor') {
        const y = this.asansorY(v), h = this.harita.asansorler.find((a) => a.id === v.ad); im += 's'; if (!h) continue;
        let l = this._asK.get(v.id); if (!l) this._asK.set(v.id, (l = [0, ...h.siper].map(() => [0, 0, 0, 0, 0, 0])));
        const w = (k, a) => { for (let i = 0; i < 6; i++) k[i] = a[i]; };
        w(l[0], [h.x0, y - h.kalin, h.z0, h.x1, y, h.z1]); h.siper.forEach((s, i) => w(l[i + 1], [s[0], y + s[1], s[2], s[3], y + s[4], s[5]])); d.push(...l);
      }
    }
    if (im !== this._imza) { this._imza = im; this._dk = d; this._tum = [...this.harita.katilar, ...d]; this._agGuncelle(); }
  }
  asansorY(v) { return v.git ? (v.y1 < v.y0 ? Math.max(v.y1, v.y0 - (this.t - v.t0) * v.hiz) : Math.min(v.y1, v.y0 + (this.t - v.t0) * v.hiz)) : v.y; }
  yakinKati(p) { const l = this.kova.get(Math.floor(p[0] / 4) * 4096 + Math.floor(p[2] / 4)); return l ? (this._dk.length ? l.concat(this._dk) : l) : this._dk; }
  gorusVar(a, b) { return gorus(a, b, this._tum); }
  // ================= oyuncu bilgisi =================
  rol(k = this.ben) { return this.ortak.rol?.[k] || null; }
  gel(k = this.ben) { return this.ortak.gel?.[k] || {}; }
  ov(k = this.ben) { return this.v.get('o' + k); }
  goz(o = this.oy[this.ben]) { const p = o.no === this.ben ? o.p : o.gp; return [p[0], p[1] + o.goz, p[2]]; }
  yon3(o = this.oy[this.ben]) { return bakis(o.yaw, o.pitch); }       // o.yaw/o.pitch geri tepme dahil
  tasiyor(k = this.ben) { for (const v of this.v.values()) if (v.t === 'pil' && v.tas === k) return v; return null; }
  nisanNoktasi(en = 80) { const a = this.goz(), d = this.yon3(), r = isinDunya(a, d, en, this._tum), m = r ? r.m : en; return [a[0] + d[0] * m, a[1] + d[1] * m, a[2] + d[2] * m]; }
  yetenekDurum(n) { const r = this.rol(); if (!r) return null; const y = ROLLER[r].yetenek[n], tam = bekleme(r, n, this.gel()), kal = Math.max(0, this.oy[this.ben].bek[n] - this.t); return { ...y, tam, kalan: kal, oran: 1 - kal / tam }; }
  oyuncuPaket(o) {
    const b = (o.yer ? 1 : 0) | (o.kos ? 2 : 0) | (o.egil ? 4 : 0) | (o.nisan > 0.5 ? 8 : 0) | (o.kay > 0 ? 16 : 0) | (o.dol > 0 ? 32 : 0) | (o.dal > 0 ? 64 : 0) | (o.jetT > 0 ? 128 : 0);
    return [y2(o.p[0]), y2(o.p[1]), y2(o.p[2]), y2(o.yaw), y2(o.pitch), b, SILAH_SIRA.indexOf(o.silah), o.at, o.isn, o.et || o.bag || 0, y2(o.agir)];
  }
  oyuncuAc(o, q) {
    if (!Array.isArray(q) || q.length < 11 || !q.slice(0, 9).every(sayi)) return;
    const b = q[5], ilk = o.taze; o.taze = false;
    const uz = Math.hypot(q[0] - o.p[0], q[1] - o.p[1], q[2] - o.p[2]);
    o.p = [kis(q[0], -200, 200), kis(q[1], -200, 200), kis(q[2], -200, 200)];
    if (ilk || uz > 6) { o.gp = [...o.p]; o._a = [...o.p]; } else o._a = [...o.gp]; o._u = 0; o._ya = o.gyaw; o._pa = o.gpitch;
    o.yaw = q[3]; o.pitch = kis(q[4], -1.6, 1.6);
    o.yer = !!(b & 1); o.kos = !!(b & 2); o.egil = !!(b & 4); o.nisan = b & 8 ? 1 : 0; o.kay = b & 16 ? 1 : 0; o.dol = b & 32 ? 1 : 0; o.dal = b & 64 ? 1 : 0; o.jetT = b & 128 ? 1 : 0;
    o.silah = SILAH_SIRA[q[6]] || 'tufek'; o.isn = q[8]; o.et = typeof q[9] === 'string' ? q[9] : null; o.agir = q[10];
    const n = q[7] - o.at; o.at = q[7]; o.goz = this.ov(o.no)?.yer ? O.gozYerde : o.egil || o.kay ? O.gozEgik : O.goz;
    if (!ilk && n > 0 && n < 12) this.yerelOlay('esAtes', { kim: o.no, silah: o.silah, n, p: [o.p[0], o.p[1] + o.goz, o.p[2]], yon: bakis(o.yaw, o.pitch) });
  }
  ekDurum() { const e = this.oy[1]; return { es: [...e.p, e.yaw], isn: e.isn, bek: this.oh[1].bek }; } // misafirin son yeri
  ekYukle(ek) {
    const o = this.oy[this.ben]; if (this.ortak.bolum && this.ortak.bolum !== this.bolum) this._bolumYukle(this.ortak.bolum);
    this.tehlike.length = 0; this.mermi.length = 0; this.gor.clear(); this._dinamik(); const v = this.ov();
    if (ek && o.isn === 0 && v && ek.isn === v.isn && nokta(ek.es?.slice(0, 3))) { o.isn = v.isn; o.p = ek.es.slice(0, 3); this.guvenli = [...o.p]; this.yerelOlay('bakisAyarla', { yaw: ek.es[3], pitch: 0 }); } // sayfası yenilenen misafir
    if (ek?.bek) o.bek = [...ek.bek]; this._doldur(o);
  }
  _doldur(o) { for (const s of SILAHLAR) o.sarj[s] = sarjorBoy(s, this.gel(o.no)); }
  _duyur(ad, veri) {
    if (ad === 'tehlike') this.tehlike.push({ ...veri, gt: 0 });
    else if (ad === 'tehlikeSil') { this.tehlike.length = 0; }
    else if (ad === 'patlama' && veri.kim === this.ben && !veri.yerel) return; // atan zaten gördü
    else if (ad === 'yetenek' && veri.uzak && veri.kim === this.ben) return;
    else if (ad === 'firlat') { if (veri.kim === this.ben) return; this.mermi.push({ no: ++this._mno, tur: veri.tur, kim: veri.kim, p: [...veri.p], v: [...veri.v], t: 0, omur: veri.tur === 'bomba' ? YETENEK.bomba.fitil : 3, g: veri.tur === 'bomba' ? YETENEK.bomba.agirlik : SILAH.balyoz.agirlik, sahte: true }); }
    else if (ad === 'yetenekRed' && veri.kim === this.ben) this.oy[this.ben].bek[veri.n] = this.t + (veri.kalan || 0);
    super._duyur(ad, veri);
  }
  // ================= kendi oyuncun =================
  adimYerel(dt, g) {
    g = g || {}; const o = this.oy[this.ben], on = this._once; this._once = g; const ov = this.ov();
    if (this.ortak.bolum && this.ortak.bolum !== this.bolum) this._bolumYukle(this.ortak.bolum);
    this._dinamik();
    if (!ov) return;
    if (ov.isn !== o.isn) { o.isn = ov.isn; o.p = ov.ip.slice(0, 3); o.v = [0, 0, 0]; o.bag = o.et = o.hk = null; o.kay = o.dal = 0; o.tep = [0, 0]; this.guvenli = [...o.p]; this.yerelOlay('bakisAyarla', { yaw: ov.ip[3] || 0, pitch: 0 }); this._doldur(o); }
    const bas = (a) => !!g[a] && !on[a], asama = this.ortak.asama;
    this._rolT = (this._rolT || 0) - dt; if (asama === 'rol' && ROL.includes(g.rol) && !this.ortak.rol[this.ben] && this._rolT <= 0) { this._rolT = 0.6; this.istek('rol', { r: g.rol }); }
    if (bas('hazir') || (bas('etkiles') && asama === 'ara')) this.istek('hazir', {});
    if (g.al && g.al !== on.al) this.istek('gelistir', { id: String(g.al) });
    if (sayi(g.yaw)) o.yaw = g.yaw + o.tep[1]; if (sayi(g.pitch)) o.pitch = kis(g.pitch + o.tep[0], -1.54, 1.54);
    const oyun = asama === 'oyun' || asama === 'ara';
    for (let i = 0; i < 2; i++) o.tep[i] *= Math.exp(-dt * (o.son < 0.16 ? 1.8 : 9)); // ateş sürerken tırmanır, bırakınca döner
    this._hareket(dt, o, ov, oyun ? g : {}, bas, oyun);
    this._etkilesim(dt, o, ov, g, bas, on, oyun);
    if (asama === 'oyun') { this._silah(dt, o, ov, g, on); if (!ov.yer && !this.ortak.yenik) for (let n = 0; n < 3; n++) if (bas('y' + (n + 1))) this._yetenek(n, o); }
  }
  _hareket(dt, o, ov, g, bas, oyun) {
    const yerde = ov.yer, bag = !!o.bag, tas = !!this.tasiyor();
    let x = kis(+g.x || 0, -1, 1), z = kis(+g.ileri || 0, -1, 1); const b = Math.hypot(x, z); if (b > 1) { x /= b; z /= b; }
    if (bag) { o.bagT = b > 0.5 ? o.bagT + dt : 0; if (o.bagT > 0.18 || bas('zipla') || yerde) this._ayril(o); else x = z = 0; }
    const f = [-Math.sin(o.yaw), -Math.cos(o.yaw)], r = [Math.cos(o.yaw), -Math.sin(o.yaw)];
    const wx = r[0] * x + f[0] * z, wz = r[1] * x + f[1] * z;
    o.nisan = kis(o.nisan + (g.nisan && !yerde && !bag && !tas && o.dal <= 0 && o.dol <= 0 && oyun ? dt : -dt) / 0.16, 0, 1);
    o.egil = !!g.egil && !yerde; o.kos = !!g.kos && z > 0.3 && !o.egil && !g.nisan && o.son > 0.25 && !yerde && !tas;
    let hiz = yerde ? O.yerde : tas ? O.tasi : o.egil ? O.egil : o.nisan > 0.5 ? O.nisan : o.kos ? O.kos : O.yuru;
    if (o.agir > 0) hiz *= 0.85;
    // kayma: koşarken eğil
    o.kayB -= dt;
    if (bas('egil') && o.yer && Math.hypot(o.v[0], o.v[2]) > 6.4 && o.kayB <= 0 && !yerde && !tas) { const u = Math.hypot(o.v[0], o.v[2]); o.kay = O.kaySure; o.kayB = O.kaySure + O.kayBekleme; o.v[0] *= O.kayHiz / u; o.v[2] *= O.kayHiz / u; this.yerelOlay('kaydi', {}); }
    if (o.dal > 0) { // atılma
      o.dal -= dt; o.v = [o.dalY[0] * YETENEK.atilma.hiz, 0, o.dalY[1] * YETENEK.atilma.hiz];
      for (const [id, q] of this.gor) if (!o.dalV.includes(id) && this.v.get(id)?.t === 'dusman' && Math.hypot(q.p[0] - o.p[0], (q.p[1] - o.p[1]) * 0.6, q.p[2] - o.p[2]) < YETENEK.atilma.r + DUSMAN[this.v.get(id).tur].yaricap) { o.dalV.push(id); this.istek('carp', { id }); this.yerelOlay('isabet', { id, tur: this.v.get(id).tur, bolge: 'govde', hasar: YETENEK.atilma.hasar, p: [...q.p], carp: true }); }
      if (o.dal <= 0) { o.v[0] *= 0.3; o.v[2] *= 0.3; }
    } else if (o.kay > 0) { o.kay -= dt; const s = Math.exp(-dt * 0.9); o.v[0] *= s; o.v[2] *= s; if (!g.egil && o.kay < O.kaySure - 0.25) o.kay = 0; }
    else {
      const a = Math.min(1, dt * (o.yer ? O.ivme : 0)); if (o.yer) { o.v[0] += (wx * hiz - o.v[0]) * a; o.v[2] += (wz * hiz - o.v[2]) * a; }
      else if (b > 0.05) { const u = Math.max(hiz, Math.min(9, Math.hypot(o.v[0], o.v[2]))); o.v[0] += wx * O.havaIvme * dt; o.v[2] += wz * O.havaIvme * dt; const n = Math.hypot(o.v[0], o.v[2]); if (n > u) { o.v[0] *= u / n; o.v[2] *= u / n; } }
    }
    // zıplama + havada bir itici
    o.coy = o.yer ? 0.12 : o.coy - dt; o.zipT = bas('zipla') && !bag ? 0.12 : o.zipT - dt; o.jetT -= dt;
    if (!yerde && o.zipT > 0) {
      if (o.coy > 0) { o.v[1] = O.zipla * (tas ? 0.8 : 1); o.coy = o.zipT = 0; o.kay = 0; o.yer = false; this.yerelOlay('zipladi', {}); }
      else if (o.jet && !tas) { o.v[1] = Math.max(o.v[1], 0) * 0.4 + O.jet; o.jet = false; o.zipT = 0; o.jetT = 0.3; this.yerelOlay('jet', {}); }
    }
    if (o.dal <= 0) o.v[1] = Math.max(-22, o.v[1] - O.yercekimi * dt);
    const e = [...o.p], yerdeydi = o.yer, dus = o.v[1], d = [o.v[0] * dt, o.v[1] * dt, o.v[2] * dt], kat = this.yakinKati(o.p);
    const s = tasi(o.p, d, kat);
    for (const i of [0, 2]) if (Math.abs(o.p[i] - e[i]) < Math.abs(d[i]) * 0.4) o.v[i] *= 0.5;
    o.yer = !!s.yer; if (s.tavan && o.v[1] > 0) o.v[1] = 0;
    if (!o.yer && yerdeydi && o.v[1] <= 0 && o.dal <= 0) { const q = [...o.p], c = tasi(q, [0, -0.45, 0], kat, false); if (c.yer) { o.p = q; o.yer = true; } } // basamak inişi
    if (o.yer) { if (!yerdeydi && dus < -3) this.yerelOlay('indi', { hiz: -dus }); o.v[1] = -0.5; o.jet = true; }
    o.hizY = Math.hypot(o.p[0] - e[0], o.p[2] - e[2]) / dt;
    const gz = yerde ? O.gozYerde : o.egil || o.kay > 0 ? O.gozEgik : O.goz; o.goz += (gz - o.goz) * Math.min(1, dt * 14);
    // boşluk: son güvenli yere
    this._guvT += dt; if (o.yer && this._guvT > 0.35 && s.yer && !this._dk.includes(s.yer)) { this.guvenli = this._guvS || [...o.p]; this._guvS = [...o.p]; this._guvT = 0; }
    const as = [...this.v.values()].find((v) => v.t === 'asansor' && v.git), alt = as ? this.asansorY(as) - 5 : this.harita.dusme;
    if (o.p[1] < alt) { const h = as && this.harita.asansorler[0]; o.p = h ? [(h.x0 + h.x1) / 2, this.asansorY(as) + 0.3, (h.z0 + h.z1) / 2] : [...this.guvenli]; this._guvS = null; o.v = [0, 0, 0]; this.yerelOlay('boslukta', {}); this.istek('bosluk', {}); }
    if (this.ortak.statik) { this._statT -= dt; if (this._statT <= 0) for (const c of this.harita.statik) if (o.p[1] < 1.6 && Math.hypot(o.p[0] - c[0], o.p[2] - c[1]) < c[2]) { this._statT = 0.5; this.istek('statik', {}); this.yerelOlay('statik', { p: [c[0], 0, c[1]] }); break; } }
  }
  // ---- etkileşim (E) ----
  yakinEt() { // önündeki kullanılabilir nesne: { id, tur, v }
    const o = this.oy[this.ben], a = [o.p[0], o.p[1] + 1, o.p[2]], d = this.yon3(); let iyi = null, m = 1e9; const tas = this.tasiyor();
    for (const v of this.v.values()) {
      let tur, p, r = O.etMesafe;
      if (v.t === 'et') { if (!v.ak || v.bitti) continue; tur = v.tur; p = v.p; r = v.r; if (tur === 'yuva' ? !tas || v.dolu : !!tas) continue; if (tur === 'dolap' && v.alan?.[this.ben]) continue; if (tur === 'koltuk' && this.oy[1 - this.ben].et === v.id) continue; } // kabin tek kişilik
      else if (v.t === 'pil') { if (tas || v.tas !== null || v.yuva) continue; tur = 'pil'; p = v.p; }
      else if (v.t === 'oyuncu') { if (v.kim === this.ben || !v.yer) continue; tur = 'oyuncu'; p = this.oy[v.kim].gp; r = 2.6; }
      else continue;
      const x = p[0] - a[0], z = p[2] - a[2], u = Math.hypot(x, z); if (u > r || Math.abs(p[1] - o.p[1]) > 2.4) continue;
      const c = u < 0.5 ? 1 : (x * d[0] + z * d[2]) / (u * Math.hypot(d[0], d[2]) || 1); if (c < 0.35 && u > 1.1) continue;
      const s = u - c * 1.5 - (tur === 'oyuncu' ? 3 : 0) + (tur === 'gunluk' ? 0.4 : 0); if (s < m) { m = s; iyi = { id: v.id, tur, v, p }; }
    }
    return iyi;
  }
  _ayril(o) { if (o.bag) { this.yerelOlay('ayrildi', { id: o.bag }); o.bag = null; o.hk = null; o.bagT = 0; } }
  _etkilesim(dt, o, ov, g, bas, on, oyun) {
    if (!oyun || ov.yer) { this._ayril(o); o.et = null; this.yakin = null; return; }
    if (o.bag) {
      const v = this.v.get(o.bag); if (!v || !v.ak || v.bitti) { this._ayril(o); return; }
      if (o.hk) { const h = o.hk; h.faz = (h.faz + dt / 1.7) % 1; h.kilit -= dt; } // ibre: 0..1 tur
      if (bas('etkiles')) {
        if (v.tur === 'terminal') { const h = o.hk; if (h.kilit <= 0) { const f = Math.abs(((h.faz - h.hedef + 1.5) % 1) - 0.5); if (f < h.gen) { this.istek('hackVur', { id: v.id }); h.hedef = (h.hedef + 0.3 + Math.random() * 0.4) % 1; h.seri++; h.kilit = 0.35; this.yerelOlay('hackIyi', { seri: h.seri }); } else { h.kilit = 0.7; h.seri = 0; this.yerelOlay('hackKotu', {}); } } }
        else if (v.tur === 'kule') { this.istek('cevir', { id: v.id }); this.yerelOlay('cevirdi', {}); }
        else if (v.tur !== 'koltuk') { this._ayril(o); return; }
      }
      const n = g.sifre | 0; if (n >= 1 && n <= 5 && n !== (on.sifre | 0) && (v.tur === 'pano' || v.tur === 'konsol')) { this.istek('sifre', { id: v.id, n }); this.yerelOlay('tusladi', { n }); }
      if (v.tur === 'konsol') {
        if (g.haritaIsaret && g.haritaIsaret !== on.haritaIsaret) this.istek('isaret', { p: g.haritaIsaret });
        if (g.haritaVur && g.haritaVur !== on.haritaVur) this.istek('simsek', { p: g.haritaVur });
      }
      if (v.tur === 'koltuk' && g.secim && g.secim !== on.secim) this.istek('secim', { id: v.id, s: String(g.secim) });
      return;
    }
    if (g.atla && !on.atla) this.istek('atla', {});
    const y = (this.yakin = this.yakinEt());
    if (o.et) { if (!g.etkiles || !y || y.id !== o.et) o.et = null; return; }
    if (!bas('etkiles')) { if (g.etkiles && y && (TUT.has(y.tur) || y.tur === 'oyuncu')) o.et = y.id; return; }
    if (!y) { if (this.tasiyor()) this.istek('birak', {}); else { if (this.harita.adimlar[this.ortak.adim]?.atla) this.istek('atla', {}); this._doldurBasla(o); } return; }
    if (TUT.has(y.tur) || y.tur === 'oyuncu') o.et = y.id;
    else if (BAG.has(y.tur)) { o.bag = y.id; o.bagT = 0; if (y.tur === 'terminal') o.hk = { faz: 0, hedef: 0.5, gen: 0.085, seri: 0, kilit: 0.2 }; this.yerelOlay('baglandi', { id: y.id, tur: y.tur }); if (y.tur === 'kule') this.istek('kuleBak', { id: y.id }); }
    else if (y.tur === 'tezgah') this.yerelOlay('tezgahAc', {});
    else this.istek('tik', { id: y.id });
  }
  // ---- silah ----
  _doldurBasla(o) { const s = o.silah, S = SILAH[s]; if (!S.sarjor || o.dol > 0 || (o.sarj[s] ?? 0) >= sarjorBoy(s, this.gel())) return; o.dol = o.dolT = S.doldur * (1 - 0.18 * (this.gel().doldurma || 0)); this.yerelOlay('doldur', { silah: s, sn: o.dol }); }
  silahSec(s) { const o = this.oy[this.ben]; if (o.silah === s || !this.ortak.silahlar?.includes(s)) return; o.silah = s; o.dol = 0; o.ates = 0.32; o.tepI = 0; this.yerelOlay('silahDegis', { silah: s }); }
  _silah(dt, o, ov, g, on) {
    o.son += dt; o.ates -= dt; o.sac = Math.max(0, o.sac - dt * 5); if (o.son > 0.28) o.tepI = 0;
    const gel = this.gel();
    if (o.agir > 0) { o.agir -= dt; if (o.silah !== 'balyoz') { o.onceki = o.silah; o.silah = 'balyoz'; o.dol = 0; } if (o.agir <= 0 || ov.yer) { o.agir = 0; o.silah = o.onceki || 'tufek'; o.ates = 0.3; this.yerelOlay('silahDegis', { silah: o.silah }); } }
    else {
      const n = g.silah | 0;
      if (n && n !== (on.silah | 0) && !o.bag) { if (n === 5) this._doldurBasla(o); else if (SILAHLAR[n - 1]) { if (SILAHLAR[n - 1] === o.silah) this._doldurBasla(o); else if (!ov.yer) this.silahSec(SILAHLAR[n - 1]); } }
      if (g.doldur && !on.doldur) this._doldurBasla(o);
      if (ov.yer && o.silah !== 'tufek') { o.silah = 'tufek'; o.dol = 0; }
    }
    const S = SILAH[o.silah];
    if (S.isi || o.isi > 0) { if (o.isiK > 0) { o.isiK -= dt; o.isi = Math.max(0, o.isiK / SILAH.isin.kilit); if (o.isiK <= 0) { o.isi = 0; this.yerelOlay('sogudu', {}); } } else if (o.son > 0.35 || o.silah !== 'isin') o.isi = Math.max(0, o.isi - SILAH.isin.sogu * dt); }
    if (o.dol > 0) { o.dol -= dt; if (o.dol <= 0) { o.dol = 0; o.sarj[o.silah] = sarjorBoy(o.silah, gel); this.yerelOlay('doldu', { silah: o.silah }); } return; }
    if (S.sarjor && ((o.sarj[o.silah] ?? 0) <= 0 ? o.son > 0.18 : o.son > 3.5 && o.sarj[o.silah] < sarjorBoy(o.silah, gel) * 0.6 && !g.ates)) { this._doldurBasla(o); return; }
    if (o.bag || o.dal > 0 || this.tasiyor() || this.ortak.yenik) return;
    if (S.sarjor && (o.sarj[o.silah] ?? 0) <= 0) return; // boş şarjörle ateş yok: kısa sessizlikten sonra kendiliğinden doldurur
    this._tetik = g.ates && !on.ates ? 0.16 : (this._tetik || 0) - dt;
    if (!(S.otomatik ? g.ates : this._tetik > 0) || o.ates > 0) return;
    if (S.isi && o.isiK > 0) { if (g.ates && !on.ates) this.yerelOlay('bosTik', {}); return; }
    this._atesEt(o, ov, S, gel);
  }
  _atesEt(o, ov, S, gel) {
    const s = o.silah; this._tetik = 0; o.ates = Math.max(o.ates, -0.016) + (1 / S.hiz) * (ov.yer ? 1.6 : 1); o.son = 0; o.at++;
    if (S.sarjor) o.sarj[s]--;
    if (S.isi) { o.isi += S.isi * (1 - 0.22 * (gel.sogutma || 0)); if (o.isi >= 1) { o.isi = 1; o.isiK = S.kilit; this.yerelOlay('asiriIsi', {}); } }
    const c = S.sac, ac = (c.kalca + (c.nisan - c.kalca) * o.nisan + Math.min(o.sac, c.en - c.kalca > 0 ? c.en - c.kalca : 0) * (1 - 0.7 * o.nisan)) * (o.yer ? 1 : 1.35) * (o.hizY > 6 ? 1.25 : 1) * (ov.yer ? 1.6 : 1) * (o.egil ? 0.8 : 1); o.sac += c.artis;
    const a = this.goz(o), f = this.yon3(o), sag = [Math.cos(o.yaw), 0, -Math.sin(o.yaw)], ust = [sag[1] * f[2] - sag[2] * f[1], sag[2] * f[0] - sag[0] * f[2], sag[0] * f[1] - sag[1] * f[0]];
    const yonler = []; for (let i = 0; i < S.tane; i++) { const r = Math.tan(ac * DER) * Math.sqrt(Math.random()), q = Math.random() * 6.2832, x = r * Math.cos(q), y = r * Math.sin(q), d = [0, 1, 2].map((j) => f[j] + sag[j] * x + ust[j] * y), u = Math.hypot(...d); yonler.push(d.map((j) => j / u)); }
    const uc = [], iz = [];
    if (S.mermi) { for (const d of yonler) { const m = { no: ++this._mno, tur: s, kim: this.ben, p: [a[0] + d[0] * 0.4, a[1] + d[1] * 0.4 - 0.05, a[2] + d[2] * 0.4], v: d.map((j) => j * S.mermi), t: 0, omur: 2, g: S.agirlik || 0, sahte: false }; this.mermi.push(m); if (s === 'balyoz') this.istek('firlat', { tur: s, p: yuvP(m.p), v: yuvP(m.v) }); uc.push(null); } }
    else {
      const vur = new Map();
      for (const d of yonler) { const r = this.atisTest(a, d, S.menzil); uc.push(r ? r.p : [a[0] + d[0] * S.menzil, a[1] + d[1] * S.menzil, a[2] + d[2] * S.menzil]); if (!r) continue; if (r.id) { const k = r.id + '|' + r.b; const v = vur.get(k); if (v) v.n++; else vur.set(k, { ...r, n: 1 }); } else iz.push({ p: r.p, n: r.n }); }
      if (vur.size) { for (const r of vur.values()) this._isabet(r, s, gel, r.n); this.istek('vur', { s, v: [...vur.values()].map((r) => [r.id, r.b, r.n]) }); }
    }
    this.yerelOlay('ates', { silah: s, p: a, yon: f, uc, iz, bos: S.sarjor ? o.sarj[s] === 0 : false });
    const t = tepmeAl(s, o.tepI++), k = (1 - 0.22 * (gel.denge || 0)) * (1 - 0.3 * o.nisan) * (o.egil ? 0.8 : 1); o.tep[0] += t[0] * k; o.tep[1] += t[1] * k; // yalnız görüntü değil: mermi de oraya gider
  }
  // Ateş ışını: önce düşman, sonra dünya. { p, m, id?, b?, acik?, n? } | null
  atisTest(a, d, en) {
    const w = isinDunya(a, d, en, this._tum); let m = w ? w.m : en, iyi = null;
    for (const [id, g] of this.gor) { const e = this.v.get(id); if (!e || e.t !== 'dusman' || e.can <= 0) continue; const r = isinDusman(a, d, e.tur, g.p, g.a, e.kal > 0, e.acik, m); if (r && r.m < m) { m = r.m; iyi = { id, b: r.b, acik: r.acik, m, p: [a[0] + d[0] * m, a[1] + d[1] * m, a[2] + d[2] * m] }; } }
    return iyi || (w ? { p: w.p, n: w.n, m: w.m } : null);
  }
  _isabet(r, s, gel, n = 1) {
    const e = this.v.get(r.id), g = this.gor.get(r.id); if (!e || !g) return; const h = e.kub || (e.evre === 1 && r.b !== 'sol' && r.b !== 'sag') ? 0 : hasarHesap(s, r.m, r.b, gel, e.tur, r.acik) * n;
    const can = r.b === 'kalkan' ? e.kal : r.b === 'sol' || r.b === 'sag' ? e[r.b] : e.can; if (r.b !== 'kalkan') g.bekH = (g.bekH || 0) + h;
    this.yerelOlay('isabet', { id: r.id, tur: e.tur, bolge: r.b, zayif: !!r.acik, hasar: Math.round(h), p: r.p, olum: r.b !== 'kalkan' && e.tur !== 'kale' && can - g.bekH <= 0 });
  }
  // ---- yetenekler ----
  _yetenek(n, o) {
    const rol = this.rol(); if (!rol || o.bag) return; const y = ROLLER[rol].yetenek[n];
    if (o.bek[n] > this.t || (y.id === 'agir' && this.tasiyor())) { this.yerelOlay('yetenekBekle', { n, kalan: o.bek[n] - this.t }); return; }
    const veri = { n }; const a = this.goz(o), d = this.yon3(o);
    if (y.id === 'taret') {
      const r = isinDunya(a, d, YETENEK.taret.uzak, this._tum), m = r ? Math.max(0.6, r.m - 0.35) : 3.5, q = [a[0] + d[0] * m, a[1] + d[1] * m, a[2] + d[2] * m], z = isinDunya([q[0], q[1] + 0.05, q[2]], [0, -1, 0], 6, this._tum);
      if (!z) { this.yerelOlay('yetenekBekle', { n, kalan: 0, yersiz: true }); return; } veri.p = yuvP(z.p); veri.a = y2(o.yaw);
    } else if (y.id === 'bomba') {
      const B = YETENEK.bomba, v = [d[0] * B.hiz, d[1] * B.hiz + 2.4, d[2] * B.hiz], p = [a[0] + d[0] * 0.5, a[1], a[2] + d[2] * 0.5];
      this.mermi.push({ no: ++this._mno, tur: 'bomba', kim: this.ben, p, v, t: 0, omur: B.fitil, g: B.agirlik, sahte: false }); veri.p = yuvP(p); veri.v = yuvP(v);
    } else if (y.id === 'atilma') {
      const u = Math.hypot(o.v[0], o.v[2]); o.dalY = u > 1.5 ? [o.v[0] / u, o.v[2] / u] : [-Math.sin(o.yaw), -Math.cos(o.yaw)]; o.dal = YETENEK.atilma.sure; o.dalV = []; o.kay = 0;
    } else if (y.id === 'agir') { o.agir = YETENEK.agir.sure; o.ates = 0.45; }
    o.bek[n] = this.t + bekleme(rol, n, this.gel()); this.istek('yetenek', veri); this.yerelOlay('yetenek', { kim: this.ben, id: y.id, p: veri.p || [...o.p] });
  }
  // ================= iki tarafta =================
  adimHer(dt) {
    if (!this.bagli) return;
    if (this.host) this._dinamik();
    // eş
    const e = this.oy[1 - this.ben]; if (e._a) { e._u = Math.min(1.3, (e._u || 0) + dt / 0.06); for (let i = 0; i < 3; i++) e.gp[i] = e._a[i] + (e.p[i] - e._a[i]) * e._u; const s = Math.min(1, dt * 16); e.gyaw += Math.atan2(Math.sin(e.yaw - e.gyaw), Math.cos(e.yaw - e.gyaw)) * s; e.gpitch += (e.pitch - e.gpitch) * s; }
    const k = this.oy[this.ben]; k.gp = k.p; k.gyaw = k.yaw; k.gpitch = k.pitch;
    // robotların görünen yeri
    for (const v of this.v.values()) {
      if (v.t !== 'dusman') continue; let g = this.gor.get(v.id); const b = this.host ? this.beyin.get(v.id) : null;
      if (!g) this.gor.set(v.id, (g = { p: [...v.p], a: v.a, A: [...v.p], B: v.p, u: 1, bekH: 0, can: v.can }));
      if (v.can !== g.can) { g.bekH = Math.max(0, (g.bekH || 0) - Math.max(0, g.can - v.can)); g.can = v.can; } else if (g.bekH) g.bekH = Math.max(0, g.bekH - dt * 25);
      if (b) { g.p[0] = b.p[0]; g.p[1] = b.p[1]; g.p[2] = b.p[2]; g.a = b.a; continue; }
      if (g.B !== v.p) { const u = Math.hypot(v.p[0] - g.p[0], v.p[1] - g.p[1], v.p[2] - g.p[2]); g.A = u > 8 ? [...v.p] : [...g.p]; g.B = v.p; g.u = 0; }
      g.u = Math.min(1.25, g.u + dt / 0.11); for (let i = 0; i < 3; i++) g.p[i] = g.A[i] + (g.B[i] - g.A[i]) * g.u;
      g.a += Math.atan2(Math.sin(v.a - g.a), Math.cos(v.a - g.a)) * Math.min(1, dt * 12);
    }
    for (const id of this.gor.keys()) if (!this.v.has(id)) this.gor.delete(id);
    this._mermiler(dt); this._tehlikeler(dt);
  }
  _kubbeler() { const l = []; for (const v of this.v.values()) if (v.t === 'kubbe') l.push(v); return l; }
  _mermiler(dt) { // oyuncuların uçan mermileri
    for (const m of this.mermi) {
      m.t += dt; m.v[1] -= m.g * dt; const h = Math.hypot(...m.v), d = m.v.map((x) => x / h), en = h * dt, r = this.atisTest(m.p, d, en);
      if (r || m.t >= m.omur) {
        if (r) m.p = [...r.p]; m.bitti = true;
        if (m.tur === 'isin') { if (!m.sahte && r?.id) { const o = this.goz(); r.m = Math.hypot(m.p[0] - o[0], m.p[1] - o[1], m.p[2] - o[2]); this._isabet(r, 'isin', this.gel()); this.istek('vur', { s: 'isin', v: [[r.id, r.b, 1]] }); } this.yerelOlay('mermiCarpti', { tur: m.tur, p: m.p, n: r?.n || null, kim: m.kim, dusman: r?.id || null }); }
        else if (!m.sahte) { this.istek('patla', { tur: m.tur, p: yuvP(m.p) }); this.yerelOlay('patlama', { tur: m.tur, p: m.p, r: m.tur === 'bomba' ? YETENEK.bomba.r : SILAH.balyoz.patlama, kim: this.ben, yerel: true }); }
      } else for (let i = 0; i < 3; i++) m.p[i] += m.v[i] * dt;
    }
    if (this.mermi.some((m) => m.bitti)) this.mermi = this.mermi.filter((m) => !m.bitti);
  }
  // Düşman saldırıları: isabeti HERKES KENDİ ekranında, kendi oyuncusu için belirler (gecikmede adil).
  _tehlikeler(dt) {
    if (!this.tehlike.length) return; const o = this.oy[this.ben], ov = this.ov(), kub = this._kubbeler();
    const can = ov && !ov.yer && !this.ortak.yenik && o.dal <= 0, g = [o.p[0], o.p[1] + (o.egil || o.kay > 0 ? 0.55 : 0.85), o.p[2]], yarim = o.egil || o.kay > 0 ? 0.35 : 0.6;
    const kubbede = (p) => kub.some((k) => Math.hypot(p[0] - k.p[0], p[1] - k.p[1], p[2] - k.p[2]) < k.r);
    const vur = (h, yon, itme) => { if (h.vurdu) return; h.vurdu = true; this.istek('hasar', { h: h.id }); if (itme) { o.v[0] += yon[0] * itme; o.v[2] += yon[2] * itme; o.v[1] = Math.max(o.v[1], itme * 0.5); o.yer = false; } this.yerelOlay('hasarAldim', { miktar: h.h, yon, tur: h.tur }); };
    for (const h of this.tehlike) {
      h.gt += dt;
      if (h.tur === 'mermi') {
        const a = [...h.p]; for (let i = 0; i < 3; i++) h.p[i] += h.v[i] * dt;
        if (!h.delme) {
          const w = isinDunya(a, h.v.map((x) => x / h.hz), h.hz * dt, this._tum); if (w) { h.bitti = true; this.yerelOlay('mermiCarpti', { tur: 'dusman', p: w.p, n: w.n, kim: -1 }); continue; }
          if (kub.length && !kubbede(a) && kubbede(h.p)) { h.bitti = true; this.yerelOlay('kalkanVurdu', { p: [...h.p] }); continue; }
          if (this.host) for (const v of this.v.values()) if (v.t === 'taret' && Math.hypot(v.p[0] - h.p[0], v.p[1] + 0.6 - h.p[1], v.p[2] - h.p[2]) < 0.7) { this.degis(v, { can: v.can - h.h * 1.5 }); h.bitti = true; }
        }
        if (h.gt > h.omur) h.bitti = true;
        if (can && !h.vurdu) { const dy = Math.max(0, Math.abs(h.p[1] - g[1]) - yarim), x = h.p[0] - g[0], z = h.p[2] - g[2]; if (Math.hypot(x, dy, z) < h.r + 0.34) { const u = h.hz || 1; vur(h, [h.v[0] / u, 0, h.v[2] / u], h.itme); if (!h.delme) h.bitti = true; } }
      } else if (h.tur === 'alan') {
        if (h.gt >= h.sn && !h.oldu) {
          h.oldu = true; h.bitti = true; const x = o.p[0] - h.p[0], z = o.p[2] - h.p[2], u = Math.hypot(x, z);
          this.yerelOlay('alanPatladi', { p: h.p, r: h.r, yerde: !!h.yerde, sekil: h.sekil });
          if (can && u < h.r + 0.25 && Math.abs(o.p[1] - h.p[1]) < (h.yerde ? 0.55 : 2.2) && !(h.yerde ? !o.yer && o.p[1] > h.p[1] + 0.25 : kubbede(g))) vur(h, [x / (u || 1), 0, z / (u || 1)], h.itme);
          if (this.host) for (const v of this.v.values()) if (v.t === 'taret' && Math.hypot(v.p[0] - h.p[0], v.p[2] - h.p[2]) < h.r + 0.4 && Math.abs(v.p[1] - h.p[1]) < 2) this.degis(v, { can: v.can - h.h * 2 });
        }
      } else if (h.tur === 'cizgi') {
        if (h.gt >= h.sn) { h.bitti = true; this.yerelOlay('cizgiAtes', { p: h.p, q: h.q }); const d = [0, 1, 2].map((i) => h.q[i] - h.p[i]), u = Math.hypot(...d), t = kis(((g[0] - h.p[0]) * d[0] + (g[1] - h.p[1]) * d[1] + (g[2] - h.p[2]) * d[2]) / (u * u), 0, 1), c = [0, 1, 2].map((i) => h.p[i] + d[i] * t);
          if (can && Math.hypot(c[0] - g[0], Math.max(0, Math.abs(c[1] - g[1]) - yarim), c[2] - g[2]) < 0.5 && !kubbede(g) && gorus(h.p, c, this._tum)) vur(h, d.map((x) => x / u)); }
      } else if (h.tur === 'tarama') { // dönen alçak ışın: zıpla ya da sütun arkasına geç
        const f = (h.gt - h.sn) / h.sure; if (f >= 1) { h.bitti = true; continue; } if (f < 0) continue;
        const a = h.a0 + h.don * f, x = g[0] - h.p[0], z = g[2] - h.p[2], u = Math.hypot(x, z); h.aci = a; h.son ??= h.a0;
        const fark = (q) => { const k = Math.atan2(-x, -z) - q; return Math.atan2(Math.sin(k), Math.cos(k)); }, b0 = fark(h.son), b1 = fark(a); h.son = a;
        if (can && u < h.menzil && Math.abs(b1) < 0.6 && (b0 * b1 <= 0 || Math.abs(b1) < 0.28 / Math.max(1, u)) && o.p[1] < h.p[1] + 0.12 && gorus(h.p, [g[0], h.p[1], g[2]], this._tum)) vur(h, [x / u, 0, z / u], 3);
      }
    }
    if (this.tehlike.some((h) => h.bitti)) this.tehlike = this.tehlike.filter((h) => !h.bitti);
  }
  // ================= host =================
  isle(sn, fn) { this.isler.push({ sn, fn }); }
  isinla(k, q) { const v = this.ov(k); this.degis(v, { isn: v.isn + 1, ip: q }); }
  yerinde(k) { return this.oy[k].isn === this.ov(k).isn; } // ışınlama misafire ulaştı mı
  canla(k, can = O.can) { const zm = zirhBoy(this.gel(k)); this.degis(this.ov(k), { can, zir: zm, zm, yer: false, dir: 0, kt: 0 }); this.oh[k].sonHasar = 9; }
  ilerle() { this.takT = 0; if (this.ortak.ipucu !== null) this.degisOrtak({ ipucu: null }); }
  olayEkle(ad) { if (!this.ortak.olay.includes(ad)) this.degisOrtak({ olay: [...this.ortak.olay, ad] }); } // kalıcı görsel durum: 'guc','nefes','cicek','firtina'
  basarimVer(id, kim) { this._verilen ||= new Set(); const a = id + (kim ?? ''); if (this._verilen.has(a)) return; this._verilen.add(a); this.yay('basarim', kim === undefined ? { id } : { id, kim }); }
  adimHost(dt) {
    if (!this.bagli) { for (const v of this.v.values()) if (v.t === 'asansor' && v.git) this.degis(v, { t0: v.t0 + dt }); this.basla += dt; return; } // eş kopunca dünya bekler
    if (this.isler.length) { const l = this.isler; this.isler = []; for (const i of l) { i.sn -= dt; if (i.sn <= 0) i.fn(); else this.isler.push(i); } }
    const as = this.ortak.asama;
    if (as === 'ara') { this.degisOrtakSn('araT', this.ortak.araT - dt); if (this.ortak.araT <= 0 || (this.ortak.hazir[0] && this.ortak.hazir[1])) this._sonrakiBolum(); return; }
    if (as === 'son' && this.sonT > 0 && (this.sonT -= dt) <= 0) { const S = SONLAR[this.ortak.son.id]; if (this._sonVeri) { this.yay('bolumSonu', this._sonVeri); this._sonVeri = null; } this.yay('oyunSonu', { son: S.ad, id: this.ortak.son.id, metin: S.metin }); }
    if (as !== 'oyun') return;
    this._oyuncular(dt); if (this.ortak.yenik) return;
    Y.yonetmen(this, dt); G.adim(this, dt); Y.dusmanlar(this, dt); Y.kurulular(this, dt);
    for (const [id, h] of this.tehKayit) if ((h.t -= dt) <= 0) this.tehKayit.delete(id);
  }
  degisOrtakSn(ad, x) { const e = this.ortak[ad]; this.ortak[ad] = x; if (Math.ceil(e) !== Math.ceil(x)) this.degisOrtak({ [ad]: x }); } // saniyede bir yolla
  _oyuncular(dt) {
    let ayakta = 0;
    for (const k of [0, 1]) {
      const v = this.ov(k), h = this.oh[k], q = this.oy[k].gp; if (h.sp) for (const i of [0, 1]) h.hz[i] += (kis((q[i * 2] - h.sp[i]) / dt, -9, 9) - h.hz[i]) * Math.min(1, dt * 6); h.sp = [q[0], q[2]]; h.sonHasar += dt; h.statT -= dt;
      for (const s in h.hak) h.hak[s] = Math.min(h.hak[s] + dt * SILAH[s].hiz * 1.25, 4 + SILAH[s].hiz * 0.5);
      if (v.yer) {
        const e = this.oy[1 - k], ev = this.ov(1 - k), kal = !ev.yer && e.et === v.id && Math.hypot(e.p[0] - this.oy[k].p[0], e.p[2] - this.oy[k].p[2]) < 3.4 && Math.abs(e.p[1] - this.oy[k].p[1]) < 2;
        const d = kis(v.dir + (kal ? dt / O.kaldirma : -dt / 3), 0, 1); if (d !== v.dir) this.degis(v, { dir: y2(d) === y2(v.dir) ? d : d });
        h.dusT += dt; if (Math.floor(h.dusT) !== v.kt) this.degis(v, { kt: Math.floor(h.dusT) });
        if (d >= 1) this.kaldir(k, 1 - k); else if (h.dusT > O.kendiKalkma) { this.kaldir(k, null); this.isinla(k, G.kayitYeri(this, k)); }
      } else {
        ayakta++; if (h.sonHasar > O.zirhBekleme) { if (v.zir < v.zm) this.degis(v, { zir: Math.min(v.zm, v.zir + O.zirhDolum * dt) }); if (v.can < O.canTaban) this.degis(v, { can: Math.min(O.canTaban, v.can + O.canDolum * dt) }); }
      }
    }
    if (!ayakta && !this.ortak.yenik) {
      this.degisOrtak({ yenik: true }); this.yay('yenildik', {}); this.yon.zor = Math.max(0.55, this.yon.zor - 0.15); this.yon.stres = 0; this.yenilgi = (this.yenilgi || 0) + 1;
      this.yay('konus', { id: ['yenildik', 'yenildik2', 'yenildik3'][(this.yenilgi - 1) % 3] }); this.isle(3.2, () => G.yeniden(this));
    }
  }
  kaldir(k, kim) { this.canla(k, kim === null ? 55 : 50); this.degis(this.ov(k), { zir: this.ov(k).zm * 0.5 }); this.oh[k].dusT = 0; this.yay('kalkti', { kim: k, kurtaran: kim }); if (kim !== null) { this.kurtar = (this.kurtar || 0) + 1; if (this.bolum === 'firtina') this.basarimVer('ist_dost', kim); } }
  oyuncuHasar(k, h, sebep) {
    const v = this.ov(k); if (v.yer || this.ortak.yenik || this.ortak.asama !== 'oyun') return;
    this.oh[k].sonHasar = 0; this.yon.stres = Math.min(1.6, this.yon.stres + h / 130);
    const z = Math.min(v.zir, h); let can = v.can - (h - z); if (sebep === 'bosluk') can = Math.max(can, 8);
    // tek seferde ölme yok: canı 40'ın üstündeyken bir vuruş en fazla 5'e indirir
    if (can <= 0 && v.can > 40) can = 5;
    this.degis(v, { zir: v.zir - z, can: Math.max(0, can) });
    if (can <= 0) { this.degis(v, { yer: true, dir: 0, kt: 0, can: 0 }); this.oh[k].dusT = 0; this.bolumDus++; this.yon.zor = Math.max(0.55, this.yon.zor - 0.07); this.yon.stres = Math.min(1.6, this.yon.stres + 0.6); const p = this.tasiyor(k); if (p) this.degis(p, { tas: null, p: this._yereKoy(k) }); this.yay('dustu', { kim: k }); }
  }
  _yereKoy(k) { const n = this.agAl().dugum(this.oy[k].p, 3); return n >= 0 ? yuvP(this._ag.dug[n]) : yuvP(this.oy[k].p); }
  _canli(k) { return this.ortak.asama === 'oyun' && !this.ov(k).yer && !this.ortak.yenik; }
  _yakinMi(k, p, r) { const o = this.oy[k].p; return Math.hypot(o[0] - p[0], o[2] - p[2]) < r && Math.abs(o[1] - p[1]) < 3.2; }
  istekGeldi(ad, d, kim) {
    if (kim !== 0 && kim !== 1) return; const O_ = this.ortak, oh = this.oh[kim], o = this.oy[kim];
    switch (ad) {
      case 'rol': {
        if (O_.asama !== 'rol' || !ROL.includes(d.r) || O_.rol[kim]) return; const r = [...O_.rol];
        if (r[1 - kim] === d.r) { r[kim] = d.r === 'deniz' ? 'aras' : 'deniz'; this.yay('rolCakisti', { kim }); } else r[kim] = d.r;
        this.degisOrtak({ rol: r }); if (r[0] && r[1]) this._basla(); return;
      }
      case 'hazir': if (O_.asama === 'ara') { const h = [...O_.hazir]; h[kim] = true; this.degisOrtak({ hazir: h }); } return;
      case 'vur': {
        if (!SILAH[d.s] || !Array.isArray(d.v) || O_.asama !== 'oyun' || O_.yenik) return; const S = SILAH[d.s];
        if (d.s === 'balyoz' || !O_.silahlar.includes(d.s) || (this.ov(kim).yer && d.s !== 'tufek')) return;
        oh.hak[d.s] ??= 4 + S.hiz * 0.5; if (oh.hak[d.s] < 1) return; oh.hak[d.s] -= 1; let tane = S.tane;
        for (const q of d.v.slice(0, 9)) {
          if (!Array.isArray(q)) continue; const e = this.v.get(q[0]), n = Math.min(q[2] | 0, tane); if (!e || e.t !== 'dusman' || n < 1) continue; tane -= n;
          const b = this.beyin.get(e.id), a = [o.p[0], o.p[1] + 1.4, o.p[2]], D = DUSMAN[e.tur], c = [b.p[0], b.p[1] + (D.ucar ? 0 : D.boy * 0.6), b.p[2]], m = Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
          if (m > S.menzil + 8) continue;
          // Görüş denetimi hoşgörülü: hem oyuncu hem robot son 200 ms'de oynamış olabilir.
          if (!this.gorusVar(a, c)) { const x = (c[2] - a[2]) / (m || 1) * 1.3, z = -(c[0] - a[0]) / (m || 1) * 1.3; if (![[x, 0, z], [-x, 0, -z], [0, 1.2, 0]].some((s) => this.gorusVar([a[0] + s[0], a[1] + s[1], a[2] + s[2]], c) || this.gorusVar(a, [c[0] + s[0], c[1] + s[1], c[2] + s[2]]))) continue; }
          const bolge = String(q[1]), acik = Y.bolgeAcik(e, bolge); if (bolge === 'kalkan' && !(e.kal > 0)) continue;
          Y.hasarVer(this, e, bolge, hasarHesap(d.s, m, bolge, this.gel(kim), e.tur, acik) * n, kim);
        }
        return;
      }
      case 'carp': { const e = this.v.get(d.id); if (!e || e.t !== 'dusman' || this.t > (oh.dalT || 0) + 0.8) return; const b = this.beyin.get(e.id); if (Math.hypot(b.p[0] - o.p[0], b.p[2] - o.p[2]) > 8 || b.carpT > this.t) return; b.carpT = this.t + 1.5; Y.hasarVer(this, e, 'govde', YETENEK.atilma.hasar / (DUSMAN[e.tur].zirhli ? 2 : 1), kim); if (!DUSMAN[e.tur].buyuk) Y.sersemlet(this, e, 1.1); return; }
      case 'firlat': if (d.tur !== 'balyoz' || !nokta(d.p) || !nokta(d.v) || this.t > (oh.agirT || 0) || Math.hypot(...d.v) > 60 || !this._yakinMi(kim, d.p, 5)) return; this.yay('firlat', { tur: 'balyoz', kim, p: d.p, v: d.v }); return;
      case 'patla': {
        if (!nokta(d.p) || (d.tur !== 'balyoz' && d.tur !== 'bomba') || O_.asama !== 'oyun') return;
        if (d.tur === 'balyoz') { oh.hak.balyoz ??= 5; if (this.t > (oh.agirT || 0) + 3 || oh.hak.balyoz < 1) return; oh.hak.balyoz--; } else { if (!oh.bomba) return; oh.bomba = false; }
        if (!this._uzakMi(kim, d.p, 95)) return; Y.patlat(this, d.tur, d.p, kim); return;
      }
      case 'yetenek': this._yetenekHost(kim, d); return;
      case 'hasar': { const h = this.tehKayit.get(d.h); if (!h || h.vuran[kim]) return; h.vuran[kim] = true; this.oyuncuHasar(kim, h.h * Y.hasarKat(this), h.tur); return; }
      case 'statik': if (oh.statT > 0 || !O_.statik) return; oh.statT = 0.42; this.adimStatik = true; this.oyuncuHasar(kim, 8, 'statik'); return;
      case 'bosluk': if (this.t < (oh.bosT || 0)) return; oh.bosT = this.t + 1; this.oyuncuHasar(kim, 22, 'bosluk'); { const p = this.tasiyor(kim); if (p) this.degis(p, { tas: null, p: p.ev }); } return;
      case 'gelistir': {
        const g = GELISTIRME.find((q) => q.id === d.id); if (!g || (O_.asama !== 'ara' && ![...this.v.values()].some((v) => v.t === 'et' && v.tur === 'tezgah' && this._yakinMi(kim, v.p, 6)))) return;
        const gel = O_.gel.map((q) => ({ ...q })), par = [...O_.parca], n = gel[kim][g.id] || 0, b = g.bedel[n]; if (b === undefined || par[kim] < b) { this.yay('gelistirRed', { kim, id: g.id }); return; }
        par[kim] -= b; gel[kim][g.id] = n + 1; this.degisOrtak({ gel, parca: par }); if (g.id === 'zirh') { const zm = zirhBoy(gel[kim]); this.degis(this.ov(kim), { zm, zir: zm }); } this.yay('gelistirildi', { kim, id: g.id, seviye: n + 1 }); this._kaydet(); return;
      }
      default: if (O_.asama === 'oyun') G.istek(this, ad, d, kim);
    }
  }
  _uzakMi(k, p, r) { const o = this.oy[k].p; return Math.hypot(o[0] - p[0], o[1] - p[1], o[2] - p[2]) < r; }
  _yetenekHost(kim, d) {
    const rol = this.ortak.rol[kim], n = d.n | 0; if (!rol || n < 0 || n > 2 || !this._canli(kim)) { this.yay('yetenekRed', { kim, n, kalan: 0 }); return; }
    const oh = this.oh[kim], id = ROLLER[rol].yetenek[n].id, o = this.oy[kim];
    if (this.t < oh.bek[n] - 0.6) { this.yay('yetenekRed', { kim, n, kalan: oh.bek[n] - this.t }); return; }
    if (id === 'taret' && !(nokta(d.p) && this._uzakMi(kim, d.p, YETENEK.taret.uzak + 5))) return;
    if (id === 'bomba' && !(nokta(d.p) && nokta(d.v) && this._uzakMi(kim, d.p, 6) && Math.hypot(...d.v) < 40)) return;
    oh.bek[n] = this.t + bekleme(rol, n, this.gel(kim)); const bk = [...this.ov(kim).bk]; bk[n] = y2(oh.bek[n]); this.degis(this.ov(kim), { bk });
    if (id === 'taret') { for (const v of [...this.v.values()]) if (v.t === 'taret' && v.kim === kim) this.sil(v.id); this.ekle({ t: 'taret', kim, p: d.p, a: sayi(d.a) ? d.a : 0, can: YETENEK.taret.can, mak: YETENEK.taret.can, at: 0, bit: y2(this.t + YETENEK.taret.sure), h: null }); }
    else if (id === 'kalkan') this.ekle({ t: 'kubbe', kim, p: yuvP(o.p), r: YETENEK.kalkan.r, bit: y2(this.t + YETENEK.kalkan.sure) });
    else if (id === 'onarim') for (const k of [0, 1]) { if (!this._uzakMi(kim, this.oy[k].p, YETENEK.onarim.r)) continue; const v = this.ov(k); if (v.yer) this.kaldir(k, kim); this.degis(v, { can: Math.min(O.can, v.can + YETENEK.onarim.can), zir: v.zm }); }
    else if (id === 'bomba') { oh.bomba = true; this.yay('firlat', { tur: 'bomba', kim, p: d.p, v: d.v }); }
    else if (id === 'atilma') oh.dalT = this.t;
    else if (id === 'agir') { oh.agirT = this.t + YETENEK.agir.sure + 0.8; oh.hak.balyoz = 5; }
    this.yay('yetenek', { kim, id, p: d.p || yuvP(o.p), uzak: true });
  }
  // ---- akış ----
  _basla() {
    const r = this.ortak.rol, no = SIRA.indexOf(this.bolum), taban = [0, 130, 280, 430, 580][no];
    const harca = (g) => GELISTIRME.reduce((t, q) => t + q.bedel.slice(0, g[q.id] || 0).reduce((a, b) => a + b, 0), 0);
    const gel = r.map((q) => this.kayit.gel[q]), parca = r.map((q, i) => Math.max(this.kayit.parca[q], taban - harca(gel[i])));
    this.degisOrtak({ gel, parca, asama: 'oyun' }); this.basla = this.t; for (const k of [0, 1]) this.canla(k); this._doldur(this.oy[0]);
    this.yay('basladi', { rol: r }); this.yay('bolumBasladi', { bolum: this.bolum }); G.baslat(this, 0);
  }
  parcaVer(n) { this.degisOrtak({ parca: this.ortak.parca.map((q) => q + n) }); }
  _kaydet() {
    const r = this.ortak.rol, k = this.kayit; if (!r[0]) return; for (const i of [0, 1]) { k.gel[r[i]] = this.ortak.gel[i]; k.parca[r[i]] = this.ortak.parca[i]; }
    k.gunluk = [...this.ortak.gunluk]; k.say = { ...this.say }; k.rol = r[0]; this.yay('kaydet', { veri: JSON.parse(JSON.stringify(k)) });
  }
  bolumBitir(son = false) {
    const no = SIRA.indexOf(this.bolum), sure = Math.round(this.t - this.basla), [a, g] = this.harita.hedefSure, d = this.bolumDus;
    const madalya = d <= 1 && sure <= a ? 'altin' : d <= 4 && sure <= g ? 'gumus' : 'bronz', sira = { bronz: 1, gumus: 2, altin: 3 };
    const eski = this.kayit.bolumler[this.bolum]; if (!eski || sira[madalya] > (sira[eski.madalya] || 0)) this.kayit.bolumler[this.bolum] = { madalya, sure };
    this.kayit.acik = Math.max(this.kayit.acik, Math.min(4, no + 1)); if (!d) this.basarimVer('ist_dimdik');
    this._temizle(); if (!son) this.parcaVer(40);
    this.yay('odul', { tane: { bronz: 15, gumus: 25, altin: 40 }[madalya], neden: BOLUMLER[no].ad + ' tamamlandı' });
    const l = this.harita.gunlukler; this._kaydet();
    const veri = { bolum: this.bolum, ad: BOLUMLER[no].ad, istatistik: { sure, dusme: d, dusman: this.bolumOldur, kaldirma: this.kurtar || 0 }, madalya, toplanan: l.filter((q) => this.ortak.gunluk.includes(q)).length, toplam: l.length, son };
    if (son) this._sonVeri = veri; else this.yay('bolumSonu', veri); // final sahnesinin üstüne sonuç kartı açılmasın: sahne bitince yayılır
    if (!son) this.degisOrtak({ asama: 'ara', araT: 40, hazir: [false, false], gorev: '', alt: '', ipucu: null, ger: 0 });
  }
  _temizle() { for (const v of [...this.v.values()]) if (['dusman', 'taret', 'kubbe', 'esya', 'isaret'].includes(v.t)) this.sil(v.id); this.beyin.clear(); this.tehKayit.clear(); this.yay('tehlikeSil', {}); }
  _sonrakiBolum() {
    const id = SIRA[SIRA.indexOf(this.bolum) + 1]; this._bolumYukle(id); this.degisOrtak({ bolum: id, asama: 'oyun', silahlar: SILAHLAR.slice(0, Math.max(this.ortak.silahlar.length, SILAH_BOLUM[id])) });
    this._bolumKur(id); this.kurtar = 0; this.yay('bolumBasladi', { bolum: id }); G.baslat(this, 0);
  }
  sonuBaslat() {
    const s = this.gizli, id = s[0] === s[1] ? (s[0] === 'birak' ? 'bes' : 'iki') : 'bos', S = SONLAR[id];
    this.degisOrtak({ asama: 'son', gorev: '', alt: '', ipucu: null, son: { id, secim: [...s], t: y2(this.t) } });
    if (!this.kayit.sonlar.includes(id)) this.kayit.sonlar.push(id); this.bolumBitir(true); this.basarimVer('ist_' + id); this.yay('odul', { tane: 100, neden: 'Kızıl İstasyon bitti' });
    this.sonT = S.satir.reduce((t, l) => t + l.sn, 0) + 3;
  }
}
// index.js için: hub'daki bölüm listesi
export const bolumler = (kayit) => { const k = kayitDuzelt(kayit); return BOLUMLER.map((b, i) => ({ id: b.id, ad: b.ad, ozet: b.ozet, acik: i <= k.acik, madalya: k.bolumler[b.id]?.madalya || null })); };
export { SIRA, bolumAl, GUNLUKLER };
export default IstasyonSim;
