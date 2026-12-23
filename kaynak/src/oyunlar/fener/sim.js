// SON FENER: kurallar ve akış. DOM/THREE yok. Dünya host'ta; oyuncular kendi ekranında.
import { AgSim, DT } from '../../cekirdek/agsim.js';
import { DIRILT_SURE, ETKILESIM_R, YANKI_BEKLEME, YANKI_R, CAN } from '../../cekirdek/sabitler.js';
import { kis, uzak, icinde, aydinlatir } from '../../cekirdek/geo.js';
import { dunyaAdim, canlariCal, varlikYap, katiKutu, engelli } from './dunya.js';
import { oyuncuYap, oyuncuAdim, gosterim, paketle, paketAc, yerlestir, YANKI_YAKIT } from './oyuncu.js';
import { golgeAdim, arenaAdim, arenaSifirla, yankiVur, golgeler, golgeHasar } from './golge.js';
import { kayikAdim, kayikGoster, kurekGeldi } from './kayik.js';
import { BOLUMLER, SIRA } from './bolumler/index.js';
import { DIYALOG, ONEMLI, diyalogSuresi, SONLAR, sonSuresi } from './hikaye.js';

const kopya = (o) => JSON.parse(JSON.stringify(o));
const y2 = (x) => Math.round(x * 100) / 100;
export const IPUCU_SURE = 40, BAG_R = 14, BAG_PENCERE = 1.5;
export const SOZ_ATLA = 6; // konuşmayı geçmek için iki basış arasındaki en uzun süre
export { DT, SIRA, BOLUMLER };

export function kayitDuzelt(k) { // localStorage'dan gelen kayıt bozuk olabilir
  k = k && typeof k === 'object' ? k : {}; const d = (x) => (Array.isArray(x) ? x.filter((q) => typeof q === 'string').slice(0, 60) : []);
  return {
    enIleri: kis(Math.floor(+k.enIleri) || 1, 1, 5), camlar: d(k.camlar), hatiralar: d(k.hatiralar), sonlar: d(k.sonlar), basarimlar: d(k.basarimlar),
    madalyalar: k.madalyalar && typeof k.madalyalar === 'object' ? { ...k.madalyalar } : {}, roller: Array.isArray(k.roller) && k.roller.length === 2 ? k.roller : null, bitti: !!k.bitti,
  };
}

