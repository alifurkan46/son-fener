// BOĞAZ GECESİ: kurallar, bölümler, kazanma/kaybetme akışı. DOM/THREE yok.
// Kendi araban yerelde, trafik/peştekiler/hedefler host'ta ilerler.
import { AgSim } from '../../cekirdek/agsim.js';
import { kis, aciFark } from './yol.js';
import { aracYeni, aracAdim, aracKoy, gorunum, cakis, carpTepki, kazaYap, ARABALAR, RENKLER } from './arac.js';
import { seviyeKur } from './seviyeler.js';
import { Trafik, trafikYeri, TRAFIK_MODEL } from './trafik.js';
import { Kovalayan, kovaYeri, KOVA } from './kovalayan.js';
import { BOLUMLER, YARISLAR, ZAMANLAR, KASETLER, LAFLAR, SONLAR, METIN, NEDENLER, konusma, satirSn } from './hikaye.js';

const r2 = (x) => Math.round(x * 100) / 100, r3 = (x) => Math.round(x * 1000) / 1000;
const say = (x, a, b, y = 0) => (typeof x === 'number' && Number.isFinite(x) ? kis(x, a, b) : y);
const HIKAYE = BOLUMLER.map((b) => b.id);
const GECERLI = [...HIKAYE, ...YARISLAR.map((b) => b.id), ...ZAMANLAR.map((b) => b.id)];
export const ALAN = 15;              // paket alanının yarı uzunluğu (m)
export const AKTAR_R = 10.5;
export const TESLIM_HIZ = 5;
const MADALYA_ODUL = { altin: 60, gumus: 40, bronz: 25 };
const BAYAT = new Set(['b1_gise', 'b2_kepenk', 'b2_korna', 'b3_barikat', 'b3_rampa', 'b4_ayrim', 'b4_ayrim2', 'b4_kapida', 'b5_ayrim', 'b5_patron1', 'b5_patron2']); // yere bağlı laflar: geç kaldıysa söylenmez
const KIMLIK = ['cem', 'defne'];
export const arabaAcik = (kayit, i) => !!ARABALAR[i] && ((kayit?.acik | 0) >= ARABALAR[i].acilis || (i < 3));

export class BogazSim extends AgSim {
  constructor(o) { super(o); this.dinle((ad, v) => this._icOlay(ad, v)); }

  // ================= KURULUM =================
  kur() {
    this.oy = [aracYeni(0), aracYeni(1)]; this.seviye = null; this._no = 0; this.h = {};
    this.kombo = { carpan: 1, sure: 0, seri: 0 }; this._y = { gir: {}, kilpayi: new Map(), alinan: new Map(), kirdim: new Map(), son: {}, puan: 0, kp: 0, puanT: 0, sifir: 0, bas: null };
    this._ag = { t: 0, x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, w: 0, var: false };
    if (this.host) {
      const k = this.secenek.kayit && typeof this.secenek.kayit === 'object' ? this.secenek.kayit : {};
      this.kayit = { v: 1, acik: say(k.acik, 0, 5) | 0, madalya: { ...(k.madalya || {}) }, kasetler: Array.isArray(k.kasetler) ? [...k.kasetler] : [], rekor: { ...(k.rekor || {}) }, sonlar: Array.isArray(k.sonlar) ? [...k.sonlar] : [] };
      this.trafik = new Trafik(this); this.kova = new Kovalayan(this);
      const koz = this.secenek.kozmetik || [], ar = [0, 1].map((i) => { const a = koz[i]?.bogazAraba; return Number.isInteger(a) && arabaAcik(this.kayit, a) ? a : i; });
      this.degisOrtak({ araba: ar, renk: ar.map((a, i) => (Number.isInteger(koz[i]?.bogazRenk) ? kis(koz[i].bogazRenk, 0, RENKLER.length - 1) : a)), karakter: [0, 1], kayitAcik: this.kayit.acik, kasetler: this.kayit.kasetler, bolumNo: 0 });
      this.bolumKur(GECERLI.includes(this.secenek.bolum) ? this.secenek.bolum : 'b1', 'garaj');
    }
    this._seviyeBak(); if (!this.seviye) this.seviye = seviyeKur(GECERLI.includes(this.secenek.bolum) ? this.secenek.bolum : 'b1'); // misafir: tam durum gelene dek
  }
  bolumKur(id, durum) { // host
    for (const k of [...this.v.keys()]) this.sil(k); this.kova.z.clear(); this._zaman = [];
    const S = seviyeKur(id); this.seviye = S;
    const teyp = this.h?.teyp || []; // dinlenmemiş kasetler yeni bölümde çalsın
    this.h = { gecen: 0, konusma: [], teyp, konBitis: 0, gorulen: new Set(), takili: 0, enIleri: 0, kayit: null, basarisizSay: 0, kare: 0, darbeT: [-9, -9], istekT: {}, kilpayi: [0, 0], aktarma: 0, enUzunDrift: 0, bekle: 0, turT: [0, 0], top: [0, 0], onS: [null, null], yarisBit: 0, puanTop: 0, gerideT: [0, 0], kazaSay: 0 };
    this.degisOrtak({
      bolum: id, bolumNo: this.ortak.bolumNo + 1, mod: S.mod, durum, asama: -1, hedef: METIN.garaj, alt: METIN.garajAlt, ilerleme: null, sure: null, gecen: 0, ipucu: null,
      paket: { kim: -1, can: 100, ad: '', kirilgan: false, nitroYok: false }, puan: [0, 0], hazir: [false, false], alan: [false, false], bekleyen: -1, geri: 0, neden: null, deneme: 0, fark: 0,
      vurus: 0, halka: null, secim: [null, null], son: null, tur: [0, 0], turlar: [[], []], bitis: [null, null], kapi: [0, 0], konus: null, kistir: 0, esZaman: null, tekrar: [false, false], safak: 0, limit: null, bolumKaset: 0, sonuc: null, geride: -1,
    });
    for (const k of S.kapilar) this.ekle({ id: k.id, t: 'kapi', yol: k.yol, s: k.s, tur: k.tur, acik: false });
    for (const k of S.barikatlar) this.ekle({ id: k.id, t: 'barikat', yol: k.yol, s: k.s, kirik: false, kt: 0, kv: 0 });
    for (const k of S.dugmeler) this.ekle({ id: k.id, t: 'dugme', yol: k.yol, s: k.s, kapi: k.kapi, basik: false });
    for (const k of S.tupler) this.ekle({ id: k.id, t: 'tup', yol: k.yol, s: r2(k.s), d: r2(k.d), hazir: true });
    for (const k of S.kasetler) if (!this.kayit.kasetler.includes(k.id)) this.ekle({ id: k.id, t: 'kaset', yol: k.yol, s: r2(k.s), d: r2(k.d) });
    for (const k of S.zamanKapilari || []) this.ekle({ id: 'z' + k.no, t: 'zkapi', no: k.no, yol: 0, s: r2(k.s), d: r2(k.d), en: r2(k.en), kim: k.kim, tur: 0 });
    const b = S.kapali ? S.uz - 16 : 14; this.yerlestir(0, 0, b, -2.4, 0); this.yerlestir(1, 0, b, 2.4, 0);
  }
  get ag() { return this.seviye.ag; }
  _seviyeBak() { // iki tarafta: bölüm değiştiyse yolu kur
    if (this.ortak.bolum && this._no !== this.ortak.bolumNo) { this._no = this.ortak.bolumNo; this.seviye = seviyeKur(this.ortak.bolum); this._y.alinan.clear(); this._y.kirdim.clear(); this._y.kilpayi.clear(); this._y.puan = this._y.kp = 0; this._ag.var = false; this.kombo = { carpan: 1, sure: 0, seri: 0 }; this.oy[0].nitro = this.oy[1].nitro = 0.35; this._duyur('seviye', { bolum: this.ortak.bolum }); }
  }
  yerlestir(i, yol, s, d, v) { const yer = [...(this.ortak.yer || [null, null])]; yer[i] = { no: ((yer[i]?.no | 0) % 9000) + 1, yol, s: r2(s), d, v }; this.degisOrtak({ yer }); this.oy[i].hiz = v; }

