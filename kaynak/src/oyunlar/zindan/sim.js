// KARA ZİNDAN simülasyonu. DOM/THREE yok; Node'da test edilir.
// Bölüşüm: kendi karakterin (hareket, kaçınma, vurma anı, kendine değen darbe) kendi ekranında hesaplanır;
// can, düşman, oda, ganimet ve hikâye host'ta. Gösterilecek yumuşak konumlar: sim.gos (id -> {x,y,z,yon}).
import { AgSim, DT } from '../../cekirdek/agsim.js';
import { haritaUret, carp, goruyor, isin, dolu, bosYer } from './harita.js';
import { esyaSuz, SINIFLAR, KACINMA, TAMPON, OYUNCU_R, MERMILER, GUCLER, hesapla, yetenekBekleme, SEVIYE_EN, DUSMANLAR, ZORLUK } from './veri.js';
import { KUNYELER, kahramanAdi } from './hikaye.js';
import { dusmanMetotlari } from './dusman.js';
import { patronMetotlari } from './patron.js';

import { yuv, kis, aciFark, sayi, nokta } from './yardimci.js';
import { hostMetotlari } from './host.js';
export { yuv, kis, aciFark };
export const ETKILESIM_R = 2.3;
export const BOLUMLER = ['kat1', 'kat2', 'kat3', 'kat4'];

export class ZindanSim extends AgSim {
  // ================= kurulum =================
  kur() {
    this.kayit = this.secenek?.kayit && typeof this.secenek.kayit === 'object' ? this.secenek.kayit : {};
    const kat = Math.max(0, BOLUMLER.indexOf(this.secenek?.bolum));
    this.oy = [0, 1].map((i) => ({ p: [i * 3 - 1.5, 0, 6], yon: 0, vx: 0, vz: 0, e: 'bos', en: 0, et: 0, tut: 0, blok: 0, g: 0, ham: null }));
    this.gos = new Map(); this.mermiler = []; this.tehlikeler = []; this.atisNo = 0;
    this.yr = this._yerelSifir();
    this._haritaYukle(kat, this.tohum);
    if (!this.host) return;
    // --- host'a özel ---
    this.zihin = new Map(); this.no = 0; this.atislar = new Map(); this.tehKayit = new Map(); this.sonYet = [{}, {}]; this._hsr = [];
    this.akislar = [null, null]; this.sayaclar = {}; this.olduDiyalog = new Set();
    this.ist = { bas: 0, dusme: 0, yenilgi: 0, oldurme: [0, 0], hasar: [0, 0], birlesim: {}, dokunulan: 0, gizli: 0, sandik: 0 };
    const kk = this.kayit.kahraman;
    for (const i of [0, 1]) {
      const s = kk?.[i]; const k = { id: 'k' + i, t: 'kahraman', kim: i, sinif: null, can: 100, kalkan: 0, seviye: 1, guc: {}, esya: {}, bekleyen: 0, secenek: null, dusmus: false, kaldir: 0, gomulu: 0, iksir: 3, tasi: 0, ofke: 0, buzK: 0, alevB: 0, kor: true };
      if (kat > 0 && s && Object.hasOwn(SINIFLAR, s.sinif) && (s.kat | 0) >= kat) {
        Object.assign(k, { sinif: s.sinif, seviye: kis(s.seviye | 0, 1, SEVIYE_EN), guc: Object.fromEntries(Object.entries(s.guc || {}).filter(([a, n]) => Object.hasOwn(GUCLER, a) && n > 0).map(([a, n]) => [a, Math.min(n | 0, GUCLER[a].en)])), esya: esyaSuz(s.esya), bekleyen: kis(s.bekleyen | 0, 0, 9) });
        k.can = hesapla(k).canMax; k.iksir = hesapla(k).iksirEn;
      }
      this.ekle(k);
    }
    const sv = Math.max(this.kah(0).seviye, this.kah(1).seviye, [1, 4, 7, 9][kat]);
    this.basSeviye = sv;
    const zor = Object.hasOwn(ZORLUK, this.secenek?.zorluk) ? this.secenek.zorluk : Object.hasOwn(ZORLUK, this.kayit.zorluk) ? this.kayit.zorluk : 'normal';
    this.degisOrtak({ kat, faz: 'oyun', altin: kat ? kis(this.kayit.altin | 0, 60 * kat, 600) : 0, xp: 0, seviye: sv, zorluk: zor, dua: 0, kunye: [], kunyeEski: KUNYELER.map((q) => q.id).filter((x) => Array.isArray(this.kayit.kunye) && this.kayit.kunye.includes(x)), oda: 0, od: '', gorev: { id: 'sinif' }, ipucu: null, patron: null, dokunma: 0, oku: null });
    for (const k of [this.kah(0), this.kah(1)]) if (k.sinif && k.seviye < sv) { k.bekleyen += sv - k.seviye; k.seviye = sv; k.can = hesapla(k).canMax; }
    this._katKur(true);
  }
  _yerelSifir() { return { e: 'bos', et: 0, sure: 0, d: null, oran: 1, vurdu: true, kombo: 0, komboT: 0, tampon: null, bekle: { kac: 0, y1: 0, y2: 0, y3: 0, iksir: 0 }, enerji: 100, kirik: 0, dok: 0, ix: 0, iz: 0, on: {}, yavas: 0, vurulma: 0, tik: 0, atisSay: 0, kacT: -9, blokT: 0, tuzakT: 0, sek: 0, tutId: 0 }; }
  _haritaYukle(kat, tohum) {
    this.harita = haritaUret(kat, tohum); this.haritaKat = kat;
    this.gos.clear(); this.mermiler.length = 0; this.tehlikeler.length = 0;
    const g = this.harita.odalar[0].nokta.e || [[0, 4], [0, 4]];
    for (const i of [0, 1]) { const o = this.oy[i], q = g[i % g.length]; o.p = [q[0], 0, q[1]]; o.ham = null; o.vx = o.vz = 0; o.yon = Math.PI; }
    this.yr = this._yerelSifir(); this._dinT = -1;
  }
  kah(i) { return this.v.get('k' + i); }
  adlar() { return [0, 1].map((i) => kahramanAdi(this.kah(i)?.sinif, i)); }
  stat(i) { const k = this.kah(i); if (!k) return hesapla({ sinif: 'sovalye' }); const im = k.sinif + k.seviye + JSON.stringify(k.guc) + JSON.stringify(k.esya); const c = (this._st ||= [])[i]; if (c && c.im === im) return c.s; const s = hesapla(k); this._st[i] = { im, s }; return s; }
  zar(a = 1, b) { const r = this.rasgele(); return b === undefined ? r * a : a + r * (b - a); }