export class FenerSim extends AgSim {
  kur() {
    this.oy = [oyuncuYap(), oyuncuYap()];
    this.etkilesim = null; this.kayikGor = null; this._isinlaNo = null; this.esT = 0; this.bolumVeri = null;
    if (!this.host) { this.bolumVeri = BOLUMLER.b1; return; }
    const sec = this.secenek || {}; let b = String(sec.bolum ?? 'b1'); if (/^[1-5]$/.test(b)) b = 'b' + b; if (!BOLUMLER[b]) b = 'b1';
    const r = sec.roller; const hazir = Array.isArray(r) && r.includes('ela') && r.includes('kerem');
    const kayit = kayitDuzelt(sec.kayit);
    this.degisOrtak({ kayit, roller: hazir ? [...r] : null, rolIstek: [null, null], oncekiRoller: kayit.roller, sayac: {}, isinla: { no: 0 }, diyalog: null, bolumNo: 0 });
    this.bolumYukle(b, { asama: hazir ? 'oyun' : 'rol' });
  }
  // ---- küçük yardımcılar ----
  rol(i) { return this.ortak.roller?.[i] || (i ? 'kerem' : 'ela'); }
  kimdir(rol) { return this.rol(0) === rol ? 0 : 1; }
  sayi(v, ad) { return this.hd.sayi.get(v.id + ad) ?? v[ad]; }
  sayiYaz(v, ad, d) { this.hd.sayi.set(v.id + ad, d); }
  bir(ad, fn) { if (this.hd.bir.has(ad)) return false; this.hd.bir.add(ad); fn?.(); return true; }
  bayrak(ad) { return !!this.ortak.bayrak?.[ad]; }
  bayrakKoy(ad, d = true) { if (this.ortak.bayrak[ad] !== d) this.degisOrtak({ bayrak: { ...this.ortak.bayrak, [ad]: d } }); }
  sart(ad) { const v = this.v.get(ad); return this.bayrak(ad) || !!(v && (v.aktif || v.acik)); }
  icerde(i, k) { return icinde(this.oy[i].p, k); }
  zamani(i) { return i === this.ben ? this.t : kis(this.esT, this.t - 0.5, this.t); } // o oyuncunun kendi ekranındaki an
  ac(id) { const v = this.v.get(id); if (v && !v.acik) { this.degis(v, { acik: true, t0: y2(this.t) }); this.yay(v.t === 'sis' ? 'sisAcildi' : 'kapiAcildi', { id }); this.ilerledi(); } }
  engel(l, aktif) { for (const id of l || []) { const v = this.v.get(id); if (v && v.aktif !== aktif) { this.degis(v, { aktif }); this.yay('engel', { id, aktif }); } } }
  ilerledi(ad) { if (ad && !this.bir('il_' + ad)) return; this.hd.ilerleT = this.t; if (this.ortak.ipucu) this.degisOrtak({ ipucu: null }); this.hd.ipucuNo = 0; }
  hedef(id) { if (this.ortak.hedef === id) return; this.degisOrtak({ hedef: id }); this.yay('hedef', { id }); this.ilerledi(); }
  konus(id) { if (!DIYALOG[id]) { console.warn('diyalog yok', id); return; } if (this.ortak.diyalog?.id === id || this.hd.sozler.includes(id)) return; this.hd.sozler.push(id); const l = this.hd.sozler; if (l.length > 2) { const i = l.findIndex((q) => !ONEMLI.has(q)); if (i >= 0 && i < l.length - 1) l.splice(i, 1); } }
  sozBitti() { return !this.ortak.diyalog && !this.hd.sozler.length; }
  bagEkle(n) { if (!this.ortak.bagAc || !n) return; const once = this.ortak.bag, b = kis(once + n, 0, 100); if (b === once) return; this.degisOrtak({ bag: b }); if (b >= 100) this.yay('bagDoldu', {}); }
  basarim(id, kim) { const k = this.ortak.kayit; if (kim === undefined) { if (k.basarimlar.includes(id)) return; this.kayitDegis({ basarimlar: [...k.basarimlar, id] }); } this.yay('basarim', kim === undefined ? { id } : { id, kim }); }
  kayitDegis(yama) { const kayit = { ...this.ortak.kayit, ...yama }; this.degisOrtak({ kayit }); this.yay('kaydet', { veri: kayit }); }
  isinla(p, yaw) { this.degisOrtak({ isinla: { no: this.ortak.isinla.no + 1, p: p.map((q) => [...q]), yaw } }); this._isinlaBak(); }
  rolYeri(e) { return this.rol(0) === 'ela' ? [e.ela, e.kerem] : [e.kerem, e.ela]; }
  kayitYap(e, sessiz) { if (e) this.degisOrtak({ kayitP: this.rolYeri(e).map((q) => [...q]), kayitYaw: e.yaw ?? 0 }); this.degisOrtak({ can: [CAN, CAN] }); if (!sessiz) this.yay('kayitNoktasi', {}); }