  // ================= AĞ PAKETİ =================
  oyuncuPaket(o) {
    const b = (o.nitroAcik ? 1 : 0) | (o.fren ? 2 : 0) | (o.korna ? 4 : 0) | (o.kaza > 0 ? 8 : 0) | (o.hayalet > 0 ? 16 : 0) | (o.hortum >= 1 ? 32 : 0) | (o.elFreni ? 64 : 0);
    const y = this.seviye ? this.ag.yollar[o.yol].ornek(o.s) : null, hy = y ? o.y - y.y - Math.tan(y.yatis) * o.d : 0;
    return [r3(this.t), r2(o.x), r2(o.z), r2(hy), r3(o.yaw), r2(o.vx), r2(o.vz), r2(o.vy), r2(o.w), r2(o.dir), o.drift, r2(o.beta), b, r2(o.nitro), o.yol, r2(o.s), o.yerNo, r2(o.sarsinti), o.isin, r2(o.hasar)];
  }
  oyuncuAc(o, p) {
    if (!Array.isArray(p) || p.length < 20 || p.some((x) => typeof x !== 'number' || !Number.isFinite(x))) return;
    const a = this._ag, ben = o === this.oy[this.ben]; // ben: yeniden bağlanınca kendi arabam
    if (!this.seviye || p[14] < 0 || p[14] >= this.ag.yollar.length) return;
    if (ben) { o.x = p[1]; o.z = p[2]; o.yaw = p[4]; o.vx = p[5]; o.vz = p[6]; o.nitro = kis(p[13], 0, 1); o.yol = p[14] | 0; o.s = p[15]; o.yerNo = p[16]; o.hayalet = 2; this.ag.konumla(o); o.y = this.ag.yollar[o.yol].yer(o.s, o.d)[1]; return; }
    const on = { n: o.nitroAcik, k: o.korna, z: o.kaza > 0, d: o.drift, s: o.sarsinti };
    const yeni = !a.var || o.isin !== p[18]; Object.assign(a, { t: p[0], x: p[1], z: p[2], hy: p[3], yaw: p[4], vx: p[5], vz: p[6], vy: p[7], w: p[8], var: true });
    o.dir = p[9]; o.drift = p[10]; o.beta = p[11]; const b = p[12] | 0; o.nitroAcik = !!(b & 1); o.fren = !!(b & 2); o.korna = !!(b & 4); o.kaza = b & 8 ? 0.5 : 0; o.hayalet = b & 16 ? 0.5 : 0; o.hortum = b & 32 ? 1 : 0; o.elFreni = !!(b & 64);
    o.nitro = kis(p[13], 0, 1); o.yerNo = p[16]; o.sarsinti = p[17]; o.isin = p[18]; o.hasar = p[19];
    if (yeni || o.yol !== p[14]) { o.yol = p[14] | 0; o.s = p[15]; } if (yeni) { o.x = a.x; o.z = a.z; o.yaw = a.yaw; o.s = p[15]; }
    const D = (ad, v = {}) => this._duyur(ad, { kim: o.kim, es: true, p: [o.x, o.y + 0.5, o.z], ...v });
    if (o.nitroAcik && !on.n) D('nitroBasla'); if (!o.nitroAcik && on.n) D('nitroBitti'); if (o.korna && !on.k) D('korna'); if (o.kaza && !on.z) D('kaza');
    if (o.drift && !on.d) D('driftBasla', { yon: o.drift }); if (!o.drift && on.d) D('driftBitti', { sure: 0, puan: 0, temiz: false }); if (o.sarsinti > on.s + 0.25 && !o.kaza) D('duvar', { g: o.sarsinti * 22, taraf: Math.sign(o.d) });
  }
  ekDurum() { return { sen: this.oyuncuPaket(this.oy[1]) }; }
  ekYukle(ek) { this._seviyeBak(); if (ek?.sen && !this._basladi) this.oyuncuAc(this.oy[this.ben], ek.sen); }

  // ================= ARAYÜZDEN ÇAĞRILANLAR =================
  arabaSec(i) { this.istek('araba', { i }); }
  renkSec(i) { this.istek('renk', { i }); }
  karakterSec(k) { this.istek('karakter', { k }); }     // 0 Cem, 1 Defne (eş ötekini alır)
  hazirOl(v = true) { this.istek('hazir', { v }); }
  tekrarIste(v = true) { this.istek('tekrar', { v }); }  // yarış/zaman sonucunda
  atla() { this.istek('atla'); }                         // son anlatımını geç (ikisi de basınca)
  ad(i) { return KIMLIK[this.ortak.karakter?.[i] ?? i]; }
  tasiyor(i) { const k = this.ortak.paket?.kim; return k === i || k === 2; }
  anaS(o) { return this.ag.anaS(o.yol, o.s); }
  // yoldaki varlığın dünya konumu (görsel için): { x,y,z,yaw,yatis,egim,w,... }
  yeri(v) {
    if (v.t === 'trafik') return trafikYeri(v, this.t, this.ag, {}); if (v.t === 'kova') return kovaYeri(v, this.t, this.ag, {});
    const y = this.ag.yollar[v.yol], o = y.ornek(v.s), p = y.yer(v.s, v.d || 0); return { x: p[0], y: p[1], z: p[2], yaw: o.yaw, yatis: o.yatis, egim: o.egim, w: o.w };
  }

  // ================= KENDİ ARABAM =================
  _ort() {
    const d = this.ortak.durum, a = this.seviye.asamalar[this.ortak.asama], y = this._y, ben = this.ben, eng = [];
    for (const v of this.v.values()) {
      if (v.t === 'kapi' && !v.acik) eng.push(v);
      else if (v.t === 'barikat' && !v.kirik && !(y.kirdim.get(v.id) > this.t - 3)) eng.push({ id: v.id, yol: v.yol, s: v.s, gec: (o) => this._barikatGec(o, v) });
    }
    return { ag: this.ag, rampalar: this.seviye.rampalar, bosluklar: this.seviye.bosluklar, engeller: eng, limit: this.ortak.limit || 0, nitroYok: !!this.ortak.limit || (this.ortak.paket.nitroYok && this.ortak.paket.kim === ben), yardim: y.gir.yardim !== false, islak: this.seviye.hava.yagmur, kilit: d !== 'surus', t: this.t, a };
  }
  _barikatGec(o, v) {
    const p = this.ortak.paket.kim, y = this._y, ben = p !== this.ben || p === 2; if (!ben) return false;
    if (o.hiz <= 17) { y.dayan = this.t - (y.dayanT ?? -9) < 0.1 && y.gazda ? (y.dayan || 0) + 1 / 60 : 0; y.dayanT = this.t; if (y.dayan < 1.1) return false; y.dayan = 0; } // önünde durup gaza yüklenmek de iter açar
    this._y.kirdim.set(v.id, this.t); o.vx *= 0.88; o.vz *= 0.88; o.sarsinti = 0.7; this._olay('barikatKirildi', { id: v.id, kim: this.ben, p: [o.x, o.y + 1, o.z] }); this.istek('barikat', { id: v.id, v: r2(o.hiz) }); return true;
  }
  _olay = (ad, v = {}) => { this.yerelOlay(ad, v); };