  // ================= ağ =================
  oyuncuPaket(o) { return [yuv(o.p[0]), yuv(o.p[2]), yuv(o.vx), yuv(o.vz), yuv(o.yon), o.e, o.en, yuv(o.et), o.tut, o.blok, yuv(o.g)]; }
  oyuncuAc(o, a) {
    if (!Array.isArray(a) || a.length < 11) return;
    const [x, z, vx, vz, yon, e, en, et, tut, blok, g] = a;
    if (![x, z, vx, vz, yon, en, et, g].every(Number.isFinite)) return;
    o.ham = [x, z]; o.hamT = this.t; o.vx = kis(vx, -30, 30); o.vz = kis(vz, -30, 30); o.yonH = yon; o.e = String(e).slice(0, 6); o.en = en; o.et = et; o.tut = typeof tut === 'string' ? tut.slice(0, 12) : 0; o.blok = blok ? 1 : 0; o.g = kis(g, 0, 1);
    if (Math.hypot(o.p[0] - x, o.p[2] - z) > 7) { o.p[0] = x; o.p[2] = z; }
  }
  ekDurum() { return { k: this.oy.map((o) => [yuv(o.ham?.[0] ?? o.p[0]), yuv(o.ham?.[1] ?? o.p[2])]), th: this.tehlikeler.filter((x) => x.tv + x.kal > this.t), m: this.mermiler.filter((m) => m.kim < 0), harita: [this.haritaKat, this.haritaTohum ?? this.tohum] }; }
  ekYukle(ek) {
    if (!ek) return;
    if (ek.harita && ek.harita[0] !== this.haritaKat) this._haritaYukle(ek.harita[0], ek.harita[1]);
    const b = ek.k?.[this.ben], o = this.oy[this.ben];
    if (b && Math.hypot(b[0] - o.p[0], b[1] - o.p[2]) > 5) { o.p[0] = b[0]; o.p[2] = b[1]; }
    this.tehlikeler = (ek.th || []).map((x) => ({ ...x, bak: 0 })); this.mermiler = (ek.m || []).map((x) => ({ ...x }));
    this.yr.dok = 2; this.yr.e = 'bos'; this.yr.d = null; o.e = 'bos'; this.gos.clear();
  }
  _duyur(ad, v) { // olayların sim içi etkisi (iki tarafta da), sonra dinleyenlere
    if (ad === 'tehlike') this.tehlikeler.push({ ...v, bak: 0 });
    else if (ad === 'tehlikeIptal') this.tehlikeler = this.tehlikeler.filter((x) => x.kim !== v.kim || this.t >= x.tv);
    else if (ad === 'dmermi') this.mermiler.push({ ...v, x: v.p[0], z: v.p[1], kalan: v.menzil, kim: -1 });
    else if (ad === 'mermiBitti') this.mermiler = this.mermiler.filter((m) => m.no !== v.no || m.kim >= 0);
    else if (ad === 'oyuncuMermi') { if (v.kim !== this.ben) this._mermiEkle(v, false); }
    else if (ad === 'isinla') { if (v.kim === this.ben) { const o = this.oy[this.ben]; o.p = [v.p[0], 0, v.p[1]]; o.vx = o.vz = 0; const b = this.yr.bekle; this.yr = this._yerelSifir(); this.yr.bekle = b; this.yr.dok = 1.6; o.e = 'bos'; } }
    else if (ad === 'katBasladi') { if (this.haritaKat !== v.kat) this._haritaYukle(v.kat, v.tohum); }
    else if (ad === 'temizle') { this.tehlikeler.length = 0; this.mermiler = this.mermiler.filter((m) => m.kim >= 0); }
    super._duyur(ad, v);
  }