  // ---- bölüm ----
  bolumYukle(id, ek = {}) {
    const b = BOLUMLER[id];
    for (const vid of [...this.v.keys()]) this.sil(vid);
    this._zaman = [];
    const no = this.ortak.bolumNo + 1;
    this.hd = { sayi: new Map(), bir: new Set(), sozler: [], ker: {}, beyin: new Map(), arena: {}, mermi: [], halka: [], golgeNo: 0, yanan: 0, dokunmaz: [0, 0], iyi: [0, 0], ilerleT: this.t, ipucuNo: 0, bas: this.t, tek: [0, 0], bagT: [-9, -9], sozAtla: [-9, -9], yankiT: -9, yanlis: 0 };
    const alinan = this.ortak.kayit;
    for (const d of b.varliklar) {
      const v = varlikYap(d); if (v.t === 'cam' && alinan.camlar.includes(v.id)) v.eski = true; if (v.t === 'hatira' && alinan.hatiralar.includes(v.no)) v.eski = true; this.ekle(v);
    }
    this.degisOrtak({
      bolum: id, bolumNo: no, asama: 'oyun', fener: this.kimdir('ela'), hedef: b.ilkHedef, ipucu: null, diyalog: null, can: [CAN, CAN], dusuk: [false, false], kaldir: [0, 0],
      binek: null, kayikId: null, kayikCan: 0, bag: 0, bagAc: !!b.bagAc, su: b.su || null, arena: null, sinema: null, atla: [false, false], gecis: null, toplanan: [], bayrak: {}, otur: [null, null],
      sonSes: false, sonsuz: false, verilebilir: false, secildi: [false, false], son: null, karart: null, bolumT: y2(this.t),
      sayac: { dusme: 0, kaldirma: 0, bag: 0, bayilma: 0 }, ...ek,
    });
    this.bolumVeri = b; this._yukluNo = no;
    this.kayitYap(b.baslangic, true); this.isinla(this.ortak.kayitP, b.baslangic.yaw || 0);
    b.kur?.(this);
    this.yay('bolumBasladi', { bolum: id });
  }
  _isinlaBak() {
    const z = this.ortak.isinla; if (!z?.p) return;
    if (this._isinlaNo !== z.no) {
      const ilk = this._isinlaNo === null && !this.host; this._isinlaNo = z.no;
      yerlestir(this.oy[this.ben], ilk ? this._ekYer || this.ortak.kayitP[this.ben] : z.p[this.ben], ilk ? this.ortak.kayitYaw : z.yaw); this._yakin = null;
      if (this.host) { yerlestir(this.oy[1 - this.ben], z.p[1 - this.ben], z.yaw); this.hd.esYer = [...z.p[1 - this.ben]]; }
    }
  }
  bolumBitir() {
    if (this.ortak.asama !== 'oyun' || !this.bir('bitti')) return;
    const o = this.ortak, b = this.bolumVeri, n = SIRA.indexOf(b.id), toplam = b.varliklar.filter((v) => v.t === 'cam').length;
    const camlar = o.toplanan.filter((q) => q.includes('.cam')).length, sure = Math.round(this.t - this.hd.bas), s = o.sayac;
    const madalya = camlar >= toplam - 1 && s.bayilma <= 2 && s.dusme <= 8 ? 'altin' : camlar >= Math.ceil(toplam / 2) ? 'gumus' : 'bronz';
    const ist = { sure, dusme: s.dusme, kaldirma: s.kaldirma, bag: s.bag, cam: camlar, camToplam: toplam }; const son = n === SIRA.length - 1;
    const eski = o.kayit.madalyalar[b.id], deger = { bronz: 1, gumus: 2, altin: 3 };
    this.kayitDegis({ enIleri: Math.max(o.kayit.enIleri, Math.min(5, n + 2)), roller: [this.rol(0), this.rol(1)], madalyalar: deger[eski] >= deger[madalya] ? o.kayit.madalyalar : { ...o.kayit.madalyalar, [b.id]: madalya } });
    const duyur = () => { this.yay('bolumSonu', { bolum: b.id, istatistik: ist, madalya, toplanan: camlar, toplam, son }); this.yay('odul', { tane: 25 + (deger[madalya] - 1) * 10, neden: b.ad }); };
    this.basarim('bolum_' + b.id); if (s.bayilma === 0 && b.id === 'b3') this.basarim('ayakta');
    if (son) { this._sonDuyuru = duyur; return; }   // son bölümün özeti seçimin üstüne binmesin: finalden hemen önce gelir
    duyur();
    this.degisOrtak({ asama: 'gecis', atla: [false, false], gecis: { bolum: b.id, sonraki: SIRA[n + 1], t0: y2(this.t), sure: 30, istatistik: ist, madalya }, hedef: null });
    this.hd.sozler = []; this.degisOrtak({ diyalog: null });
  }
  sinema(id, sure, sonra, kilit = true) { this.hd.sinemaSonra = sonra; this.degisOrtak({ sinema: { id, t0: y2(this.t), sure, kilit }, atla: [false, false] }); this.yay('sinema', { id, sure }); }