  adimYerel(dt, g) {
    g = g && typeof g === 'object' ? g : {}; this._seviyeBak(); if (!this.seviye || !this.ortak.yer) return;
    const o = this.oy[this.ben], es = this.oy[1 - this.ben], y = this._y, R = this.ortak, bas = (k) => !!g[k] && !y.gir[k];
    o.araba = R.araba[this.ben]; es.araba = R.araba[1 - this.ben]; this._basladi = true;
    const yer = R.yer[this.ben]; if (yer && yer.no !== o.yerNo) { aracKoy(o, this.ag, yer.yol, yer.s, yer.d, yer.v); o.yerNo = yer.no; y.puanKirik = 0; this._olay('yerlesti', { kim: this.ben }); }
    if ((R.durum === 'garaj' || R.durum === 'sonuc') && bas('etkiles')) this.hazirOl(!R.hazir[this.ben]);
    if (R.durum === 'final' && (bas('etkiles') || bas('atla'))) this.atla();
    y.gazda = (+g.gaz || 0) > 0.4; const ort = this._ort();
    if (R.durum === 'geri') { if ((g.gaz || 0) > 0.3) { if (y.bas === null) y.bas = this.t; } else y.bas = null; }
    if (R.durum === 'surus' && y.durum === 'geri') { if (y.bas !== null && this.t - y.bas < 0.75 && this.t - y.bas > 0.04) { o.itki = 1.3; this._olay('roketKalkis', { kim: this.ben }); } y.bas = null; }
    y.durum = R.durum;
    // kendi olaylarım: puan, kaza ve paket darbesi buradan geçer
    const olay = (ad, v) => { this._olay(ad, v); this._kendiOlay(ad, v, o); };
    aracAdim(o, g, dt, ort, olay);
    if (R.durum === 'surus') {
      this._carpismalar(o, es, dt, olay); this._hortum(o, es, dt); this._topla(o); this._yetis(o, es, dt);
      if (o._dus) { o._dus = 0; const b = this.seviye.bosluklar.find((q) => o.s > q.s0 - 5 && o.s < q.s1 + 60); aracKoy(o, this.ag, o.yol, b ? b.s1 + 24 : o.s, 0, 16); this.istek('darbe', { g: 12 }); }
      // takılma ve elle sıfırlama
      const engelde = ort.engeller.some((e) => e.yol === o.yol && Math.abs(this.ag.yollar[o.yol].fark(o.s, e.s)) < 6);
      y.sifir = g.sifirla ? y.sifir + dt : 0;
      if ((o.sikisik > 2.6 && !engelde) || y.sifir > 0.45) { y.sifir = -1.5; this._sifirla(o, es); }
      // tuşlar
      o.korna = !!g.korna; if (bas('korna')) { this._olay('korna', { kim: this.ben, p: [o.x, o.y + 0.6, o.z] }); this.istek('korna'); }
      if (bas('paylas')) this._paylas(o); if (bas('etkiles')) this.istek('aktar');
      // birleşik puan
      const k = this.kombo; if (k.sure > 0) { k.sure -= dt; if (k.sure <= 0) { k.carpan = 1; k.seri = 0; } }
      y.puanT += dt; if (y.puanT > 0.5) { y.puanT = 0; if (y.puan >= 1 || y.kp) { this.istek('puan', { p: Math.round(y.puan), k: y.kp }); y.puan = y.kp = 0; } }
      if (o.hiz > 71 && !y.hizli) { y.hizli = true; this.istek('rekorHiz', { h: r2(o.hiz) }); }
    } else { o.korna = false; }
    y.gir = { ...g };
  }
  _sifirla(o, es) {
    const a = this.anaS(o), b = this.anaS(es), geride = this.ortak.mod === 'hikaye' && b - a > 260 && this.seviye.asamalar[this.ortak.asama]?.tur !== 'ayrim' && es.yol === 0;
    if (geride) aracKoy(o, this.ag, 0, b - 45, 2, 22); else aracKoy(o, this.ag, o.yol, o.s, kis(o.d, -4, 4) * 0.7, 10);
    this._olay('sifirlandi', { kim: this.ben });
  }
  _paylas(o) {
    const y = this._y; if (this.t - (y.son.paylas ?? -9) < 1) return; if (o.nitro < 0.15) { this._olay('nitroYetersiz', { kim: this.ben }); return; }
    y.son.paylas = this.t; const m = Math.floor(Math.min(0.25, o.nitro) * 100) / 100; o.nitro = Math.max(0, o.nitro - m); this._olay('nitroYolla', { kim: this.ben, m }); this.istek('nitro', { m });
  }
  puanVer(p, tur, sure = 4) { // yerel puan + kombo
    const k = this.kombo; k.seri++; k.sure = sure; k.carpan = Math.min(5, 1 + Math.floor(k.seri / 3)); const t = Math.round(p * k.carpan); this._y.puan += t; this._olay('puan', { kim: this.ben, p: t, tur, carpan: k.carpan }); return t;
  }
  komboKir() { if (this.kombo.seri > 1) this._olay('komboKirildi', { kim: this.ben }); this.kombo = { carpan: 1, sure: 0, seri: 0 }; }
  _kendiOlay(ad, v, o) {
    if (ad === 'duvar') { if (v.g > 7) { this.komboKir(); this.istek('darbe', { g: v.g }); } }
    else if (ad === 'engel') { if (v.g > 9) this.istek('darbe', { g: v.g * 0.6 }); }
    else if (ad === 'kaza') { this.komboKir(); this.istek('darbe', { g: 26, kaza: true }); }
    else if (ad === 'kazaBitti') { aracKoy(o, this.ag, o.yol, o.s, kis(o.d, -4, 4) * 0.5, 14); o.hayalet = 2.2; }
    else if (ad === 'driftBitti' && v.sure > 0.6) { this.puanVer(v.puan, 'drift'); this.istek('drift', { s: v.sure }); }
    else if (ad === 'inis' && v.sure > 0.55) { this.puanVer(v.sure * 180, 'hava'); this.istek('hava', { s: v.sure }); }
    else if (ad === 'dustu') o._dus = 1;
  }
  _carpismalar(o, es, dt, olay) {
    const R = this.ortak, y = this._y, ag = this.ag;
    // eş araba (zamana karşıda hayalet)
    if (R.mod !== 'zaman' && !o.hayalet && !es.hayalet && this._ag.var && Math.abs(o.y - es.y) < 1.6) {
      const c = cakis(o, es); if (c) { const v = carpTepki(o, es, c, 0.8, 0.5, 0.15); if (v > 3 && this.t - (y.son.es ?? -9) > 0.4) { y.son.es = this.t; o.sarsinti = Math.max(o.sarsinti, Math.min(1, v / 18)); this._olay('esCarp', { kim: this.ben, g: r2(v), p: [(o.x + es.x) / 2, o.y + 0.6, (o.z + es.z) / 2] }); if (v > 11) this.istek('darbe', { g: v * 0.7 }); } }
    }
    for (const v of this.v.values()) {
      if (v.t === 'trafik') {
        const c = trafikYeri(v, this.t, ag, _t), M = TRAFIK_MODEL[v.m] || TRAFIK_MODEL[0]; if (Math.abs(c.x - o.x) + Math.abs(c.z - o.z) > 30) { y.kilpayi.delete(v.id); continue; }
        const q = !o.hayalet && Math.abs(o.y - c.y) < 1.5 && !c.kz ? cakis(o, { x: c.x, z: c.z, yaw: c.yaw, boy: M.boy, r: M.r }) : null, yk = y.kilpayi.get(v.id);
        if (q) {
          const vn = carpTepki(o, c, q, 0.42, 1, 0.2);
          if (vn > 1.5 && this.t - (y.son[v.id] ?? -9) > 0.6) {
            y.son[v.id] = this.t; o.sarsinti = Math.min(1, vn / 25); o.hasar = Math.min(1, o.hasar + vn / 80); if (yk) yk.bitti = true;
            this._olay('trafikCarp', { kim: this.ben, id: v.id, g: r2(vn), p: [r2((o.x + c.x) / 2), r2(o.y + 0.6), r2((o.z + c.z) / 2)] }); this.istek('trafikCarp', { id: v.id, vx: r2(c.vx - q.nx * vn * 0.85), vz: r2(c.vz - q.nz * vn * 0.85), w: r2((o.d > c.d ? 1 : -1) * Math.min(6, vn * 0.25)), h: r2(Math.min(5, vn * 0.14)) });
            if (vn > 7) { this.komboKir(); this.istek('darbe', { g: vn * 0.75 }); } if (vn > 38) kazaYap(o, Math.sign(o.d - c.d) || 1, olay);
          }
        } else if (!c.kz && v.yol === o.yol) { // kıl payı: yanından geçerken yanal boşluk az
          const f = ag.yollar[v.yol].fark(o.s, c.s), yan = Math.abs(o.d - c.d); let k = yk; if (!k) y.kilpayi.set(v.id, (k = { f, min: 9 }));
          if (Math.abs(f) < 3.2) k.min = Math.min(k.min, yan);
          if (k.f < 0 && f >= 0 && !k.bitti) { k.gecti = this.t; }
          if (k.gecti && !k.bitti && this.t - k.gecti > 0.1) { k.bitti = true; const bagil = Math.hypot(o.vx - c.vx, o.vz - c.vz); if (k.min < 3.15 && bagil > 11 && !o.kaza) this._kilPayi(o, v.yon < 0, k.min); }
          k.f = f;
        }
      } else if (v.t === 'kova' && v.hal !== 'kaza') {
        const c = kovaYeri(v, this.t, ag, _t), M = KOVA[v.tur]; if (o.hayalet || Math.abs(c.x - o.x) + Math.abs(c.z - o.z) > 14 || Math.abs(o.y - c.y) > 1.5) continue;
        const q = cakis(o, { x: c.x, z: c.z, yaw: c.yaw, boy: M.boy, r: M.r }); if (!q) continue;
        const atak = v.hal === 'atak', vn = carpTepki(o, c, q, atak ? M.kutle : M.kutle * 0.6, 0.7, 0.25);
        if (vn > 1.2 && this.t - (y.son[v.id] ?? -9) > 0.5) {
          y.son[v.id] = this.t; o.sarsinti = Math.min(1, 0.25 + vn / 18); const kn = ag.yollar[v.yol].ornek(c.s), sag = -(-Math.cos(kn.yaw) * q.nx + Math.sin(kn.yaw) * q.nz), on = -(Math.sin(kn.yaw) * q.nx + Math.cos(kn.yaw) * q.nz);
          this._olay('kovaCarp', { kim: this.ben, id: v.id, tur: v.tur, g: r2(vn), atak, p: [r2((o.x + c.x) / 2), r2(o.y + 0.6), r2((o.z + c.z) / 2)] }); this.istek('kovaDarbe', { id: v.id, g: r2(vn), sag: r2(sag), on: r2(on), n: o.nitroAcik });
        }
      }
    }
    if (y.kilpayi.size > 60) y.kilpayi.clear();
  }
  _kilPayi(o, karsi, m) {
    const y = this._y, makas = this.t - (y.son.kp ?? -9) < 1.6; y.son.kp = this.t; y.kp++; const goz = this.ortak.karakter[this.ben] === 1 ? 1.35 : 1;
    o.nitro = Math.min(1, o.nitro + (karsi ? 0.12 : 0.08) * goz); this.puanVer((karsi ? 160 : 100) * (makas ? 1.5 : 1), makas ? 'makas' : karsi ? 'karsi' : 'kilpayi'); this._olay('kilPayi', { kim: this.ben, karsi, makas, bosluk: r2(m - 1.8) });
    if (makas || karsi) this.istek('laf', { a: 'makas' });
  }
  _hortum(o, es, dt) {
    let var_ = false; const y = this.ag.yollar[o.yol], bak = (yol, s, d, hiz) => { if (yol !== o.yol || hiz < 18 || o.hiz < 18) return; const f = y.fark(s, o.s); if (f > 4 && f < 27 && Math.abs(d - o.d) < 2.1) var_ = true; };
    if (this._ag.var) bak(es.yol, es.s, es.d, es.hiz); const esle = var_;
    if (!var_) for (const v of this.v.values()) if (v.t === 'kova' && v.hal !== 'kaza') bak(v.yol, v.s, v.d, v.v);
    const on = o.hortum; o.hortum = kis(o.hortum + (var_ ? dt / 0.8 : -dt / 0.7), 0, 1.35); if (o.hortum >= 1) { o.nitro = Math.min(1, o.nitro + 0.055 * dt); if (on < 1) this._olay('hortumBasla', { kim: this.ben }); } else if (on >= 1) this._olay('hortumBitti', { kim: this.ben });
    o.hortumEs = esle && o.hortum >= 1;
  }
  _topla(o) {
    if (o.y - this.ag.yollar[o.yol].ornek(o.s, _t).y > 4) return; const y = this._y;
    for (const v of this.v.values()) {
      if ((v.t !== 'tup' || !v.hazir) && v.t !== 'kaset') continue; if (v.yol !== o.yol || Math.abs(this.ag.yollar[v.yol].fark(v.s, o.s)) > 2.6 || Math.abs(v.d - o.d) > 2.2 || this.t - (y.alinan.get(v.id) ?? -99) < 5) continue;
      y.alinan.set(v.id, this.t); if (v.t === 'tup') { o.nitro = Math.min(1, o.nitro + 0.34); this._olay('tup', { kim: this.ben, id: v.id }); } this.istek('al', { id: v.id });
    }
  }
  _yetis(o, es, dt) {
    let h = 0; if (this.ortak.mod === 'hikaye') { const f = this.anaS(es) - this.anaS(o); h = f > 110 ? kis((f - 90) / 260, 0.25, 1) : 0; }
    const son = this._y.son; if (h > 0 && o.yetis <= 0.01 && !(this.t - son.yetis < 10) && (son.yetis = this.t)) this._olay('yetis', { kim: this.ben }); o.yetis += kis(h - o.yetis, -dt, dt);
    // çok öne kaçan yavaşlar: ikili kopmasın
    const on = this.ortak.mod === 'hikaye' ? kis((this.anaS(o) - this.anaS(es) - 320) / 380, 0, 1) : 0; if (on > 0 && !(this.t - son.onde < 12) && (son.onde = this.t)) this._olay('esBekle', { kim: this.ben, metin: METIN.onde }); o.bekle += kis(on - o.bekle, -dt, dt * 0.5);
  }

