// Boğaz Gecesi botu: yalnız kendi sim'inin gördüğünü okur, yalnız girdi nesnesi (ve arayüz düğmeleri) üretir.
import { DT } from '../../src/cekirdek/agsim.js';
import { BogazSim } from '../../src/oyunlar/bogaz/sim.js';
import { trafikYeri } from '../../src/oyunlar/bogaz/trafik.js';
import { kovaYeri } from '../../src/oyunlar/bogaz/kovalayan.js';
import { ARABALAR } from '../../src/oyunlar/bogaz/arac.js';
import { kis, aciFark } from '../../src/oyunlar/bogaz/yol.js';

export class Bot {
  // acemi: gecikmeli, klavye gibi tam-sol/tam-sağ, yavaş ve dalgın sürücü. kol: ayrımda ara yola girer mi
  constructor(sim, { acemi = false, kol = false, secim = 'adliye', tohum = 5, kaset = false } = {}) { Object.assign(this, { sim, acemi, kol, secim, kaset }); this.r = tohum * 7919; this.kuyruk = []; this.dh = 0; this.t = 0; this.dalgin = 0; this.son = {}; }
  rs() { return (this.r = (this.r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; }
  girdi() {
    const g = this.dusun(); if (!this.acemi) return g;
    this.kuyruk.push(g); const c = this.kuyruk.length > 13 ? this.kuyruk.shift() : { gaz: 0 }; // ~210 ms tepki
    const q = { ...c }; this.faz = (this.faz || 0) + Math.abs(c.direksiyon || 0) * 1.25; if (this.faz >= 1) { q.direksiyon = Math.sign(c.direksiyon); this.faz -= Math.floor(this.faz) || 1; } else q.direksiyon = 0; // tuşa dokun-bırak
    q.gaz = c.gaz > 0.4 ? 1 : 0; q.fren = c.fren > 0.4 ? 1 : 0; return q;
  }
  dusun() {
    const S = this.sim, R = S.ortak, o = S.oy[S.ben], es = S.oy[1 - S.ben], g = { gaz: 0, fren: 0, direksiyon: 0 }; this.t += DT; if (!S.seviye) return g;
    if (R.durum === 'garaj' || R.durum === 'sonuc') { if (!R.hazir[S.ben] && (this.son.hz = (this.son.hz || 0) + 1) % 40 === 0) g.etkiles = true; return g; }
    if (R.durum === 'final') return g; if (R.durum === 'geri') { g.gaz = R.geri <= 1 && this.rs() < 0.05 ? 1 : 0; return g; } if (R.durum !== 'surus') return g;
    const ag = S.ag, y = ag.yollar[o.yol], a = S.seviye.asamalar[Math.max(0, R.asama)], sA = S.anaS(o), sE = S.anaS(es), v = Math.max(0, o.hiz), w = y.ornek(o.s).w, acemi = this.acemi;
    if (acemi && this.rs() < 0.0012) this.dalgin = 0.9; this.dalgin -= DT; // ara sıra dalar
    let kesin = false, hedefD = null, vHed = 99, nitro = o.nitro > (acemi ? 0.6 : 0.35), dur = null; const tas = S.tasiyor(S.ben);
    // ---- hedefe özel davranış ----
    if (a) {
      if (a.tur === 'al' || a.tur === 'teslim') { if (o.yol === 0) dur = a.s - o.s; hedefD = Math.abs(a.s - o.s) < 160 ? (S.ben ? 3 : -3) : null; }
      if (a.tur === 'ikili' && a.s - o.s < 200) { hedefD = a.kareler[S.ben].d; dur = a.s - o.s; }
      if (a.tur === 'hortum' && S.ben === 1) { const f = sE - sA; if (f > 3 && f < 60) { hedefD = es.d; vHed = Math.max(20, es.hiz) + (f - 13) * 0.5; } else if (f <= 3) vHed = Math.max(18, es.hiz * 0.75); }
      if (a.tur === 'hortum' && S.ben === 0) vHed = 40;
      if (a.tur === 'paylas' && this.t - (this.son.pay || 0) > 6 && o.nitro > 0.3) { this.son.pay = this.t; g.paylas = true; }
      if ((a.tur === 'aktar' && S.ben === 0) || (a.tur === 'kacis' && a.kova.tur === 'kara')) {
        const yakin = Math.hypot(o.x - es.x, o.z - es.z), tehdit = a.tur === 'aktar' ? !this.son.ak : [...S.v.values()].some((k) => k.t === 'kova' && (k.hal === 'hazirlan' || k.hal === 'gel') && Math.abs(k.s - o.s) < 14);
        if (a.tur === 'kacis') { const f = sE - sA; if (!tas && Math.abs(f) < 200) { hedefD = kis(es.d + (es.d > 0 ? -3.6 : 3.6), -w + 1.6, w - 1.6); vHed = es.hiz + kis(f * 0.6 + 1, -14, 16); } else if (tas && f < -40) vHed = 40; }
        if (a.tur === 'aktar' && !this.son.ak) { const f = sE - sA; hedefD = es.d + (es.d > 0 ? -3.4 : 3.4); vHed = kis(es.hiz + f * 0.5, 14, 60); }
        if (yakin < 9 && tehdit && (tas || a.tur === 'aktar') && this.t - (this.son.akT || 0) > 5) { this.son.akT = this.t; this.son.ak = true; g.etkiles = true; }
      }
      if (a.tur === 'aktar' && S.ben === 1 && !tas !== undefined) vHed = Math.min(vHed, 34);
      if (a.tur === 'ayrim') { const k = ag.kol(a.kol); if (o.yol === 0 && sA < k.ana0 + 20 && sA > k.s0 - 160) { const yon = Math.sign(k.yol.X.length ? ag.ana.izdusum(k.yol.X[k.yol.n >> 1], k.yol.Z[k.yol.n >> 1], (k.s0 + k.s1) / 2).d : 1); hedefD = (this.kol ? yon : -yon) * (w - 2); this.ara = this.kol ? k : null; this.araNo = R.bolumNo; } if (a.esZaman && sA > k.s0) { const f = sA - sE; if (f > 25) vHed = 30; if (f > 80) vHed = 20; } }
      if (a.tur === 'yanyana') { const f = sE - sA; vHed = 33 + kis(f * 0.5, -10, 6); hedefD = S.ben ? 3 : -3; vHed = Math.max(vHed, 15); }
      if (a.tur === 'secim') hedefD = (this.secim === 'adliye' ? -1 : 1) * 5;
      if (a.tur === 'patron') { const p = [...S.v.values()].find((k) => k.t === 'kova' && k.tur === 'patron' && k.hal !== 'kaza'); if (p) { const c = kovaYeri(p, S.t, ag, {}), f = c.s - o.s, vur = (R.halka ? R.halka.kim !== S.ben : Math.abs(es.s - c.s) < 7) || S.ben === 0; hedefD = Math.abs(f) < 7 && vur && p.hal !== 'atak' ? c.d : c.d + (S.ben ? 3.4 : -3.4); hedefD = kis(hedefD, -w + 1.3, w - 1.3); vHed = c.hiz + kis(f * 0.8, -12, 26); nitro = f > 25; } }
      // siyah araba farını yakınca fren
      if (a.tur === 'kacis' && !acemi) for (const k of S.v.values()) if (k.t === 'kova' && k.hal === 'hazirlan' && k.hedef === S.ben && Math.abs(k.s - o.s) < 9 && S.t - k.ht > 0.45) vHed = Math.max(12, v - 14);
    }
    if (R.mod === 'zaman') for (const q of S.v.values()) if (q.t === 'zkapi' && (q.kim === 2 || q.kim === S.ben) && y.fark(q.s, o.s) > 0 && y.fark(q.s, o.s) < 170) hedefD = q.kim === 2 ? null : q.d;
    if (this.kaset && (dur === null || dur > 300)) for (const q of S.v.values()) if (q.t === 'kaset' && q.yol === o.yol && q.s > o.s && q.s - o.s < 260) { hedefD = q.d; vHed = Math.min(vHed, 36); kesin = true; }
    for (const b of S.v.values()) { // barikat / kapı
      if (b.t === 'barikat' && !b.kirik && b.yol === o.yol && b.s > o.s && b.s - o.s < 420) { const f = b.s - o.s; if (R.paket.kim === S.ben) { if (f < 220) vHed = Math.min(vHed, Math.sqrt(Math.max(0, (f - 16)) * 24)); } else { hedefD = 0; vHed = Math.max(vHed, 45); } }
      if (b.t === 'kapi' && !b.acik && b.yol === o.yol && b.s > o.s) { const f = b.s - o.s; if (f < 200) vHed = Math.min(vHed, Math.sqrt(Math.max(0, f - 6) * 26)); }
    }
    if (S.seviye.bosluklar.length) { const f = S.seviye.bosluklar[0].s0 - o.s; if (f > 0 && f < 300) { hedefD = 0; vHed = 99; nitro = true; } }
    // ---- viraj hızı ----
    const A = ARABALAR[o.araba], yanal = (acemi ? 17 : 21.5) * A.tutus; let egri = 0;
    for (let i = 0; i < 22; i++) { const f = 4 + i * 7, k = Math.abs(y.ornek(o.s + f).k); if (!y.kapali && o.s + f > y.uz) break; if (i < 5) egri = Math.max(egri, k); const vk = Math.sqrt(yanal * (k > 1 / 120 && !acemi ? 1.35 : 1) / Math.max(k, 1e-4)); vHed = Math.min(vHed, Math.sqrt(vk * vk + 2 * 17 * Math.max(0, f - 8))); }
    if (acemi) vHed = Math.min(vHed, 47);
    if (dur !== null) vHed = Math.min(vHed, dur > 1 ? Math.sqrt(Math.max(0, dur - 1) * 2 * (acemi ? 9 : 15)) + 1 : dur < -3 ? -6 : 0);
    // ---- şerit seçimi: trafikten kaç ----
    const kac = []; if (this.dalgin <= 0) for (const q of S.v.values()) if (q.t === 'trafik' && q.yol === o.yol) { const c = trafikYeri(q, S.t, ag, {}); const f = y.fark(c.s, o.s), kapa = v - (q.kz ? 0 : c.hiz * q.yon); if (f > -5 && f < 150) kac.push({ d: c.d, f, t: kapa > 1 ? (f - 4) / kapa : f < 7 ? 0 : 99 }); }
    let enC = 1e9, en = this.dh; const tahmin = hedefD ?? kis(-y.ornek(o.s + 25).k * -180, -0.35, 0.35) * w;
    for (let i = -7; i <= 7; i++) {
      const d = (i / 7) * (w - 1.7); let m = Math.abs(d - tahmin) * (kesin ? 12 : hedefD === null ? 0.12 : 0.9) + Math.abs(d - this.dh) * 0.25 + Math.abs(d - o.d) * 0.05;
      for (const q of kac) { if (q.t > 3.2) continue; const bos = Math.abs(d - q.d), yolda = (d - q.d) * (o.d - q.d) < 0 && q.t < 0.9; if (bos < 2.7) m += (2.7 - bos) * 14 / (0.4 + Math.max(0, q.t)); if (yolda) m += 20; }
      if (y.bolge(o.s + 60).yon === 'cift' && d < 0 && hedefD === null) m += 0.7;
      if (m < enC) { enC = m; en = d; }
    }
    this.dh = en; for (const q of kac) if (Math.abs(q.d - o.d) < 2 && q.t < 0.9 && q.f > 0) vHed = Math.min(vHed, Math.max(12, v - 12)); // çarpmaya az kala fren
    if (a && a.tur === 'korna' && this.t - (this.son.ko || 0) > 2.5) { this.son.ko = this.t; g.korna = true; }
    // ---- direksiyon ----
    const L = 9 + v * (acemi ? 0.62 : 0.42); let hy = o.yol, hs = o.s + L; if (this.araNo !== R.bolumNo) this.ara = null; if (this.ara && o.yol === 0 && o.s > this.ara.s0 && o.s < this.ara.ana0 + 30) { hy = this.ara.no; hs = ag.koldaS(hy, o.s) + L; en = 0; }
    if (!y.kapali && hy === o.yol && hs > y.uz) { if (o.yol) { hs = ag.kol(o.yol).s1 + hs - y.uz; hy = 0; } else hs = y.uz; }
    const h = ag.yollar[hy].yer(hs, en), yaw = Math.atan2(h[0] - o.x, h[2] - o.z), f = aciFark(yaw, o.drift ? Math.atan2(o.vx, o.vz) : o.yaw); g.direksiyon = kis(-f * (o.drift ? 3.4 : 4.2), -1, 1);
    if (o.hiz < -1) g.direksiyon *= -1;
    // ---- gaz / fren / drift / nitro ----
    if (vHed < 0) g.fren = o.hiz > vHed ? 1 : 0; else if (v < vHed - 0.5) g.gaz = 1; else if (v > vHed + 2) g.fren = kis((v - vHed) / 8, 0.45, 1); else g.gaz = 0.3;
    if (dur !== null && Math.abs(dur) < 11 && Math.abs(o.hiz) < 4) { g.gaz = 0; g.fren = o.hiz > 0.4 ? 1 : 0; }
    if (!o.drift && v > 24 && Math.abs(g.direksiyon) > 0.55 && egri > 1 / (acemi ? 90 : 135) && dur === null) g.elFreni = true;
    if (g.gaz && nitro && egri < 1 / 160 && vHed > v + 4 && !(acemi && this.rs() < 0.3)) this.son.ni = this.t + 1.3; if (this.t < (this.son.ni || 0) && g.gaz) g.nitro = true;
    if (Math.abs(sA - sE) < 120 && o.nitro > 0.8 && es.nitro < 0.3 && this.t - (this.son.pay || 0) > 8) { this.son.pay = this.t; g.paylas = true; }
    return g;
  }
}

// İki sim + gecikmeli hat; kopma ve sayfa yenileyen misafir destekli.
export function cift({ secenek = {}, tohum = 1, gecikme = 0.08, titreme = 0.03 } = {}) {
  let an = 0, r = 12345, acik = true; const hat = [[], []], bayt = [0, 0], sim = [], rs = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const yolla = (kime) => (m) => { if (!acik) return; const s = JSON.stringify(m); bayt[1 - kime] += s.length; const q = hat[kime], son = q.length ? q[q.length - 1][0] : 0; q.push([Math.max(son, an + gecikme + rs() * titreme), s]); };
  const yeni = (host) => { const s = new BogazSim({ host, ben: host ? 0 : 1, tohum, secenek: JSON.parse(JSON.stringify(secenek)), gonder: yolla(host ? 1 : 0) }); s.kur(); return s; };
  sim[0] = yeni(true); sim[1] = yeni(false); sim[0].tamGonder();
  return { sim, bayt, get t() { return an; },
    kop() { acik = false; hat[0].length = hat[1].length = 0; sim[0].bagli = sim[1].bagli = false; },
    don(taze) { acik = true; if (taze) sim[1] = yeni(false); sim[0].bagli = sim[1].bagli = true; sim[0].tamGonder(); },
    adim(ga, gb) { an += DT; for (const i of [0, 1]) while (hat[i].length && hat[i][0][0] <= an) sim[i].al(JSON.parse(hat[i].shift()[1])); sim[0].adim(DT, ga); sim[1].adim(DT, gb); } };
}
