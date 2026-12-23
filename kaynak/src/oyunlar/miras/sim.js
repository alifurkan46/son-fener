// KAYIP MİRAS: bütün kurallar. DOM/THREE yok; Node'da botlarla oynanır.
// Kendi oyuncun yerelde yürür; arazi, parça, para, fabrika, hikâye yalnız host'ta karar bulur.
// Arazi iki tarafta da durur: host 'kaz' olayını yayar, iki taraf aynı tamsayı işlemini uygular ('karma' ile denetlenir).
import { AgSim } from '../../cekirdek/agsim.js';
import * as V from './veri.js';
import { Arazi } from './arazi.js';
import { Fabrika, FN, hucre } from './fabrika.js';
import { DUGUM, DNO, hesapla, dugumDurum } from './gelistirme.js';
import { HEDEFLER, GNO, GUN_ILK, GUN_SURE, onAyar } from './gorev.js';
import { HEDEF, DIYALOG, KASET, KASA_NOT, HAZINE, GUN, SON, MEKTUP, kasetSn } from './hikaye.js';

const { YER, KATMAN, ESYA, BUYUK, FAB, MAKINE, PLAN, HARF, HEDEF_YER, VAPUR, KATILAR, SINIR, YARICAP, BOY, GOZ } = V;
const kis = (v, a, b) => (v < a ? a : v > b ? b : v);
const y2 = (x) => Math.round(x * 100) / 100;
const y3 = (p) => [y2(p[0]), y2(p[1]), y2(p[2])];
const uz = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const uz3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const say = (x, v = 0) => (typeof x === 'number' && Number.isFinite(x) ? x : v);
const nokta = (p) => (Array.isArray(p) && p.length === 3 && p.every((x) => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) < 200) ? p : null);
export const ANIM = ['dur', 'yuru', 'kos', 'zipla', 'kaz', 'vakum', 'tasi', 'halat', 'tut', 'dev'];
const B = { ates: 1, vakum: 2, tut: 4, q: 8, yer: 16, halat: 32, jet: 64, f: 128 };
const KAYIT_SURUM = 1;
export const SON_SURE = 26; // son sahnesi (sn); bitince ya da iki oyuncu geçince sonuç ekranı gelir
export { HEDEFLER, GNO, DUGUM, DNO, dugumDurum, hesapla };
export { V as VERI };

// Hub için bölüm listesi
export function bolumler(kayit) {
  const en = kayit && kayit.s === KAYIT_SURUM ? kis(kayit.enGun | 0, 1, 7) : 0;
  const l = [];
  if (en) l.push({ id: 'devam', ad: 'Kaldığın yerden', ozet: kayit.son ? 'Hikâye bitti; yığın sizin.' : `${GUN[kis(kayit.gun | 0, 1, 7) - 1].ad}: ${GUN[kis(kayit.gun | 0, 1, 7) - 1].alt}`, acik: true });
  l.push({ id: 'yeni', ad: en ? 'Baştan başla' : 'Başla', ozet: 'Yedi gün, bir yığın, bir doğru kasa.', acik: true });
  for (let g = 2; g <= 7; g++) l.push({ id: 'gun' + g, ad: `${GUN[g - 1].ad}: ${GUN[g - 1].alt}`, ozet: GUN[g - 1].ozet, acik: g <= en });
  return l;
}
// Serbest parçanın t anındaki yeri (atılma yayı + küçük sekme). Görsel de bunu kullanır.
export function esyaKonum(e, t) {
  const u = e.d > 0 ? kis((t - e.s) / e.d, 0, 1) : 1, H = 0.5 + uz(e.a, e.b) * 0.28;
  const yay = u < 0.75 ? 4 * H * (u / 0.75) * (1 - u / 0.75) : 0.5 * H * 4 * 0.25 * ((u - 0.75) / 0.25) * (1 - (u - 0.75) / 0.25), w = Math.min(1, u / 0.75);
  return [e.a[0] + (e.b[0] - e.a[0]) * w, e.a[1] + (e.b[1] - e.a[1]) * w + yay, e.a[2] + (e.b[2] - e.a[2]) * w];
}

export class MirasSim extends AgSim {
  // ================= KURULUM =================
  kur() {
    const k = this.secenek.kayit, bolum = String(this.secenek.bolum || (k && k.s === KAYIT_SURUM ? 'devam' : 'yeni'));
    this.yukle_ = bolum === 'devam' && k && k.s === KAYIT_SURUM ? k : null;
    this.basGun = /^gun[2-7]$/.test(bolum) ? +bolum[3] : 1;
    const tohum = this.yukle_ ? this.yukle_.tohum | 0 : this.tohum | 0;
    this.arazi = new Arazi(tohum);
    this.oy = [0, 1].map((i) => ({ p: [...YER.dogum[i]], v: [0, 0, 0], yaw: 0, pitch: -0.2, yer: true, an: 0, aci: 0, ates: false, vakum: false, tut: false, q: false, f: false, halat: false, jet: false }));
    this.ortak.al = []; this.st = hesapla([]); this._alRef = this.ortak.al;
    // yerel (kendi oyuncum)
    this.yerel = { once: {}, bekle: 0, sonKazi: null, hal: null, sezgi: 0, sezgiYon: 0, isaretler: [], benzin: 1, sayac: 0, vurus: 0, sertT: -9 };
    this.hedef = null; this.nisan = null; this.buyukler = new Set(); this._makine = null; this._katiRef = null;
    if (this.yukle_) this.oy.forEach((o, i) => { const p = nokta(this.yukle_.oyuncu?.[i]); if (p) o.p = [...p]; });
    if (this.host) this._dunya(tohum);
  }
  _bos() { return { vurus: 0, hacim: 0, hac0: 0, hac1: 0, hac2: 0, hac3: 0, hac4: 0, toplanan: 0, dokulen: 0, kazanc: 0, siparis: 0, parlak: 0, kasa: 0, cak: 0, kara: 0, buyuk: 0, sure: 0 }; }
  _dunya(tohum) {
    this.ist = this._bos(); this.gb = {}; this.gk = [0, 0]; this.gunT = 0; this.gunKazanc = 0;
    this.sepet = [this._sepet(), this._sepet()]; this.kalan = [0, 0]; this.vurusNo = [0, 0]; this.hak = [3, 3]; this.fab = new Fabrika(); this._fabSay = 0; this._satisSay = 0;
    this.firinD = { n: 0, d: 0 }; this.para = 0; this.soylenen = new Set(); this.konusBitis = 0.4; this.kuyruk = []; this.huniB = { n: 0, d: 0 }; this.gelir = 1; this._gelirT = 0; this._gelirP = 0; this.cakT = [-9, -9]; this.halT = [-9, -9]; this.aciGec = [[], []];
    this.ipT = 0; this.ipN = -1; this.notNo = 0; this.kdS = 0; this.moral = -1; this.sonSatis = 0; this._s1 = 0; this._s2 = 0; this._kaydetT = 0; this._karmaT = 0; this._biten = false; this.oylar = [null, null]; this.oyTur = 0;
    this.degisOrtak({ tohum, para: 0, al: [], gun: 1, saat: 0, g: { no: 0, id: 'kaz', n: 0, m: 10, p: null }, ipucu: -1, hz: [], ks: [], moral: -1, kdS: 0, kdH: 0, mektup: 0, mekO: 0, sec: [0, 0], son: '', gelir: 0, omuz: 0, derin: 0 });
    for (const i of [0, 1]) this.ekle({ id: 'o' + i, t: 'oyuncu', n: 0, kap: 20, d: 0, tas: null });
    this.ekle({ id: 'firin', t: 'firin', n: 0, d: 0, isi: 0, sr: 0 });
    this.ekle({ id: 'okuyucu', t: 'okuyucu', kasa: null, s: 0, d: 0 });
    this.ekle({ id: 'fab', t: 'fab', m: '.'.repeat(FN), y: '0'.repeat(FN), b: '.'.repeat(FN), n: 0, hz: 2 });
    this.ekle({ id: 'dev', t: 'dev', p: [...YER.devAlani], yaw: Math.PI, par: [0, 0, 0, 0], hazir: 0, sur: [-1, -1] });
    this.ekle({ id: 'kedi', t: 'kedi', p: [-17, 0, 40] });
    this._gomuluKur();
    const k = this.yukle_;
    if (k) this._kayitAc(k);
    else if (this.basGun > 1) { onAyar(this, this.basGun); this._gunBasla(this.basGun, true); } else this._gunBasla(1, true);
    this._stTazele(); this._gomuluBak(0, 0, 99);
  }
  _sepet() { return { n: 0, d: 0, m: { m: 0, p: 0, e: 0, b: 0 } }; }
  _gomuluKur() {
    const r = () => this.rasgele(), dolu = [];
    const yer = (k, pay = 2.6) => { // katman k içinde, vapur ve kenar dışında bir nokta
      for (let i = 0; i < 400; i++) {
        const gen = k === 4 ? 13 : k === 3 ? 15.5 : k === 0 ? 19 : 18, x = (r() * 2 - 1) * gen, z = (r() * 2 - 1) * gen + (k === 0 ? -1 : 0);
        const ust = k === 0 ? this.arazi.yuk(x, z) - 0.9 : KATMAN[k - 1].alt / 100 - 0.7, alt = KATMAN[k].alt / 100 + 0.6; if (ust < alt + 0.3) continue;
        const y = alt + (ust - alt) * r(); const kenar = 25.6 - Math.max(Math.abs(x), Math.abs(z)); if (y < -(kenar - 1.5) * 2.4) continue;
        if (y < -11.5 && x > VAPUR.x0 - 1.5 && x < VAPUR.x1 + 1.5 && z > VAPUR.z0 - 1.5 && z < VAPUR.z1 + 1.5) continue;
        const p = [y2(x), y2(y), y2(z)]; if (dolu.some((q) => uz(p, q) < pay && Math.abs(p[1] - q[1]) < 2.5)) continue;
        dolu.push(p); return p;
      }
      return [y2((r() - 0.5) * 20), KATMAN[k].alt / 100 + 1, y2(10 + r() * 4)];
    };
    const sabit = (ad, y) => { const [x, z, yy] = HEDEF_YER[ad]; const p = [x, yy !== undefined ? yy / 100 : y2(this.arazi.yuk(x, z) - y), z]; dolu.push(p); return p; };
    const kasa = (no, p, k) => this.ekle({ id: 'ks' + no, t: 'kasa', no, k, p, a: 0, kim: -1, d: 0 });
    kasa(1, sabit('kasa1', 1.1), 0); kasa(25, sabit('dip'), 4);
    this.ekle({ id: 'bz', t: 'buyuk', c: 'buzdolabi', p: sabit('buzdolabi', 1.7), yaw: 0.5, a: 0, tut: [-1, -1], kalk: 0, ks: 0, oy: 1 });
    this.ekle({ id: 'bb', t: 'buyuk', c: 'babaaraba', p: [HEDEF_YER.baba[0], -3.6, HEDEF_YER.baba[1]], yaw: 1.1, a: 0, tut: [-1, -1], kalk: 0, ks: 0, oy: 1 }); dolu.push([-11, -3.6, 8]);
    for (const [id, c] of [['bcak', 'bacak'], ['kol', 'kol']]) this.ekle({ id, t: 'buyuk', c, p: sabit(c), yaw: 0.8, a: 0, tut: [-1, -1], kalk: 0, ks: 0, oy: 1 });
    this.ekle({ id: 'kazan', t: 'buyuk', c: 'kazan', p: [HEDEF_YER.kazan[0], VAPUR.ambar.taban / 100, HEDEF_YER.kazan[1]], yaw: 0, a: 0, tut: [-1, -1], kalk: 0, ks: 0, oy: 1 });
    const j = HEDEF_YER.jenerator, g = VAPUR.guverte / 100, am = VAPUR.ambar;
    this.ekle({ id: 'jenerator', t: 'ikili', p: [j[0], j[2] / 100, j[1]], u: [[j[0] - 1.7, j[1]], [j[0] + 1.7, j[1]]], a: 0, n: 0, bitti: 0, sure: 2 }); dolu.push([j[0], -9, j[1]]);
    this.ekle({ id: 'ambar', t: 'ikili', p: [-2, g, -6], u: [[am.x0 - 0.7, -6], [am.x1 + 0.7, -6]], a: 0, n: 0, bitti: 0, sure: 8 });
    const D = YER.devAlani, R = YER.radyo;
    this.ekle({ id: 'devkur', t: 'ikili', p: [...D], u: [[D[0] - 3.2, D[2]], [D[0] + 3.2, D[2]]], a: 0, n: 0, bitti: 0, sure: 6 });
    this.ekle({ id: 'radyokasa', t: 'ikili', p: [...R], u: [[R[0] - 1.1, R[2] - 0.2], [R[0] + 1.1, R[2] - 0.2]], a: 0, n: 0, bitti: 0, sure: 2.2 });
    this.ekle({ id: 'kaptan', t: 'sifre', p: [HEDEF_YER.kaptan[0], am.taban / 100, HEDEF_YER.kaptan[1]], u: [[1.4, -7.2], [1.4, -4.8]], a: 0, kim: [-1, -1], adim: 0, sira: [0, 1, 2].map(() => 40 + Math.floor(r() * 15) * 20), hata: 0, bitti: 0 });
    let no = 2; V.KASA_SAYI.forEach((n, k) => { for (let i = 0; i < n; i++) kasa(no === 25 ? ++no : no, yer(k), k), no++; });
    no = 0; V.HAZINE_SAYI.forEach((n, k) => { for (let i = 0; i < n; i++, no++) this.ekle({ id: 'hz' + no, t: 'hazine', no, p: yer(k), a: 0 }); });
    for (const [n, k] of V.KASET_GOMULU) this.ekle({ id: 'kt' + n, t: 'kaset', no: n, p: yer(k), a: 0 });
    no = 0; for (const [c, k, n] of V.BUYUK_DAGILIM) for (let i = 0; i < n; i++) this.ekle({ id: 'by' + no++, t: 'buyuk', c, p: yer(k, 3.2), yaw: y2(r() * 6.28), a: 0, tut: [-1, -1], kalk: 0, ks: 0, oy: 0 });
  }