  // ================= İKİ TARAFTA GÖSTERİM =================
  adimHer(dt) {
    this._seviyeBak(); if (!this.seviye) return; const e = this.oy[1 - this.ben], a = this._ag;
    if (a.var) { // eşin arabası: hızla ileri kestirim + yumuşak düzeltme
      const T = kis(this.t - a.t, 0, 0.35), da = a.w * T * 0.5, c = Math.cos(da), s = Math.sin(da), vx = a.vx * c + a.vz * s, vz = a.vz * c - a.vx * s; // dönerken hız da döner
      const hx = a.x + vx * T, hz = a.z + vz * T, hy = a.yaw + a.w * T; e.vx = a.vx; e.vz = a.vz; e.w = a.w;
      e.x += a.vx * dt; e.z += a.vz * dt; const m = Math.hypot(hx - e.x, hz - e.z), k = m > 18 ? 1 : 1 - Math.exp(-dt * 11);
      e.x += (hx - e.x) * k; e.z += (hz - e.z) * k; e.yaw += aciFark(hy, e.yaw) * (m > 18 ? 1 : 1 - Math.exp(-dt * 13));
      const t = this.ag.konumla(e, 0.95); if (t > 0) { const q = this.ag.yollar[e.yol].ornek(e.s, _t), f = Math.sign(e.d); e.x += Math.cos(q.yaw) * f * t; e.z -= Math.sin(q.yaw) * f * t; e.d -= f * t; }
      const p = this.ag.yollar[e.yol].ornek(e.s, _t), hyk = Math.max(0, a.hy + (a.hy > 0.1 ? a.vy * T : 0)); e.y = p.y + Math.tan(p.yatis) * e.d + hyk; e.hava = hyk > 0.15 ? e.hava + dt : 0; e.vy = a.vy;
      const oh = e.hiz; e.hiz = e.vx * Math.sin(e.yaw) + e.vz * Math.cos(e.yaw); gorunum(e, dt, { ag: this.ag, kilit: this.ortak.durum === 'geri' }, kis((e.hiz - oh) / dt, -20, 20), 0.5);
    }
    if (!this.host && this.ortak.durum === 'surus' && this.ortak.sure !== null) this.ortak.sure = Math.max(0, this.ortak.sure - dt); // yalnız gösterim, host düzeltir
  }