  // ================= ortak yardımcılar =================
  dinamik() { // kapalı kapılar + kırılmamış fıçılar
    if (this._dinT === this.t) return this._din;
    this._dinT = this.t; const l = (this._din = []); this._kapKap = [];
    for (const v of this.v.values()) {
      if (v.t === 'kapi' && !v.acik) { const k = this.harita.kapilar[v.i]?.k; if (k) { l.push(k); this._kapKap.push(k); } }
      else if (v.t === 'kirilir') l.push([v.p[0] - 0.55, v.p[2] - 0.55, v.p[0] + 0.55, v.p[2] + 0.55, 1]);
      else if (v.t === 'duzenek' && v.kati) l.push([v.p[0] - v.kati, v.p[2] - v.kati, v.p[0] + v.kati, v.p[2] + v.kati, 1]);
      else if (v.t === 'kaide' || v.t === 'bohcaci' || v.t === 'kamp') l.push([v.p[0] - 0.55, v.p[2] - 0.55, v.p[0] + 0.55, v.p[2] + 0.55, 1]);
    }
    return l;
  }
  vurulur(e) { return e.t === 'dusman' && e.s !== 'olu' && e.s !== 'gomuk' && e.s !== 'baygin' && e.s !== 'huzur'; }
  konum(id) { const g = this.gos.get(id); if (g) return g; const v = this.v.get(id); return v ? { x: v.p[0], z: v.p[2], yon: v.yon || 0 } : null; }
  enYakin(x, z, menzil, kosul) { let en = menzil, s = null; for (const e of this.v.values()) { if (!this.vurulur(e) || (kosul && !kosul(e))) continue; const g = this.konum(e.id), m = Math.hypot(g.x - x, g.z - z) - (DUSMANLAR[e.tur].r || 0.5); if (m < en) { en = m; s = e; } } return s; }
  hedefler(x, z, yon, menzil, aci) { // yakın dövüş hedefleri: düşman, fıçı, çatlak duvar
    const l = [];
    for (const e of this.v.values()) {
      let r, ex, ez;
      if (e.t === 'dusman') { if (!this.vurulur(e)) continue; const g = this.konum(e.id); ex = g.x; ez = g.z; r = DUSMANLAR[e.tur].r; }
      else if (e.t === 'kirilir') { ex = e.p[0]; ez = e.p[2]; r = 0.6; } else if (e.t === 'kapi' && e.tur === 'catlak' && !e.acik) { ex = e.p[0]; ez = e.p[2]; r = 1.6; } else continue;
      const dx = ex - x, dz = ez - z, m = Math.hypot(dx, dz); if (m > menzil + r) continue;
      if (aci < 6.2 && m > r + 0.3 && Math.abs(aciFark(Math.atan2(dx, dz), yon)) > aci / 2 + Math.asin(Math.min(1, r / m)) * 0.8) continue;
      l.push(e.id);
    }
    return l.slice(0, 24);
  }
  sekilde(h, x, z, pay = 0.28) {
    const dx = x - h.p[0], dz = z - h.p[1], m = Math.hypot(dx, dz);
    if (h.tip === 'daire') return m < h.r + pay;
    if (h.tip === 'halka') return m > h.ic - pay && m < h.r + pay;
    if (h.tip === 'koni') return m < h.r + pay && (m < 0.7 || Math.abs(aciFark(Math.atan2(dx, dz), h.yon)) < h.aci / 2 + 0.08);
    if (h.tip === 'cizgi') { const s = Math.sin(h.yon), c = Math.cos(h.yon), u = dx * s + dz * c, w = dx * c - dz * s; return u > -pay && u < h.boy + pay && Math.abs(w) < h.en / 2 + pay; }
    return false;
  }
  bekle(ad) { return this.yr.bekle[ad] || 0; } // HUD: kalan bekleme sn
  bekleOran(ad) { const k = this.kah(this.ben); if (!k?.sinif) return 0; const t = ad === 'kac' ? this.stat(this.ben).kacinma : ad === 'iksir' ? 1.2 : yetenekBekleme(k, ad, this.stat(this.ben)); return t ? kis(this.bekle(ad) / t, 0, 1) : 0; }