  // ================= OLAYLAR (iki taraf) =================
  _duyur(ad, x) {
    if (!this.host) {
      if (ad === 'kaz') this.arazi.kaz(x.x, x.y, x.z, x.r, x.d, x.l);
      else if (ad === 'ambarAc') this.arazi.ambarAc();
      else if (ad === 'karma') { if (x.n === this.arazi.no && x.h !== this.arazi.ozet()) this.istek('araziIste', {}); }
      else if (ad === 'arazi') { this.arazi.ac(x.a); }
    }
    if (ad === 'halatBirlik') this._halatBasla(x.y[this.ben], x.sure);
    super._duyur(ad, x);
  }
  ekDurum() { return { a: this.arazi.paketle() }; }
  ekYukle(ek) { if (ek && ek.a) this.arazi.ac(ek.a); this._stTazele(); this.yerel.hal = null; }
  oyuncuPaket(o) {
    const b = (o.ates ? B.ates : 0) | (o.vakum ? B.vakum : 0) | (o.tut ? B.tut : 0) | (o.q ? B.q : 0) | (o.yer ? B.yer : 0) | (o.halat ? B.halat : 0) | (o.jet ? B.jet : 0) | (o.f ? B.f : 0);
    return [y2(o.p[0]), y2(o.p[1]), y2(o.p[2]), y2(o.yaw), y2(o.pitch), b, o.an, Math.round(o.aci)];
  }
  oyuncuAc(o, p) {
    if (!Array.isArray(p) || p.length < 8 || !p.every((x) => typeof x === 'number' && Number.isFinite(x))) return;
    o.hp = [kis(p[0], -60, 60), kis(p[1], -40, 80), kis(p[2], -60, 80)]; o.yaw = p[3]; o.pitch = kis(p[4], -1.6, 1.6); const b = p[5] | 0;
    o.ates = !!(b & B.ates); o.vakum = !!(b & B.vakum); o.tut = !!(b & B.tut); o.q = !!(b & B.q); o.yer = !!(b & B.yer); o.halat = !!(b & B.halat); o.jet = !!(b & B.jet); o.f = !!(b & B.f); o.an = kis(p[6] | 0, 0, ANIM.length - 1); o.aci = ((p[7] % 360) + 360) % 360;
    if (uz3(o.hp, o.p) > 7) o.p = [...o.hp];
  }
  _stTazele() { this._alRef = this.ortak.al || []; this.st = hesapla(this._alRef); if (this.host) for (const i of [0, 1]) this.degis(this.v.get('o' + i), { kap: this.st.canta }); }