  // ================= HOST: İSTEKLER =================
  _sik(ad, kim, sn) { const k = ad + kim, T = this.h.istekT; if (this.t - (T[k] ?? -99) < sn) return true; T[k] = this.t; return false; }
  istekGeldi(ad, v, kim) {
    const R = this.ortak, D = R.durum, o = this.oy[kim], es = this.oy[1 - kim], S = this.seviye, a = S.asamalar[R.asama], cift = (d, i, x) => { const y = [...d]; y[i] = x; return y; };
    switch (ad) {
      case 'araba': if ((D === 'garaj' || D === 'sonuc') && Number.isInteger(v.i) && arabaAcik(this.kayit, v.i)) this.degisOrtak({ araba: cift(R.araba, kim, v.i), renk: cift(R.renk, kim, v.i) }); break;
      case 'renk': if ((D === 'garaj' || D === 'sonuc') && Number.isInteger(v.i) && RENKLER[v.i]) this.degisOrtak({ renk: cift(R.renk, kim, v.i) }); break;
      case 'karakter': if (D === 'garaj' && (v.k === 0 || v.k === 1)) this.degisOrtak({ karakter: kim === 0 ? [v.k, 1 - v.k] : [1 - v.k, v.k] }); break;
      case 'hazir': if (D === 'garaj' || D === 'sonuc') { this.degisOrtak({ hazir: cift(R.hazir, kim, !!v.v) }); this.yay('hazir', { kim, v: !!v.v }); } break;
      case 'tekrar': if (D === 'sonuc') this.degisOrtak({ tekrar: cift(R.tekrar, kim, !!v.v) }); break;
      case 'atla': if (D === 'final') { this.h.atla = this.h.atla || [false, false]; this.h.atla[kim] = true; this.degisOrtak({ atla: [...this.h.atla] }); } break;
      case 'puan': { if (D !== 'surus') break; const p = say(v.p, 0, 3000) | 0, k = say(v.k, 0, 8) | 0; this.h.puanTop += p; this.h.kilpayi[kim] += k; this.degisOrtak({ puan: cift(R.puan, kim, R.puan[kim] + p) }); if (this.h.kilpayi[kim] >= 25) this.basarim('bgz_makas', kim); break; }
      case 'drift': { const s = say(v.s, 0, 12); if (s >= 4) this.basarim('bgz_drift', kim); if (D === 'surus' && a?.tur === 'drift' && s > 0.6 && !R.ilerleme?.[kim]) { this.degisOrtak({ ilerleme: cift(R.ilerleme || [0, 0], kim, 1) }); this.yay('hedefTam', { kim }); } break; }
      case 'hava': if (!this._sik('hava', kim, 1)) this.laf('hava', kim); break;
      case 'rekorHiz': if (say(v.h, 0, 90) > 70.8) this.basarim('bgz_hiz', kim); break;
      case 'laf': if (v.a === 'makas') this.laf('makas', kim); break;
      case 'nitro': { const m = say(v.m, 0, 0.25); if (D !== 'surus' || m < 0.03 || this._sik('nitro', kim, 0.7)) break; const yakin = Math.abs(this.anaS(o) - this.anaS(es)) < 400; if (!yakin || R.limit) { this.yay('nitroIade', { kim, m }); break; } this.yay('nitroGeldi', { kim: 1 - kim, veren: kim, m: r2(m * 1.3) }); this.laf('nitro', kim); this.h.paylasildi = true; break; }
      case 'aktar': this.aktar(kim); break;
      case 'korna': { if (D !== 'surus' || this._sik('korna', kim, 0.5)) break; const n = this.trafik.korna(o, this.tasiyor(kim) && R.paket.kim !== 2 ? 55 : 95); if (n && a?.tur === 'korna') this.degisOrtak({ ilerleme: [Math.min(5, (R.ilerleme?.[0] || 0) + n), 5] }); break; }
      case 'darbe': { if (D !== 'surus') break; const g = say(v.g, 0, 40); if (v.kaza) { this.h.kazaSay++; this.laf('kaza', kim); } if (g > 5) this.paketHasar((g - 4) * 0.62, kim); break; }
      case 'al': { const x = this.v.get(String(v.id)); if (!x || D !== 'surus' || Math.abs(this.ag.yollar[x.yol].fark(x.s, o.s)) > 45) break; if (x.t === 'tup' && x.hazir) { this.degis(x, { hazir: false }); this.yay('tupAlindi', { id: x.id, kim }); const no = R.bolumNo; this.sonra(12, () => { const q = this.v.get(x.id); if (q && this.ortak.bolumNo === no) this.degis(q, { hazir: true }); }); } else if (x.t === 'kaset') this.kasetAl(x, kim); break; }
      case 'trafikCarp': { const x = this.v.get(String(v.id)); if (!x || x.t !== 'trafik' || x.kz) break; const c = trafikYeri(x, this.t, this.ag, {}); if (Math.hypot(c.x - o.x, c.z - o.z) > 30) break; this.trafik.carp(x, say(v.vx, -60, 60), say(v.vz, -60, 60), say(v.w, -6, 6), say(v.h, 0, 5)); break; }
      case 'kovaDarbe': this.kovaDarbe(v, kim); break;
      case 'barikat': { const x = this.v.get(String(v.id)); if (!x || x.t !== 'barikat' || x.kirik || R.paket.kim === kim || Math.abs(x.s - o.s) > 900) break; /* pay geniş: host takılınca eşi 80+ m geride görüyordu, kırılan barikat reddediliyor ve taşıyan sonsuza dek bekliyordu */ this.degis(x, { kirik: true, kt: r2(this.t), kv: say(v.v, 0, 80) }); this.yay('barikat', { id: x.id, kim }); this.degisOrtak({ puan: cift(R.puan, kim, R.puan[kim] + 300) }); break; }
    }
  }
  basarim(id, kim) { const k = id + (kim ?? 'x'); this._bsr = this._bsr || new Set(); if (this._bsr.has(k)) return; this._bsr.add(k); this.yay('basarim', kim === undefined ? { id } : { id, kim }); }
  kasetAl(x, kim) {
    this.sil(x.id); if (this.kayit.kasetler.includes(x.id)) return; this.kayit.kasetler.push(x.id); const [b, n] = x.id.split('_'); this.degisOrtak({ kasetler: [...this.kayit.kasetler], bolumKaset: this.ortak.bolumKaset + 1 });
    this.yay('kasetAlindi', { id: x.id, kim, metin: KASETLER[b]?.[+n] || '', toplam: this.kayit.kasetler.length }); if (KASETLER[b]?.[+n]) this.h.teyp.push(KASETLER[b][+n]); this.yay('odul', { tane: 5, neden: 'Neco’nun kaseti' }); if (this.kayit.kasetler.length >= 15) this.basarim('bgz_kaset'); this.kaydet();
  }
  kaydet() { this.yay('kaydet', { veri: JSON.parse(JSON.stringify(this.kayit)) }); }
  aktar(kim) {
    const R = this.ortak; if (R.durum !== 'surus' || (R.paket.kim !== 0 && R.paket.kim !== 1) || this._sik('aktar', 'x', 1.4)) return; const [a, b] = this.oy;
    if (Math.hypot(a.x - b.x, a.z - b.z) > AKTAR_R + 3) { this.yay('aktarUzak', { kim }); return; } // gecikme payı
    const yeni = 1 - R.paket.kim; this.degisOrtak({ paket: { ...R.paket, kim: yeni } }); this.h.aktarma++; this.yay('aktarildi', { kim: yeni, veren: 1 - yeni }); this.laf('aktar', yeni);
    if (this.kova.etkin().some((k) => k.tur === 'kara')) { this.kova.saskinlat(2.8); this.yay('kovaSaskin', {}); if (++this.h.patates >= 3) this.basarim('bgz_patates'); }
  }
  paketHasar(n, kim) {
    const R = this.ortak, p = R.paket; if (R.durum !== 'surus' || p.kim < 0 || (p.kim !== kim && p.kim !== 2) || this._sik('hasar', 'x', 0.45)) return;
    const z = Math.min(p.kirilgan ? 20 : 14, n * (p.kirilgan ? 1.45 : 1)) * (R.deneme > 1 ? 0.6 : 1), can = Math.max(0, r2(p.can - z)); this.degisOrtak({ paket: { ...p, can } }); this.yay('paketHasar', { kim, n: r2(z), can }); if (z > 5) this.laf('darbe', kim); if (can <= 0) this.basarisiz('paket');
  }
  kovaDarbe(v, kim) {
    const k = this.v.get(String(v.id)); if (!k || k.t !== 'kova' || k.hal === 'kaza' || this.ortak.durum !== 'surus' || this._sik('kd' + k.id, kim, 0.45)) return; const c = kovaYeri(k, this.t, this.ag, {}), o = this.oy[kim]; if (Math.hypot(c.x - o.x, c.z - o.z) > 16) return;
    const g = say(v.g, 0, 40), sag = say(v.sag, -1, 1), on = say(v.on, -1, 1), agir = ARABALAR[this.ortak.araba[kim]].kutle, usta = this.ortak.karakter[kim] === 0 ? 1.25 : 1;
    const atak = k.hal === 'atak' || (k.hal === 'gel' && this.t - k.ht < 0.35 && k.hedef === kim); this.kova.it(k, on * g * 0.5 * agir / KOVA[k.tur].kutle, sag * g * 0.9 * agir / KOVA[k.tur].kutle);
    if (k.tur === 'polis') { this.degisOrtak({ puan: this.ortak.puan.map((x, i) => (i === kim ? Math.max(0, x - 150) : x)) }); this.yay('polisCarp', { kim }); return; }
    if (k.tur === 'patron') { this.patronVur(k, kim, g); return; }
    if (atak) { this.paketHasar(8, kim); return; }
    this.kova.hasar(k, kis(g * 6, 14, 55) * (v.n === true ? 1.4 : 1) * (this.tasiyor(kim) ? 0.8 : 1.25) * agir * usta, kim);
  }
  kovaDustu(k, kim) {
    this.yay('kovaDustu', { id: k.id, kim }); if (k.tur === 'patron') return; if (kim >= 0) { this.degisOrtak({ puan: this.ortak.puan.map((x, i) => (i === kim ? x + 500 : x)) }); this.laf('kara', kim); }
  }
  patronVur(k, kim, g) {
    const R = this.ortak, h = this.h; if (this.t < (h.patronKalkan || 0) || g < 1.6) return; const pencere = 3 + Math.min(2, R.deneme * 0.7); h.darbeT[kim] = this.t; this.yay('patronDarbe', { kim, id: k.id });
    if (this.t - h.darbeT[1 - kim] <= pencere) {
      h.darbeT = [-9, -9]; h.patronKalkan = this.t + 2.6; const n = R.vurus + 1; this.degisOrtak({ vurus: n, halka: null }); this.degis(k, { can: 3 - n }); this.yay('ciftDarbe', { id: k.id, n }); this.yay('odul', { tane: 5, neden: 'Çift darbe' }); const q = this.kova.z.get(k.id); if (q) q.itki = 1.8;
      if (n >= 3) { this.kova.hal(k, 'kaza'); this.yay('patronBitti', { id: k.id }); h.patronOldu = true; } else this.konus('b5_patron' + n);
    } else this.degisOrtak({ halka: { kim, bitis: r2(this.t + pencere), sure: pencere } });
  }
  laf(tur, kim) { if (this.t < (this.h.lafT || 0) || this.t < this.h.konBitis + 1 || this.h.konusma.length || this.ortak.mod !== 'hikaye') return; const L = LAFLAR[tur]?.[this.ad(kim)]; if (!L) return; this.h.lafT = this.t + 9; const metin = L[(this.rasgele() * L.length) | 0], sn = satirSn(metin); this.h.konBitis = this.t + sn; /* ardından gelen konuşma lafı kesmesin */ this.yay('laf', { kim: this.ad(kim), oyuncu: kim, metin, sn }); }

  // ================= HOST: AKIŞ =================
  konus(id) { if (!id || this.h.gorulen.has(id)) return; this.h.gorulen.add(id); this.h.konusma.push({ id, t: this.t, no: this.ortak.asama }); }
  _konusAdim() {
    const h = this.h; if (this.t < h.konBitis + 0.5) return;
    if (!h.konusma.length) { // boşlukta sıradaki kaset çalar
      if (!h.teyp.length || this.t < h.konBitis + 1.2) return; const metin = h.teyp.shift(), sn = +satirSn(metin).toFixed(2); h.konBitis = this.t + sn + 0.25; this.yay('konusma', { id: 'kaset', satirlar: [{ kim: 'neco', ad: 'Neco Usta', renk: '#ffcf4d', metin, sn, kaset: true }] }); return;
    }
    const q = h.konusma.shift(), id = q.id; if (BAYAT.has(id) && (this.t - q.t > 14 || this.ortak.asama > q.no + 1)) return; const satirlar = konusma(id); if (!satirlar.length) return;
    const sn = satirlar.reduce((a, s) => a + s.sn + 0.25, 0); h.konBitis = this.t + sn; this.degisOrtak({ konus: { id, t: r2(this.t), sn: r2(sn) } }); this.yay('konusma', { id, satirlar });
  }
  adimHost(dt) {
    if (!this.bagli) return; const R = this.ortak, h = this.h, S = this.seviye; h.yayT = (h.yayT || 0) + dt; const yayin = h.yayT >= 0.25; if (yayin) h.yayT = 0;
    if (R.durum !== 'garaj') this._konusAdim();
    if (R.durum === 'garaj') { if (R.hazir[0] && R.hazir[1]) this.geriSay(3.2); return; }
    if (R.durum === 'geri') { const on = Math.ceil(h.bekle); h.bekle -= dt; const y = Math.ceil(h.bekle); if (y !== on && y > 0) { this.degisOrtak({ geri: y }); this.yay('gerisayim', { n: y }); } if (h.bekle <= 0) { this.degisOrtak({ durum: 'surus', geri: 0 }); this.yay('basla', {}); if (R.asama < 0) { if (S.mod === 'hikaye') this.asamaBasla(0); else this.yarisBasla(); } } return; }
    if (R.durum === 'basarisiz') { h.bekle -= dt; if (h.bekle <= 0) this.geriYukle(); return; }
    if (R.durum === 'final') { h.bekle -= dt; if (h.bekle <= 0 || (h.atla?.[0] && h.atla?.[1])) this.sonucVer(true); return; }
    if (R.durum === 'sonuc') {
      h.bekle -= dt; if (this.t < h.konBitis || h.konusma.length || h.teyp.length) h.bekle = Math.max(h.bekle, 14); /* teslimat konuşması yarıda kalmasın */ const yn = S.mod !== 'hikaye'; if (yn && R.tekrar[0] && R.tekrar[1]) { this.bolumKur(R.bolum, 'garaj'); this.geriSay(3.2); return; }
      if ((R.hazir[0] && R.hazir[1]) || h.bekle <= 0) { const i = HIKAYE.indexOf(R.bolum); if (!yn && i < 4) { this.bolumKur(HIKAYE[i + 1], 'garaj'); this.geriSay(2.2); } else { this.degisOrtak({ durum: 'bitti' }); this.yay('oyunSonu', h.oyunSonu || { son: 'yaris', metin: '' }); } } return;
    }
    if (R.durum !== 'surus') return;
    // --- sürüş ---
    h.gecen += dt; const oyn = this.oy; this.trafik.adim(dt, oyn); this.kova.adim(dt, oyn, R.paket.kim); if (R.durum !== 'surus') return;
    if (R.halka && this.t > R.halka.bitis) this.degisOrtak({ halka: null });
    // ışınlanma emri henüz ulaşmamış oyuncunun eski konumu sayılmaz
    const sA = oyn.map((o, i) => (o.yerNo === R.yer[i].no ? this.anaS(o) : null)); if (sA[0] === null || sA[1] === null) return;
    if (S.mod === 'hikaye') this.hikayeAdim(dt, sA, yayin); else this.yarisAdim(dt, yayin);
    if (yayin && this.ortak.durum === 'surus') { const z = {}; z.gecen = Math.round(h.gecen); if (S.mod === 'hikaye') { const f = Math.round(sA[0] - sA[1]); if (f !== R.fark) z.fark = f; } this.degisOrtak(z); }
  }
  geriSay(sn) { this.h.bekle = sn; this.degisOrtak({ durum: 'geri', geri: Math.ceil(sn), hazir: [false, false] }); this.yay('gerisayim', { n: Math.ceil(sn) }); }

