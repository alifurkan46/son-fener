// Trafik: her araba zamanın kapalı bir fonksiyonudur (s0, v0->v1, t0; şerit f0->f1, td). Host yalnız karar değişince yayınlar.
import { kis, yumusak, SERIT, aciFark } from './yol.js';

export const TRAFIK_MODEL = [
  { paket: 't_hatchback_cocada', boy: 1.05 }, { paket: 't_hatchback_pirulito', boy: 1.1 }, { paket: 't_minivan_pacoca', boy: 1.1 }, { paket: 't_wagon_rapadura', boy: 1.3 },
  { paket: 't_sedan_granito', boy: 1.35 }, { paket: 't_coupe_temporal', boy: 1.45 }, { paket: 't_wagon_forja', boy: 1.5 }, { paket: 't_suv_rescaldo', boy: 1.4 },
  { paket: 't_pickup_granizo', boy: 1.7 }, { paket: 't_van_lajedo', boy: 1.65, r: 1.15 }, { paket: 't_sedan_granito', boy: 1.35, taksi: true },
];
export const TRAFIK_RENK = ['#d9dde3', '#2a2d34', '#7a1f24', '#24456b', '#6b6f76', '#b88a2c', '#2f5a46', '#e8e2d2'];
const AV = 5, SERIT_SURE = 1.7, KAY = 1.25;

// t anındaki konum. c: { yol,s,d,hiz(ileri),x,y,z,yaw,yatis,egim,kz }
export function trafikYeri(v, t, ag, c = {}) {
  const y = ag.yollar[v.yol]; c.yol = v.yol;
  if (v.kz) { // çarpılmış: sürtünmeyle kayıp duruyor
    const k = v.kz, T = Math.max(0, t - k.t), e = (1 - Math.exp(-KAY * T)) / KAY; c.x = k.x + k.vx * e; c.z = k.z + k.vz * e;
    const q = y.izdusum(c.x, c.z, k.s + e * k.vs), o = y.ornek(q.s, _o), m = o.w - 0.9; c.s = q.s; c.d = kis(q.d, -m, m);
    const h = Math.max(0, k.h * T - 11 * T * T), p = y.yer(c.s, c.d, h); c.x = p[0]; c.y = p[1]; c.z = p[2]; c.yaw = k.yaw + k.w * e; c.yatis = o.yatis; c.egim = 0; c.vx = k.vx * Math.exp(-KAY * T); c.vz = k.vz * Math.exp(-KAY * T); c.hiz = 0; c.kz = true; return c;
  }
  const T = Math.max(0, t - v.t0), fark = v.v1 - v.v0, ta = Math.abs(fark) / AV, a = Math.sign(fark) * AV;
  const g = T < ta ? v.v0 * T + 0.5 * a * T * T : v.v0 * ta + 0.5 * a * ta * ta + v.v1 * (T - ta), hiz = T < ta ? v.v0 + a * T : v.v1;
  const s = y.sar(v.s0 + v.yon * g), o = y.ornek(s, _o), u = (t - v.td) / SERIT_SURE, f = v.f0 + (v.f1 - v.f0) * yumusak(u); c.f = f;
  const d = f * o.w, sn = Math.sin(o.yaw), cs = Math.cos(o.yaw); c.s = s; c.d = d; c.hiz = hiz; c.kz = false;
  c.x = o.x - cs * d; c.z = o.z + sn * d; c.y = o.y + Math.tan(o.yatis) * d; const kay = u > 0 && u < 1 ? (v.f1 - v.f0) * o.w * 6 * u * (1 - u) / SERIT_SURE : 0;
  c.yaw = (v.yon > 0 ? o.yaw : o.yaw + Math.PI) - (Math.atan2(kay, Math.max(hiz, 4)) * v.yon); c.yatis = o.yatis * v.yon; c.egim = o.egim * v.yon;
  c.vx = sn * hiz * v.yon; c.vz = cs * hiz * v.yon; return c;
}
const _o = {};