  // ---- iki tarafta ----
  // Gizli yazı şu an ışıkta mı? (yalnız Ela'nın ekranında çizilir)
  yaziGorunur(v) {
    const f = this.oy[this.ortak.fener]; if (!f?.isik || !aydinlatir(f, v.p)) return false;
    const b = [f.p[0], f.p[1] + 1.25, f.p[2]]; if (v.yon && (b[0] - v.p[0]) * v.yon[0] + (b[2] - v.p[2]) * v.yon[2] < 0) return false;
    return !engelli(b, v.p, this.bolumVeri.kutular.filter((q) => !q.saydam).map((q) => q.k));
  }
  adimYerel(dt, girdi) {
    if (this.ortak.bolumNo && this._yukluNo !== this.ortak.bolumNo) { this._yukluNo = this.ortak.bolumNo; this.bolumVeri = BOLUMLER[this.ortak.bolum] || BOLUMLER.b1; this._yakin = null; this.kayikGor = null; }
    if (!this.ortak.bolumNo) return;            // misafir ilk durumu bekliyor
    this._isinlaBak(); oyuncuAdim(this, dt, girdi);
  }
  adimHer(dt) {
    if (!this.ortak.bolumNo) return;
    if (this.ortak.binek === 'kayik') { const v = this.v.get(this.ortak.kayikId); if (v) this.kayikGor = kayikGoster(this.kayikGor, v, dt); } else this.kayikGor = null;
    gosterim(this, dt);
  }
  oyuncuPaket(o) { return paketle(o); }
  oyuncuAc(o, m) { paketAc(o, m, this.host ? this.esT : this.t); }
  al(m) { if (this.host && m && m.k === 'p' && Number.isFinite(m.t)) this.esT = m.t; super.al(m); }
  _duyur(ad, veri) { this.olayIsle(ad, veri); super._duyur(ad, veri); }
  olayIsle(ad, v) {
    const o = this.oy?.[this.ben]; if (!o) return;
    if (ad === 'yanki' && this.ortak.fener === this.ben && uzak(o.p, v.p) < YANKI_R) { if (o.yakit < 99) this._duyur('fenerTazelendi', {}); o.yakit = Math.min(100, o.yakit + YANKI_YAKIT); }
    else if (ad === 'yakitCalindi' && v.kim === this.ben) o.yakit = Math.max(0, o.yakit - v.tane);
    else if (ad === 'hasar' && v.kim === this.ben && v.p) { const d = [o.p[0] - v.p[0], o.p[2] - v.p[2]], m = Math.hypot(...d) || 1; o.h[0] += (d[0] / m) * 7; o.h[2] += (d[1] / m) * 7; }
  }

  // Sayfasını yenileyen misafir, host'un onu en son sağlam zeminde gördüğü yerde başlar.
  ekDurum() { return { yer: this.hd?.esYer || null }; }
  ekYukle(ek) { this._ekYer = Array.isArray(ek?.yer) && ek.yer.length === 3 && ek.yer.every(Number.isFinite) ? ek.yer : null; }
  esYerBak() {
    const o = this.oy[1 - this.ben]; if (this.ortak.binek || !o.yerde || o.yerId || this.t < (this.hd.esT || 0)) return; this.hd.esT = this.t + 0.25;
    if (this.bolumVeri.kutular.some((q) => !q.gecilir && Math.abs(q.k[4] - o.p[1]) < 0.06 && o.p[0] > q.k[0] + 0.2 && o.p[0] < q.k[3] - 0.2 && o.p[2] > q.k[2] + 0.2 && o.p[2] < q.k[5] - 0.2)) this.hd.esYer = [...o.p];
  }