  asamaBasla(i) {
    const S = this.seviye, a = S.asamalar[i], h = this.h, R = this.ortak; h.asT = 0; h.takili = 0; h.ipucuT = 0; h.durT = 0; h.patates = 0; h.esT = null; h.paylasildi = false; h.kovaT = 0.6; h.hortumT = 0; h.yanT = [0, 0];
    const z = { asama: i, hedef: a.hedef, alt: a.alt || '', ipucu: null, bekleyen: -1, alan: [false, false], sure: a.sure ? Math.round(a.sure) : null, ilerleme: null, esZaman: null, kistir: 0 };
    if (a.tur === 'drift') z.ilerleme = [0, 0]; if (a.tur === 'hortum') z.ilerleme = [0, 1]; if (a.tur === 'korna') z.ilerleme = [0, 5]; if (a.tur === 'yanyana') z.ilerleme = [0, 1]; if (a.kareler) z.kareler = [false, false];
    this.degisOrtak(z); h.sure = a.sure ?? null; h.enIleri = Math.min(this.anaS(this.oy[0]), this.anaS(this.oy[1])); h.kayit = { s: Math.max(14, Math.min(a.s0 + 20, h.enIleri)), sure: h.sure };
    if (a.tur !== 'kacis' && a.tur !== 'patron') this.kova.hepsiVazgec();
    if (a.konus) this.konus(a.konus); this.yay('hedef', { no: i, tur: a.tur, hedef: a.hedef, alt: a.alt || '' });
    if (a.tur === 'patron') { const on = Math.max(this.anaS(this.oy[0]), this.anaS(this.oy[1])); if (!this.kova.etkin().some((k) => k.tur === 'patron')) { const k = this.kova.dogur('patron', 0, on + 60, 0, 34); this.degis(k, { can: 3 - R.vurus }); } }
  }
  asamaBitti() {
    const S = this.seviye, a = S.asamalar[this.ortak.asama]; this.yay('hedefTamam', { no: a.no, tur: a.tur }); if (a.sonra) this.konus(a.sonra);
    this.kaydetNokta(); if (a.no + 1 < S.asamalar.length) this.asamaBasla(a.no + 1); else this.bolumBitti();
  }
  kaydetNokta() { const p = this.ortak.paket; if (p.kim >= 0 && p.can < 60) this.degisOrtak({ paket: { ...p, can: Math.min(60, p.can + 15) } }); }
  basarisiz(neden) { if (this.ortak.durum !== 'surus') return; this.h.bekle = 2.2; this.h.basarisizSay++; this.degisOrtak({ durum: 'basarisiz', neden: NEDENLER[neden], nedenTur: neden, deneme: this.ortak.deneme + 1 }); this.yay('basarisiz', { neden, metin: NEDENLER[neden] }); }
  geriYukle() { // son kayıt noktası
    const S = this.seviye, R = this.ortak, a = S.asamalar[R.asama], h = this.h; this.kova.temizle(); for (const v of this.trafik.liste) this.sil(v.id);
    const p = R.paket; if (p.kim >= 0) this.degisOrtak({ paket: { ...p, can: Math.max(75, p.can) } });
    if (R.nedenTur === 'gec') { // iki koldan yeniden, hedefe eşit uzaklıkta
      const k = this.ag.kol(a.kol), q = k.ana1 - 60; for (const i of [0, 1]) { const no = h.kolSon?.[i] ? k.no : 0; this.yerlestir(i, no, no ? this.ag.koldaS(no, q) : q, 0, 22); }
    } else {
      let s = h.kayit.s; if (a.tur === 'patron') s = Math.max(a.s0, a.s - 2300); if (a.tur === 'ayrim') s = Math.max(14, a.s0 - 30);
      this.yerlestir(0, 0, s, -2.2, 20); this.yerlestir(1, 0, s, 2.2, 20);
      if (a.tur === 'ayrim') { for (const v of this.v.values()) { if (v.t === 'kapi' && v.id.startsWith('kk' + a.kol)) this.degis(v, { acik: false }); if (v.t === 'dugme' && v.id.startsWith('dg' + a.kol)) this.degis(v, { basik: false }); } }
      if (a.tur === 'patron') { const k = this.kova.dogur('patron', 0, s + 70, 0, 34); this.degis(k, { can: 3 - R.vurus }); }
    }
    h.esT = null; h.kistirT = 0; h.durT = 0; h.kovaT = 3; if (h.sure !== null) { const kalan = (a.s - h.kayit.s) / (a.tempo || 25) + 14; h.sure = Math.max(h.kayit.sure, kalan) * (1 + 0.15 * Math.min(3, R.deneme)); }
    this.degisOrtak({ durum: 'surus', neden: null, sure: h.sure === null ? null : r2(h.sure), esZaman: null, halka: null, kistir: 0 }); this.yay('geriYuklendi', {});
  }