  // ================= HAREKET =================
  katilar() { // duvarlar + fabrika makineleri (bantlar basamak)
    const f = this.v.get('fab'); if (!f) return KATILAR; if (this._katiRef === f.m) return this._kati;
    this._katiRef = f.m; const l = [...KATILAR];
    for (let i = 0; i < FN; i++) { const c = f.m[i]; if (c === '.' || c === undefined) continue; const x = YER.fabrika[0] + (i % FAB.en) * 2, z = YER.fabrika[1] + ((i / FAB.en) | 0) * 2, h = c === 'b' ? 0.4 : 1.6; l.push([x + 0.15, 0, z + 0.15, x + 1.85, h, z + 1.85]); }
    return (this._kati = l);
  }
  zemin(x, z, y) {
    let g = this.arazi.yuk(x, z);
    if (z > 25) for (const k of this.katilar()) if (k[4] <= y + 0.5 && k[4] > g && x > k[0] - 0.2 && x < k[3] + 0.2 && z > k[2] - 0.2 && z < k[5] + 0.2) g = k[4];
    return g;
  }
  _hareket(o, dt, { tirman = V.TIRMAN, r = YARICAP } = {}) {
    for (const e of [0, 2]) {
      const d = o.v[e] * dt; if (Math.abs(d) < 1e-6) continue; const s = Math.sign(d), q = [o.p[0], o.p[1], o.p[2]]; q[e] += d;
      const il = [...q]; il[e] += s * 0.22; const h0 = this.zemin(o.p[0], o.p[2], o.p[1]), h1 = this.zemin(il[0], il[2], o.p[1] + 0.05);
      if (h1 > o.p[1] + 0.34 && (h1 - Math.max(h0, Math.min(o.p[1], h1))) / (Math.abs(d) + 0.22) > tirman) { o.v[e] = 0; continue; }
      o.p[e] = q[e];
    }
    if (o.p[2] > 24) for (const k of this.katilar()) {
      if (o.p[1] + 0.45 >= k[4] || o.p[1] + BOY <= k[1]) continue;
      const cx = kis(o.p[0], k[0], k[3]), cz = kis(o.p[2], k[2], k[5]), dx = o.p[0] - cx, dz = o.p[2] - cz, m = Math.hypot(dx, dz); if (m >= r) continue;
      if (m > 1e-4) { o.p[0] = cx + (dx / m) * r; o.p[2] = cz + (dz / m) * r; }
      else { const c = [o.p[0] - k[0] + r, k[3] + r - o.p[0], o.p[2] - k[2] + r, k[5] + r - o.p[2]], i = c.indexOf(Math.min(...c)); if (i === 0) o.p[0] = k[0] - r; if (i === 1) o.p[0] = k[3] + r; if (i === 2) o.p[2] = k[2] - r; if (i === 3) o.p[2] = k[5] + r; }
    }
    o.p[0] = kis(o.p[0], SINIR.x0, SINIR.x1); o.p[2] = kis(o.p[2], SINIR.z0, SINIR.z1);
    if (o.p[2] < 25.6) o.p[0] = kis(o.p[0], -25.3, 25.3);
    const g = this.zemin(o.p[0], o.p[2], o.p[1]);
    if (o.v[1] <= 0 && o.p[1] <= g + (o.yer ? 0.4 : 0.02)) { const dus = -o.v[1]; o.p[1] = o.p[1] < g ? Math.min(g, o.p[1] + Math.max(0.25, 12 * dt)) : g; if (!o.yer && dus > 5) this.yerelOlay('indi', { p: [...o.p], guc: kis(dus / 16, 0, 1) }); o.v[1] = 0; o.yer = true; }
    else { o.p[1] += o.v[1] * dt; o.yer = false; if (o.p[1] < g) o.p[1] = g; }
  }
  goz(o = this.oy[this.ben]) { const d = this._devde(this.oy.indexOf(o)); return [o.p[0], o.p[1] + (d ? 4.4 : GOZ), o.p[2]]; }
  bak(o) { return [-Math.sin(o.yaw) * Math.cos(o.pitch), Math.sin(o.pitch), -Math.cos(o.yaw) * Math.cos(o.pitch)]; }
  _devde(k) { const d = this.v.get('dev'); return !!d && (d.sur[0] === k || d.sur[1] === k); }
  devKonum() { const d = this.v.get('dev'); if (!d) return null; const s = d.sur[0]; return s >= 0 ? { p: this.oy[s].p, yaw: this.oy[s].yaw } : { p: d.p, yaw: d.yaw }; }
  buyukKonum(b) { // taşınırken iki oyuncunun ortası
    if (!b.kalk) return { p: b.p, yaw: b.yaw }; const a = this.oy[b.tut[0]].p, c = this.oy[b.tut[1]].p; return { p: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.55, (a[2] + c[2]) / 2], yaw: Math.atan2(c[0] - a[0], c[2] - a[2]) };
  }
  tuttugum(k = this.ben) { for (const id of this.buyukler) { const b = this.v.get(id); if (b && (b.tut[0] === k || b.tut[1] === k)) return b; } return null; }
  _buyukTara() { this.buyukler.clear(); for (const v of this.v.values()) if (v.t === 'buyuk' && (v.tut[0] >= 0 || v.tut[1] >= 0)) this.buyukler.add(v.id); }

  adimYerel(dt, g) {
    g = g || {}; const k = this.ben, o = this.oy[k], y = this.yerel, st = this.st, bir = y.once;
    if (this.ortak.al !== this._alRef) this._stTazele();
    if (!(y.sayac++ % 6)) { this._buyukTara(); this._hedefBul(); this._sezgi(); }
    const bas = (a) => !!g[a] && !bir[a];
    o.yaw = say(g.yaw, o.yaw); o.pitch = kis(say(g.pitch, o.pitch), -1.55, 1.55);
    o.tut = !!g.etkiles; o.q = !!g.yetenek1; o.f = !!g.yetenek3; y.bekle -= dt;
    const ev = this.v.get('o' + k), dev = this.v.get('dev'), sif = this.v.get('kaptan'), rol = sif ? sif.kim.indexOf(k) : -1, b = this.tuttugum();
    const devRol = dev ? dev.sur.indexOf(k) : -1;
    if (bas('etkiles')) this._e();
    if (bas('yetenek2') && !y.hal && rol < 0) { if (devRol >= 0) { if (st.halat) { this.istek('e', { id: 'dev', tur: 'in' }); this._r(null); } } else this._r(b); }
    if (bas('ates') && ev?.tas) { this.yerelOlay('etkilesti', { id: ev.tas, tur: 'birak' }); this.istek('e', { id: ev.tas, tur: 'birak' }); } // kazmaya başlayınca kasa yere iner
    if (bas('yetenek3') && uz3(o.p, this.oy[1 - k].p) < 3.4 && st.cak) { this.yerelOlay('cakDene', { k }); this.istek('cak'); }
    let ileri = kis(say(g.ileri), -1, 1), yan = kis(say(g.yan), -1, 1); const m = Math.hypot(ileri, yan); if (m > 1) { ileri /= m; yan /= m; }
    const s = Math.sin(o.yaw), c = Math.cos(o.yaw), wx = -s * ileri + c * yan, wz = -c * ileri - s * yan;
    o.halat = !!y.hal; o.jet = false; o.vakum = false; o.ates = false;
    if (y.hal) { // halat uçuşu
      const h = y.hal; h.u = Math.min(1, h.u + dt / h.s); const u = h.u * h.u * (3 - 2 * h.u), H = 5 + Math.abs(h.a[1] - h.b[1]) * 0.25;
      o.p = [h.a[0] + (h.b[0] - h.a[0]) * u, Math.max(h.a[1] + (h.b[1] - h.a[1]) * u + 4 * H * u * (1 - u), this.arazi.yuk(h.a[0] + (h.b[0] - h.a[0]) * u, h.a[2] + (h.b[2] - h.a[2]) * u)), h.a[2] + (h.b[2] - h.a[2]) * u];
      if (h.u >= 1) { y.hal = null; o.v = [0, 0, 0]; o.p[1] = this.zemin(o.p[0], o.p[2], o.p[1]); o.yer = true; this.yerelOlay('indi', { p: [...o.p], guc: 0.4 }); }
      o.an = 7;
    } else if (rol >= 0) { // kaptan kasası: 0 çevirir, 1 dinler
      const u = sif.u[rol]; o.p = [u[0], this.zemin(u[0], u[1], sif.p[1] + 0.5), u[1]]; o.v = [0, 0, 0]; o.an = 8;
      if (rol === 0) o.aci = (o.aci + yan * (g.kos ? 95 : 42) * dt + 360) % 360; else if (bas('ates')) { this.yerelOlay('dinleBas', {}); this.istek('tik'); }
    } else if (devRol === 1 && dev.sur[0] >= 0) { o.p = [...this.oy[dev.sur[0]].p]; o.v = [0, 0, 0]; o.yer = true; o.an = 9; this._devKaz(g, o, 1); }
    else if (devRol >= 0) {
      const hz = devRol === 0 ? 4.3 * st.devHiz : 0, a = 1 - Math.exp(-3.2 * dt); o.v[0] += (wx * hz - o.v[0]) * a; o.v[2] += (wz * hz - o.v[2]) * a; o.v[1] -= V.G * dt;
      this._hareket(o, dt, { tirman: 5, r: 0.9 }); o.an = 9; this._devKaz(g, o, devRol);
    } else {
      let hz = V.HIZ * st.yuru * (g.kos ? V.KOS : 1); if (ev?.tas) hz *= st.kasaHiz; if (b) hz = V.HIZ * (b.kalk ? st.kaldir : 0.75); if ((this.ortak.moral || -1) > this.t) hz *= 1.12;
      if (o.yer && (wx || wz)) { const h1 = this.arazi.yuk(o.p[0] + wx * 0.5, o.p[2] + wz * 0.5) - o.p[1]; if (h1 > 0) hz /= 1 + h1 * 0.55; }
      const a = 1 - Math.exp(-(o.yer ? 14 : 5) * dt); o.v[0] += (wx * hz - o.v[0]) * a; o.v[2] += (wz * hz - o.v[2]) * a;
      if (b?.kalk) { // iki kişi taşırken aradaki mesafe korunur; tek başına tutan yürüyüp giderse kendiliğinden bırakır
        const h = this.oy[b.tut[0] === k ? b.tut[1] : b.tut[0]].p, dx = h[0] - o.p[0], dz = h[2] - o.p[2], d = Math.hypot(dx, dz) || 1, en = 3, nx = dx / d, nz = dz / d, vr = o.v[0] * nx + o.v[2] * nz;
        if (d > en) { const ek = Math.max(0, Math.min(6, (d - en) * 8) - vr); o.v[0] += nx * ek; o.v[2] += nz * ek; } else if (d < 1.7 && vr > 0) { o.v[0] -= nx * vr; o.v[2] -= nz * vr; }
      }
      if (bas('zipla') && o.yer && !b) { o.v[1] = V.ZIPLA * st.zipla; o.yer = false; this.yerelOlay('zipla', { p: [...o.p] }); }
      if (st.jet && g.zipla && !o.yer && y.benzin > 0 && o.v[1] < 4) { o.v[1] += 34 * dt; y.benzin = Math.max(0, y.benzin - dt / 2.6); o.jet = true; } else if (o.yer) y.benzin = Math.min(1, y.benzin + dt / 1.2);
      o.v[1] -= V.G * dt; this._hareket(o, dt);
      const hizli = Math.hypot(o.v[0], o.v[2]); o.an = !o.yer ? 3 : b || ev?.tas ? 6 : hizli > 6 ? 2 : hizli > 0.6 ? 1 : 0;
      if (!b && !ev?.tas) {
        o.vakum = !!g.vakum && st.vakum > 0; if (g.vakum && !st.vakum && !bir.vakum) this.yerelOlay('bildirim', { id: 'vakumyok' });
        if (g.ates) { o.ates = true; if (o.yer || o.jet) o.an = 4; if (y.bekle <= 0) this._salla(o); } else if (o.vakum && o.an < 3) o.an = 5;
      }
    }
    // nişan: görsel hedef halkası ve "sert zemin" uyarısı için
    if (y.sayac % 3 === 0) { const h = this.arazi.isin(this.goz(o), this.bak(o), devRol >= 0 ? 11 : st.kara ? 40 : st.menzil + 0.6); this.nisan = h ? { p: h.p, yakin: h.m <= (devRol >= 0 ? 11 : st.menzil), katman: V.katmanNo(h.p[1] * 100 - 1), sert: this._guc(devRol >= 0) < KATMAN[V.katmanNo(h.p[1] * 100 - 1)].gerek } : null; }
    for (const a of ['etkiles', 'yetenek1', 'yetenek2', 'yetenek3', 'zipla', 'ates', 'vakum']) bir[a] = !!g[a];
  }
  _guc(dev) { return dev ? 99 : this.st.guc; }
  _salla(o) {
    const st = this.st, y = this.yerel, h = this.arazi.isin(this.goz(o), this.bak(o), st.menzil); y.bekle = 1 / (st.kazHiz * ((this.ortak.moral || -1) > this.t ? 1.12 : 1)); y.vurus++;
    // sert: kürek işlemez, hemen geri bildirim
    const p = h && y3(h.p), sert = h && KATMAN[V.katmanNo(h.p[1] * 100 - 6)].gerek > st.guc && h.p[1] * 100 <= this._altSinir(st.guc) + 8;
    this.yerelOlay('salla', { k: this.ben, p, sert, no: y.vurus });
    if (!h) return; if (sert) { if (this.t - y.sertT > 5) { y.sertT = this.t; this.yerelOlay('bildirim', { id: V.katmanNo(h.p[1] * 100 - 6) === 4 ? 'kabuk' : 'sert' }); } return; }
    y.sonKazi = [...o.p]; this.istek('kaz', { p });
  }
  _altSinir(guc) { let l = 9999; for (const k of KATMAN) { if (k.gerek > guc) break; l = k.alt; } return l; } // cm; bu güçle inilebilecek en alt
  _devKaz(g, o, rol) {
    const y = this.yerel; if (!g.ates || y.bekle > 0) return; y.bekle = this.st.devSure * (rol === 0 ? 1.7 : 1); o.ates = true;
    const h = rol === 0 ? { p: [o.p[0] - Math.sin(o.yaw) * 1.5, 0, o.p[2] - Math.cos(o.yaw) * 1.5] } : this.arazi.isin(this.goz(o), this.bak(o), 11); if (!h) return;
    if (rol === 0) h.p[1] = this.arazi.yuk(h.p[0], h.p[2]); y.sonKazi = [...o.p];
    this.yerelOlay('devVur', { k: this.ben, rol, p: y3(h.p) }); this.istek('devKaz', { p: y3(h.p), rol });
  }
  _r(b) {
    const o = this.oy[this.ben], st = this.st, y = this.yerel, ev = this.v.get('o' + this.ben);
    if (b) { if (b.kalk) { this.yerelOlay('halatIste', {}); this.istek('halatBirlik'); } return; }
    if (!st.halat) { this.yerelOlay('bildirim', { id: 'halatyok' }); return; }
    if (o.p[2] < 25.7) { const h = ev?.tas ? [YER.okuyucu[0] + 0.6, 0, YER.okuyucu[2] + 1.7] : [this.ben ? 1.1 : -1.1, 0, 28.4]; if (!y.sonKazi) y.sonKazi = [...o.p]; else if (o.p[1] < y.sonKazi[1] + 3) y.sonKazi = [...o.p]; this._halatBasla(h, st.halatSure); }
    else { const s = y.sonKazi || [this.ben ? 2 : -2, 0, 19]; this._halatBasla([s[0], this.arazi.yuk(s[0], s[2]), s[2]], st.halatSure); }
  }
  _halatBasla(b, sure) { const o = this.oy[this.ben]; this.yerel.hal = { a: [...o.p], b: [...b], u: 0, s: Math.max(0.6, sure) }; this.yerelOlay('halat', { k: this.ben, a: [...o.p], b: [...b], sure }); }
  _sezgi() { // en yakın gömülü kasanın uğultusu (radyonun altındaki de mırıldanır!)
    const o = this.oy[this.ben], st = this.st, R = st.sezgi, l = []; let en = 0, yon = 0;
    // Pırıltı Gözlüğü: toprağın altındaki yakın kasa/hazine/kaset (görsel: molozun içinden parıldayan nokta)
    if (st.isaret) for (const v of this.v.values()) if ((v.t === 'kasa' || v.t === 'hazine' || v.t === 'kaset') && !v.a && !v.d) { const d = uz3(v.p, o.p); if (d < R + 4) l.push({ id: v.id, tur: v.t, p: v.p, guc: 1 - d / (R + 4) }); }
    this.yerel.isaretler = l;
    for (const v of this.v.values()) if (v.t === 'kasa' && !v.a && !v.d) { const d = uz3(v.p, o.p), s = 1 - d / R; if (s > en) { en = s; yon = Math.atan2(-(v.p[0] - o.p[0]), -(v.p[2] - o.p[2])); } }
    if (!this.ortak.son) { const s = (1 - uz3(YER.radyo, o.p) / 4) * 0.35; if (s > en) { en = s; yon = Math.atan2(-(YER.radyo[0] - o.p[0]), -(YER.radyo[2] - o.p[2])); } }
    this.yerel.sezgi = en; this.yerel.sezgiYon = yon;
  }
  // E'nin şu an ne yapacağı: { id, tur, metin, p, tut }. İki tarafta da aynı kural.
  etkilesimBul(k) {
    const o = this.oy[k], ev = this.v.get('o' + k), dev = this.v.get('dev'), sif = this.v.get('kaptan'); if (!ev || !dev) return null; const p = o.p;
    if (dev.sur.includes(k)) return { id: 'dev', tur: 'in', p };
    if (sif && sif.kim.includes(k)) return { id: 'kaptan', tur: 'ayril', p };
    if (ev.tas) return uz(p, YER.okuyucu) < 3 && !this.v.get('okuyucu').kasa ? { id: 'okuyucu', tur: 'koy', p: YER.okuyucu } : { id: ev.tas, tur: 'birak', p };
    const b = this.tuttugum(k); if (b) return { id: b.id, tur: 'birakbuyuk', p };
    if (this.ortak.g?.id === 'mektup') return { id: 'mektup', tur: 'mektup', p: YER.radyo }; // mektup ikisinin de ekranında: nerede olursa olsun E işler
    let en = null, eu = 1e9; const dene = (id, tur, q, r, ek = 0, x = {}) => { const d = uz(p, q); if (d < r && Math.abs(p[1] - q[1]) < (x.tut ? 6 : 3) && d + ek < eu) { eu = d + ek; en = { id, tur, p: q, ...x }; } };
    for (const v of this.v.values()) {
      if (v.t === 'e') continue;
      if (v.t === 'kasa') { if (v.a && v.kim < 0 && !v.d) dene(v.id, 'kasa', v.p, 2.3, v.no === 1 || v.no === 25 ? -3 : -1); }
      else if (v.t === 'hazine') { if (v.a) dene(v.id, 'hazine', v.p, 2.3, -1.2); } else if (v.t === 'kaset') { if (v.a) dene(v.id, 'kaset', v.p, 2.3, -1.2); }
      else if (v.t === 'buyuk') { if (v.a && !v.kalk) for (const i of [0, 1]) if (v.tut[i] < 0) dene(v.id, 'kaldir', this.uc(v, i), 2.2, v.oy ? -2 : 0, { u: i }); }
      else if (v.t === 'ikili') { if (v.a && !v.bitti) for (const u of v.u) dene(v.id, v.id, [u[0], v.p[1], u[1]], 1.9, -2.5, { tut: true }); }
      else if (v.t === 'sifre') { if (v.a && !v.bitti) for (const i of [0, 1]) if (v.kim[i] < 0) dene(v.id, i ? 'dinle' : 'cevir', [v.u[i][0], v.p[1], v.u[i][1]], 1.8, -2.5, { u: i }); }
    }
    if (dev.hazir && dev.sur.includes(-1)) dene('dev', 'bin', this.devKonum().p, 5.5);
    for (const q of YER.koruk) dene('koruk', 'koruk', q, 1.5);
    dene('radyo', 'radyo', YER.radyo, 2.2);
    dene('tezgah', 'tezgah', YER.tezgah, 2.4); dene('raf', 'raf', YER.raf, 2.6);
    return en;
  }
  uc(b, i) { const L = BUYUK[b.c].boy[2] / 2 + 0.35, s = i ? 1 : -1; return [b.p[0] + Math.sin(b.yaw) * L * s, b.p[1], b.p[2] + Math.cos(b.yaw) * L * s]; }
  _hedefBul() { const h = this.etkilesimBul(this.ben); if (h) { h.metin = h.tur; h.tut = !!h.tut; } this.hedef = h; }
  _e() {
    this._hedefBul(); const h = this.hedef; if (!h || h.tut) return;
    this.yerelOlay('etkilesti', { id: h.id, tur: h.tur });
    if (h.tur === 'tezgah' || h.tur === 'raf') return; // görsel kendi penceresini açar
    this.istek('e', { id: h.id, tur: h.tur, u: h.u | 0 });
  }
  // Menülerden gelen komutlar: al{id} kur{tip,x,z,yon} sok{x,z} plan{ad} vincHedef{c,x,z} sec{s} mektup{} kaset{no}
  komut(ad, veri = {}) { this.istek(ad, veri); }

  // ================= HOST: İSTEKLER =================
  istekGeldi(ad, x, k) {
    const o = this.oy[k], st = this.st, ev = this.v.get('o' + k); if (!x || typeof x !== 'object') return;
    if (ad === 'kaz') {
      const p = nokta(x.p); if (!p || this.hak[k] < 1 || uz3(p, [o.p[0], o.p[1] + 1, o.p[2]]) > st.menzil + 3 || ev.tas) return; this.hak[k]--;
      const sok = st.sok && ++this.vurusNo[k] % 5 === 0, r = st.kazR * (sok ? 2 : 1), gec = k === this.ben ? 0.16 : 0;
      const is = () => this._kaz(k, p, r, st.kazDerin * (sok ? 1.3 : 1), this._altSinir(st.guc), sok ? 's' : 'k'); if (gec) this.sonra(gec, is); else is();
    } else if (ad === 'devKaz') {
      const p = nokta(x.p), d = this.v.get('dev'), rol = d.sur.indexOf(k); if (!p || rol < 0 || this.hak[k] < 1 || uz(p, this.devKonum().p) > 13) return; this.hak[k]--;
      this._kaz(k, p, rol === 0 ? st.devR * 0.8 : st.devR, rol === 0 ? 0.7 : 1.3, -2480, 'd');
    } else if (ad === 'e') this._eHost(k, x);
    else if (ad === 'al') this._satinAl(k, x.id);
    else if (ad === 'kur') { if (Object.hasOwn(MAKINE, x.tip) && this._izgara(x)) this._kurMakine(k, x.tip, x.x, x.z, x.yon & 3); }
    else if (ad === 'sok') { if (this._izgara(x)) this._sok(k, hucre(x.x, x.z)); }
    else if (ad === 'plan') { if (Object.hasOwn(PLAN, x.ad)) this._plan(k, x.ad); }
    else if (ad === 'vincHedef') {
      const vc = this.v.get('vc' + (x.c | 0)); if (!vc || !Number.isFinite(x.x) || !Number.isFinite(x.z)) return;
      this.degis(vc, { h: [y2(kis(x.x, -23, 23)), y2(kis(x.z, -23, 23))], bos: 0 }); this.yay('vincHedef', { k, id: vc.id, h: vc.h });
    } else if (ad === 'cak') {
      if (!st.cak || uz3(o.p, this.oy[1 - k].p) > 4.5) return; this.cakT[k] = this.t;
      if (Math.abs(this.cakT[0] - this.cakT[1]) < 1.2) { this.cakT = [-9, -9]; const yeni = this.moral < this.t; this.moral = this.t + st.cakSure; this.degisOrtak({ moral: y2(this.moral) }); if (yeni) this.ist.cak++; this.yay('cak', { p: y3([(this.oy[0].p[0] + this.oy[1].p[0]) / 2, (this.oy[0].p[1] + this.oy[1].p[1]) / 2 + 1.5, (this.oy[0].p[2] + this.oy[1].p[2]) / 2]) }); }
    } else if (ad === 'halatBirlik') {
      const b = this.tuttugum(k); if (!b || !b.kalk) return; this.halT[k] = this.t;
      if (Math.abs(this.halT[0] - this.halT[1]) < 2.5) { this.halT = [-9, -9]; const H = BUYUK[b.c].dev !== undefined ? YER.devAlani : YER.kesim, y = []; y[b.tut[0]] = [H[0] - 1.2, 0, H[2] + 2.2]; y[b.tut[1]] = [H[0] + 1.2, 0, H[2] + 2.2]; this.yay('halatBirlik', { id: b.id, y, sure: y2(Math.max(1.6, st.halatSure * 1.3)) }); this._halUcus = this.t + 4; }
      else this.yay('halatBekle', { k });
    } else if (ad === 'tik') this._tik(k);
    else if (ad === 'mektup') this._mektup(k);
    else if (ad === 'sec') this._sec(k, x.s);
    else if (ad === 'kaset') { if (this.ortak.ks.includes(x.no) && !this.kuyruk.some((q) => q[3])) { this._kuyruk(this._kasetSure(x.no), () => this.yay('kaset', { no: x.no, ilk: 0 })); this.kuyruk.at(-1)[3] = 1; } } // sıraya girer: süren konuşmayı kesmez, sonraki de bunu kesmez
    else if (ad === 'atla') { if (this._sonT) { this._atla[k] = 1; this.yay('atlaIstendi', { k }); if (this._atla[0] && this._atla[1]) this._sonT = this.t; } }
    else if (ad === 'araziIste') { if (!(this._araT > this.t - 5)) { this._araT = this.t; this.yay('arazi', { a: this.arazi.paketle() }); } }
  }
  _izgara(x) { return Number.isInteger(x.x) && Number.isInteger(x.z) && x.x >= 0 && x.z >= 0 && x.x < FAB.en && x.z < FAB.boy; }
  bildir(k, id) { this.yay('bildirim', { k, id }); }
  _eHost(k, x) {
    const h = this._eDogrula(k, x); if (!h) return; const o = this.oy[k], ev = this.v.get('o' + k), v = this.v.get(h.id);
    switch (h.tur) {
      case 'kasa': this.degis(v, { kim: k }); this.degis(ev, { tas: v.id }); this.yay('kasaAl', { k, id: v.id, no: v.no }); break;
      case 'birak': this.degis(ev, { tas: null }); this.degis(v, { kim: -1, a: 1, p: y3([o.p[0], this.zemin(o.p[0], o.p[2], o.p[1]), o.p[2]]) }); this.yay('kasaBirak', { k, id: v.id }); break;
      case 'koy': { const ks = this.v.get(ev.tas); this.degis(ev, { tas: null }); this.degis(ks, { kim: -1, d: 1, p: [...YER.okuyucu] }); this.degis(v, { kasa: ks.id, s: y2(this.t), d: this.st.okuSure }); this.yay('okuma', { k, id: ks.id, no: ks.no, sure: this.st.okuSure }); break; }
      case 'hazine': this._hazineAl(v.no, k); break;
      case 'kaset': this.sil(v.id); this._kasetAl(v.no, false, k); break;
      case 'kaldir': { const t = [...v.tut]; t[h.u] = k; this.degis(v, { tut: t }); this._buyukTara(); this.yay('tuttu', { k, id: v.id, u: h.u }); if (t[0] >= 0 && t[1] >= 0) { this.degis(v, { kalk: 1 }); this.yay('kalkti', { id: v.id }); } break; }
      case 'birakbuyuk': this._buyukBirak(v); break;
      case 'koruk': this._koruk(k); break;
      case 'cevir': case 'dinle': { const t = [...v.kim]; if (t[h.u] >= 0) return; t[h.u] = k; this.degis(v, { kim: t }); this.yay('sifreGec', { k, u: h.u }); break; }
      case 'ayril': this.degis(v, { kim: v.kim.map((i) => (i === k ? -1 : i)) }); break;
      case 'bin': { const t = [...v.sur], i = t[0] < 0 ? 0 : 1; if (t[i] >= 0) return; t[i] = k; if (i === 0) this.degis(v, { p: y3(this.devKonum().p) }); this.degis(v, { sur: t }); this.yay('devBin', { k, rol: i, p: v.p }); break; }
      case 'in': { const kn = this.devKonum(), p = y3(kn.p), yaw = y2(kn.yaw); this.degis(v, { p, yaw, sur: v.sur.map((i) => (i === k ? -1 : i)) }); this.yay('devIn', { k }); break; }
      case 'radyo': this.yay('radyo', { k }); if (this.ortak.g.id !== 'radyo') this._konus('radyobos', true); break;
      case 'mektup': this._mektup(k); break;
    }
  }
  _eDogrula(k, x) { // gecikmeye dayanıklı: istemcinin gördüğü hedefi mesafeyle doğrula
    if (typeof x.id !== 'string' || typeof x.tur !== 'string') return null; const o = this.oy[k], ev = this.v.get('o' + k), v = this.v.get(x.id), u = x.u ? 1 : 0, p = o.hp || o.p;
    const yakin = (q, r) => uz(p, q) < r && Math.abs(p[1] - q[1]) < 4; const bos = !ev.tas && !this.tuttugum(k) && !this._devde(k);
    switch (x.tur) {
      case 'kasa': return v?.t === 'kasa' && v.a && v.kim < 0 && !v.d && bos && yakin(v.p, 3.6) ? x : null;
      case 'birak': return ev.tas && ev.tas === x.id ? x : null;
      case 'koy': return ev.tas && !this.v.get('okuyucu').kasa && yakin(YER.okuyucu, 4.2) ? { id: 'okuyucu', tur: 'koy' } : null;
      case 'hazine': case 'kaset': return v?.t === x.tur && v.a && yakin(v.p, 3.6) ? x : null;
      case 'kaldir': return v?.t === 'buyuk' && v.a && bos && v.tut[u] < 0 && !v.tut.includes(k) && yakin(this.uc(v, u), 3.6) ? { ...x, u } : null;
      case 'birakbuyuk': return v?.t === 'buyuk' && v.tut.includes(k) ? x : null;
      case 'koruk': return YER.koruk.some((q) => yakin(q, 2.6)) ? x : null;
      case 'cevir': case 'dinle': { const i = x.tur === 'dinle' ? 1 : 0; return v?.t === 'sifre' && v.a && !v.bitti && bos && !v.kim.includes(k) && yakin([v.u[i][0], v.p[1], v.u[i][1]], 3) ? { ...x, u: i } : null; }
      case 'ayril': return v?.t === 'sifre' && v.kim.includes(k) ? x : null;
      case 'bin': return x.id === 'dev' && v.hazir && bos && yakin(this.devKonum().p, 6.5) ? x : null;
      case 'in': return x.id === 'dev' && v.sur.includes(k) ? x : null;
      case 'radyo': return yakin(YER.radyo, 3.5) ? x : null;
      case 'mektup': return this.ortak.g.id === 'mektup' ? x : null;
    }
    return null;
  }
  _buyukBirak(b) { if (!b) return; const kn = this.buyukKonum(b), z = this.zemin(kn.p[0], kn.p[2], kn.p[1]); this.degis(b, { p: y3([kn.p[0], z, kn.p[2]]), yaw: y2(kn.yaw), tut: [-1, -1], kalk: 0 }); this._buyukTara(); this.yay('birakildi', { id: b.id, p: b.p }); }
  _satinAl(k, id) {
    if (typeof id !== 'string' || !Object.hasOwn(DNO, id)) return; const d = DUGUM[DNO[id]], s = dugumDurum(d, this.ortak.al, this.para, this.ortak.gun);
    if (s === 'pahali') return this.bildir(k, 'para'); if (s !== 'alinir') return;
    this.para -= d.fiyat; this.degisOrtak({ para: Math.floor(this.para), al: [...this.ortak.al, DNO[id]] }); this._stTazele(); this.yay('alindi', { id, k });
    if (this.ortak.al.length === DUGUM.length) this._basarim('agac');
  }
  // ---- kazı ----
  _kaz(k, p, r, d, alt, tur, katki = 1) {
    const X = Math.round(p[0] * 100), Z = Math.round(p[2] * 100), Y = Math.round((tur === 'c' ? p[1] : Math.min(p[1], this.arazi.yuk(p[0], p[2]) + 0.05)) * 100), R = Math.round(r * 100), D = Math.round(d * 100);
    const s = this.arazi.kaz(X, Y, Z, R, D, alt), kt = s.katman.indexOf(Math.max(...s.katman));
    this.yay('kaz', { k, x: X, y: Y, z: Z, r: R, d: D, l: alt, t: tur, h: y2(s.hacim), kt });
    this.ist.hacim += s.hacim; for (let i = 0; i < 5; i++) this.ist['hac' + i] += s.katman[i];
    if (tur === 'k' || tur === 's') { this.ist.vurus++; }
    const m = Math.round(this.arazi.yuk(p[0], p[2]) * 10) / 10; if (m < this.ortak.derin) { this.degisOrtak({ derin: m }); }
    this._gomuluBak(p[0], p[2], r + 2.5); this._uyandir(p[0], p[2], r + 2.5);
    if (s.hacim < 0.001) return s;
    const parca = (s.hacim / V.PARCA_HACIM) * this.st.verim * katki;
    if (tur === 'c') this._sac(p, Math.min(400, Math.ceil(parca)), kt, p, 8);
    else if (tur === 'k' || tur === 's') { this.kalan[k] += parca; const n = Math.floor(this.kalan[k]); if (n > 0) { this.kalan[k] -= n; this._sac(p, n, kt, this.oy[k].p, tur === 's' ? 5 : 3); } }
    else if (tur === 'd') { const deg = parca * KATMAN[kt].deger; this.firinD.n += Math.ceil(parca); this.firinD.d += deg; this.ist.toplanan += Math.ceil(parca); this._sac(p, Math.max(1, Math.round(parca * 0.12)), kt, this.oy[k].p, 3); }
    s.kt = kt; s.parca = parca; return s;
  }
  _sac(p, n, kt, yon, enCok) { // n parçayı en çok enCok nesneye bölüp saç
    const l = V.ESYA_KATMAN[kt], ad = Math.min(enCok, n); let var_ = 0; for (const v of this.v.values()) if (v.t === 'e') var_++;
    for (let i = 0; i < ad; i++) {
      const c = l[Math.floor(this.rasgele() * l.length)], a = Math.floor(n / ad) + (i < n % ad ? 1 : 0), x = this.rasgele() < this.st.parlak ? 1 : 0;
      if (var_ >= V.ESYA_SINIR) { // sahne dolu: en yakın eski parçaya ekle, hiçbir şey kaybolmaz
        let e = null, eu = 1e9; for (const v of this.v.values()) if (v.t === 'e' && ESYA[v.c].k === kt) { const q = uz(v.b, p); if (q < eu) { eu = q; e = v; } } if (e) { this.degis(e, { n: e.n + a }); continue; }
      }
      const u = this.rasgele() * 0.7 + 0.25, aci = this.rasgele() * 6.283, s = 0.3 + this.rasgele() * 0.8;
      const b = [kis(p[0] + (yon[0] - p[0]) * u + Math.cos(aci) * s, -25, 25), 0, kis(p[2] + (yon[2] - p[2]) * u + Math.sin(aci) * s, -25, 27)]; b[1] = this.arazi.yuk(b[0], b[2]) + 0.15;
      const e = { t: 'e', c, n: a, a: y3([p[0], p[1] + 0.25, p[2]]), b: y3(b), s: y2(this.t), d: y2(0.55 + this.rasgele() * 0.3) }; if (x) e.x = 1; this.ekle(e); var_++;
    }
  }
  _uyandir(x, z, r) { // altı boşalan parçalar düşer
    for (const v of this.v.values()) {
      if (v.t !== 'e' || Math.abs(v.b[0] - x) > r || Math.abs(v.b[2] - z) > r) continue;
      const y = this.arazi.yuk(v.b[0], v.b[2]) + 0.15, f = v.b[1] - y; if (f < 0.12 && f > -0.25) continue;
      if (this.t < v.s + v.d) { this.degis(v, { b: [v.b[0], y2(y), v.b[2]] }); continue; }
      this.degis(v, { a: [...v.b], b: [v.b[0], y2(y), v.b[2]], s: y2(this.t), d: y2(0.15 + Math.sqrt(Math.abs(f)) * 0.3) });
    }
  }
  _gomuluBak(x, z, r) { // açığa çıkanlar ve altı boşalanlar
    for (const v of this.v.values()) {
      const t = v.t; if (t !== 'kasa' && t !== 'hazine' && t !== 'kaset' && t !== 'buyuk' && t !== 'ikili' && t !== 'sifre') continue;
      if (Math.abs(v.p[0] - x) > r + 3 || Math.abs(v.p[2] - z) > r + 3) continue; if (v.kim >= 0 || v.d || v.kalk || v.bitti) continue; if (v.p[2] > 25.6) continue;
      const g = this.arazi.yuk(v.p[0], v.p[2]);
      if (!v.a) {
        const pay = t === 'buyuk' ? BUYUK[v.c].boy[1] * 0.55 : v.id === 'ks25' ? 1.5 : t === 'kasa' ? 0.45 : t === 'ikili' ? 0.6 : 0.3; if (g > v.p[1] + pay) continue;
        if ((t === 'sifre' || v.id === 'kazan') && !this.arazi.ambar) continue;
        this.degis(v, { a: 1 }); this.yay('bulundu', { id: v.id, tur: t, p: v.p, c: v.c, no: v.no });
        if (v.id === 'ambar') for (const u of v.u) this.sonra(0.25, () => this._kaz(-1, [u[0], v.p[1] + 1.2, u[1]], 2.5, 6, VAPUR.guverte, 'c'));
        // büyük şey bulununca çevresindeki moloz çöker: iki kişilik düz yer açılır
        if (v.id === 'jenerator' || (t === 'buyuk' && v.id !== 'kazan')) { const q = [v.p[0], g < v.p[1] ? g : v.p[1], v.p[2]], R = t === 'ikili' ? 3.3 : BUYUK[v.c].boy[2] / 2 + 1.7; this.sonra(0.25, () => this._kaz(-1, [q[0], q[1] + R * 0.55, q[2]], R * 1.15, 4, Math.round(q[1] * 100), 'c')); }
        if (v.id === 'ks25') this.sonra(0.25, () => this._kaz(-1, [v.p[0], v.p[1] + 1.3, v.p[2]], 2.4, 4, Math.round(v.p[1] * 100), 'c')); // dipteki kasanın üstü kendiliğinden açılır
        if (v.id === 'bz') this._konus('buzbul'); if (v.id === 'bb') this._konus('babagor');
      }
      if (v.id !== 'ambar' && t !== 'sifre' && Math.abs(v.p[1] - g) > 0.08) this.degis(v, { p: [v.p[0], y2(g), v.p[2]] });
    }
  }
  // ---- toplama ----
  _al(k, e, sinir) { // e parçasını oyuncu k'ye ver; dönen: alınan adet
    const st = this.st, s = this.sepet[k]; let n = Math.min(e.n, sinir); const boru = st.boru && this.oy[k].p[2] < 27;
    if (!boru) n = Math.min(n, st.canta - s.n); if (n <= 0) return 0;
    const E = ESYA[e.c], d = KATMAN[E.k].deger * E.carp * (e.x ? st.parlakKat : 1) * n;
    if (e.x && !e.sy) { e.sy = 1; this.ist.parlak++; if (this.ist.parlak === 50) this._basarim('pirilti'); }
    if (boru) { this._dok(n, d); this._matSay(E.mat, n); this.ist.dokulen += n; } else { s.n += n; s.d += d; s.m[E.mat] += n; }
    this.ist.toplanan += n; this._top[k].push([e.id, e.c, n, e.x ? 1 : 0]); if (n >= e.n) this.sil(e.id); else this.degis(e, { n: e.n - n }); return n;
  }
  _matSay(m, n) { const q = this.v.get('kamyon'); if (q && q.mat === m && !q.tamam) { this.degis(q, { n: Math.min(q.m, q.n + n) }); if (q.n >= q.m) this._siparisTamam(q); } }
  _topla(dt) {
    this._top = [[], []]; const st = this.st, dev = this.v.get('dev'), es = [];
    for (const v of this.v.values()) if (v.t === 'e' && this.t > v.s + Math.min(v.d, 0.35)) es.push(v);
    for (const k of [0, 1]) {
      const o = this.oy[k], ev = this.v.get('o' + k), devde = this._devde(k); if (o.halat) continue; const goz = [o.p[0], o.p[1] + 1.1, o.p[2]], b = this.bak(o);
      let hak = o.vakum ? st.vakumHiz * dt * 1.6 + (this['_vh' + k] || 0) : 0, yak = 5; const kat = Math.max(1, st.canta / 60);
      if (devde) { yak = 40; } let dolu = false;
      for (const e of es) {
        if (!this.v.has(e.id)) continue; const d = uz3(e.b, goz); const r = devde ? st.devMiknatis : st.toplaR + 0.5;
        let al = 0; if (d < r && yak > 0) { al = 1; yak--; } else if (hak >= 1 && d < st.vakum + 1) { const c = ((e.b[0] - goz[0]) * b[0] + (e.b[1] - goz[1]) * b[1] + (e.b[2] - goz[2]) * b[2]) / d; if (c > st.vakumAci || d < 2.6) { al = 1; hak--; } }
        if (al && !this._al(k, e, Math.ceil(kat * 14))) { dolu = true; break; }
      }
      if (o.vakum) this['_vh' + k] = Math.min(hak, 3); if (dolu && !(this['_dolu' + k] > this.t - 6)) { this['_dolu' + k] = this.t; this.bildir(k, 'dolu'); }
      if (this._top[k].length) { this.yay('toplandi', { k, l: this._top[k] }); this.degis(ev, { n: this.sepet[k].n, d: Math.round(this.sepet[k].d) }); }
    }
  }
  _huniNo() { if (this._huniM !== this.v.get('fab').m) { this._huniM = this.v.get('fab').m; this._huniI = this.fab.m.indexOf('n'); } return this._huniI; }
  // Huni kuruluysa boşaltılan hurda banda akar; huni dolarsa fırına gider.
  _dok(n, d) { const h = this._huniNo(); if (h >= 0 && this.fab.kuy[h] < 40) { this.huniB.n += n; this.huniB.d += d; return h; } this.firinD.n += n; this.firinD.d += d; return -1; }
  _dokum(dt) {
    if (this.huniB.n > 0) { const h = this._huniNo(), q = this.huniB; if (h >= 0) this.fab.yukle(h, kis(Math.ceil((q.n / this.st.canta) * 24), 1, 24), q.d); else { this.firinD.n += q.n; this.firinD.d += q.d; } q.n = q.d = 0; }
    for (const k of [0, 1]) {
      const s = this.sepet[k]; if (!s.n) continue; const o = this.oy[k], ev = this.v.get('o' + k); if (o.halat || uz(o.p, YER.dokum) >= YER.dokumR || o.p[1] >= 2.5) continue;
      const n = Math.min(s.n, Math.max(2, Math.ceil(this.st.canta * dt * 0.9))), d = (s.d * n) / s.n, eski = s.n; s.n -= n; s.d -= d;
      for (const m of 'mpeb') { const a = s.n ? Math.min(s.m[m], Math.round((s.m[m] * n) / eski)) : s.m[m]; s.m[m] -= a; if (a) this._matSay(m, a); }
      const huni = this._dok(n, d);
      this.ist.dokulen += n; this._seri = this.t; this.yay('dokum', { k, n, h: huni }); this.degis(ev, { n: s.n, d: Math.round(s.d) });
    }
  }
  carpan() { // bütün kazançlara uygulanan çarpan
    const st = this.st, o = this.ortak, yan = st.omuz && uz3(this.oy[0].p, this.oy[1].p) < st.omuzMenzil;
    if (this.host && (yan ? 1 : 0) !== o.omuz) this.degisOrtak({ omuz: yan ? 1 : 0 });
    return st.genel * (1 + (o.hz?.length || 0) * st.hazineEtki) * ((o.moral || -1) > this.t ? 1.15 : 1) * (yan ? 1 + st.omuz : 1);
  }
  _kazan(tut, neden, p) { if (!(tut > 0)) return; this.para += tut; this.ist.kazanc += tut; if (neden) this.yay('kazanc', { n: Math.round(tut), neden, p: p ? y3(p) : null }); }
  _firin(dt) {
    const f = this.firinD, v = this.v.get('firin'), st = this.st; let isi = Math.max(0, (this._isi || 0) - st.isiDus * dt); this._isi = isi;
    this._sr = kis((this._sr || 0) + (f.n > 0 ? dt / 14 : -dt / 5), 0, 1);
    if (f.n > 0) { const n = Math.min(f.n, st.firinHiz * (1 + isi * 1.2) * dt), d = (f.d * n) / f.n; f.n -= n; f.d -= d; if (f.n < 1e-6) f.n = f.d = 0; this._kazan(d * st.firinDeger * (1 + st.seri * this._sr) * this.carpan()); }
    if (this._s1 % 12 === 0) this.degis(v, { n: Math.ceil(f.n), d: Math.round(f.d), isi: y2(isi), sr: y2(this._sr) });
  }
  _koruk(k) {
    const st = this.st, sira = this._korukSon !== undefined && this._korukSon !== k; this._korukSon = k; const g = st.korukGuc * (sira ? 1.8 : 0.8); this._isi = Math.min(1, (this._isi || 0) + g);
    if (sira || this.gk[0] + this.gk[1] === 0 || this.gk[k] === 0) this.gk[k]++; else if (this.gk[k] <= this.gk[1 - k]) this.gk[k]++;
    this.yay('koruk', { k, sira: sira ? 1 : 0, isi: y2(this._isi) }); this.degis(this.v.get('firin'), { isi: y2(this._isi) });
  }
  // ---- büyük parçalar, ikili işler ----
  _buyukAdim(dt) {
    for (const id of this.buyukler) {
      const b = this.v.get(id); if (!b) continue;
      if (b.kalk) {
        const d = uz(this.oy[b.tut[0]].p, this.oy[b.tut[1]].p); if (d > 6.5 && !(this._halUcus > this.t)) { this._buyukBirak(b); continue; }
        const kn = this.buyukKonum(b), dv = BUYUK[b.c].dev, H = dv !== undefined ? YER.devAlani : YER.kesim; if (this.oy[0].halat || this.oy[1].halat) continue;
        if (uz(kn.p, H) < (dv !== undefined ? YER.devR : YER.kesimR) && kn.p[1] < 2.5) this._teslim(b, 'tasima');
      } else for (const i of [0, 1]) if (b.tut[i] >= 0 && uz(this.oy[b.tut[i]].p, b.p) > BUYUK[b.c].boy[2] / 2 + 2.6) { const t = [...b.tut]; t[i] = -1; this.degis(b, { tut: t }); this._buyukTara(); }
    }
    if (this.st.kesici && this._s1 % 6 === 0) for (const b of this.v.values()) {
      if (b.t !== 'buyuk' || !b.a || b.oy || b.kalk) continue; let n = 0; for (const o of this.oy) if (o.f && uz(o.p, b.p) < 3.4 && Math.abs(o.p[1] - b.p[1]) < 3) n++;
      if (n) { this.degis(b, { ks: y2(Math.min(1, b.ks + (dt * 6 * n) / 4)) }); if (b.ks >= 1) this._teslim(b, 'kesim'); }
    }
  }
  _teslim(b, neden) {
    const B_ = BUYUK[b.c], p = this.buyukKonum(b).p; this.sil(b.id); this.buyukler.delete(b.id); this.ist.buyuk++;
    this.yay('teslim', { id: b.id, c: b.c, p: y3(p), neden });
    if (B_.deger) this._kazan(B_.deger * this.st.firinDeger * this.carpan() * (neden === 'tasima' ? 1.5 : 1), 'buyuk', p);
    if (B_.dev !== undefined) { const d = this.v.get('dev'), q = [...d.par]; q[B_.dev] = 1; this.degis(d, { par: q }); }
    if (b.id === 'bz') { this._kasetAl(2); this._konus('buzac'); this._basarim('ucundan'); } if (b.id === 'bb') { this._kasetAl(3); this._basarim('onalti'); }
  }
  _ikiliAdim(dt) {
    for (const id of ['jenerator', 'ambar', 'devkur', 'radyokasa']) {
      const v = this.v.get(id); if (!v || !v.a || v.bitti) continue; const var_ = [-1, -1];
      for (const k of [0, 1]) { const o = this.oy[k]; if (!o.tut || this._devde(k)) continue; let e = -1, eu = 2.3; v.u.forEach((u, i) => { const d = Math.hypot(u[0] - o.p[0], u[1] - o.p[2]); if (d < eu && Math.abs(o.p[1] - v.p[1]) < 6.5) { eu = d; e = i; } }); if (e >= 0) var_[e] = k; }
      const iki = var_[0] >= 0 && var_[1] >= 0; let n = kis((v._n ?? v.n) + (iki ? dt / v.sure : -dt * 0.12), 0, 1); Object.defineProperty(v, '_n', { value: n, writable: true, enumerable: false, configurable: true });
      if (n >= 1) { this.degis(v, { n: 1, bitti: 1, kim: var_ }); this.yay('ikiliBitti', { id, p: v.p }); this._ikiliBitti(id); continue; }
      if (this._s1 % 6 === 0) this.degis(v, { n: y2(n) }); if (String(v.kim) !== String(var_)) this.degis(v, { kim: var_ });
    }
  }
  _ikiliBitti(id) {
    if (id === 'ambar') { this.arazi.ambarAc(); this.yay('ambarAc', {}); this._gomuluBak(-2, -6, 12); this._uyandir(-2, -6, 14); }
    if (id === 'devkur') { this.degis(this.v.get('dev'), { hazir: 1, p: [...YER.devAlani] }); this._basarim('dev'); }
  }
  _tik(k) {
    const s = this.v.get('kaptan'); if (!s || s.bitti || s.kim[1] !== k || s.kim[0] < 0) return; const h = s.sira[s.adim]; let en = 999;
    for (const [, a] of this.aciGec[s.kim[0]]) { const f = Math.abs(((a - h + 540) % 360) - 180); if (f < en) en = f; }
    if (en <= (s.hata >= 4 ? 18 : 11)) { this.degis(s, { adim: s.adim + 1 }); this.yay('tik', { adim: s.adim }); if (s.adim >= 3) { this.degis(s, { bitti: 1, kim: [-1, -1] }); this._kasetAl(5); this._basarim('suna'); this._kazan(260000 * this.carpan(), 'kasa', s.p); } }
    else { this.degis(s, { hata: s.hata + 1 }); this.yay('tikYok', { k }); }
  }
  // Dinleyicinin duyduğu şiddet 0..1 (görsel: iğne titremesi + ses). Yalnız dinleyene göster.
  dinleSiddet() { const s = this.v.get('kaptan'); if (!s || s.bitti || s.kim[0] < 0) return 0; const f = Math.abs(((this.oy[s.kim[0]].aci - s.sira[s.adim] + 540) % 360) - 180); return kis(1 - f / 45, 0, 1) ** 2; }
  // ---- kasa, kaset, hazine ----
  _okuyucu() {
    const r = this.v.get('okuyucu'); if (!r.kasa || this.t < r.s + r.d) return; const ks = this.v.get(r.kasa); this.degis(r, { kasa: null }); if (ks) this._kasaBitir(ks, false);
  }
  _kasaBitir(ks, sessiz) {
    const i = this.ist.kasa++; this.degis(ks, { a: 1, kim: -1, d: 2, p: [y2(-11.4 - (i % 6) * 0.95), y2(((i / 6) | 0) % 3 * 0.8), y2(48 + (((i / 18) | 0)) * 1.1)] });
    if (sessiz) return; let para = 0, tur = 'para', not = -1;
    if (ks.no === 1) { tur = 'kaset'; para = 260; } else if (ks.no === 25) tur = 'anahtar'; else { para = V.KASA_DEGER[ks.k] * (0.8 + this.rasgele() * 0.5) * this.st.kasaDeger; not = this.notNo++ % KASA_NOT.length; }
    para = Math.round(para * (ks.no === 1 ? 1 : this.carpan())); this.yay('kasaAcildi', { no: ks.no, id: ks.id, tur, para, not }); if (para) this._kazan(para, 'kasa', YER.okuyucu);
    if (ks.no === 1) { this._kasetAl(1); this._basarim('ilkses'); } if (ks.no === 25) this._kasetAl(7);
  }
  _kasetSure(no) { return KASET[no].metin.reduce((a, s) => a + 0.15 + kasetSn(s), 0); }
  _kasetAl(no, sessiz, k = -1) {
    if (this.ortak.ks.includes(no)) return; this.degisOrtak({ ks: [...this.ortak.ks, no] }); if (sessiz) return;
    this._kuyruk(this._kasetSure(no), () => this.yay('kaset', { no, ilk: 1, k })); this.yay('odul', { tane: 3, neden: KASET[no].ad }); if (this.ortak.ks.length === 12) this._basarim('kasetler');
  }
  _hazineAl(no, k) {
    this.sil('hz' + no); if (this.ortak.hz.includes(no)) return; this.degisOrtak({ hz: [...this.ortak.hz, no] }); this.yay('hazineAlindi', { no, k, kac: this.ortak.hz.length }); this.yay('odul', { tane: 2, neden: HAZINE[no][0] });
    if (this.ortak.hz.length === HAZINE.length) this._basarim('raf');
  }
  _basarim(id) { if (this.soylenen.has('b:' + id)) return; this.soylenen.add('b:' + id); this.yay('basarim', { id }); }
  _kuyruk(sure, fn, onem = 1) { this.kuyruk.push([sure, fn, onem]); }
  _kuyrukSure() { return Math.max(0, this.konusBitis - this.t) + this.kuyruk.reduce((a, x) => a + x[0], 0); }
  _kuyrukAdim() { if (this.kuyruk.length && this.t >= this.konusBitis) { const [s, fn] = this.kuyruk.shift(); this.konusBitis = this.t + s + 0.65; fn(); } }
  _konus(id, tekrar) { if (!DIYALOG[id] || (!tekrar && this.soylenen.has(id))) return; const yan = tekrar || id === 'kedi' || id === 'koruk'; if (yan && this._kuyrukSure() > 1) return; this.soylenen.add(id); this._kuyruk(DIYALOG[id].reduce((a, s) => a + s[2], 0), () => this.yay('konus', { id }), yan ? 0 : 1); }
  // ---- fabrika ----
  _fabYaz() { this.degis(this.v.get('fab'), { m: this.fab.m.join(''), y: this.fab.y.join(''), b: this.fab.b.join('') }); }
  _kurMakine(k, tip, x, z, yon) {
    const M = MAKINE[tip], i = hucre(x, z), eski = this.fab.m[i]; if (!this.ortak.al.includes(DNO[M.dugum])) return;
    if (eski === M.harf) { this.fab.y[i] = yon; this._fabYaz(); this.yay('kuruldu', { k, tip, x, z, yon }); return; }
    const iade = eski !== '.' ? MAKINE[HARF[eski]].fiyat : 0; if (tip === 'vinc' && eski !== 'v' && this.fab.say('vinc') >= this.st.vincSayi) return this.bildir(k, 'vincsinir'); if (this.para + iade < M.fiyat) return this.bildir(k, 'para');
    if (eski !== '.') this._sok(k, i); this.para -= M.fiyat; this._koyMakine(tip, x, z, yon); this._fabYaz(); this.degisOrtak({ para: Math.floor(this.para) }); this.yay('kuruldu', { k, tip, x, z, yon });
  }
  _koyMakine(tip, x, z, yon, h) { const i = this.fab.koy(tip, x, z, yon); if (tip === 'vinc') { const g = h || (this.ortak.g?.p && this.ortak.g.p[2] < 24 ? [this.ortak.g.p[0], this.ortak.g.p[2]] : [4, 12]); this.ekle({ id: 'vc' + i, t: 'vinc', c: i, h: [y2(g[0]), y2(g[1])], s: y2(this.t), d: this.st.vincSure, e: [y2(g[0]), 0, y2(g[1])], kt: 0, bos: 0, f: 0 }); } }
  _sok(k, i) { const c = this.fab.m[i]; if (c === '.') return; this.para += MAKINE[HARF[c]].fiyat + this.fab.kaldir(i); if (c === 'v') this.sil('vc' + i); this._fabYaz(); this.degisOrtak({ para: Math.floor(this.para) }); this.yay('sokuldu', { k, i, tip: HARF[c] }); }
  planFiyat(ad) { const f = this.v.get('fab'); let t = 0; for (const [tip, x, z] of PLAN[ad].parca) { const e = f.m[hucre(x, z)]; if (e !== MAKINE[tip].harf) t += MAKINE[tip].fiyat - (e !== '.' ? MAKINE[HARF[e]].fiyat : 0); } return t; }
  _plan(k, ad) {
    const P = PLAN[ad]; if (P.dugum.some((d) => !this.ortak.al.includes(DNO[d]))) return; if (this.para < this.planFiyat(ad)) return this.bildir(k, 'para');
    const digerVinc = [...this.v.values()].filter((v) => v.t === 'vinc' && v.c !== hucre(5, 0)); if (digerVinc.length >= this.st.vincSayi) for (const v of digerVinc.slice(this.st.vincSayi - 1)) this._sok(k, v.c);
    this._planKur(ad, null, k); this.degisOrtak({ para: Math.floor(this.para) }); this.yay('planKuruldu', { k, ad });
  }
  _planKur(ad, h, k = -1) { for (const [tip, x, z, yon] of PLAN[ad].parca) { const i = hucre(x, z), H = MAKINE[tip].harf; if (this.fab.m[i] === H) { this.fab.y[i] = yon; if (h && tip === 'vinc') this.degis(this.v.get('vc' + i), { h }); continue; } if (this.fab.m[i] !== '.') this._sok(k, i); if (k >= 0) this.para -= MAKINE[tip].fiyat; this._koyMakine(tip, x, z, yon, h); } this._fabYaz(); }
  _fabrikaAdim(dt) {
    const f = this.fab, st = this.st, v = this.v.get('fab'); this._fabSay += dt * st.fabHiz;
    if (this._fabSay >= 1) { this._fabSay -= 1; f.adim(st.oyuncakDeger); const b = f.b.join(''); if (b !== v.b) this.degis(v, { b, n: f.n, hz: st.fabHiz }); if (f.oyuncak >= 200) this._basarim('vardiya'); }
    this._satisSay += dt; if (this._satisSay >= 0.5) { this._satisSay = 0; const s = f.satis; if (s.n) { const t = s.para * st.fabDeger * st.firinDeger * this.carpan(); this._kazan(t); this.sonSatis = this.t; this.yay('satis', { n: s.n, o: s.o, c: s.c, para: Math.round(t) }); f.satis = { para: 0, n: 0, o: 0, c: 0 }; } }
    for (const vc of this.v.values()) {
      if (vc.t !== 'vinc') continue; const u = (this.t - vc.s) / vc.d;
      if (!vc.f && u >= 0.45) { this._vincKaz(vc); }
      if (u >= 1) { if (f.kuy[vc.c] > st.vincYuk * 2) { if (this.t - this.sonSatis > 14 && !(this._jam > this.t - 60)) { this._jam = this.t; this.bildir(-1, 'satisyok'); } this.degis(vc, { s: y2(this.t) }); vc.f = 1; continue; } this._vincSec(vc); this.degis(vc, { s: y2(this.t), d: y2(st.vincSure), f: 0 }); }
      else if (vc.f && vc.yuk && u >= 0.9) { f.yukle(vc.c, st.vincYuk, vc.yuk); this.yay('vincBosalt', { id: vc.id }); vc.yuk = 0; }
    }
  }
  _vincSec(vc) { let en = null; for (let i = 0; i < 4; i++) { const a = this.rasgele() * 6.283, r = Math.sqrt(this.rasgele()) * (3.2 + vc.bos * 0.8), x = kis(vc.h[0] + Math.cos(a) * r, -23.5, 23.5), z = kis(vc.h[1] + Math.sin(a) * r, -23.5, 23.5), y = this.arazi.yuk(x, z); if (!en || y > en[1]) en = [x, y, z]; } this.degis(vc, { e: y3(en) }); }
  _vincKaz(vc) {
    const st = this.st, e = vc.e; this.degis(vc, { f: 1 }); const s = this._kaz(-1, [e[0], this.arazi.yuk(e[0], e[2]), e[2]], st.vincR, st.vincDerin, this._altSinir(st.vincGuc), 'v');
    if (s.hacim < 0.15) { this.degis(vc, { bos: Math.min(8, vc.bos + 1) }); vc.yuk = 0; if (vc.bos === 5) this.bildir(-1, 'vincderin'); return; }
    vc.yuk = s.parca * KATMAN[s.kt].deger; this.degis(vc, { kt: s.kt, bos: 0 });
  }
  // ---- kara delik ----
  _kara(dt) {
    const st = this.st; if (!st.kara) return; const hazir = this.t >= this.ortak.kdH, q = this.oy.map((o, i) => o.q && !o.halat && !this._devde(i)), iki = q[0] && q[1], yakin = uz3(this.oy[0].p, this.oy[1].p) < 16;
    if (!q[0] && !q[1]) { this.kdKim = -1; this._kdUyar = 0; } else if (!(this.kdKim >= 0) || !q[this.kdKim]) this.kdKim = q[0] ? 0 : 1;
    const olur = hazir && ((iki && yakin) || (st.karaTek && (q[0] || q[1])));
    if ((q[0] || q[1]) && !olur && !this._kdUyar) { this._kdUyar = 1; this.bildir(q[0] ? 0 : 1, !hazir ? 'soguyor' : iki ? 'esuzak' : 'esbekle'); }
    this.kdS = kis(this.kdS + (olur ? dt / 1.3 : -dt * 2), 0, 1); const y = y2(this.kdS); if (this._s1 % 6 === 0 && y !== this.ortak.kdS) this.degisOrtak({ kdS: y, kdK: this.kdKim });
    if (this.kdS >= 1) {
      this.kdS = 0; const o = this.oy[this.kdKim], h = this.arazi.isin([o.p[0], o.p[1] + GOZ, o.p[2]], this.bak(o), 40); if (!h) { this.degisOrtak({ kdS: 0 }); return; }
      const r = st.karaR * (iki ? 1 : 0.6); this.degisOrtak({ kdS: 0, kdH: y2(this.t + st.karaBekle) }); const v = this.ekle({ t: 'kd', p: y3(h.p), r: y2(r), s: y2(this.t), d: 3.2 }); v.i = 0; v.top = 0; v.k = this.kdKim; this.yay('karaDelik', { id: v.id, k: this.kdKim, p: v.p, r: v.r }); this.ist.kara++;
    }
    for (const v of this.v.values()) {
      if (v.t !== 'kd') continue; const u = (this.t - v.s - 0.5) / 2.2;
      while (v.i < 12 && u >= v.i / 12) { v.i++; const s = this._kaz(v.k, [v.p[0], v.p[1], v.p[2]], (v.r * v.i) / 12, 30, -2250, 'b'); if (s.parca) v.top += s.parca * KATMAN[s.kt].deger;
        for (const e of [...this.v.values()]) if (e.t === 'e' && uz3(e.b, v.p) < v.r * 1.2 * (v.i / 12) + 1) { v.top += KATMAN[ESYA[e.c].k].deger * ESYA[e.c].carp * e.n * (e.x ? st.parlakKat : 1); this.sil(e.id); } }
      if (this.t > v.s + v.d) { this.sil(v.id); this._kazan(v.top * st.firinDeger * this.carpan(), 'kara', v.p); this.yay('karaBitti', { p: v.p, r: v.r }); this._basarim('sakin'); if (!this.ortak.ks.includes(6)) this._kasetAl(6); this._konus('karadelik'); }
    }
  }
  // ---- sipariş ----
  _siparis(ilk) {
    if (this.v.has('kamyon')) return; const mat = 'mpb'[Math.floor(this.rasgele() * 3)], hiz = Math.max(0.5, this._tHiz || 0.5), m = ilk ? 14 : Math.round(kis(hiz * 18, 10, 6000)), s = ilk ? 150 : 100;
    this.ekle({ id: 'kamyon', t: 'kamyon', mat, n: 0, m, bit: y2(this.t + s), sure: s, odul: Math.round(Math.max(ilk ? 250 : 150, this.gelir * 38, this._gerekFiyat() * 0.04) * this.st.siparis), tamam: 0 }); this._konus('siparis', true); this.yay('kamyonGeldi', { mat, m });
  }
  // ödül tabanı gereken geliştirmenin %4'ü: yığın tükense bile oyun kilitlenmez
  _gerekFiyat() { const m = { ucelik: 'k4', ehliyet: 'a1', kazma: 'k7', oyuncak: 'a8', delici: 'k11', top: 'g1' }[this.ortak.g.id]; return m ? DUGUM[DNO[m]].fiyat : 0; }
  _siparisTamam(q) { this.degis(q, { tamam: 1, bit: y2(this.t + 4) }); this.ist.siparis++; this.yay('siparisTamam', { odul: q.odul }); this._kazan(q.odul, 'siparis', YER.dokum); }
  // ---- mektup, seçim, son ----
  // Sonraki mektup: ikisi de E'ye basınca hemen; biri bastıysa mektubun okunma süresi dolunca. Biri ötekinin mektubunu kapatamaz.
  _mektup(k) {
    const o = this.ortak; if (o.g.id !== 'mektup' || this.t - (this._mekT ?? -9) < 0.5) return; this.degisOrtak({ mekO: (o.mekO | 0) | (1 << k) }); this._mektupBak();
  }
  _mektupBak() {
    const o = this.ortak; if (o.g.id !== 'mektup' || !o.mekO || o.mektup > 7) return; const m = MEKTUP[o.mektup - 1];
    if (this.t - (this._mekT ?? -99) < (o.mekO === 3 || !m ? 1.5 : kasetSn(m.metin) + 1)) return; this._mekT = this.t; this.degisOrtak({ mektup: o.mektup + 1, mekO: 0 }); this.yay('mektup', { no: this.ortak.mektup });
  }
  _sec(k, s) {
    if (this.ortak.g.id !== 'secim' || this.ortak.son || (s !== 'sat' && s !== 'ac') || this._secBekle > this.t) return; this.oylar[k] = s; this.degisOrtak({ sec: this.oylar.map((x) => (x ? 1 : 0)) }); if (!this.oylar[0] || !this.oylar[1]) return;
    if (this.oylar[0] === this.oylar[1]) return this._son(this.oylar[0]); this.oyTur++; const oy = [...this.oylar];
    if (this.oyTur >= 3) { this._konus('yazitura', true); this._secBekle = this.t + 6; const c = this.rasgele() < 0.5 ? 'sat' : 'ac'; this.yay('yaziTura', { son: c }); this.sonra(5, () => this._son(c)); return; }
    this.oylar = [null, null]; this._secBekle = this.t + 3; this.yay('anlasmazlik', { oy, tur: this.oyTur }); this._konus('anlasmazlik', true); this.sonra(3, () => this.degisOrtak({ sec: [0, 0] }));
  }
  _son(s) { if (!this.ortak.son) { this.degisOrtak({ son: s }); this._basarim('miras'); } }

  // ================= HOST: DÜNYA ADIMI =================
  adimHost(dt) {
    this._s1++; this.ist.sure += dt; this.gunT += dt; const st = this.st;
    for (const k of [0, 1]) { this.hak[k] = Math.min(3, this.hak[k] + dt * st.kazHiz * 1.4); const g = this.aciGec[k]; g.push([this.t, this.oy[k].aci]); while (g.length && g[0][0] < this.t - 0.65) g.shift(); }
    if (this._s1 % 6 === 0) { this._topla(0.1); this._dokum(0.1); this._buyukTara(); }
    this._kuyrukAdim(); this._mektupBak(); this._firin(dt); this._fabrikaAdim(dt); this._buyukAdim(dt); this._ikiliAdim(dt); this._okuyucu(); this._kara(dt);
    if (this._s1 % 12 === 0) { const p = Math.floor(this.para); if (p !== this.ortak.para) this.degisOrtak({ para: p }); }
    if (this._s1 % 15 === 0) this._gorevBak();
    if (this._s1 % 60 === 0) this._saniye();
  }
  _saniye() {
    const f = this.ist.kazanc - this._gelirP, d = this.ist.toplanan - (this._topP || 0); this._gelirP = this.ist.kazanc; this._topP = this.ist.toplanan; this.gelir += (f - this.gelir) * 0.04; this._tHiz = (this._tHiz || 0.5) + (d - (this._tHiz || 0.5)) * 0.04;
    if (this._s1 % 180 === 0) this.degisOrtak({ gelir: Math.round(this.gelir * 10) / 10 });
    const q = this.v.get('kamyon'); if (q && this.t > q.bit) { this.sil('kamyon'); if (!q.tamam) { this.yay('kamyonGitti', {}); this._konus('siparisgec', true); } this._sipT = this.t + (this.ortak.g.id === 'siparis' ? 12 : 130 + this.rasgele() * 60); }
    if (!q && this.ortak.g.no > GNO.siparis && this.t > (this._sipT || 0) && !['mektup', 'secim', 'radyo'].includes(this.ortak.g.id)) this._siparis(false); if (!q && this.ortak.g.id === 'siparis' && this.t > (this._sipT || 0)) this._siparis(true);
    const dv = this.v.get('dev'); if (!dv.par[3] && this.fab.oyuncak >= 40 && this.ortak.gun === 7) { const par = [...dv.par]; par[3] = 1; this.degis(dv, { par }); this.yay('kalpHazir', {}); }
    // iki kişilik kolların üstüne moloz kayarsa çöküp açılır: kol asla gömülü kalmaz
    for (const id of ['jenerator', 'ambar']) { const v = this.v.get(id); if (v.a && !v.bitti) for (const u of v.u) if (this.arazi.yuk(u[0], u[1]) > v.p[1] + 0.9) this._kaz(-1, [u[0], v.p[1] + 1.2, u[1]], 2.6, 6, id === 'ambar' ? VAPUR.guverte : Math.round(v.p[1] * 100), 'c'); }
    const dk = this.v.get('devkur'); if (!dk.a && this.ortak.g.id === 'devkur') this.degis(dk, { a: 1 });
    if (this.t - this._karmaT > 10) { this._karmaT = this.t; this.yay('karma', { n: this.arazi.no, h: this.arazi.ozet() }); }
    if (this.t - this._kaydetT > 60 && this.t > 20) this.kaydet();
  }
  _gorevBak() {
    if (this._sonT) { if (this.t >= this._sonT) { this._sonT = 0; this._final(this._sonNo); } return; }
    const o = this.ortak, g = HEDEFLER[o.g.no]; let [n, m] = g.n(this); n = Math.min(n, m); let p = g.p(this); p = p ? y3(p) : null;
    if (n > o.g.n || n >= m) { this.ipT = this.t; if (o.ipucu >= 0) this.degisOrtak({ ipucu: -1 }); this.ipN = -1; }
    if (n >= m) return this._gorevBitti(g);
    if (n !== o.g.n || m !== o.g.m || (p === null) !== (o.g.p === null) || (p && uz3(p, o.g.p) > 0.3)) { this.degisOrtak({ g: { no: o.g.no, id: g.id, n, m, p } }); if (p) { const k = this.v.get('kedi'), h = [p[0] + 1.6, 0, p[2] + 1.6]; h[1] = this.arazi.yuk(h[0], h[2]); if (uz(h, k.p) > 3) this.degis(k, { p: y3(h) }); } }
    const l = HEDEF[g.id].ipucu; if (this.t - this.ipT > 40 && this.ipN < l.length - 1) { this.ipN++; this.ipT = this.t; this.degisOrtak({ ipucu: this.ipN }); this.yay('ipucu', { id: g.id, no: this.ipN }); if (this.ipN === 1) this._konus('kedi'); }
    // hikâye: şafta görev noktasından bağımsız konuşmalar
  }
  _gorevBitti(g) {
    this.yay('gorevBitti', { id: g.id }); if (g.son && g.id !== 'radyo') this._konus(g.son); if (g.id === 'oyuncak') this._kasetAl(4);
    const no = this.ortak.g.no + 1, s = HEDEFLER[no]; if (g.id === 'secim') return this._sonSahne(no);
    if (s.gun !== g.gun) { this._gunBitti(g.gun, false); this._gunBasla(s.gun); } else this._gorevBasla(no); if (g.id === 'radyo') this._konus(g.son); // mektup başlarken kuyruk boşalır, bu söz ondan sonra girer
  }
  _gorevBasla(no) {
    const g = HEDEFLER[no]; this.gb = { ...this.ist }; this.gk = [0, 0]; this.ipT = this.t; this.ipN = -1; if (g.id === 'mektup' || g.id === 'secim') { this.kuyruk = []; this.konusBitis = Math.min(this.konusBitis, this.t + 0.5); } if (g.bas) this._konus(g.bas); g.basla?.(this);
    const l = HEDEFLER.filter((h) => h.gun === g.gun), [n, m] = g.n(this); this.degisOrtak({ g: { no, id: g.id, n: Math.min(n, m - (n >= m ? 0 : 0)), m, p: g.p(this) && y3(g.p(this)) }, ipucu: -1, saat: y2(l.indexOf(g) / l.length) }); this.yay('gorev', { id: g.id });
  }
  _gunBasla(gun, ilk) { this.gunT = 0; this.gunKazanc = this.ist.kazanc; this.gunHacim = this.ist.hacim; this.degisOrtak({ gun }); if (ilk) this.sonra(0.6, () => this.yay('gun', { gun, devam: 0 })); else this.yay('gun', { gun, devam: 0 }); this._gorevBasla(GUN_ILK[gun - 1]); if (!ilk) this.kaydet(); }
  _gunBitti(gun, son) {
    const a = GUN_SURE[gun - 1] * 60, madalya = this.gunT <= a ? 'altin' : this.gunT <= a * 1.6 ? 'gumus' : 'bronz';
    this.yay('bolumSonu', { bolum: 'gun' + gun, istatistik: { sure: Math.round(this.gunT), kazanc: Math.round(this.ist.kazanc - this.gunKazanc), hacim: Math.round(this.ist.hacim - this.gunHacim), kasa: this.ist.kasa, gelistirme: this.ortak.al.length }, madalya, toplanan: this.ortak.hz.length + this.ortak.ks.length, toplam: 36, son });
    this.yay('odul', { tane: 12 + gun * 2, neden: GUN[gun - 1].ad });
  }
  // Seçimden sonra önce son sahnesi oynar (görsel, ortak.son + 'secim' görevinden kurar), sonra bölüm biter.
  _sonSahne(no) { this._sonNo = no; this._sonT = this.t + SON_SURE; this._atla = [0, 0]; this.yay('sonSahne', { son: this.ortak.son, sure: SON_SURE }); }
  _final(no) { this._sipT = this.t + 60; this._gunBitti(7, true); this._gorevBasla(no); this.kaydet(); this.yay('oyunSonu', { son: this.ortak.son, metin: SON[this.ortak.son].metin.join(' ') }); }

  // ================= HER İKİ TARAF: GÖSTERİM =================
  adimHer(dt) { const o = this.oy[1 - this.ben]; if (o.hp) { const a = 1 - Math.exp(-14 * dt); for (let i = 0; i < 3; i++) o.p[i] += (o.hp[i] - o.p[i]) * a; } }

  // ================= KAYIT =================
  kaydet() { this._kaydetT = this.t; if (this.basGun > 1 && this.secenek.kayit?.s === KAYIT_SURUM && (this.secenek.kayit.no | 0) > this.ortak.g.no) return; this.yay('kaydet', { veri: this.kayitAl() }); }
  kayitAl() {
    const o = this.ortak, v = [...this.v.values()], f = this.firinD, dk = (id) => { const x = this.v.get(id); return [x.a, x.n || 0, x.bitti, x.p[1]]; };
    return {
      s: KAYIT_SURUM, tohum: o.tohum, gun: o.gun, enGun: Math.max(o.gun, this.secenek.kayit?.enGun | 0), no: o.g.no, son: o.son, oyuncu: this.oy.map((q) => y3(q.halat || this._devde(this.oy.indexOf(q)) ? [0, 0, 28] : q.p)),
      para: Math.round(this.para), al: o.al, hz: o.hz, ks: o.ks, mek: o.mektup, derin: o.derin, ist: Object.fromEntries(Object.entries(this.ist).map(([k, x]) => [k, y2(x)])), gb: Object.fromEntries(Object.entries(this.gb).map(([k, x]) => [k, y2(x)])), gk: this.gk, gt: Math.round(this.gunT), gg: [Math.round(this.gunKazanc), Math.round(this.gunHacim || 0)],
      sy: [...this.soylenen], nn: this.notNo, a: this.arazi.paketle(), gel: y2(this.gelir), kd: y2(Math.max(0, o.kdH - this.t)), isi: y2(this._isi || 0),
      sp: this.sepet.map((s) => [s.n, y2(s.d), s.m.m, s.m.p, s.m.e, s.m.b]), fr: [y2(f.n + this.huniB.n), y2(f.d + this.huniB.d)], fab: this.fab.paket(), vc: v.filter((x) => x.t === 'vinc').map((x) => [x.c, ...x.h]),
      kas: v.filter((x) => x.t === 'kasa').map((x) => [x.no, x.k, ...x.p, x.a, x.d]), by: v.filter((x) => x.t === 'buyuk').map((x) => [x.id, x.c, ...x.p, x.yaw, x.a, x.oy, x.ks]),
      hzn: v.filter((x) => x.t === 'hazine').map((x) => [x.no, ...x.p, x.a]), kst: v.filter((x) => x.t === 'kaset').map((x) => [x.no, ...x.p, x.a]), es: v.filter((x) => x.t === 'e').map((x) => [x.c, x.n, ...x.b, x.x || 0]),
      ik: [dk('jenerator'), dk('ambar'), dk('devkur'), dk('radyokasa')], kp: (({ a, adim, sira, hata, bitti }) => ({ a, adim, sira, hata, bitti }))(this.v.get('kaptan')), dev: (({ p, yaw, par, hazir }) => ({ p: this.devKonum().p.map(y2), yaw, par, hazir }))(this.v.get('dev')),
    };
  }
  _kayitAc(k) {
    for (const v of [...this.v.values()]) if (['kasa', 'buyuk', 'hazine', 'kaset'].includes(v.t)) this.sil(v.id);
    this.arazi.ac(k.a); this.para = +k.para || 0; Object.assign(this.ist, k.ist); this.gb = k.gb || {}; this.gk = k.gk || [0, 0]; this.gunT = k.gt || 0;[this.gunKazanc, this.gunHacim] = k.gg || [0, 0]; this.soylenen = new Set(k.sy); this.notNo = k.nn | 0; this.gelir = k.gel || 1; this._isi = k.isi || 0; this._gelirP = this.ist.kazanc; this._topP = this.ist.toplanan;
    this.degisOrtak({ para: Math.floor(this.para), al: (k.al || []).filter((i) => DUGUM[i]), gun: kis(k.gun | 0, 1, 7), hz: k.hz || [], ks: k.ks || [], mektup: k.mek | 0, son: k.son || '', derin: k.derin || 0, kdH: y2(k.kd || 0) }); this._stTazele();
    for (const [no, kt, x, y, z, a, d] of k.kas) this.ekle({ id: 'ks' + no, t: 'kasa', no, k: kt, p: [x, y, z], a, kim: -1, d });
    for (const [id, c, x, y, z, yaw, a, oy, ks] of k.by) this.ekle({ id, t: 'buyuk', c, p: [x, y, z], yaw, a, tut: [-1, -1], kalk: 0, ks, oy });
    for (const [no, x, y, z, a] of k.hzn) this.ekle({ id: 'hz' + no, t: 'hazine', no, p: [x, y, z], a }); for (const [no, x, y, z, a] of k.kst) this.ekle({ id: 'kt' + no, t: 'kaset', no, p: [x, y, z], a });
    for (const [c, n, x, y, z, p] of k.es) { const e = { t: 'e', c, n, a: [x, y, z], b: [x, y, z], s: 0, d: 0 }; if (p) e.x = 1; this.ekle(e); }
    ['jenerator', 'ambar', 'devkur', 'radyokasa'].forEach((id, i) => { const [a, n, bitti, y] = k.ik[i], v = this.v.get(id); this.degis(v, { a, n, bitti, p: [v.p[0], y, v.p[2]] }); });
    this.degis(this.v.get('kaptan'), k.kp); this.degis(this.v.get('dev'), k.dev);
    k.sp.forEach(([n, d, m, p, e, b], i) => { this.sepet[i] = { n, d, m: { m, p, e, b } }; this.degis(this.v.get('o' + i), { n, d: Math.round(d) }); });[this.firinD.n, this.firinD.d] = k.fr;
    this.fab.ac(k.fab); for (const [c, x, z] of k.vc) if (this.fab.m[c] === 'v') this.ekle({ id: 'vc' + c, t: 'vinc', c, h: [x, z], s: 0, d: this.st.vincSure, e: [x, 0, z], kt: 0, bos: 0, f: 0 }); this._fabYaz();
    // masadaki kasa okunurken kaydedildiyse yeniden okunsun
    const m = [...this.v.values()].find((v) => v.t === 'kasa' && v.d === 1); if (m) this.degis(this.v.get('okuyucu'), { kasa: m.id, s: 0, d: this.st.okuSure });
    this.oy.forEach((o, i) => { const p = k.oyuncu?.[i]; if (nokta(p)) o.p = [...p]; });
    const no = kis(k.no | 0, 0, HEDEFLER.length - 1), g = HEDEFLER[no]; this.degisOrtak({ g: { no, id: g.id, n: 0, m: 1, p: null } }); if (g.id === 'siparis') this._sipT = 0;
    const l = HEDEFLER.filter((h) => h.gun === g.gun); this.degisOrtak({ saat: y2(l.indexOf(g) / l.length) }); this.sonra(0.6, () => this.yay('gun', { gun: this.ortak.gun, devam: 1 }));
  }
}
export default MirasSim;
