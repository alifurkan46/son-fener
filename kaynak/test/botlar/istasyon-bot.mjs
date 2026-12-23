// Bot oyuncu: yalnız kendi sim'inde GÖRÜNEN bilgiyi kullanır ve GERÇEK girdi nesnesi üretir.
// "kanal": iki insanın sesli konuşması yerine geçer (şifre, çanak yönü).
import { gorus } from '../../src/oyunlar/istasyon/fizik.js';
import { DUSMAN, SILAH } from '../../src/oyunlar/istasyon/veri.js';
import { donustur } from '../../src/oyunlar/istasyon/fizik.js';
const IZIN = [1, 1, 1, 1], kis = (v, a, b) => Math.max(a, Math.min(b, v)), aci = (x) => Math.atan2(Math.sin(x), Math.cos(x));
const uz = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;

export class Bot {
  constructor(sim, kanal, { rol, secim = 'birak', hata = 2.4, tepki = 0.35, gunluk = false, gelistir = true, hacker = 0, kacma = 1, oku = 0, kosma = 1 } = {}) {
    Object.assign(this, { kanal, rol, secim, hata, tepki, gunlukTopla: gunluk, gelistir, hacker, kacma, oku, kosma });
    this.yaw = 0; this.pitch = 0; this.sapma = [0, 0]; this.sapT = 0; this.hedef = null; this.gorT = 0; this.takili = 0; this.sonP = [0, 0, 0]; this.dalgaYon = 1; this.tusT = 0; this.ist = { atis: 0, isabet: 0, zayif: 0, hasar: 0 }; this.bagla(sim);
  }
  bagla(sim) { // yeni sayfa açılınca yeni sim
    this.sim = sim; this.alan = null; this.alanH = null; this.ziplaT = 0;
    sim.dinle((ad, v) => { if (ad === 'bakisAyarla') { this.yaw = v.yaw; this.pitch = v.pitch; } else if (ad === 'ates') this.ist.atis++; else if (ad === 'isabet') { this.ist.isabet++; if (v.zayif) this.ist.zayif++; } else if (ad === 'hasarAldim') this.ist.hasar += v.miktar; else if (ad === 'bolumYuklendi') { this.alan = null; this.alanH = null; } });
  }
  get o() { return this.sim.oy[this.sim.ben]; }
  adimVeri() { return this.sim.harita.adimlar[this.sim.ortak.adim]; }
  // ---- yürüme ----
  git(g, p, { yakin = 0.9, kos = true, dt = 1 / 60 } = {}) {
    const s = this.sim, o = this.o, ag = s.agAl(); if (this.sicra) { this.sicra.t -= dt; this._yon(g, this.sicra.p, true); if (this.sicra.t < 0 || (o.yer && this.sicra.t < this.sicra.ilk - 0.4)) this.sicra = null; return false; }
    if (uz(o.p, p) < yakin && Math.abs(o.p[1] - p[1]) < 1.6) return true;
    const n = ag.dugum(p, 3), k = n + '|' + s._imza; if (this.alanH !== k) { this.alan = ag.alan(n, 500, IZIN); this.alanH = k; } const b = ag.dugum(o.p, 2); if (b < 0) { this._yon(g, p, kos); return false; }
    if (b === n) { this._yon(g, p, false); return uz(o.p, p) < yakin; }
    const q = ag.sonraki(b, this.alan, IZIN, 6); if (!q) { this._yon(g, p, kos); this.yolYok = (this.yolYok || 0) + dt; return false; } this.yolYok = 0;
    if (q.tip === 3) { const a = ag.dug[b]; this._yon(g, q.p, true); g.kos = true; this.bak(q.p, true); if (uz(o.p, a) < 0.7 && o.hizY > 4) { g.zipla = true; this.sicra = { p: q.p, t: 1.6, ilk: 1.6 }; } else if (o.hizY < 4 && !this.geri) this._yon(g, q.p, true); return false; }
    if (q.tip === 1) { this._yon(g, q.p, false); if (o.yer && uz(o.p, q.p) < 1.6) { g.zipla = !this.sonZip; } return false; }
    if (q.tip === 2) { const a = ag.dug[b]; this._yon(g, [q.p[0] * 1.8 - a[0] * 0.8, q.p[1], q.p[2] * 1.8 - a[2] * 0.8], false); return false; } // kenardan tam at kendini
    this._yon(g, q.p, kos);
    // takıldı mı
    if (uz(o.p, this.sonP) > 0.6) { this.sonP = [...o.p]; this.takili = 0; } else if ((this.takili += dt) > 1.2) { g.zipla = Math.floor(this.takili * 4) % 2 === 0; g.x = this.dalgaYon; if (this.takili > 2.4) { this.takili = 0; this.dalgaYon *= -1; } }
    return false;
  }
  gAlan(v) { const c = (this.gOn ||= new Map()), k = v.id + this.sim._imza; if (!c.has(k)) { const ag = this.sim.agAl(); c.set(k, ag.alan(ag.dugum(v.p, 2), 90, IZIN)); } return c.get(k); }
  _yon(g, p, kos) { const o = this.o, x = p[0] - o.p[0], z = p[2] - o.p[2], u = Math.hypot(x, z) || 1; this.yurY = Math.atan2(-x, -z); const s = Math.sin(this.yaw), c = Math.cos(this.yaw); g.ileri = (-x * s - z * c) / u; g.x = (x * c - z * s) / u; if (u < 0.5) { g.ileri *= u * 2; g.x *= u * 2; } g.kos = kos && u > 2 && (this.kosma === 1 || Math.sin(this.sim.t * 0.7 + this.sim.ben) < this.kosma * 2 - 1 || !!this.sicra); }
  bak(p, hemen) { const o = this.o, a = [o.p[0], o.p[1] + o.goz, o.p[2]], x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2]; this.iyaw = Math.atan2(-x, -z); this.ipitch = Math.atan2(y, Math.hypot(x, z)); if (hemen) this.hizli = true; }
  // ---- savaş ----
  dusmanlar(en = 60) { const s = this.sim, a = s.goz(), l = []; for (const [id, g] of s.gor) { const e = s.v.get(id); if (!e || e.t !== 'dusman' || e.can <= 0 || e.kub || e.d === 'diz') continue; const D = DUSMAN[e.tur], c = [g.p[0], g.p[1] + (D.ucar ? 0 : D.boy * 0.6), g.p[2]], m = Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]); if (m < en) l.push({ e, g, c, m, gor: gorus(a, c, s._tum) }); } return l; }
  nisanYeri(q) { const { e, g } = q, D = DUSMAN[e.tur]; if (e.tur === 'kale' || e.tur === 'dev') { const k = D.kure.filter((x) => e.acik?.includes(x.b)); if (k.length) { const a = this.sim.goz(); return k.map((x) => donustur(g.p, g.a, x.p)).sort((x, y) => Math.hypot(x[0] - a[0], x[2] - a[2]) - Math.hypot(y[0] - a[0], y[2] - a[2]))[0]; } return q.c; } if (e.tur === 'keskin' || e.tur === 'ucan' || e.tur === 'surunen') return donustur(g.p, g.a, [D.kure[0].p[0], (D.kure[0].p[1] * 2 + D.kure[1].p[1]) / 3, 0]); return q.c; }
  savas(g, dt, { don = null, yaricap = 14, dur = false } = {}) {
    const s = this.sim, o = this.o, l = this.dusmanlar().filter((q) => q.gor); if (!l.length) { this.hedef = null; return false; }
    const onem = (q) => q.m * (q.e.tur === 'keskin' ? 0.6 : q.e.tur === 'kale' ? 1.6 : q.e.tur === 'dev' ? (q.e.acik?.length ? 0.5 : 2) : 1) * (this.hedef === q.e.id ? 0.7 : 1); l.sort((x, y) => onem(x) - onem(y)); const h = l[0];
    if (this.hedef !== h.e.id) { this.hedef = h.e.id; this.gorT = 0; } this.gorT += dt; const e = h.e;
    if (this.gorT > this.tepki) { this.bak(this.nisanYeri(h)); this.nisanli = true; }
    const w = s.ortak.silahlar, ister = o.agir > 0 ? null : e.tur === 'keskin' && h.m > 10 && w.includes('keskin') ? 'keskin' : e.tur === 'kalkanli' && e.kal > 0 && w.includes('isin') ? 'isin' : h.m < 6 && w.includes('sacma') && !DUSMAN[e.tur].ucar && o.sarj.sacma > 0 ? 'sacma' : 'tufek';
    if (ister && ister !== o.silah && o.dol <= 0 && this.tusT <= 0) { g.silah = { tufek: 1, sacma: 2, isin: 3, keskin: 4 }[ister]; this.tusT = 0.5; }
    const fark = Math.hypot(aci(this.iyaw - this.yaw), this.ipitch - this.pitch), boy = Math.atan2(DUSMAN[e.tur].yaricap + 0.25, h.m) + 0.02; g.nisan = h.m > 9 && o.silah !== 'sacma';
    const zirhli = (e.tur === 'kale' || e.tur === 'dev') && !e.acik?.length; if (this.gorT > this.tepki && fark < boy && !(zirhli && o.silah === 'sacma') && !(e.tur === 'kale' && !e.acik?.length)) g.ates = SILAH[o.silah].otomatik ? true : Math.floor(s.t * 8) % 2 === 0;
    // hareket: yana kay, mesafeyi koru; kalkanlının arkasına dolan
    const c = Math.cos(this.yaw), q = Math.sin(this.yaw); let x = Math.sin(s.t * 1.1 + s.ben * 2) > 0 ? 1 : -1, z = 0; const iste = o.silah === 'sacma' ? 5 : e.tur === 'surunen' ? 8 : e.tur === 'kale' ? 11 : 12; if (h.m < iste - 2) z = -1; else if (h.m > iste + 6 && !dur) z = 0.8;
    if (e.tur === 'kalkanli' && e.kal > 0 && e.h !== s.ben) { this.git(g, donustur(h.g.p, h.g.a, [0, 0, 6]), { dt }); return true; }
    if (don && uz(o.p, don) > yaricap) { this.git(g, don, { dt, yakin: yaricap * 0.6 }); return true; }
    // kenardan düşme: gideceği yerde zemin yoksa ters yön
    const ag = s.agAl(), dn = [c * x - q * z, 0, -q * x - c * z], n = ag.dugum([o.p[0] + dn[0] * 1.6, o.p[1], o.p[2] + dn[2] * 1.6], 0); if (n < 0 || Math.abs(ag.dug[n][1] - o.p[1]) > 1) { if (!this.sim.v.get('as1_kuyu')?.git) { x = 0; z = 0; } }
    if (s.v.get('as1_kuyu')?.git) { const t = [0 - o.p[0], 0, 0.5 - o.p[2]]; if (Math.hypot(t[0], t[2]) > 3) { this._yon(g, [0, 0, 0.5], false); return true; } }
    g.x = x * 0.8; g.ileri = z; return true;
  }
  kac(g) { // yalnız insanın da yetişebileceği tehlikelerden
    const s = this.sim, o = this.o; for (const h of s.tehlike) {
      if (h.gt < 0.3) continue; if (this.kacma < 1) { h._k ??= Math.random() < this.kacma; if (!h._k || h.gt < this.tepki * 0.7) continue; } const x = o.p[0] - (h.p?.[0] || 0), z = o.p[2] - (h.p?.[2] || 0), u = Math.hypot(x, z) || 0.01, c = Math.cos(this.yaw), q = Math.sin(this.yaw), kos = (dx, dz) => { g.x = dx * c - dz * q; g.ileri = -dx * q - dz * c; };
      if (h.tur === 'alan' && u < h.r + 0.6 && Math.abs(h.p[1] - o.p[1]) < 2) { if (h.yerde) { if (h.sn - h.gt < 0.35 && h.sn - h.gt > 0) g.zipla = true; } else { const ag = s.agAl(); let d = [x / u, z / u]; const n = ag.dugum([o.p[0] + d[0] * 1.8, o.p[1], o.p[2] + d[1] * 1.8], 0); if (n < 0) d = [-d[1], d[0]]; kos(...d); } return true; }
      if (h.tur === 'tarama' && h.gt > h.sn - 0.3) { const a = h.aci ?? h.a0, f = aci(Math.atan2(-x, -z) - a) * Math.sign(h.don), t = f / (Math.abs(h.don) / h.sure); if (t > -0.1 && t < 0.38) { g.zipla = true; return true; } }
      if (h.tur === 'mermi' && h.delme) { const d = [h.v[0] / h.hz, h.v[2] / h.hz], y = x * d[1] - z * d[0]; if (Math.abs(y) < 3.2) { kos(d[1] * (y >= 0 ? 1 : -1), -d[0] * (y >= 0 ? 1 : -1)); if (s.rol() === 'aras') g.y2 = true; return true; } }
      if (h.tur === 'cizgi' && h.kim) { const d = [h.q[0] - h.p[0], h.q[2] - h.p[2]], m = Math.hypot(...d) || 1, y = (x * d[1] - z * d[0]) / m; if (Math.abs(y) < 0.9) { kos((d[1] / m) * (y >= 0 ? 1 : -1), (-d[0] / m) * (y >= 0 ? 1 : -1)); return true; } }
    } return false;
  }
  yetenekler(g, l) {
    const s = this.sim, o = this.o, hz = (n) => o.bek[n] <= s.t, e = s.ov(), es = s.ov(1 - s.ben); if (this.yT > 0) return; const gorulen = l.filter((q) => q.gor), agirVar = gorulen.some((q) => (q.e.tur === 'dev' || q.e.tur === 'kale') && q.e.acik?.length);
    const bas = (n) => { g['y' + (n + 1)] = true; this.yT = 0.6; };
    if (s.rol() === 'deniz') { if (hz(2) && ((es.yer && uz(o.p, s.oy[1 - s.ben].gp) < 9) || e.can < 45)) bas(2); else if (hz(0) && (gorulen.length >= 3 || agirVar)) bas(0); else if (hz(1) && e.zir < 10 && gorulen.length >= 2) bas(1); }
    else if (hz(2) && (agirVar || gorulen.length >= 4)) bas(2); else if (hz(0) && gorulen.length >= 2 && gorulen[0].m < 16 && gorulen[0].m > 4) bas(0);
  }
  dokun(g, v, dt, { bas = false, yakin = 1.3 } = {}) { // git, bak, E
    const yer = v.p; const vardi = this.git(g, [yer[0], yer[1] - (yer[1] > 0.8 && v.t === 'et' && v.tur !== 'terminal' && v.tur !== 'gunluk' ? 1.1 : 0), yer[2]], { dt, yakin }); const y = this.sim.yakin, o = this.o;
    if (uz(o.p, yer) < 3) this.bak([yer[0], yer[1] + 0.4, yer[2]], true);
    if ((y && y.id === v.id) || o.et === v.id) { g.x = g.ileri = 0; g.kos = false; g.etkiles = bas ? true : Math.floor(this.sim.t * 5) % 2 === 0; return true; } return vardi && false;
  }
  // ---- karar ----
  dusun(dt) {
    const s = this.sim, o = this.o, g = { x: 0, ileri: 0, rol: this.rol }; this.tusT -= dt; this.yT = (this.yT || 0) - dt; this.iyaw = this.yaw; this.ipitch = 0; this.hizli = false; this.nisanli = false; const A = s.ortak.asama;
    if (A === 'oyun' && s.ov() && s.v.has('o0')) { this.karar(g, dt); }
    else if (A === 'ara') { if (this.gelistir) this.al(g); g.hazir = Math.floor(s.t) % 2 === 0 && s.ortak.araT < 14; }
    // bakışı insan hızında çevir + titreyen el
    if (!this.nisanli && this.yurY !== undefined && !this.hizli && (g.x || g.ileri)) { this.iyaw = this.yurY; } this.yurY = undefined;
    this.sapT -= dt; if (this.sapT <= 0) { this.sapT = 0.18 + Math.random() * 0.2; this.sapma = [gauss() * this.hata * 0.01745, gauss() * this.hata * 0.01745 * 0.7]; }
    const f = aci(this.iyaw - this.yaw), h = (this.nisanli ? 5.5 : 8) * dt; this.yaw += kis(f * 0.25, -h, h); this.pitch += kis((this.ipitch - this.pitch) * 0.25, -h, h);
    g.yaw = this.yaw + (this.nisanli ? this.sapma[0] : 0) - o.tep[1] * 0.6; g.pitch = this.pitch + (this.nisanli ? this.sapma[1] : 0) - o.tep[0] * 0.6; this.sonZip = g.zipla; return g;
  }
  al(g) { const l = ['tufekHasar', 'zirh', 'sarjor', 'yetenek', 'sacmaHasar', 'denge', 'doldurma', 'sogutma', 'keskinHasar', 'ozel']; if (this.tusT > 0) return; this.tusT = 0.5; this.ali = ((this.ali || 0) + 1) % l.length; g.al = l[this.ali]; }
  karar(g, dt) {
    if (this.pasif && this.pasif()) return;
    const s = this.sim, o = this.o, a = this.adimVeri(); if (!a) return; const ben = s.ben, es = 1 - ben, ov = s.ov(), ev = s.ov(es), l = this.dusmanlar(), yakinD = l.filter((q) => q.gor && q.m < 26), O = s.ortak;
    if (ov.yer) { if (l.some((q) => q.gor)) this.savas(g, dt, { dur: true }); g.x = g.ileri = 0; return; }
    if (this.oku && this.okuA !== O.adim + s.bolum) { this.okuA = O.adim + s.bolum; this.okuT = this.oku * (0.5 + Math.random()); } if (this.okuT > 0 && !yakinD.length) { this.okuT -= dt; if (!o.bag && !o.et && !s.tasiyor()) return; }
    if (this.kacma === 1 || Math.random() < 0.02) this.yetenekler(g, l);
    const et = (id) => s.etAl(id);
    if (!this.umursamaz && ev.yer && uz(o.p, s.oy[es].gp) < 60 && (!o.bag || true)) { const p = s.oy[es].gp; if (o.bag) { g.ileri = -1; return; } if (uz(o.p, p) < 2 || !yakinD.some((q) => q.m < 5)) { if (uz(o.p, p) > 1.6) { this.git(g, p, { dt, yakin: 1.4 }); if (yakinD.length) this.savasNisan(g, dt); } else this.bak([p[0], p[1] + 0.3, p[2]], true); g.etkiles = s.yakin?.tur === 'oyuncu' || !!o.et; return; } }
    const T = { ...this }; const savasli = (opt) => { const v = this.savas(g, dt, opt); this.kac(g); return v; };
    // sakin anda kayıt topla
    if (this.gunlukTopla && !yakinD.length && !o.bag && !s.tasiyor() && !['asansor', 'patron', 'hack', 'sifre'].includes(a.tur) && !(a.tur === 'dalga' && O.dalga)) {
      for (const v of s.v.values()) if (v.t === 'et' && v.tur === 'gunluk' && !(this.atlaG ||= new Set()).has(v.id)) { const ag = s.agAl(), f = this.gAlan(v), b = ag.dugum(o.p, 2); this.gT = (this.gH === v.id ? this.gT : 0) + dt; this.gH = v.id; if (b >= 0 && f[b] < 60 && this.gT < 25 && !(O.statik && a.tur === 'kule')) { this.dokun(g, v, dt); return; } if (this.gT >= 25) this.atlaG.add(v.id); }
    }
    if (this.gelistir && s.yakin?.tur !== undefined && [...s.v.values()].some((v) => v.t === 'et' && v.tur === 'tezgah' && uz(v.p, o.p) < 5)) this.al(g);
    switch (a.tur) {
      case 'var': { if (yakinD.length && yakinD[0].m < 18) { savasli(); return; } const k = a.bolgeler ? a.bolgeler[ben] : a.bolge; this.git(g, [(k[0] + k[3]) / 2 + (ben ? 1.2 : -1.2), a.id === 'atla' ? 0 : Math.max(k[1], a.id === 'bin' ? 0 : k[1]), (a.id === 'atla' ? 31 : (k[2] + k[5]) / 2)], { dt, yakin: 0.8 }); return; }
      case 'bekle': if (s.t % 6 < 0.1) g.etkiles = true; g.atla = this.atlar && Math.floor(s.t) % 2 === 0; return;
      case 'dalga': { if (l.some((q) => q.gor)) { savasli(); return; } const k = a.tetik; if (k && !O.dalga) { this.git(g, [(k[0] + k[3]) / 2, k[1], k[5] - 3], { dt, yakin: 1.5 }); return; } if (l.length) { const q = l.sort((x, y) => x.m - y.m)[0]; this.git(g, q.g.p, { dt, yakin: 3 }); } return; }
      case 'patron': { const q = l.find((x) => x.e.tur === 'kale'); if (!q) return; const e = q.e, P = q.g; if (this.kac(g)) { if (e.acik?.length) this.savasNisan(g, dt); return; } if (a.evre === 3) { if (e.h !== ben) { const arka = donustur(P.p, P.a, [ben ? 2 : -2, 0, 9]); savasli({ dur: true }); const z = g.ates, n = g.nisan; const gg = {}; this.git(gg, [kis(arka[0], -20, 20), 0, kis(arka[2], -32, 14)], { dt, yakin: 2, kos: false }); g.x = gg.x || 0; g.ileri = gg.ileri || 0; g.zipla = gg.zipla; g.ates = z; g.nisan = n; return; } const c = [[-16, 0, 8], [16, 0, 8], [16, 0, -28], [-16, 0, -28]]; this.ko = this.ko ?? 0; if (uz(o.p, c[this.ko]) < 2.5) this.ko = (this.ko + 1) % 4; savasli(); const gg = {}; this.git(gg, c[this.ko], { dt, yakin: 1, kos: false }); g.x = gg.x || 0; g.ileri = gg.ileri || 0; return; } savasli(); return; }
      case 'asansor': if (!savasli({ dur: true })) { this.git; this._yon(g, [ben ? 1.5 : -1.5, 0, 0.5], false); } return;
      case 'ikili': { if (yakinD.some((q) => q.m < 14 && q.e.tur !== 'kale') || (a.sizinti && yakinD.some((q) => q.m < 24 && q.e.tur !== 'kale') && !o.et)) { savasli(); return; } this.kac(g); this.dokun(g, et(a.iki[ben]), dt, { bas: true }); return; }
      case 'al': if (!et(a.et).alan[ben]) this.dokun(g, et(a.et), dt); return;
      case 'oku': { const k = a.etl.map(et).filter((v) => !v.bitti); if (k.length) this.dokun(g, k[ben % k.length], dt); else this.git(g, et(a.etl[0]).p, { dt, yakin: 4 }); return; }
      case 'hack': { const v = et(a.term); if (this.hacker === ben) { if (o.bag) { if (ov.can < 40 && yakinD.some((q) => q.m < 8)) { g.ileri = -1; return; } const h = o.hk; if (h && h.kilit <= 0 && Math.abs(aci((h.faz - h.hedef) * 6.283)) < 0.35 && Math.random() < (this.kacma < 1 ? 0.12 : 0.5)) g.etkiles = !this._e; this._e = g.etkiles; return; } if (yakinD.some((q) => q.m < 9)) { savasli(); return; } this.dokun(g, v, dt); return; } if (!savasli({ don: v.p, yaricap: 13 })) this.git(g, [v.p[0] + 3, v.p[1], v.p[2] + (a.id === 'hava' ? 3 : 4)], { dt, yakin: 2.5 }); return; }
      case 'sifre': { const pan = a.panolar.map(et), bu = pan.sort((x, y) => uz(x.p, o.p) - uz(y.p, o.p))[0], ob = pan[1], ek = s.harita.ekranlar.find((x) => x.id === ob.ekran); // odamdaki ekran öbür panonun şifresini gösterir
        if (!ob.bitti && !this.kanal[ob.ad]) { this.git(g, [ek.p[0] - Math.sign(ek.p[0]) * 2, 0, ek.p[2]], { dt, yakin: 1.5 }); this.bak(ek.p); if (uz(o.p, ek.p) < 5) { this.okT = (this.okT || 0) + dt; if (this.okT > 3) { this.kanal[ob.ad] = [...ob.kod]; this.okT = 0; } } return; }
        if (!bu.bitti && this.kanal[bu.ad]) this.tusla(g, bu, this.kanal[bu.ad], dt); return; }
      case 'tasi': { const el = s.tasiyor(); if (el) { const y = a.yuvalar.map(et).filter((v) => !v.dolu); y.sort((p, q) => uz(p.p, o.p) - uz(q.p, o.p)); this.kac(g); this.dokun(g, y[0], dt, { yakin: 1 }); return; } if (yakinD.some((q) => q.m < 20)) { savasli(); return; } const p = [...s.v.values()].filter((v) => v.t === 'pil' && v.tas === null && !v.yuva); if (p.length) { p.sort((x, y) => uz(x.p, o.p) - uz(y.p, o.p)); if (p.length > 1 || uz(p[0].p, o.p) < uz(p[0].p, s.oy[es].gp)) { this.dokun(g, p[0], dt, { yakin: 1 }); return; } } this.git(g, s.oy[es].gp, { dt, yakin: 4 }); return; }
      case 'kol': { if (yakinD.length) { savasli(); return; } this.dokun(g, et(ben ? a.b : a.a), dt, { bas: true }); return; }
      case 'kule': this.kule(g, a, dt, yakinD, savasli); return;
      case 'secim': { const v = et(a.koltuklar[ben]); if (O.secildi[ben]) return; if (o.bag) { this.bekT = (this.bekT || 0) + dt; if (this.bekT > 4) g.secim = this.secim; return; } this.dokun(g, v, dt); return; }
    }
  }
  savasNisan(g, dt) { const gg = {}; this.savas(gg, dt); g.ates = gg.ates; g.nisan = gg.nisan; if (gg.silah) g.silah = gg.silah; }
  tusla(g, v, kod, dt) { const o = this.o; if (o.bag !== v.id) { this.dokun(g, v, dt); this.tusT = 0.6; return; } const n = (v.gir || []).length; if (this.tusT <= 0 && n < kod.length) { g.sifre = kod[n]; this.tusT = 0.7; } }
  kule(g, a, dt, yakinD, savasli) {
    const s = this.sim, o = this.o, ben = s.ben, es = 1 - ben, v = s.etAl(a.kule), k = s.etAl(a.konsol), op = a.yol === 0 ? 0 : 1, yol = s.harita.yollar[a.yol], K = this.kanal;
    if (ben === op) { // radarcı
      if (o.bag !== k.id) { if (yakinD.some((q) => q.m < 10)) { savasli(); return; } this.dokun(g, k, dt); return; }
      if (s.ov().can < 45 && yakinD.some((q) => q.m < 9)) { g.ileri = -1; return; }
      K['hedef' + a.yol] = v.hedef; // eşine söyler
      if (K['kod' + a.yol] && !v.sifreTamam) { const n = (v.gir || []).length; if (this.tusT <= 0 && n < 3) { g.sifre = K['kod' + a.yol][n]; this.tusT = 0.8; } }
      const p = s.oy[es].gp, tam = [...yol, [v.p[0], 0], [v.p[0], v.p[2]]].map((q, i) => (i < yol.length ? q : i === yol.length ? [v.p[0], yol[yol.length - 1][1]] : [v.p[0], v.p[2] - 1.2])); this.yi = this.yiA === a.yol ? this.yi : (this.yiA = a.yol, 0); while (this.yi < tam.length - 1 && Math.hypot(p[0] - tam[this.yi][0], p[2] - tam[this.yi][1]) < 2.2) this.yi++;
      const is = [...s.v.values()].find((e) => e.t === 'isaret'), t = tam[this.yi]; this.isT = (this.isT || 0) - dt; if (this.isT <= 0 && (!is || Math.hypot(is.p[0] - t[0], is.p[2] - t[1]) > 0.5)) { g.haritaIsaret = [t[0], t[1]]; this.isT = 0.8; }
      const du = [...s.gor].filter(([id]) => s.v.get(id)?.t === 'dusman').map(([, q]) => q.p).filter((q) => uz(q, p) < 14); if (du.length && (k.isT || 0) < s.t && this.isT < 0.5) { g.haritaVur = [du[0][0], du[0][2]]; this.isT = 0.6; } return;
    }
    // yürüyen: yalnız ışık işaretini izler
    if (o.bag === v.id) { K['kod' + a.yol] = [...v.kod]; if (K['hedef' + a.yol] !== undefined && v.aci !== K['hedef' + a.yol] && this.tusT <= 0) { g.etkiles = true; this.tusT = 0.45; } return; }
    if (yakinD.some((q) => q.m < 16)) { this.savasNisan(g, dt); if (yakinD[0].m < 9) { this.kac(g); return; } }
    if (Math.hypot(o.p[0] - v.p[0], o.p[2] - v.p[2]) < 3.4) { this.dokun(g, v, dt); return; }
    const is = [...s.v.values()].find((e) => e.t === 'isaret'); if (is) { const u = uz(o.p, is.p); if (u > 0.8) { if (this.duzYol(is.p)) this._yon(g, is.p, false); else this.git(g, is.p, { dt, yakin: 0.8, kos: false }); if (uz(o.p, this.sonP) > 0.6) { this.sonP = [...o.p]; this.takili = 0; } else if ((this.takili += dt) > 1.5) { g.zipla = Math.floor(this.takili * 4) % 2 === 0; if (this.takili > 3) this.takili = 0; } } }
  }
  duzYol(p) { const s = this.sim, o = this.o; return gorus([o.p[0], o.p[1] + 0.6, o.p[2]], [p[0], o.p[1] + 0.6, p[2]], s._tum); }
}