  hikayeAdim(dt, sA, yayin) {
    const S = this.seviye, R = this.ortak, h = this.h, a = S.asamalar[R.asama], oyn = this.oy, enAz = Math.min(...sA), enCok = Math.max(...sA), z = {}; h.asT += dt;
    for (const q of S.asamalar) if (q.no <= R.asama) for (const y of q.yolda) if (enCok >= y.s) this.konus(y.id);
    // süre
    if (h.sure !== null) { h.sure -= dt; if (yayin) z.sure = r2(Math.max(0, h.sure)); if (h.sure <= 0) { this.basarisiz('sure'); return; } }
    // ara kayıt noktaları (sürüş aşamalarında ~500 m'de bir)
    if (a.tur !== 'ayrim' && a.tur !== 'patron' && enAz > h.kayit.s + 500 && !S.bosluklar.some((b) => enAz > b.s0 - 320 && enAz < b.s1 + 10) && !S.barikatlar.some((b) => enAz > b.s - 60 && enAz < b.s + 10)) { h.kayit = { s: enAz, sure: h.sure }; this.yay('kayitNoktasi', {}); }
    // takılınca ipucu
    if (enAz > h.enIleri + 25) { h.enIleri = enAz; h.takili = 0; } else if ((h.takili += dt) > 40) { h.takili = 0; this.degisOrtak({ ipucu: a.ipucu }); this.yay('ipucu', { metin: a.ipucu }); }
    // geride kalan eş
    const ger = Math.abs(sA[0] - sA[1]) > 230 ? (sA[0] < sA[1] ? 0 : 1) : -1; if (ger !== R.geride) { z.geride = ger; if (ger >= 0) this.laf('geride', ger); }
    // hız sınırı (sakin sürüş)
    const lim = a.limit && enAz > (a.limitBas ??= a.tur === 'yanyana' ? S.etiket.patronSon : a.s0) ? a.limit : null; if (lim !== R.limit) z.limit = lim;
    if (a.tur === 'yanyana' || a.tur === 'secim') { const sf = r2(kis((enCok - (S.etiket.yan - 300)) / (S.etiket.secim - S.etiket.yan + 300), 0, 1)); if (Math.abs(sf - R.safak) >= 0.02) z.safak = sf; }
    // hedefe varan bekler
    const varan = sA.map((s) => s >= a.s - 1), bek = varan[0] !== varan[1] ? (varan[0] ? 0 : 1) : -1; if (bek !== R.bekleyen) z.bekleyen = bek;
    if (Object.keys(z).length) this.degisOrtak(z);
    const ikisi = varan[0] && varan[1];
    switch (a.tur) {
      case 'drift': if (ikisi || (R.ilerleme[0] && R.ilerleme[1] && enAz > a.s - 60)) this.asamaBitti(); break;
      case 'hortum': { if (oyn[0].hortum >= 1 || oyn[1].hortum >= 1) h.hortumT += dt; const u = r2(Math.min(1, h.hortumT / 3)); if (yayin && u !== R.ilerleme[0]) { this.degisOrtak({ ilerleme: [u, 1] }); if (u === 1) this.yay('hedefTam', {}); } if (ikisi) this.asamaBitti(); break; }
      case 'paylas': if (ikisi) this.asamaBitti(); else if (h.paylasildi && !h.gorulen.has('_pay')) { h.gorulen.add('_pay'); this.yay('hedefTam', {}); this.degisOrtak({ hedef: 'Sahilden devam edin', alt: 'Nitro: Shift. Paylaş: Q' }); } break;
      case 'aktar': if (ikisi) this.asamaBitti(); else if (h.aktarma && !h.gorulen.has('_akt')) { h.gorulen.add('_akt'); this.yay('hedefTam', {}); this.degisOrtak({ hedef: 'Tünele doğru sürün', alt: 'Taşıyan yorulursa yine E' }); } break;
      case 'var': case 'korna': if (ikisi) this.asamaBitti(); break;
      case 'ikili': { // gişe önünde yan yana duran iki araba yeter; kareler yalnız yol gösterir
        const ic = oyn.map((o) => o.yol === 0 && o.s > a.s - 9 && o.s < a.s + 13 && Math.abs(o.hiz) < 12), tam = ic[0] && ic[1] && Math.abs(oyn[0].d - oyn[1].d) > 1.9;
        const b = tam ? [true, true] : [0, 1].map((k) => oyn.some((o, q) => ic[q] && (o.d < 0 ? 0 : 1) === k)); if (b[0] !== R.kareler?.[0] || b[1] !== R.kareler?.[1]) this.degisOrtak({ kareler: b });
        if (tam) { this.kapiAc('kp' + a.no); this.asamaBitti(); } break;
      }
      case 'al': case 'teslim': {
        const b = oyn.map((o, i) => sA[i] > a.s - ALAN && sA[i] < a.s + 25); /* ileride kapalı bariyere dayanan da alanda sayılır */ if (b[0] !== R.alan[0] || b[1] !== R.alan[1]) this.degisOrtak({ alan: b });
        if (b[0] && b[1] && oyn.every((o) => Math.abs(o.hiz) < TESLIM_HIZ)) h.durT += dt; else h.durT = Math.max(0, h.durT - dt);
        if (h.durT > 0.45) {
          if (a.tur === 'al') { const kim = a.kim === 2 ? 2 : R.karakter.indexOf(a.kim); this.degisOrtak({ paket: { kim, can: 100, ad: a.paket, kirilgan: !!a.kirilgan, nitroYok: !!a.kirilgan } }); this.kapiAc('kp' + a.no); this.yay('paketAlindi', { kim, ad: a.paket }); this.asamaBitti(); }
          else { const p = R.paket; h.paketCan = p.can; this.yay('teslim', { ad: p.ad, can: p.can }); this.degisOrtak({ paket: { ...p, kim: -1, nitroYok: false } }); this.asamaBitti(); }
        } break;
      }
      case 'ayrim': this.ayrimAdim(a, dt, sA, varan, ikisi); break;
      case 'kacis': this.kacisAdim(a, dt, sA, ikisi, yayin); break;
      case 'patron':
        if (h.patronOldu) { h.patronOldu = false; this.degisOrtak({ halka: null }); this.asamaBitti(); return; }
        if (enAz > a.s - 40 || !this.kova.etkin().some((k) => k.tur === 'patron')) this.basarisiz('patron'); break;
      case 'yanyana': { if (enAz > S.etiket.patronSon) { h.yanT[1] += dt; if (Math.abs(sA[0] - sA[1]) < 9) h.yanT[0] += dt; } const u = r2(kis((h.yanT[0] / 62), 0, 1)); if (yayin && u !== R.ilerleme[0]) this.degisOrtak({ ilerleme: [u, 1] }); if (ikisi) { if (h.yanT[0] / Math.max(1, h.yanT[1]) > 0.6) this.basarim('bgz_yan'); this.asamaBitti(); } break; }
      case 'secim': { const sc = [...R.secim]; let d = false; for (const i of [0, 1]) if (!sc[i] && sA[i] >= a.s) { sc[i] = oyn[i].d < 0 ? 'adliye' : 'mahalle'; d = true; this.yay('secildi', { kim: i, secim: sc[i] }); } if (d) this.degisOrtak({ secim: sc }); if (sc[0] && sc[1]) this.finalBasla(sc[0] !== sc[1] ? 'iki' : sc[0] === 'adliye' ? 'gun' : 'zarf'); break; }
    }
  }
  kapiAc(id) { const k = this.v.get(id); if (k && !k.acik) { this.degis(k, { acik: true }); this.yay('kapiAcildi', { id }); } }
  ayrimAdim(a, dt, sA, varan, ikisi) {
    const k = this.ag.kol(a.kol), oyn = this.oy, h = this.h, R = this.ortak; h.kolSon = h.kolSon || [0, 0];
    const icte = oyn.map((o, i) => (o.yol === k.no ? o.s > k.a0 + 4 && o.s < k.a1 : o.yol === 0 && sA[i] > k.ana0 + 4 && sA[i] < k.ana1)); oyn.forEach((o, i) => { if (icte[i]) h.kolSon[i] = o.yol === k.no ? 1 : 0; });
    if (icte[0] && icte[1] && oyn[0].yol === oyn[1].yol) { // ikisi aynı yola girdi: arkadaki öteki yola alınır
      const i = sA[0] < sA[1] ? 0 : 1, no = oyn[i].yol ? 0 : k.no; this.yerlestir(i, no, no ? k.a0 + 6 : k.ana0 + 6, 0, 26); this.yay('yolDegisti', { kim: i, metin: METIN.yol }); return;
    }
    if (sA[0] >= k.ana1 || sA[1] >= k.ana1) for (const v of this.v.values()) if (v.t === 'kapi' && v.id.startsWith('kk' + k.no)) this.kapiAc(v.id); // biri çıktıysa öteki kilitli kalmasın
    for (const v of this.v.values()) if (v.t === 'dugme' && !v.basik && v.id.startsWith('dg' + k.no)) for (const o of oyn) if (o.yol === v.yol && o.s >= v.s) { this.degis(v, { basik: true }); this.yay('dugme', { id: v.id, kim: o.kim }); this.kapiAc(v.kapi); break; }
    if (!a.esZaman) { if (ikisi) this.asamaBitti(); return; }
    const kapi = 'kp' + a.no, pencere = a.esZaman + 6 * Math.min(4, R.deneme);
    if ((varan[0] || varan[1]) && h.esT === null) { h.esT = this.t; h.esKim = varan[0] ? 0 : 1; this.degisOrtak({ esZaman: { kim: h.esKim, bitis: r2(this.t + pencere), sure: pencere } }); this.yay('ilkVaran', { kim: h.esKim, sure: pencere }); }
    if (ikisi) { const f = this.t - h.esT; this.kapiAc(kapi); this.yay('ayniAnda', { fark: r2(f) }); if (f < 1.5) this.basarim('bgz_ayni'); this.degisOrtak({ esZaman: null }); this.asamaBitti(); } else if (h.esT !== null && this.t - h.esT > pencere) this.basarisiz('gec');
  }
  kacisAdim(a, dt, sA, ikisi, yayin) {
    const h = this.h, R = this.ortak, S = this.seviye, K = a.kova, et = this.kova.etkin(); h.kovaT -= dt; const enCok = Math.max(...sA), son = a.s - enCok;
    if (et.length < K.n && h.kovaT <= 0 && son > 500 && !S.bosluklar.some((b) => enCok > b.s0 - 900)) {
      const arka = Math.min(...sA) - 75; if (arka > 5) { this.kova.dogur(K.tur, 0, arka, (this.rasgele() - 0.5) * 8, 44); this.yay('kovaGeldi', { tur: K.tur }); h.kovaT = et.length + 1 < K.n && !h.ilkDalga ? 3.5 : K.her * (1 + 0.3 * Math.min(3, R.deneme)); if (et.length + 1 >= K.n) h.ilkDalga = true; } else h.kovaT = 1;
    }
    // kıstırılma: taşıyan yavaşlarsa ve siyah araba dibindeyse
    const t = R.paket.kim; if (K.tur === 'kara' && (t === 0 || t === 1)) {
      const o = this.oy[t], barikatta = [...this.v.values()].some((b) => b.t === 'barikat' && !b.kirik && Math.abs(b.s - o.s) < 90), yakin = !o.kaza && !o.hayalet && !barikatta && o.hiz < 8 && et.some((k) => k.hal !== 'saskin' && Math.hypot(this.yeri(k).x - o.x, this.yeri(k).z - o.z) < 10);
      h.kistirT = kis((h.kistirT || 0) + (yakin ? dt : -dt * 1.5), 0, 5); const u = r2(h.kistirT / 4.5); if (yayin && u !== R.kistir) this.degisOrtak({ kistir: Math.min(1, u) }); if (h.kistirT > 4.5) { h.kistirT = 0; this.basarisiz('yakalandi'); return; }
    }
    if (ikisi) this.asamaBitti();
  }