export class Trafik { // yalnız host
  constructor(sim) { this.sim = sim; this.no = 0; this.bekle = 0; this.dogum = 0; }
  get liste() { return [...this.sim.v.values()].filter((v) => v.t === 'trafik'); }
  yenile(v, yama) { // o anki konumdan yeniden temel al
    const c = trafikYeri(v, this.sim.t, this.sim.ag, {}); this.sim.degis(v, { yol: c.yol, s0: +c.s.toFixed(2), v0: +c.hiz.toFixed(2), t0: +this.sim.t.toFixed(3), ...yama });
  }
  serit(v, f1) { const c = trafikYeri(v, this.sim.t, this.sim.ag, {}); this.sim.degis(v, { f0: +c.f.toFixed(3), f1, td: +this.sim.t.toFixed(3) }); v._s = this.sim.t; }
  adim(dt, oyn) {
    const S = this.sim, ag = S.ag; this.bekle -= dt; this.dogum -= dt;
    if (this.dogum <= 0) { this.dogum = 0.18; this.dogur(oyn); }
    if (this.bekle > 0) return; this.bekle = 0.3;
    const L = this.liste, yer = L.map((v) => trafikYeri(v, S.t, ag, {}));
    const engel = oyn.map((o) => ({ yol: o.yol, s: o.s, d: o.d, hiz: Math.max(0, o.hiz), oy: true }));
    for (const v of S.v.values()) if (v.t === 'kapi' && !v.acik) engel.push({ yol: v.yol, s: v.s, d: 0, hiz: 0, tam: true });
    L.forEach((v, i) => {
      const c = yer[i], y = ag.yollar[v.yol];
      if (v.kz) { if (S.t - v.kz.t > 7) S.sil(v.id); return; }
      let yakin = false; for (const o of oyn) { const f = this.fark(o, c); if (f > -170 && f < 800) yakin = true; }
      if (!yakin) { S.sil(v.id); return; }
      // kol ucu: ana yola geç
      if (v.yol && (v.yon > 0 ? c.s > y.uz - 3 : c.s < 3)) { const k = ag.kol(v.yol); S.degis(v, { yol: 0, s0: v.yon > 0 ? k.s1 : k.s0, v0: c.hiz, t0: +S.t.toFixed(3) }); return; }
      if (!v.yol && !y.kapali && (c.s > y.uz - 4 || c.s < 4)) { S.sil(v.id); return; }
      // önündeki engel (kendi yönünde)
      let on = null, og = 60; const bak = (e, es) => { if (e === v || e.yol !== v.yol) return; const g = y.fark(e.s, c.s) * v.yon; if (g > 0.5 && g < og && (e.tam || Math.abs(e.d - c.d) < 2.3)) { og = g; on = { hiz: es, oy: e.oy }; } };
      L.forEach((q, j) => { if (j !== i) bak({ yol: q.yol, s: yer[j].s, d: yer[j].d }, q.yon === v.yon ? yer[j].hiz : 0); }); engel.forEach((e) => bak(e, e.hiz));
      const ileri = y.bolge(c.s + v.yon * 170), cift = ileri.yon === 'cift' || y.bolge(c.s).yon === 'cift';
      if (v.yon > 0 && cift && v.f1 < 0) { this.serit(v, SERIT[2]); return; }
      let hedef = v.vn; const son = S.t - (v._s ?? -9);
      if (on && og < 9 + c.hiz * 1.1 && on.hiz < c.hiz + 1) {
        const yeni = son > 2.5 && og > 7 ? this.bosSerit(v, c, L, yer, engel, cift, i) : null;
        if (yeni !== null) this.serit(v, yeni); else hedef = Math.max(0, og < 9 ? on.hiz - 3 : on.hiz);
      }
      if (Math.abs(hedef - v.v1) > 0.8) this.yenile(v, { v1: +hedef.toFixed(2) });
    });
  }
  bosSerit(v, c, L, yer, engel, cift, i) {
    const y = this.sim.ag.yollar[v.yol], w = y.ornek(c.s).w, ix = SERIT.reduce((a, f, j) => (Math.abs(f - v.f1) < Math.abs(SERIT[a] - v.f1) ? j : a), 0);
    for (const j of v.yon > 0 ? [ix + 1, ix - 1] : [ix - 1, ix + 1]) {
      if (j < 0 || j > 3 || (cift && (v.yon > 0 ? j < 2 : j > 1))) continue; const d = SERIT[j] * w;
      const dolu = (e) => e.yol === v.yol && Math.abs(e.d - d) < 2.3 && Math.abs(y.fark(e.s, c.s)) < 16;
      if (!L.some((q, k) => k !== i && dolu(yer[k])) && !engel.some((e) => !e.tam && dolu(e))) return SERIT[j];
    }
    return null;
  }
  fark(o, c) { // trafik oyuncunun ne kadar önünde (ana yol ölçüsünde)
    const ag = this.sim.ag; if (o.yol === c.yol) return ag.yollar[c.yol].fark(c.s, o.s); const g = ag.anaS(c.yol, c.s) - ag.anaS(o.yol, o.s); return Math.abs(g) < 260 ? 9999 : g;
  }
  dogur(oyn) {
    const S = this.sim, ag = S.ag, L = this.liste; if (L.length >= 26) return;
    const yollar = new Map(); for (const o of oyn) { const a = yollar.get(o.yol); const y = ag.yollar[o.yol]; if (a === undefined || y.fark(o.s, a) > 0) yollar.set(o.yol, o.s); }
    for (const [no, on] of yollar) {
      const y = ag.yollar[no]; let s = on + 330 + S.rasgele() * 230; if (!y.kapali && s > y.uz - 20) { if (no && on < y.uz) { s = ag.kol(no).s1 + (s - y.uz); if (s > ag.ana.uz - 30) continue; this.birak(0, s, on, L, no); } continue; }
      this.birak(no, y.sar(s), on, L, no);
    }
  }
  birak(no, s, on, L, oyYol) {
    const S = this.sim, y = S.ag.yollar[no], b = y.bolge(s); if (b.t <= 0) return;
    const say = L.filter((v) => { if (v.yol !== no || v.kz) return false; const g = y.fark(trafikYeri(v, S.t, S.ag, _c).s, no === oyYol ? on : s); return g > -20 && g < 620; }).length;
    if (say >= b.t * 0.62) return;
    let yon = 1; if (b.yon === 'cift' && S.rasgele() < 0.55) { yon = -1; if (no === oyYol) for (let q = s; q > on; q -= 60) if (y.bolge(q).yon !== 'cift') yon = 1; }
    const f = b.yon === 'cift' ? SERIT[yon > 0 ? (S.rasgele() < 0.55 ? 3 : 2) : (S.rasgele() < 0.55 ? 0 : 1)] : SERIT[(S.rasgele() * 4) | 0];
    for (const v of L) if (v.yol === no && Math.abs(y.fark(trafikYeri(v, S.t, S.ag, _c).s, s)) < 34 && Math.abs(_c.f - f) < 0.3) return;
    for (const v of S.v.values()) if (v.t === 'kapi' && !v.acik && v.yol === no) { const g = y.fark(s, v.s); if (g > -140 && g < 620) return; }
    const vn = +((b.tur === 'otoyol' || b.tur === 'kopru' ? 19 : 14) + S.rasgele() * 6).toFixed(1), m = (S.rasgele() * TRAFIK_MODEL.length) | 0;
    S.ekle({ id: 'a' + ++this.no, t: 'trafik', m, renk: (S.rasgele() * TRAFIK_RENK.length) | 0, yol: no, yon, s0: +s.toFixed(1), v0: vn, v1: vn, vn, t0: +S.t.toFixed(3), f0: f, f1: f, td: 0, kz: null });
  }
  korna(o, menzil) { // önündeki aynı şerittekiler çekilir
    const S = this.sim, L = this.liste, yer = L.map((v) => trafikYeri(v, S.t, S.ag, {})), y = S.ag.yollar[o.yol]; let n = 0;
    L.forEach((v, i) => {
      const c = yer[i]; if (v.kz || v.yol !== o.yol) return; const g = y.fark(c.s, o.s); if (g < 2 || g > menzil || Math.abs(c.d - o.d) > 3.4 || S.t - (v._s ?? -9) < 1.2) return;
      const cift = y.bolge(c.s).yon === 'cift', f = this.bosSerit(v, c, L, yer, [], cift, i); n++;
      if (f !== null) this.serit(v, f); else this.yenile(v, { v1: Math.min(27, c.hiz + 8) });
    }); return n;
  }
  carp(v, vx, vz, w = 0, h = 2.2) { // araba savrulur
    if (v.kz) return; const S = this.sim, c = trafikYeri(v, S.t, S.ag, {}), o = S.ag.yollar[v.yol].ornek(c.s), r = (x) => +x.toFixed(2);
    const X = kis(vx, -60, 60), Z = kis(vz, -60, 60);
    S.degis(v, { kz: { t: +S.t.toFixed(3), s: r(c.s), vs: r(X * Math.sin(o.yaw) + Z * Math.cos(o.yaw)), x: r(c.x), z: r(c.z), vx: r(X), vz: r(Z), yaw: r(c.yaw), w: r(kis(w, -8, 8)), h: r(kis(h, 0, 6)) } });
  }
}
const _c = {};
export { aciFark };