  // ================= kendi oyuncun =================
  adimYerel(dt, gir) {
    gir ||= {}; const o = this.oy[this.ben], k = this.kah(this.ben), y = this.yr; if (!k || !this.bagli) return;
    const st = this.stat(this.ben), s = SINIFLAR[k.sinif], on = y.on, bas = (a) => { const v = !!gir[a], r = v && !on[a]; on[a] = v; return r; };
    const bAtes = bas('ates'), bKac = bas('kacin'), b1 = bas('y1'), b2 = bas('y2'), b3 = bas('y3'), bE = bas('etkiles'), bI = bas('iksir'), bAg = bas('agir'), bAt = bas('atla');
    for (const a in y.bekle) y.bekle[a] = Math.max(0, y.bekle[a] - dt);
    y.dok = Math.max(0, y.dok - dt); y.vurulma = Math.max(0, y.vurulma - dt); y.yavas = Math.max(0, y.yavas - dt); y.kirik = Math.max(0, y.kirik - dt); y.tuzakT = Math.max(0, y.tuzakT - dt); y.komboT = Math.max(0, y.komboT - dt);
    if (y.e !== 'ag') y.enerji = Math.min(100, y.enerji + dt * 24);
    if (y.tampon && (y.tampon.t -= dt) <= 0) y.tampon = null;
    if (sayi(gir.secim) >= 1 && sayi(gir.secim) <= 3) { if (!on.secim) this.istek('guclendir', { i: gir.secim - 1 }); on.secim = true; } else on.secim = false;
    if (bAt) this.istek('atla');
    let mx = kis(sayi(gir.x), -1, 1), mz = kis(sayi(gir.z), -1, 1); const mm = Math.hypot(mx, mz); if (mm > 1) { mx /= mm; mz /= mm; }
    const nis = nokta(gir.nisan), kilitli = this.ortak.faz !== 'oyun' && this.ortak.faz !== 'secim' && this.ortak.faz !== 'oku';

    // ---- düşmüş / gömülü ----
    if (k.dusmus || k.gomulu > this.t || kilitli) {
      if (y.e !== 'bos' && y.e !== 'dus' && y.e !== 'gom') { y.d = null; y.tampon = null; }
      const e = k.dusmus ? 'dus' : k.gomulu > this.t ? 'gom' : 'bos'; if (y.e !== e) this._eylem(e, null, 0); y.e = e;
      const h = k.dusmus ? 1.3 : 0; this._yuru(o, mx * h, mz * h, dt); if (mm > 0.1 && h) o.yon = Math.atan2(mx, mz); o.blok = 0; o.tut = 0; y.dok = Math.max(y.dok, 0.1); this._kendimeBak(dt, o, k); return;
    }
    if (y.e === 'dus' || y.e === 'gom') { this._eylem('bos', null, 0); y.dok = 1.6; }

    // ---- tuş belleği ----
    const tam = (a) => (y.tampon = { ad: a, t: TAMPON });
    if (s && !k.tasi) { if (bAtes) tam('k'); if (b1) tam('y1'); if (b2) tam('y2'); if (b3) tam('y3'); }
    if (bKac) tam('kac');
    if (bI && k.iksir > 0 && k.can < st.canMax && !y.bekle.iksir) { y.bekle.iksir = 1.2; this.istek('iksir'); this.yerelOlay('ictim', { kim: this.ben }); }

    // ---- eylem ilerlemesi ----
    let hx = mx, hz = mz, carpan = 1;
    if (y.e !== 'bos') {
      y.et += dt * y.oran; const d = y.d;
      if (y.e === 'kac') {
        const q = KACINMA.mesafe / KACINMA.sure * (y.et < KACINMA.sure * 0.75 ? 1.12 : 0.64); hx = y.kx * q; hz = y.kz * q; carpan = 0;
        if (y.et >= KACINMA.sure) { if (st.es.golge) this.istek('golge', { p: y.kp }); this._bitir(); }
      } else if (y.e === 'ag' && d.tip === 'tut') this._tut(dt, gir, o, k, st, d, nis);
      else if (y.e === 'ag') { // gerilim
        carpan = d.yavas; o.g = kis(o.g + (dt * st.seri) / (d.dolum * (k.sinif === 'barbar' ? 1 - st.r('b_gerilim') * 0.23 : 1)), 0, 1); this._don(o, this._nisan(o, nis, d.menzil), dt * 16);
        if (!gir.agir) { const g = o.g; this._eylem('agv', { ...d, m: d.m0 + (d.m - d.m0) * g, agir: d.agir && g > 0.9, g }, d.sure, st.seri); o.yon = this._nisan(o, nis, d.menzil); }
      } else {
        carpan = y.e === 'y1' && d.tip === 'don' ? d.yavas : d.tip === 'mermi' ? 0.55 : y.et < d.vur ? 0.25 : 0.55;
        if (d.tip === 'atla') { const u = kis(y.et / d.vur, 0, 1); if (u < 1) { o.p[0] = y.ax + (y.bx - y.ax) * u; o.p[2] = y.az + (y.bz - y.az) * u; y.dok = 0.12; } carpan = 0.15; hx = hz = 0; }
        if (d.tip === 'don') { y.tik -= dt; if (y.tik <= 0) { y.tik += d.tik / st.seri; this._isabet(o, st, y.e, d, 0, 7); } } else if (!y.vurdu && y.et >= d.vur) { y.vurdu = true; this._vurusAni(o, k, st, d, nis); }
        if (d.ileri && y.et < d.vur + 0.05) { // hamle: hedefe doğru süzül
          const h = d.ileri / (d.vur + 0.05), yk = this.enYakin(o.p[0], o.p[2], 1.1); if (!yk || y.e === 'y1') { hx = hx * carpan + (Math.sin(o.yon) * h) / st.hiz; hz = hz * carpan + (Math.cos(o.yon) * h) / st.hiz; carpan = 1; }
        }
        if (y.et >= y.sure) { if (y.e[0] === 'k' && y.e !== 'kac') y.komboT = 0.55; this._bitir(); }
      }
    }
    // ---- yeni eylem ----
    const bosta = y.e === 'bos', kesilir = bosta || (y.vurdu && y.d && y.d.tip !== 'atla' && y.d.tip !== 'don') || y.e === 'ag';
    const T = y.tampon?.ad;
    if (T === 'kac' && !y.bekle.kac && y.e !== 'kac' && !(y.d?.tip === 'atla' && !y.vurdu)) {
      let a = mm > 0.1 ? Math.atan2(mx, mz) : o.yon; y.kx = Math.sin(a); y.kz = Math.cos(a); y.kp = [yuv(o.p[0]), yuv(o.p[2])]; y.tampon = null; this._eylem('kac', { klip: 'Dodge_Forward' }, KACINMA.sure); y.dok = KACINMA.dokunulmaz; y.bekle.kac = st.kacinma; y.kacT = this.t; o.yon = a;
    } else if (s && !k.tasi && kesilir && (T === 'y1' || T === 'y2' || T === 'y3')) {
      if (y.bekle[T] > 0) { if (y.tampon.t < TAMPON - 0.05) { y.tampon = null; this.yerelOlay('dolmadi', { ad: T }); } } else {
        y.tampon = null; const d = { ...s[T] }; if (T === 'y1' && k.sinif === 'barbar') d.sure += st.r('b_kasirga') * 0.8; if (T === 'y1' && k.sinif === 'sovalye') { const r = 1 + st.r('s_darbe') * 0.4; d.menzil *= Math.sqrt(r); d.aci *= r; d.sersem += st.r('s_darbe') * 0.6; }
        y.bekle[T] = yetenekBekleme(k, T, st); o.yon = this._nisan(o, nis, d.menzil || d.uzak || 6); y.nis = nis; y.tik = 0; this._eylem(T, d, d.sure, 1);
        if (d.tip === 'atla') { const q = this._hedefNokta(o, nis, d.uzak); const u = Math.max(0, isin(this.harita, o.p[0], o.p[2], q[0], q[1], this.dinamik(), 0.4, true) - 0.03); y.ax = o.p[0]; y.az = o.p[2]; y.bx = o.p[0] + (q[0] - o.p[0]) * u; y.bz = o.p[2] + (q[1] - o.p[2]) * u; o.yon = Math.atan2(q[0] - o.p[0], q[1] - o.p[2]); }
      }
    } else if (s && !k.tasi && y.e !== 'ag' && gir.agir && (bosta || (y.vurdu && y.d?.tip !== 'don' && y.d?.tip !== 'atla')) && y.kirik <= 0 && (s.ag.tip !== 'tut' || y.enerji > (bAg ? 8 : 25))) {
      this._eylem('ag', s.ag, 1e9, 1); y.blokT = 0; y.tik = 0; o.g = 0;
    } else if (s && !k.tasi && (bosta || (y.vurdu && y.e[0] === 'k' && y.e !== 'kac' && y.et > y.sure * 0.8)) && (T === 'k' || (gir.ates && bosta))) {
      const n = y.e[0] === 'k' ? (y.kombo + 1) % s.kombo.length : y.komboT > 0 ? (y.kombo + 1) % s.kombo.length : 0; y.kombo = n; y.tampon = null; const d = s.kombo[n];
      o.yon = this._nisan(o, nis, d.menzil); this._eylem('k' + n, d, d.sure, st.seri);
    }
    // ---- hareket ----
    if (y.e === 'ag' && y.d?.tip === 'tut') carpan = y.d.yavas;
    const hiz = (y.e === 'kac' ? 1 : st.hiz * carpan * (y.yavas > 0 ? 0.6 : 1) * (k.tasi ? 0.85 : 1));
    if (y.e === 'bos' && mm > 0.1) this._don(o, Math.atan2(mx, mz), dt * 18);
    if (y.e === 'kac') { this._yuru(o, y.kx * Math.hypot(hx, hz), y.kz * Math.hypot(hx, hz), dt, true); } else this._yuru(o, hx * hiz, hz * hiz, dt);

    // ---- etkileşim ----
    const yk = this.yakinEtkilesim(this.ben); this.yakinE = yk;
    if (bE && yk && !yk.tut) this.istek('etkiles', { id: yk.id });
    o.tut = gir.etkiles && yk?.tut && (y.e === 'bos') ? yk.id : 0;
    if (this.ortak.faz === 'oku' && bE) this.istek('oku');
    // can küresi: üstünden geç, al
    for (const v of this.v.values()) if (v.t === 'kure' && !v._al && Math.hypot(v.p[0] - o.p[0], v.p[2] - o.p[2]) < 1.3 && k.can < st.canMax) { v._al = 1; this.istek('topla', { id: v.id }); }
    this._kendimeBak(dt, o, k);
  }
  _eylem(ad, d, sure, oran = 1) { const y = this.yr, o = this.oy[this.ben]; y.e = ad; y.et = 0; y.d = d; y.sure = sure; y.oran = oran; y.vurdu = false; o.e = ad; o.en = (o.en + 1) % 1000; o.et = this.t; if (ad !== 'ag') o.blok = 0; if (ad !== 'agv') o.g = 0; if (ad !== 'bos') this.yerelOlay('eylem', { kim: this.ben, ad, klip: d?.klip, sure: sure / oran }); }
  _bitir() { const y = this.yr, o = this.oy[this.ben]; y.e = 'bos'; y.d = null; y.vurdu = true; o.e = 'bos'; o.blok = 0; o.g = 0; }
  _don(o, a, hiz) { o.yon += aciFark(a, o.yon) * kis(hiz, 0, 1); }
  _yuru(o, vx, vz, dt, sert) {
    const y = this.yr, q = sert ? 1 : Math.min(1, dt * 20); o.vx += (vx - o.vx) * q; o.vz += (vz - o.vz) * q;
    const p = [o.p[0], o.p[2]], n = Math.max(1, Math.ceil((Math.hypot(o.vx + y.ix, o.vz + y.iz) * dt) / 0.2)), din = this.dinamik();
    for (let i = 0; i < n; i++) { p[0] += ((o.vx + y.ix) * dt) / n; p[1] += ((o.vz + y.iz) * dt) / n; carp(this.harita, p, OYUNCU_R, din); }
    if (!sert) for (const e of this.v.values()) if (this.vurulur(e) && e.s !== 'dogus') { const g = this.konum(e.id), r = DUSMANLAR[e.tur].r * 0.8 + 0.25, dx = p[0] - g.x, dz = p[1] - g.z, m = Math.hypot(dx, dz); if (m < r && m > 0.01) { p[0] += (dx / m) * (r - m) * 0.35; p[1] += (dz / m) * (r - m) * 0.35; } }
    if (!dolu(this.harita, p[0], p[1], din)) { o.p[0] = p[0]; o.p[2] = p[1]; } else if (dolu(this.harita, o.p[0], o.p[2], din)) { const q = bosYer(this.harita, o.p[0], o.p[2]); o.p[0] = q[0]; o.p[2] = q[1]; }
    const s = Math.exp(-dt * 9); y.ix *= s; y.iz *= s;
  }
  _nisan(o, nis, menzil) { // imleç yönü + hafif yardım; imleç yoksa en yakın düşman
    const x = o.p[0], z = o.p[2]; let a = o.yon;
    if (nis) { a = Math.atan2(nis[0] - x, nis[1] - z); let en = 0.42, s = a; for (const e of this.v.values()) { if (!this.vurulur(e)) continue; const g = this.konum(e.id), m = Math.hypot(g.x - x, g.z - z); if (m > menzil + 1.5) continue; const b = Math.atan2(g.x - x, g.z - z), f = Math.abs(aciFark(b, a)); if (f < en) { en = f; s = b; } } return s; }
    const e = this.enYakin(x, z, menzil + 2.5); if (e) { const g = this.konum(e.id); a = Math.atan2(g.x - x, g.z - z); } return a;
  }
  _hedefNokta(o, nis, uzak) {
    const x = o.p[0], z = o.p[2]; let q = nis; if (!q) { const e = this.enYakin(x, z, uzak + 1); const g = e && this.konum(e.id); q = g ? [g.x, g.z] : [x + Math.sin(o.yon) * Math.min(5, uzak), z + Math.cos(o.yon) * Math.min(5, uzak)]; }
    const m = Math.hypot(q[0] - x, q[1] - z); return m > uzak ? [x + ((q[0] - x) / m) * uzak, z + ((q[1] - z) / m) * uzak] : [q[0], q[1]];
  }
  _isabet(o, st, a, d, yon, aci) {
    const h = this.hedefler(o.p[0], o.p[2], yon, d.menzil, aci); const n = ++this.atisNo;
    this.istek('vur', { a, n, p: [yuv(o.p[0]), yuv(o.p[2])], yon: yuv(yon), h, g: d.g });
    this.yerelOlay('salladim', { kim: this.ben, a, yon, menzil: d.menzil, aci, isabet: h, agir: !!d.agir });
  }
  _vurusAni(o, k, st, d, nis) {
    const y = this.yr, a = y.e, P = [yuv(o.p[0]), yuv(o.p[2])];
    if (d.tip === 'koni' || (d.tip === 'gerilim' && !d.mermi) || d.tip === 'atla') this._isabet(o, st, a, d.tip === 'atla' ? { ...d, menzil: d.menzil * (1 + st.r('b_yer') * 0.25) } : d, o.yon, d.tip === 'atla' ? 7 : d.aci);
    else if (d.tip === 'cember') this._isabet(o, st, a, d, o.yon, 7);
    else if (d.mermi) {
      const n = ++this.atisNo; y.atisSay++; const yonler = [o.yon];
      if (a[0] === 'k' && k.sinif === 'avci' && st.r('a_uclu') && y.atisSay % 4 === 0) yonler.push(o.yon - 0.16, o.yon + 0.16);
      if (a[0] === 'k' && k.sinif === 'buyucu' && st.r('m_catal')) yonler.push(o.yon - 0.22, o.yon + 0.22);
      const v = { kim: this.ben, n, a, tur: d.mermi, p: [yuv(o.p[0] + Math.sin(o.yon) * 0.6), yuv(o.p[2] + Math.cos(o.yon) * 0.6)], yon: yonler.map(yuv), menzil: d.menzil, g: d.g };
      this.istek('at', v); this._mermiEkle(v, true, st);
    } else if (d.tip === 'alan') { const q = d.uzak ? this._hedefNokta(o, y.nis || nis, d.uzak) : P; this.istek('alan', { a, p: q.map(yuv) }); }
    else if (d.tip === 'ozel') this.istek('ozel', { a });
    else if (d.tip === 'isaret') { const q = this._hedefNokta(o, y.nis || nis, d.uzak); const e = this.enYakin(q[0], q[1], 5) || this.enYakin(o.p[0], o.p[2], d.uzak); if (e) this.istek('isaretle', { id: e.id }); else y.bekle.y3 = 0.5; }
  }
  _tut(dt, gir, o, k, st, d, nis) {
    const y = this.yr; y.blokT += dt; this._don(o, this._nisan(o, nis, 8), dt * 14);
    if (!gir.agir || y.enerji <= 0) { if (y.enerji <= 0) { y.kirik = 1.6; this.yerelOlay('tukendi', { tur: d.tur }); } this._bitir(); return; }
    if (d.tur === 'blok') { o.blok = 1; y.enerji = Math.max(0, y.enerji - dt * 3); return; }
    y.enerji = Math.max(0, y.enerji - dt * 26); y.tik -= dt;
    if (y.tik <= 0) {
      y.tik += d.tik; this._isabet(o, st, 'ag', d, o.yon, d.aci);
      const e = this.oy[1 - this.ben], dx = e.p[0] - o.p[0], dz = e.p[2] - o.p[2]; if (e.blok && Math.hypot(dx, dz) < d.menzil && Math.abs(aciFark(Math.atan2(dx, dz), o.yon)) < 0.6) this.istek('buzkalkan');
    }
  }
  // ---- mermiler (görüntü listesi; benim olanlar isabet arar) ----
  _mermiEkle(v, benim, st) { const M = MERMILER[v.tur]; if (!M || !Array.isArray(v.yon)) return; v.yon.slice(0, 4).forEach((yon, j) => this.mermiler.push({ no: v.kim * 1e6 + v.n * 4 + j, n: v.n, j, a: v.a, kim: v.kim, tur: v.tur, x: v.p[0], z: v.p[1], yon, hiz: M.hiz, r: M.r, kalan: v.menzil, benim, del: (M.delici || 0) + (benim && v.tur === 'ok' && st ? st.r('a_delici') : 0), vur: benim ? [] : null })); }
  _mermiAdim(dt) {
    const din = this.dinamik(), kal = [], ek = [];
    for (const m of this.mermiler) {
      const u = m.hiz * dt, sx = Math.sin(m.yon), sz = Math.cos(m.yon), n = Math.max(1, Math.ceil(u / 0.35)); let bitti = false;
      for (let i = 0; i < n && !bitti; i++) {
        m.x += (sx * u) / n; m.z += (sz * u) / n; m.kalan -= u / n;
        if (m.kalan <= 0) bitti = 'menzil'; else if (isin(this.harita, m.x, m.z, m.x + sx * 0.05, m.z + sz * 0.05, din, 0) < 1) bitti = 'duvar';
        if (m.benim && !(bitti === 'menzil')) bitti = this._mermiCarp(m, ek) || bitti;
        else if (m.kim < 0 && !bitti) bitti = this._dmermiCarp(m);
      }
      if (bitti && m.benim && MERMILER[m.tur].alan) this._mermiPatla(m);
      if (bitti) this.yerelOlay('mermiSon', { tur: m.tur, kim: m.kim, p: [m.x, 1, m.z], neden: bitti }); else kal.push(m);
    }
    this.mermiler = kal; for (const v of ek) { this.istek('at', v); this._mermiEkle(v, true); }
  }
  _mermiCarp(m, ek) {
    const es = this.oy[1 - this.ben], ed = Math.hypot(es.p[0] - m.x, es.p[2] - m.z);
    if (!m.es && ed < 1 && m.tur !== 'seken') {
      if (es.blok && (m.tur === 'ok' || m.tur === 'agirok')) { // seken ok: kalkandan üç hedefe
        const h = []; for (const e of this.v.values()) if (this.vurulur(e)) { const g = this.konum(e.id), q = Math.hypot(g.x - m.x, g.z - m.z); if (q < 13 && goruyor(this.harita, m.x, m.z, g.x, g.z)) h.push([q, Math.atan2(g.x - m.x, g.z - m.z)]); }
        h.sort((a, b) => a[0] - b[0]); const y = h.slice(0, 3).map((q) => yuv(q[1])); while (y.length < 3) y.push(yuv(es.yon + (y.length - 1) * 0.35));
        ek.push({ kim: this.ben, n: ++this.atisNo, a: 'seken', tur: 'seken', p: [yuv(m.x), yuv(m.z)], yon: y, menzil: 14, g: m.tur === 'agirok' ? 1 : 0 }); return 'sekti';
      }
      if (es.e === 'y1' && this.kah(1 - this.ben)?.sinif === 'barbar' && (m.tur === 'ates' || m.tur === 'alevtopu')) { this.istek('tutustur'); m.es = 1; }
    }
    for (const e of this.v.values()) {
      let r; if (e.t === 'dusman') { if (!this.vurulur(e)) continue; r = DUSMANLAR[e.tur].r; } else if (e.t === 'kirilir') r = 0.55; else if (e.t === 'kapi' && e.tur === 'catlak' && !e.acik) r = 1.5; else continue;
      if (m.vur.includes(e.id)) continue; const g = this.konum(e.id); if (Math.hypot(g.x - m.x, g.z - m.z) > r + m.r) continue;
      m.vur.push(e.id); if (MERMILER[m.tur].alan) return 'isabet';
      this.istek('mermiVur', { n: m.n, j: m.j, p: [yuv(m.x), yuv(m.z)], h: [e.id] }); this.yerelOlay('vurdum', { h: [e.id], tur: m.tur, p: [m.x, 1, m.z] });
      if (m.del-- <= 0) return 'isabet';
    }
    return false;
  }
  _mermiPatla(m) { const h = this.hedefler(m.x, m.z, 0, MERMILER[m.tur].alan, 7); for (const id of m.vur) if (!h.includes(id)) h.push(id); this.istek('mermiVur', { n: m.n, j: m.j, p: [yuv(m.x), yuv(m.z)], h, pat: 1 }); this.yerelOlay('vurdum', { h, tur: m.tur, p: [m.x, 1, m.z] }); }
  _dmermiCarp(m) { // düşman mermisi bana değdi mi
    const o = this.oy[this.ben], k = this.kah(this.ben), y = this.yr; if (!k || k.dusmus || Math.hypot(o.p[0] - m.x, o.p[2] - m.z) > m.r + 0.35) return false;
    if (y.dok > 0) { if (y.e === 'kac' && !m.sy) { m.sy = 1; this._siyrildi(); } return false; }
    const e = this._engel(o, m.x - Math.sin(m.yon), m.z - Math.cos(m.yon)); this.istek('isabet', { m: m.no, engel: e });
    if (e) { y.enerji -= 9; if (e === 2 || this.stat(this.ben).r('s_yansit')) this._yansit(m); } else this._sarsil(m.yon, 2, m.etki);
    return e ? 'kalkan' : 'oyuncu';
  }
  _yansit(m) { const v = { kim: this.ben, n: ++this.atisNo, a: 'seken', tur: 'seken', p: [yuv(m.x), yuv(m.z)], yon: [yuv(m.yon + Math.PI)], menzil: 14, g: 0 }; this._yansiyan = this._yansiyan || []; this._yansiyan.push(v); }
  _engel(o, x, z) { if (!o.blok) return 0; const a = Math.atan2(x - o.p[0], z - o.p[2]); if (Math.abs(aciFark(a, o.yon)) > 1.25) return 0; return this.yr.blokT < 0.24 ? 2 : 1; }
  _siyrildi() { const b = this.yr.bekle; for (const a of ['y1', 'y2', 'y3']) b[a] = Math.max(0, b[a] - 0.6); this.yerelOlay('siyrildim', { kim: this.ben }); }
  _sarsil(yon, itme, etki) {
    const y = this.yr; y.ix = Math.sin(yon) * itme * 1.6; y.iz = Math.cos(yon) * itme * 1.6; y.dok = 0.55; y.vurulma = 0.3; if (etki === 'buz') y.yavas = 1.6; if (etki === 'yag') y.yavas = 1;
    if (y.e !== 'bos' && y.e !== 'kac' && y.d?.tip !== 'don' && y.d?.tip !== 'atla' && itme >= 7) this._bitir(); this.yerelOlay('vuruldum', { yon, etki });
  }
  _kendimeBak(dt, o, k) { // bana değen tehlikeler
    const y = this.yr;
    if (this._yansiyan) { for (const v of this._yansiyan) { this.istek('at', v); this._mermiEkle(v, true); } this._yansiyan = null; }
    for (const h of this.tehlikeler) {
      if (h.gorsel || this.t < h.tv) continue;
      if (h.kal ? this.t > h.tv + h.kal : h.bak) continue;
      if (h.kal && this.t < h.bak) continue;
      const ic = this.sekilde(h, o.p[0], o.p[2]);
      if (h.kal) { if (!ic) continue; h.bak = this.t + (h.tik || 0.5); } else h.bak = 1;
      if (!ic || k.dusmus) continue;
      if (y.dok > 0) { if (y.e === 'kac' && !h.kal) this._siyrildi(); continue; }
      const src = this.konum(h.kim), sx = src ? src.x : h.p[0], sz = src ? src.z : h.p[1], e = h.kal || h.delici ? 0 : this._engel(o, sx, sz);
      this.istek('isabet', { h: h.no, engel: e });
      if (e) { y.enerji -= Math.min(45, h.hasar * 1.3) / (1 + this.stat(this.ben).r('s_dayan') * 0.5); const a = Math.atan2(o.p[0] - sx, o.p[2] - sz); y.ix = Math.sin(a) * 3; y.iz = Math.cos(a) * 3; y.dok = 0.2; } else this._sarsil(h.tip === 'daire' || h.tip === 'halka' ? Math.atan2(o.p[0] - h.p[0], o.p[2] - h.p[1]) : h.yon, h.kal ? 0 : h.itme || 0, h.etki);
    }
    for (const tz of this.harita.tuzaklar) if (!y.tuzakT && !y.dok && !k.dusmus && Math.abs(tz.p[0] - o.p[0]) < tz.yari && Math.abs(tz.p[2] - o.p[2]) < tz.yari && this.tuzakFaz(tz) === 2) { y.tuzakT = 1; this.istek('tuzak', { i: tz.i }); this._sarsil(o.yon + Math.PI, 3); }
  }
  tuzakFaz(tz) { const f = (this.t + tz.ofs) % tz.per; return f < 1.7 ? 0 : f < 2.4 ? 1 : 2; } // 0 inik, 1 titriyor (uyarı), 2 dışarıda