  // ---- host ----
  adimHost(dt) {
    const o = this.ortak; if (o.asama === 'rol') return;
    this.sozAdim();
    if (o.sinema && this.t > o.sinema.t0 + o.sinema.sure) this.sinemaBitir();
    if (o.karart && this.t > o.karart.t0 + o.karart.sure) this.degisOrtak({ karart: null });
    if (o.asama === 'gecis') { if (this.t > o.gecis.t0 + o.gecis.sure || (o.atla[0] && o.atla[1])) this.bolumYukle(o.gecis.sonraki); return; }
    if (o.asama !== 'oyun') { this.bolumVeri.adim?.(this, dt); return; }
    this._isikKeser = null; this.esYerBak();
    dunyaAdim(this, dt); golgeAdim(this, dt); arenaAdim(this); kayikAdim(this, dt);
    this.bolumVeri.adim?.(this, dt);
    if (this.ortak.asama !== 'oyun') return;
    this.bolgeAdim(); this.saglikAdim(dt);
    if (!o.sinema && o.hedef && this.t - this.hd.ilerleT > IPUCU_SURE * (this.hd.ipucuNo + 1)) { this.hd.ipucuNo++; this.degisOrtak({ ipucu: { hedef: o.hedef, no: this.hd.ipucuNo } }); this.yay('ipucu', { hedef: o.hedef, no: this.hd.ipucuNo }); }
  }
  isikKeser() { if (!this._isikKeser) this._isikKeser = this.bolumVeri.kutular.filter((q) => !q.saydam).map((q) => q.k).concat([...this.v.values()].filter((v) => v.t === 'kapi' && !v.acik).map((v) => v.k)); return this._isikKeser; }
  golgeKati() { return this.bolumVeri.kutular.map((q) => q.k).concat([...this.v.values()].filter((v) => v.t === 'engel' || v.t === 'kapi').map((v) => katiKutu(v, 'golge', this.t)).filter(Boolean)); }
  sozAdim() {
    const d = this.ortak.diyalog; if (d && this.t < d.t0 + d.sure) return;
    const id = this.hd.sozler.shift();
    if (id) { this.hd.sozAtla = [-9, -9]; this.degisOrtak({ diyalog: { id, t0: y2(this.t), sure: diyalogSuresi(id) } }); this.yay('diyalog', { id }); } else if (d) this.degisOrtak({ diyalog: null });
  }
  sinemaBitir() { const f = this.hd.sinemaSonra; this.hd.sinemaSonra = null; this.degisOrtak({ sinema: null, atla: [false, false] }); f?.(); }
  bolgeAdim() {
    for (const z of this.bolumVeri.bolgeler) {
      if (this.hd.bir.has('z_' + z.id) || (z.kosul && !z.kosul.every((q) => this.sart(q)))) continue;
      if (z.k) {
        const ic = [0, 1].map((i) => this.icerde(i, z.k) && !this.ortak.dusuk[i]); const e = this.kimdir('ela');
        if (!(z.kim === 'ela' ? ic[e] : z.kim === 'kerem' ? ic[1 - e] : z.kim === 'ikisi' ? ic[0] && ic[1] : ic[0] || ic[1])) continue;
      }
      this.hd.bir.add('z_' + z.id); this.bayrakKoy(z.id); this.bolgeOlay(z);
    }
  }
  bolgeOlay(z) {
    if (z.kayit) this.kayitYap(z.kayit); if (z.hedef) this.hedef(z.hedef); if (z.diyalog) this.konus(z.diyalog);
    for (const id of z.ac || []) this.ac(id); if (z.olay) this.bolumVeri.olay?.(this, z.olay); if (z.bitir) this.bolumBitir();
  }
  bitenArena(a) { this.kayitYap(a.kayit); if (a.sonraDiyalog) this.konus(a.sonraDiyalog); if (a.sonraHedef) this.hedef(a.sonraHedef); }

