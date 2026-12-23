// Fener botlarının ortak parçaları: kopabilen sahte hat, yürüme/zıplama/nişan yardımcıları, yürütücü.
import { FenerSim } from '../../src/oyunlar/fener/sim.js';
import { BOS_GIR } from '../../src/oyunlar/fener/oyuncu.js';
import { nisan, uzakXZ, uzak, kis } from '../../src/cekirdek/geo.js';
export const DT = 1 / 60;

export class Cift { // iki sim, 80 ms + titreme, sıralı kanal; misafir kopup (yeni sayfa gibi) dönebilir
  constructor(secenek = {}, tohum = 7, gecikme = 0.08, titreme = 0.03) {
    this.hat = [[], []]; this.an = 0; this.r = 12345; this.bayt = [0, 0]; this.olaylar = [[], []]; this.secenek = secenek; this.tohum = tohum; this.g = gecikme; this.ti = titreme; this.acik = true; this.sn = [];
    this.sim = [this._yap(true), this._yap(false)]; this.sim[0].tamGonder();
  }
  _yap(host) {
    const i = host ? 0 : 1; const s = new FenerSim({ host, ben: i, tohum: this.tohum, secenek: this.secenek, gonder: (m) => this._yolla(1 - i, m) });
    s.dinle((ad, v) => this.olaylar[i].push([ad, JSON.parse(JSON.stringify(v ?? {})), s.t])); s.kur(); return s;
  }
  _yolla(kime, m) {
    if (!this.acik) return; const s = JSON.stringify(m); const q = this.hat[kime]; const son = q.length ? q[q.length - 1][0] : 0; this.r = (this.r * 1103515245 + 12345) & 0x7fffffff;
    q.push([Math.max(son, this.an + this.g + (this.r / 0x7fffffff) * this.ti), s]); this.bayt[1 - kime] += s.length; const b = Math.floor(this.an); this.sn[b] = (this.sn[b] || 0) + (kime === 1 ? s.length : 0);
  }
  kop() { this.acik = false; this.hat = [[], []]; this.sim[0].bagli = false; this.sim[1].bagli = false; }
  don(yeniSayfa) { this.acik = true; if (yeniSayfa) this.sim[1] = this._yap(false); this.sim[0].bagli = true; this.sim[1].bagli = true; this.sim[0].tamGonder(); }
  adim(a, b) {
    this.an += DT;
    for (const i of [0, 1]) while (this.hat[i].length && this.hat[i][0][0] <= this.an) this.sim[i].al(JSON.parse(this.hat[i].shift()[1]));
    this.sim[0].adim(DT, a); this.sim[1].adim(DT, b);
  }
}
export const yolYaw = (a, b) => Math.atan2(-(b[0] - a[0]), -(b[2] - a[2]));