  // ---- bölüm sonu ----
  notla(sure, S) { const [al, gu] = S.sure, sp = sure <= al ? 45 : sure <= gu ? 45 - ((sure - al) / (gu - al)) * 20 : Math.max(0, 25 - (sure - gu) * 0.15), pk = (this.h.paketCan ?? 100) * 0.3, st = Math.min(25, (this.h.puanTop / (S.uz * 0.9)) * 25); return { p: sp + pk + st - this.h.basarisizSay * 3, sp, pk, st }; }
  bolumBitti() {
    const h = this.h, R = this.ortak, S = this.seviye, id = R.bolum, i = HIKAYE.indexOf(id); if (id === 'b1') this.basarim('bgz_ilk'); if (id === 'b2' && h.paketCan >= 90) this.basarim('bgz_cam');
    const n = this.notla(h.gecen, S), madalya = n.p >= 72 ? 'altin' : n.p >= 50 ? 'gumus' : 'bronz'; this.kayit.acik = Math.max(this.kayit.acik, i + 1); const sira = ['bronz', 'gumus', 'altin']; if (sira.indexOf(madalya) > sira.indexOf(this.kayit.madalya[id])) this.kayit.madalya[id] = madalya;
    const tk = this.kayit.kasetler.filter((k) => k.startsWith(id + '_')).length; h.sonuc = { bolum: id, istatistik: { sure: Math.round(h.gecen), puan: [...R.puan], kilPayi: [...h.kilpayi], kaza: h.kazaSay, paket: Math.round(h.paketCan ?? 100), tekrar: h.basarisizSay, not: Math.round(n.p) }, madalya, toplanan: tk, toplam: 3, son: i === 4 };
    this.degisOrtak({ kayitAcik: this.kayit.acik, sonuc: h.sonuc }); this.kaydet(); this.yay('odul', { tane: MADALYA_ODUL[madalya], neden: BOLUMLER[i].ad }); h.konusSon = true; this.sonucVer(false);
  }
  finalBasla(son) {
    const s = SONLAR[son], satirlar = s.satirlar.map((metin) => ({ metin, sn: r2(satirSn(metin) + 0.8) })); this.h.bekle = satirlar.reduce((a, x) => a + x.sn, 0) + 1; this.h.atla = [false, false]; this.h.paketCan = this.ortak.paket.can; this.h.konusma = [];
    if (!this.kayit.sonlar.includes(son)) this.kayit.sonlar.push(son); if (this.kayit.sonlar.length >= 3) this.basarim('bgz_uc_son'); this.basarim('bgz_gece'); this.h.oyunSonu = { son: s.ad, metin: satirlar[satirlar.length - 1].metin };
    this.degisOrtak({ atla: [false, false], durum: 'final', son, hedef: '', alt: '', limit: null, safak: 1 }); this.yay('epilog', { son, ad: s.ad, renk: s.renk, satirlar });
  }
  sonucVer(finalden) {
    if (finalden) { this.degisOrtak({ durum: 'surus' }); this.bolumBitti(); return; }
    this.h.bekle = 45; this.degisOrtak({ durum: 'sonuc', hazir: [false, false], tekrar: [false, false], hedef: '', alt: METIN.hazirBekle, sure: null, sonuc: this.h.sonuc }); this.yay('bolumSonu', this.h.sonuc);
  }

  // ================= HOST: YARIŞ ve ZAMANA KARŞI =================
  yarisBasla() {
    const h = this.h, z = this.seviye.mod === 'zaman'; h.top = [-16, -16]; h.onS = this.oy.map((o) => o.s); h.turT = [0, 0]; h.sure = z ? 36 : null; h.kapiGor = [new Set(), new Set()]; h.kapiSay = [0, 0];
    this.degisOrtak({ asama: 0, tur: [1, 1], sure: h.sure, hedef: z ? METIN.zamanHedef : METIN.yarisHedef, alt: '' }); this.yay('hedef', { no: 0, tur: this.seviye.mod, hedef: this.ortak.hedef, alt: '' });
  }
  yarisAdim(dt, yayin) {
    const S = this.seviye, y = S.ag.ana, h = this.h, R = this.ortak, z = S.mod === 'zaman', uz = S.uz;
    for (const i of [0, 1]) {
      const o = this.oy[i], f = y.fark(o.s, h.onS[i]); h.onS[i] = o.s; if (R.bitis[i] !== null) continue; /* takılan internette eş bir karede 100+ m atlayabilir: o yol da sayılır */ const once = h.top[i]; h.top[i] += f;
      const tur = Math.floor(h.top[i] / uz);
      if (z) for (const k of S.zamanKapilari) if (k.kim === 2 || k.kim === i) { const g = Math.max(0, tur) * uz + k.s; if (once < g && h.top[i] >= g) { const v = this.v.get('z' + k.no); if (v && v.tur <= tur && Math.abs(o.d - k.d) < k.en / 2 + 0.8) { this.degis(v, { tur: tur + 1 }); const sn = k.kim === 2 ? 3.5 : 5; h.sure += sn; h.kapiSay[i]++; this.degisOrtak({ kapi: [...h.kapiSay], sure: r2(h.sure) }); this.yay('zamanKapi', { id: v.id, kim: i, sn }); this.degisOrtak({ puan: R.puan.map((p, q) => (q === i ? p + 200 : p)) }); } else if (v && v.tur <= tur) this.yay('kapiKacti', { id: v.id, kim: i }); } }
      if (tur >= 0 && tur + 1 > R.tur[i] && once < tur * uz) {
        const asim = (h.top[i] - tur * uz) / Math.max(5, o.hiz), an = h.gecen - asim, sure = r2(an - h.turT[i]); h.turT[i] = an; const tl = R.turlar.map((q, j) => (j === i ? [...q, sure] : q)), tn = R.tur.map((q, j) => (j === i ? tur + 1 : q)); const rk = this.kayit.rekor[S.id] || {}; const enIyi = !rk.tur || sure < rk.tur; if (enIyi) this.kayit.rekor[S.id] = { ...rk, tur: sure };
        if (tur >= S.tur) { tn[i] = S.tur; const b = [...R.bitis]; b[i] = r2(an); this.degisOrtak({ bitis: b }); this.yay('bitirdi', { kim: i, sure: r2(an), sira: b[1 - i] === null || b[1 - i] > an ? 1 : 2 }); if (!h.yarisBit) h.yarisBit = this.t; } this.degisOrtak({ turlar: tl, tur: tn }); this.yay('tur', { kim: i, no: tur, sure, enIyi });
      }
    }
    if (yayin) { const f = Math.round(h.top[0] - h.top[1]); if (f !== R.fark) this.degisOrtak({ fark: f }); }
    if (z) { h.sure -= dt; if (yayin) this.degisOrtak({ sure: r2(Math.max(0, h.sure)) }); if (h.sure <= 0 || (R.bitis[0] !== null && R.bitis[1] !== null)) this.pistSonu(); }
    else if ((R.bitis[0] !== null && R.bitis[1] !== null) || (h.yarisBit && this.t - h.yarisBit > 30) || h.gecen > 900) this.pistSonu();
  }
  pistSonu() {
    const S = this.seviye, R = this.ortak, h = this.h, z = S.mod === 'zaman', [al, gu] = S.sure, en = Math.min(...R.turlar.flat(), 999); let madalya, kazanan = -1;
    if (z) { const n = Math.max(h.top[0], h.top[1]) / S.uz; madalya = R.bitis[0] !== null && R.bitis[1] !== null ? 'altin' : n >= 2 ? 'gumus' : 'bronz'; } else { madalya = en <= al ? 'altin' : en <= gu ? 'gumus' : 'bronz'; const b = R.bitis.map((x) => x ?? 1e9); kazanan = b[0] === b[1] ? -1 : b[0] < b[1] ? 0 : 1; if (b[0] < 1e8 && b[1] < 1e8 && Math.abs(b[0] - b[1]) < 1) this.basarim('bgz_tur'); }
    this.h.sure = null; const sonuc = { bolum: S.id, istatistik: { sure: Math.round(h.gecen), enIyiTur: en === 999 ? null : en, turlar: R.turlar, bitis: R.bitis, kazanan, kapi: h.kapiSay || [0, 0], puan: [...R.puan], kilPayi: [...h.kilpayi], kaza: h.kazaSay }, madalya, toplanan: 0, toplam: 0, son: true };
    h.sonuc = sonuc; const b2 = R.bitis, ad = kazanan < 0 ? '' : b2[0] !== null && b2[1] !== null ? `Kazanan ${Math.abs(b2[0] - b2[1]).toFixed(2).replace('.', ',')} saniye farkla bitirdi.` : 'Kazanan bitirdiğinde öteki hâlâ yoldaydı.'; h.oyunSonu = { son: z ? 'Süre bitti' : 'Yarış bitti', metin: z ? `Birlikte ${h.kapiSay[0] + h.kapiSay[1]} kapıdan geçtiniz.` : ad || 'Aynı anda bitirdiniz.' }; this.kaydet(); this.yay('odul', { tane: madalya === 'altin' ? 25 : madalya === 'gumus' ? 15 : 10, neden: S.pistAd }); this.sonucVer(false);
  }

  // Host'un yay ile yolladığı ve iki tarafta da kendi arabamı etkileyen olaylar
  _icOlay(ad, v) {
    const o = this.oy[this.ben]; if (!o) return;
    if (ad === 'nitroGeldi' && v.kim === this.ben) o.nitro = Math.min(1, o.nitro + say(v.m, 0, 0.4)); else if (ad === 'nitroIade' && v.kim === this.ben) o.nitro = Math.min(1, o.nitro + say(v.m, 0, 0.25));
  }
}
const _t = {};
export { ARABALAR, RENKLER, GECERLI as BOLUM_IDLERI };
export default BogazSim;