  // ---- can, düşme, kaldırma ----
  hasar(i, n, p) {
    const o = this.ortak; if (o.asama !== 'oyun' || o.sinema || o.dusuk[i] || this.t < this.hd.dokunmaz[i]) return;
    this.hd.dokunmaz[i] = this.t + 1.5; this.hd.iyi[i] = this.t; const can = [...o.can]; can[i] = Math.max(0, can[i] - n); this.degisOrtak({ can });
    this.yay('hasar', { kim: i, p: p ? p.map(y2) : null, can: can[i] });
    if (!can[i]) {
      const dusuk = [...o.dusuk]; dusuk[i] = true; this.degisOrtak({ dusuk }); o.sayac.bayilma++; this.hd.dusT = this.hd.dusT || [0, 0]; this.hd.dusT[i] = this.t; this.yay('bayildi', { kim: i });
      if (dusuk[0] && dusuk[1]) this.sonra(2.2, () => this.kayitDon('ikiniz')); else this.bir('ilkBayilma', () => this.konus(this.rol(i) + '_dustu'));
    }
  }
  kayitDon(neden) {
    this.degisOrtak({ can: [CAN, CAN], dusuk: [false, false], kaldir: [0, 0], otur: [null, null], karart: { t0: y2(this.t), sure: 1.2 } });
    this.hd.dokunmaz = [this.t + 3, this.t + 3]; this.isinla(this.ortak.kayitP, this.ortak.kayitYaw); arenaSifirla(this); this.bolumVeri.kayitDondu?.(this, neden); this.yay('kayitDondu', { neden });
  }
  saglikAdim(dt) {
    const o = this.ortak;
    for (const i of [0, 1]) {
      if (!o.dusuk[i]) { if (o.can[i] < CAN && this.t - this.hd.iyi[i] > 9) { this.hd.iyi[i] = this.t - 4; const can = [...o.can]; can[i]++; this.degisOrtak({ can }); } continue; }
      if (o.dusuk[1 - i]) continue;
      const es = this.oy[1 - i], tut = es.etk && uzak(es.p, this.oy[i].p) < ETKILESIM_R + 0.6;
      let d = kis((this.hd.tek[i] || 0) + (tut ? dt / DIRILT_SURE : -dt * 0.4), 0, 1); const kendi = this.t - this.hd.dusT[i] > 25; // kimse gelemezse kendi kalkar
      if (d >= 1 || kendi) {
        d = 0; const dusuk = [...o.dusuk], can = [...o.can]; dusuk[i] = false; can[i] = 2; this.degisOrtak({ dusuk, can }); this.hd.iyi[i] = this.t; this.hd.dokunmaz[i] = this.t + 2;
        if (!kendi) { o.sayac.kaldirma++; this.basarim('kardes_eli'); } this.yay('kalkti', { kim: i, kendi });
      }
      this.hd.tek[i] = d; const kaldir = [...o.kaldir]; kaldir[i] = Math.round(d * 20) / 20; if (kaldir[i] !== o.kaldir[i]) this.degisOrtak({ kaldir });
    }
  }
  camAl(v, i) {
    this.degis(v, { alindi: true }); const o = this.ortak; this.degisOrtak({ toplanan: [...o.toplanan, v.id] }); this.yay('camAlindi', { id: v.id, p: v.p, kim: i });
    if (!o.kayit.camlar.includes(v.id)) { const camlar = [...o.kayit.camlar, v.id]; this.kayitDegis({ camlar }); this.yay('odul', { tane: 2, neden: 'Deniz camı' }); if (camlar.length === 30) this.basarim('butun_camlar'); }
  }