export class Bot {
  constructor(c, i, rol) { this.c = c; this.i = i; this.rol = rol; this.gir = { ...BOS_GIR }; this.rs = 77 + i * 13; }
  get s() { return this.c.sim[this.i]; } get o() { return this.s.oy[this.i]; } get es() { return this.s.oy[1 - this.i]; } get ort() { return this.s.ortak; }
  rast() { this.rs = (this.rs * 1103515245 + 12345) & 0x7fffffff; return this.rs / 0x7fffffff; }
  temiz() { this.gir = { ...BOS_GIR, yaw: this.gir.yaw, pitch: 0, nisan: this.gir.nisan }; }
  yuru(h, guc = 1) { this.gir.yaw = yolYaw(this.o.p, h); this.gir.z = guc; }
  bak(q) { this.gir.nisan = nisan([this.o.p[0], this.o.p[1] + 1.25, this.o.p[2]], q); }
  tut(q) { this.bak(q); this.gir.isik = true; }
  *git(x, z, { tol = 0.3, sure = 25, isik, iken } = {}) {
    const t0 = this.s.t; const h = [x, 0, z];
    while (uzakXZ(this.o.p, h) > tol) { if (this.s.t - t0 > sure) throw new Error(`${this.rol} gidemedi ${x},${z} konum ${this.o.p.map((q) => q.toFixed(2))}`); this.yuru(h, kis(uzakXZ(this.o.p, h) * 2.5, 0.35, 1)); if (isik) this.tut(isik); iken?.(); yield; }
  }
  *yol(...l) { for (const p of l) yield* this.git(p[0], p[1], p[2] || {}); }
  *atla(x, z, { y, sure = 4, isik } = {}) { // bulunduğu kenardan hedefe koşup zıplar
    const h = [x, 0, z], t0 = this.s.t; let k = 0;
    while (true) {
      this.yuru(h, uzakXZ(this.o.p, h) < 0.4 ? 0.3 : 1); if (isik) this.tut(isik); if (k >= 3 && k < 8) this.gir.zipla = true; k++; yield;
      if (k > 12 && this.o.yerde && uzakXZ(this.o.p, h) < 0.55 && (y === undefined || Math.abs(this.o.p[1] - y) < 0.3)) return true;
      if (this.s.t - t0 > sure) return false;
      if (k > 20 && this.o.yerde && y !== undefined && this.o.p[1] < y - 0.3) return false;
    }
  }
  *bekle(kosul, sure = 40, ad = '', iken) { const t0 = this.s.t; while (!kosul()) { if (this.s.t - t0 > sure) throw new Error(`${this.rol} bekledi: ${ad || kosul}`); iken?.(); yield; } }
  *dur(sn) { const t0 = this.s.t; while (this.s.t - t0 < sn) yield; }
  *bas(tus, deger = true) { yield; this.gir[tus] = deger; yield; this.gir[tus] = deger; yield; yield; }
  *seslen() { yield* this.bekle(() => this.s.t - this.o.yankiT > 1.15, 3, 'yankı'); yield* this.bas('yanki'); }
  aktif(id) { const v = this.s.v.get(id); return !!v && !!(v.aktif || v.acik); }
  bayrak(b) { return !!this.ort.bayrak?.[b]; }
}