  // ================= etkileşim =================
  // Yakındaki en uygun şey: { id, tut, metin, oran }
  yakinEtkilesim(kim) {
    const o = this.oy[kim], k = this.kah(kim), x = o.ham && kim !== this.ben ? o.ham[0] : o.p[0], z = o.ham && kim !== this.ben ? o.ham[1] : o.p[2]; let en = 1e9, s = null;
    if (!k || k.dusmus || k.gomulu > this.t) return null;
    for (const v of this.v.values()) {
      const e = this._etkBilgi(v, kim, k); if (!e) continue;
      const q = v.t === 'kahraman' ? this.oy[v.kim].p : v.t === 'dusman' ? [this.konum(v.id).x, 0, this.konum(v.id).z] : v.p;
      const m = Math.hypot(q[0] - x, q[2] - z) - (e.pay || 0); if (m > ETKILESIM_R) continue;
      const o2 = m + (e.once || 0); if (o2 < en) { en = o2; s = { id: v.id, tut: !!e.tut, metin: e.metin, oran: v.dolu ?? v.kaldir ?? 0 }; }
    }
    return s;
  }
  _etkBilgi(v, kim, k) {
    switch (v.t) {
      case 'kahraman': if (v.kim === kim) return null; if (v.dusmus) return { tut: 1, metin: 'Eşini kaldır', once: -3 }; if (v.gomulu > this.t) return { tut: 1, metin: 'Topraktan çıkar', once: -3 }; return null;
      case 'kaide': return k.sinif === v.sinif ? null : { metin: `${SINIFLAR[v.sinif].ad} ol` };
      case 'zorluk': return kim === 0 ? { metin: `Zorluk: ${ZORLUK[this.ortak.zorluk].ad} (değiştir)`, once: 1 } : null;
      case 'kunye': return { metin: 'Künyeyi al', once: -1 };
      case 'yazit': return { metin: v.okundu ? 'Yeniden oku' : 'Oku', once: 1 };
      case 'ganimet': return v.kime === kim || v.kime < 0 ? { metin: 'Kuşan', once: 0.2 } : null;
      case 'sandik': return v.acik || v.kilit ? null : { metin: 'Sandığı aç' };
      case 'tezgah': return v.satildi ? null : { metin: `Satın al (${v.fiyat} altın)` };
      case 'yarim': return k.tasi ? null : { metin: 'Künyenin yarısını al', once: -1 };
      case 'duzenek': if (!v.acik || (v.sahip >= 0 && v.sahip !== kim)) return null; if (v.tur === 'levha') return null; return { tut: v.tur !== 'run', metin: { kol: 'Kolu çek', fener: 'Feneri yak', zincir: 'Zinciri sök', ocak: 'Ocağı besle', run: 'Taşa dokun', muhur: 'Mührü yenile', kapi: 'Kapıyı aç', kor: 'Ona adını ver' }[v.tur], pay: v.tur === 'ocak' ? 0.8 : 0.3 };
      case 'dusman': return v.tur === 'kral' && v.diz && k.tasi ? { tut: 1, metin: 'Künyeyi uzat', pay: 1.6, once: -2 } : null;
    }
    return null;
  }