  // ---- istekler (veri güvenilmez) ----
  istekGeldi(ad, veri, kim) {
    const o = this.ortak; veri = veri && typeof veri === 'object' ? veri : {}; const p = this.oy[kim].p; const oyunda = o.asama === 'oyun' && !(o.sinema && o.sinema.kilit) && !o.dusuk[kim];
    switch (ad) {
      case 'rolSec': {
        if (o.asama !== 'rol' || !['ela', 'kerem', null].includes(veri.rol)) return;
        const l = [...o.rolIstek]; l[kim] = veri.rol; this.degisOrtak({ rolIstek: l });
        if (l[0] && l[1]) {
          if (l[0] === l[1]) { this.degisOrtak({ rolIstek: [null, null] }); this.yay('rolCakisti', { rol: l[0] }); return; }
          this.degisOrtak({ roller: l, asama: 'oyun', bolumT: y2(this.t), fener: l[0] === 'ela' ? 0 : 1 }); this.hd.bas = this.hd.ilerleT = this.t;
          this.kayitYap(this.bolumVeri.baslangic, true); this.isinla(this.ortak.kayitP, this.bolumVeri.baslangic.yaw || 0); this.yay('rollerHazir', { roller: l });
        }
        return;
      }
      case 'atla': {
        if (o.asama === 'oyun' && !o.sinema && o.diyalog) { this.hd.sozAtla[kim] = this.t; if (this.t - this.hd.sozAtla[1 - kim] < SOZ_ATLA) { this.hd.sozAtla = [-9, -9]; this.degisOrtak({ diyalog: null }); this.yay('diyalogAtlandi', {}); } else this.yay('atlaIstedi', { kim }); return; }
        if (o.asama !== 'gecis' && !o.sinema) return; const t0 = o.sinema ? o.sinema.t0 : o.gecis.t0; if (this.t < t0 + 1) return;
        const l = [...o.atla]; if (l[kim]) return; l[kim] = true; this.degisOrtak({ atla: l }); if (l[0] && l[1] && o.sinema) this.sinemaBitir(); return;
      }
      case 'secim': return this.secimGeldi(veri.s, kim);
      case 'kalk': { if (!o.otur[kim]) return; const l = [...o.otur]; l[kim] = null; this.degisOrtak({ otur: l }); return; }
      case 'dustum': { if (o.asama !== 'oyun' || this.t < (this.hd.dustT?.[kim] || 0)) return; (this.hd.dustT ||= [0, 0])[kim] = this.t + 0.5; o.sayac.dusme++; this.yay('dustu', { kim }); if (this.bolumVeri.dusmeCan) this.hasar(kim, 1, null); else if (['b1', 'b2'].includes(o.bolum)) this.bir('suya_' + kim, () => this.konus(this.rol(kim) + '_suya')); return; }
    }
    if (!oyunda) return;
    switch (ad) {
      case 'yanki': {
        const sesli = this.rol(kim) === 'kerem' ? !o.sonSes : o.sonSes; if (!sesli || this.t - this.hd.yankiT < YANKI_BEKLEME - 0.25) return;
        const q = Array.isArray(veri.p) && veri.p.length === 3 && veri.p.every(Number.isFinite) && uzak(veri.p, p) < 3.5 ? veri.p : [...p]; this.hd.yankiT = this.t;
        if (o.sonSes) { this.yay('sonYanki', { p: q }); this.bolumVeri.sonYanki?.(this); return; }
        this.yay('yanki', { kim, p: q.map(y2), r: YANKI_R }); canlariCal(this, q); yankiVur(this, q); this.bolumVeri.yanki?.(this, q); return;
      }
      case 'bag': {
        if (o.bag < 100) return; this.hd.bagT[kim] = this.t; this.yay('bagHazir', { kim });
        if (this.t - this.hd.bagT[1 - kim] > BAG_PENCERE) return;
        this.hd.bagT = [-9, -9]; const m = [0, 1, 2].map((i) => (this.oy[0].p[i] + this.oy[1].p[i]) / 2); this.degisOrtak({ bag: 0 }); o.sayac.bag++; this.yay('bagPatladi', { p: m.map(y2), r: BAG_R }); this.basarim('bag');
        if (this.bolumVeri.bag?.(this)) return;
        for (const v of golgeler(this)) { const b = this.hd.beyin.get(v.id); if (b && uzak(b.p, m) < BAG_R) { if (v.kabuk) this.degis(v, { kabuk: 0 }); b.kirikT = this.t; golgeHasar(this, v, v.tur === 'tellal' ? 70 : 90); } } return;
      }
      case 'kurek': return kurekGeldi(this, kim, veri);
      case 'nota': return this.notaGeldi(veri.tus, kim);
      case 'etkiles': return this.etkilesGeldi(String(veri.id), kim);
      default: this.bolumVeri.istek?.(this, ad, veri, kim);
    }
  }
  etkilesGeldi(id, kim) {
    const o = this.ortak, p = this.oy[kim].p, rol = this.rol(kim);
    if (id === 'ver') { if (o.verilebilir && rol === 'ela' && uzak(p, this.oy[1 - kim].p) < 4) this.bolumVeri.fenerVerildi?.(this, kim); return; }
    const v = this.v.get(id); if (!v || !v.p || uzak([p[0], v.p[1], p[2]], v.p) > ETKILESIM_R + 1.6 + (v.genis || 0) || Math.abs(p[1] - v.p[1]) > 3) return;
    if (v.t === 'hatira' && !v.alindi) {
      this.degis(v, { alindi: true }); this.degisOrtak({ toplanan: [...o.toplanan, v.id] }); this.yay('hatiraAlindi', { id, no: v.no, kim, p: v.p }); this.ilerledi();
      if (!o.kayit.hatiralar.includes(v.no)) { const hatiralar = [...o.kayit.hatiralar, v.no]; this.kayitDegis({ hatiralar }); this.yay('odul', { tane: 8, neden: 'Hatıra' }); if (hatiralar.length === 10) this.basarim('on_hatira'); }
    } else if (v.t === 'telsiz') { const d = v[rol] || 'telsiz_cizirti'; if (!v.duyuldu && rol === 'ela') { this.degis(v, { duyuldu: true, caliyor: false }); this.ilerledi(); if (v.bayrak) this.bayrakKoy(v.bayrak); if (v.hedef) this.hedef(v.hedef); } this.yay('telsiz', { id, kim, cevap: rol === 'ela' }); this.konus(v.duyuldu && rol === 'ela' && this.hd.bir.has('ts_' + id) ? 'telsiz_sessiz' : d); if (rol === 'ela') this.hd.bir.add('ts_' + id); } else if ((v.t === 'piyano' && !v.aktif) || v.t === 'oturak') {
      const yer = rol === 'ela' ? 0 : 1, l = [...o.otur]; if (l[kim]) return; l[kim] = { id, yer }; this.degisOrtak({ otur: l }); this.yay('oturdu', { kim, id });
      if (l[0]?.id === id && l[1]?.id === id) { this.ilerledi(); if (v.bayrak) this.bayrakKoy(v.bayrak); if (v.diyalog) this.bir('ot_' + id, () => this.konus(v.diyalog)); }
    } else this.bolumVeri.etkiles?.(this, v, kim);
  }
  notaGeldi(tus, kim) {
    const o = this.ortak, a = o.otur[0], b = o.otur[1]; if (!a || !b || a.id !== b.id || !(tus >= 1 && tus <= 4)) return;
    const v = this.v.get(a.id); if (!v || v.t !== 'piyano' || v.aktif) return;
    const n = v.notalar[v.sira]; const dogru = n.kim === this.rol(kim) && n.tus === Math.floor(tus);
    this.yay('nota', { kim, tus: Math.floor(tus), dogru, sira: v.sira }); if (!dogru) return;
    this.degis(v, { sira: v.sira + 1 }); this.ilerledi(); if (v.soz?.[v.sira]) this.konus(v.soz[v.sira]);
    if (v.sira === v.notalar.length) { this.degis(v, { aktif: true }); this.yay('piyanoBitti', { id: v.id }); this.basarim('dort_el'); this.sonra(1.2, () => this.degisOrtak({ otur: [null, null] })); }
  }