// adimlar: [{ ad, bas?: bayrak, ela*(b), kerem*(b) }]. İkisi de bitirince sonraki adıma geçilir.
export function oynat({ bolum, adimlar, elaKim = 0, kopus, secenek = {}, sureSn = 900, bitti, tohum = 7, gozle, kayit }) {
  const bas = process.cpuUsage(); const c = new Cift({ bolum, kayit, ...secenek }, tohum); const botlar = [new Bot(c, 0, elaKim === 0 ? 'ela' : 'kerem'), new Bot(c, 1, elaKim === 1 ? 'ela' : 'kerem')];
  let ai = -1, gen = [null, null], bit = [false, false], isin = null, koptu = null, kopBas = 0; const izler = []; let ipucu = 0, enSn = 0;
  const basla = (n) => { ai = n; bit = [false, false]; gen = botlar.map((b) => adimlar[n][b.rol](b)); izler.push(`${c.sim[0].t.toFixed(0)}s ${adimlar[n].ad}`); };
  const geri = () => { let n = 0; const b = c.sim[0].ortak.bayrak; adimlar.forEach((a, i) => { if (a.bas && (b[a.bas])) n = i; }); basla(n); };
  // rol seçimi gerçek istekle
  const secici = botlar.map((b) => (function* () { yield* b.bekle(() => b.ort.asama === 'rol' || b.ort.asama === 'oyun', 5, 'rol ekranı'); yield* b.dur(0.3 + b.i * 0.2); if (b.ort.asama === 'rol') b.s.istek('rolSec', { rol: b.rol }); yield* b.bekle(() => b.ort.asama === 'oyun' && b.s.bolumVeri?.id === (bolum || 'b1'), 5, 'oyun'); yield* b.dur(0.4); })());
  gen = secici; let secim = true;
  try {
    for (let n = 0; n < sureSn * 60; n++) {
      if (koptu === 'kopuk' && c.an - kopBas > 2) { c.don(kopus.yeniSayfa); koptu = 'dondu'; kopBas = c.an; botlar[1].temiz(); gen = [null, null]; bit = [false, false]; }
      if (koptu === 'dondu' && c.an - kopBas > 0.5) { koptu = 'tamam'; geri(); izler.push('  (yeniden bağlandı)'); }
      for (const i of [0, 1]) { const b = botlar[i]; b.temiz(); if (gen[i] && !bit[i]) { const r = gen[i].next(); if (r.done) { bit[i] = true; } } }
      c.adim(botlar[0].gir, botlar[1].gir); gozle?.(c, botlar);
      const o = c.sim[0].ortak;
      if (bitti(c)) { for (let k = 0; k < 40; k++) c.adim(BOS_GIR, BOS_GIR); break; }
      if (secim) { if (bit[0] && bit[1]) { secim = false; isin = o.isinla.no; basla(0); } continue; }
      if (o.isinla.no !== isin && koptu !== 'kopuk') { isin = o.isinla.no; izler.push(`  ${c.sim[0].t.toFixed(0)}s kayıt noktasına dönüldü`); for (let k = 0; k < 30; k++) c.adim(BOS_GIR, BOS_GIR); geri(); continue; }
      if (kopus && !koptu && kopus.ne(c, botlar)) { c.kop(); koptu = 'kopuk'; kopBas = c.an; continue; }
      if (bit[0] && bit[1] && !(koptu === 'kopuk')) { if (ai + 1 < adimlar.length) basla(ai + 1); }
      if (n === sureSn * 60 - 1) throw new Error('süre doldu, adım: ' + adimlar[ai]?.ad);
    }
  } catch (e) {
    const s = c.sim[0]; console.log('İZ\n' + izler.slice(-14).join('\n')); console.log('hedef', s.ortak.hedef, 'can', s.ortak.can, 'dusuk', s.ortak.dusuk, 'konum', s.oy[0].p, s.oy[1].p, 'bayrak', Object.keys(s.ortak.bayrak).join(' ')); throw e;
  }
  enSn = Math.max(...c.sn.slice(3).filter(Number.isFinite)); ipucu = c.olaylar[0].filter((q) => q[0] === 'ipucu').length;
  const cpu = process.cpuUsage(bas); return { c, botlar, izler, koptu, rapor: { oyunSn: Math.round(c.sim[0].t), islemciSn: +((cpu.user + cpu.system) / 1e6).toFixed(1), ortKBsn: +(c.bayt[0] / 1024 / c.an).toFixed(1), enKBsn: +(enSn / 1024).toFixed(1), misafirKBsn: +(c.bayt[1] / 1024 / c.an).toFixed(1), ipucu, sayac: c.sim[0].ortak.gecis?.istatistik || c.sim[0].ortak.sayac } };
}
// Kare karesine değil, dünya durumuna bakılır (kayan nokta ve gösterim alanları hariç)
export function esitMi(c) {
  const [a, b] = c.sim; const f = []; const s = (x) => JSON.stringify(x);
  for (const [id, v] of a.v) { const w = b.v.get(id); if (!w) { f.push('eksik ' + id); continue; } for (const k in v) if (s(v[k]) !== s(w[k])) f.push(`${id}.${k}: ${s(v[k])} / ${s(w[k])}`); }
  for (const id of b.v.keys()) if (!a.v.has(id)) f.push('fazla ' + id);
  for (const k in a.ortak) if (k !== 'sayac' && s(a.ortak[k]) !== s(b.ortak[k])) f.push(`ortak.${k}: ${s(a.ortak[k])?.slice(0, 80)} / ${s(b.ortak[k])?.slice(0, 80)}`);
  return f;
}
export { uzak, uzakXZ, nisan, kis };