  // ================= iki tarafta =================
  adimHer(dt) {
    if (this.ortak.kat !== undefined && this.ortak.kat !== this.haritaKat) this._haritaYukle(this.ortak.kat, this.tohum);
    if (!this.bagli) { for (const h of this.tehlikeler) { h.t0 += dt; h.tv += dt; } return; }
    const e = this.oy[1 - this.ben];
    if (e.ham) { const yas = Math.min(0.15, this.t - (e.hamT || 0)), hx = e.ham[0] + e.vx * yas, hz = e.ham[1] + e.vz * yas, q = 1 - Math.exp(-dt * 16); e.p[0] += (hx - e.p[0]) * q; e.p[2] += (hz - e.p[2]) * q; e.yon += aciFark(e.yonH, e.yon) * q; }
    for (const i of [0, 1]) { const o = this.oy[i]; o.p[1] = o.e === 'y2' && this.kah(i)?.sinif === 'barbar' ? Math.max(0, Math.sin(kis((this.t - o.et) / 0.55, 0, 1) * Math.PI)) * 2.4 : 0; }
    // düşman gösterimi
    for (const v of this.v.values()) {
      if (v.t !== 'dusman') continue; let g = this.gos.get(v.id); const z = this.host && this.zihin.get(v.id);
      if (!g) this.gos.set(v.id, (g = { x: v.p[0], y: v.p[1], z: v.p[2], yon: v.yon, ref: v.p, vx: 0, vz: 0, yas: 0 }));
      if (z) { g.x = z.x; g.y = z.y || 0; g.z = z.z; g.yon = z.yon; continue; }
      if (g.ref !== v.p) { const a = Math.max(0.08, g.yas); g.vx = kis((v.p[0] - g.ref[0]) / a, -25, 25); g.vz = kis((v.p[2] - g.ref[2]) / a, -25, 25); g.ref = v.p; g.yas = 0; } else g.yas += dt;
      const c = Math.min(g.yas, 0.12), hx = v.p[0] + g.vx * c, hz = v.p[2] + g.vz * c, q = Math.hypot(hx - g.x, hz - g.z) > 6 ? 1 : 1 - Math.exp(-dt * 15);
      if (g.yas > 0.25) g.vx = g.vz = 0; g.x += (hx - g.x) * q; g.z += (hz - g.z) * q; g.y += (v.p[1] - g.y) * q; g.yon += aciFark(v.yon, g.yon) * Math.min(1, dt * 14);
    }
    for (const id of this.gos.keys()) if (!this.v.has(id)) this.gos.delete(id);
    this._mermiAdim(dt);
    this.tehlikeler = this.tehlikeler.filter((h) => this.t < h.tv + (h.kal || 0) + 0.4);
  }
}
// Host tarafı (oda akışı, düşman, patron) ayrı dosyalarda
for (const m of [hostMetotlari, dusmanMetotlari, patronMetotlari]) for (const k of Object.keys(m)) ZindanSim.prototype[k] = m[k];
export const Sim = ZindanSim;
export { DT };
export default ZindanSim;
