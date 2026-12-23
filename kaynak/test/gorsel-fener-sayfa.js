// Fener görünüm sınaması (tek sayfa): iki sim + iki bot tarayıcıda, görünüm seçilen oyuncuya takılı. Gerçek girdi yolundan (gir) oynar.
import '../src/arayuz/stil.css';
import { motorKur } from '../src/motor/index.js';
import { ses } from '../src/ses/index.js';
import { ui } from '../src/arayuz/index.js';
import { girdi } from '../src/arayuz/girdi.js';
import modul from '../src/oyunlar/fener/index.js';
import { gorsel } from '../src/oyunlar/fener/gorsel.js';
import { Cift, Bot, uzakXZ } from './botlar/fener-ortak.mjs';
import { B1, B2, B3, kayikBetik, b5Betik } from './botlar/fener-betik.mjs';
import { hareketliKutu } from '../src/oyunlar/fener/dunya.js';
const DT = 1 / 60; let m = null, g = null, c = null, B = null, goz = 0, serbest = null, canli = true, kareler = [], kamSer = false;
class Kosu { // fener-ortak.oynat'ın adım adım sürülebilen hali
  constructor(bolum, elaKim, son, atlaAdim = 0) { const L = { b1: B1, b2: B2, b3: B3, b4: kayikBetik(0.05), b5: b5Betik(son || ['birak', 'birak']) }; this.L = L; this.adimlar = L[bolum]; this.bot = [new Bot(c, 0, elaKim === 0 ? 'ela' : 'kerem'), new Bot(c, 1, elaKim === 1 ? 'ela' : 'kerem')]; this.ai = -1; this.gen = [null, null]; this.bit = [true, true]; this.isin = null; this.son = son; void atlaAdim; }
  basla(n) { this.ai = n; this.bit = [false, false]; this.gen = this.bot.map((b) => this.adimlar[n][b.rol](b)); }
  geri() { let n = 0; const b = c.sim[0].ortak.bayrak; this.adimlar.forEach((a, i) => { if (a.bas && b[a.bas]) n = i; }); this.basla(n); }
  adim() {
    const o = c.sim[0].ortak; if (this.isin === null) this.isin = o.isinla.no; if (o.asama === 'gecis' && this.gec) { for (const b of this.bot) { b.temiz(); b.gir.atla = (c.sim[0].t * 2 | 0) % 2 === 0; } c.adim(this.bot[0].gir, this.bot[1].gir); return; }
    if (o.bolum !== this.bl) { if (this.bl) { this.adimlar = this.L[o.bolum]; this.ai = -1; this.bit = [true, true]; this.isin = o.isinla.no; this.bek = 40; } this.bl = o.bolum; }
    if (o.isinla.no !== this.isin) { this.isin = o.isinla.no; this.bek = 30; this.geriG = true; }
    if (this.bek > 0) { this.bek--; for (const b of this.bot) b.temiz(); c.adim(this.bot[0].gir, this.bot[1].gir); if (!this.bek && this.geriG) { this.geriG = false; if (this.adimlar) this.geri(); } return; }
    if (this.bit[0] && this.bit[1] && this.ai + 1 < this.adimlar.length) this.basla(this.ai + 1);
    for (const i of [0, 1]) { const b = this.bot[i]; b.temiz(); if (this.dur) continue; if (this.gen[i] && !this.bit[i]) { const r = this.gen[i].next(); if (r.done) this.bit[i] = true; } }
    c.adim(this.bot[0].gir, this.bot[1].gir);
  }
}
function kamIzle(dt) { if (kamSer || !g) return; const k = g.ic.kam, b = B.bot[goz], ni = b.gir.isik && b.gir.nisan; let y = ni ? b.gir.nisan[0] : b.gir.yaw, p = ni ? b.gir.nisan[1] : -0.1; if (b.gir.yaw === undefined) y = 0; let d = (y - k.yaw) % 6.283; if (d > 3.1416) d -= 6.283; if (d < -3.1416) d += 6.283; const u = 1 - Math.exp(-4 * dt); k.yaw += d * u; k.pitch += (p - k.pitch) * u; }
const F = { olcTopla: null };
let once = 0; function dongu(t) { requestAnimationFrame(dongu); if (canli && g && F._cb && once) { const a = performance.now(), ara = t - once; const n = m.renderer.info.programs.length; if (ara > 400 || F._son > 250) (F.tak ||= []).push(`${Math.round(ara)}ms(js ${Math.round(F._son || 0)}: ${F._par}) prog ${F._pr}->${n} t=${c.sim[goz].t.toFixed(1)}`); F._pr = n; void a; } F._cb = 1; const _b = performance.now(); try { donguIc(t); } finally { F._son = performance.now() - _b; } }
function donguIc(t) { const dt = Math.min(0.05, (t - once) / 1000); once = t; if (!canli || !g) return; if (!(dt > 0)) return; try { girdi.guncelle(dt); F.ac = (F.ac || 0) + dt; while (F.ac >= DT) { F.ac -= DT; if (!F.dondur) B.adim(); } const _1 = performance.now(); kamIzle(dt); g.kare(dt); const _2 = performance.now(); F._par = 'kare ' + Math.round(_2 - _1); if (serbest) { const K = m.kamera; K.position.set(...serbest.p); K.lookAt(...serbest.b); m.fov = serbest.fov || 55; m._fovEk = 0; K.updateMatrixWorld(); m.odak.set(...(serbest.odak || serbest.b)); } ui.kare(dt); const _3 = performance.now(); m.ciz(dt); F._par += ' ciz ' + Math.round(performance.now() - _3); if (F.olcTopla) F.olcTopla.push(t); } catch (e) { if ((F.h = (F.h || 0) + 1) < 6) console.error('döngü', e?.stack || e); } }
window.F = Object.assign(F, {
  async ac(kalite = 'yuksek') { const k = document.getElementById('arayuz'); ui.kur({ kok: k, ses }); girdi.kur(document.getElementById('sahne')); m = await motorKur(document.getElementById('sahne'), { kalite, uyarlamali: false, hataAyikla: true }); window.m = m; window.T = m.THREE; ui.kur({ motor: m }); ui.adlar = ['Deniz', 'Mert']; await m.varlik.yukle(modul.paketler); await document.fonts?.ready; ses.sustur?.(true); requestAnimationFrame(dongu); },
  async basla(bolum, { bak = 0, ela = 0, son, rol = false, kayit } = {}) { if (g) { g.kapat(); g = null; } ui.temizle(); goz = bak; ui.ben = bak; c = new Cift({ bolum, kayit, ...(rol ? {} : { roller: ela === 0 ? ['ela', 'kerem'] : ['kerem', 'ela'] }) }, 11); window.c = c; for (let i = 0; i < 20; i++) c.adim({}, {}); B = new Kosu(bolum, ela, son); window.B = B; const a = performance.now(); g = await gorsel({ motor: m, ui, ses, girdi, sim: c.sim[bak], oturum: { ben: bak }, profil: {}, ayar: {}, kozmetik: null }); window.g = g; const sure = Math.round(performance.now() - a); c.sim[bak].dinle((ad, v) => { if (ad === 'bolumSonu' || ad === 'oyunSonu') (F.olay ||= []).push([ad, v]); }); return sure; },
  // koşul (metin) sağlanana dek çizmeden ilerlet
  ileri(kosul, enCok = 400, cizN = 24) { canli = false; const f = typeof kosul === 'string' ? new Function('s', 'o', 'c', `return (${kosul})`) : null, s = c.sim[goz]; let n = 0; const son = Math.round((typeof kosul === 'number' ? kosul : enCok) * 60); try { while (n < son && !(f && f(s, s.ortak, c))) { B.adim(); n++; if (n % cizN === 0) { kamIzle(DT * cizN); m.zaman += 0; g.kare(Math.min(0.1, DT * cizN)); } } } finally { canli = true; } once = performance.now(); return { sn: +(n / 60).toFixed(1), oldu: f ? !!f(s, s.ortak, c) : true, t: +s.t.toFixed(1), hedef: s.ortak.hedef, ben: s.oy[goz].p.map((x) => +x.toFixed(1)), es: s.oy[1 - goz].p.map((x) => +x.toFixed(1)) }; },
  serbest(p, b, fov, odak) { serbest = p ? { p, b, fov, odak } : null; }, dondur(x) { F.dondur = x; }, kamSerbest(x, yaw, pitch) { kamSer = x; if (yaw !== undefined) g.ic.kam.yaw = yaw; if (pitch !== undefined) g.ic.kam.pitch = pitch; },
  async olc(sn = 2) { F.olcTopla = []; await new Promise((r) => setTimeout(r, sn * 1000)); const l = F.olcTopla; F.olcTopla = null; const i = m.istatistik(); return { fps: +((l.length - 1) / ((l.at(-1) - l[0]) / 1000)).toFixed(1), gpu: i.gpu, cagri: i.cagri, ucgen: i.ucgen, program: i.program, geometri: i.geometri, doku: i.doku }; },
  sim: () => c.sim[goz], uzakXZ, hareketliKutu,
});