  // ---- son seçim: gizli; yalnız "seçti" bilgisi gider ----
  secimAc() { this.hd.gizli = [null, null]; this.degisOrtak({ asama: 'secim', secildi: [false, false], hedef: null, ipucu: null }); this.yay('secimBasladi', {}); }
  secimGeldi(x, kim) {
    const o = this.ortak; if (o.asama !== 'secim' || !['birak', 'tut'].includes(x) || this.hd.gizli[kim]) return;
    this.hd.gizli[kim] = x; const l = [...o.secildi]; l[kim] = true; this.degisOrtak({ secildi: l }); this.yay('secildi', { kim });
    if (l[0] && l[1]) this.sonra(1.5, () => this.sonBaslat());
  }
  sonBaslat() {
    const g = this.hd.gizli, e = this.kimdir('ela'); const son = g[0] !== g[1] ? 'isik' : g[0] === 'birak' ? 'safak' : 'dongu'; const hal = son !== 'isik' ? son : g[e] === 'birak' ? 'isik_ela' : 'isik_kerem';
    const k = this.ortak.kayit, tum = k.hatiralar.length >= 10;
    const bitir = () => {
      this._sonDuyuru?.(); this._sonDuyuru = null;
      this.kayitDegis({ sonlar: k.sonlar.includes(son) ? this.ortak.kayit.sonlar : [...this.ortak.kayit.sonlar, son], bitti: true }); this.basarim('son_' + son);
      if (this.ortak.kayit.sonlar.length === 3) this.basarim('uc_son'); this.yay('odul', { tane: 100, neden: SONLAR[son].ad }); this.degisOrtak({ asama: 'bitti' }); this.yay('oyunSonu', { son: SONLAR[son].ad, metin: SONLAR[son].metin });
    };
    const oyna = () => { this.degisOrtak({ asama: 'son', son: { id: son, hal, tum }, fener: this.kimdir('ela') }); this.yay('sonBasladi', { id: son, hal }); this.sinema('son_' + hal, sonSuresi(hal, tum), bitir); };
    if (son === 'dongu') { this.bolumYukle('b1', { asama: 'son' }); this.degisOrtak({ hedef: null }); }
    oyna();
  }
}
