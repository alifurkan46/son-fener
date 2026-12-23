// Peşteki arabalar (host'ta ilerler): 'kara' = siyah arabalar, 'polis', 'patron' = Haşmet Bey'in zırhlısı.
// Yol koordinatında (s,d) sürülür, böylece asla takılmaz. Konumları saniyede 10 kez yayınlanır; arada hızla kestirilir.
import { kis } from './yol.js';
import { trafikYeri, TRAFIK_MODEL } from './trafik.js';

export const KOVA = {
  kara: { paket: 't_sedan_granito', renk: '#0b0c10', boy: 1.35, r: 1.08, kutle: 1.15, vmax: 63, can: 100 },
  polis: { paket: 't_wagon_forja', renk: '#e9eef5', boy: 1.45, r: 1.08, kutle: 1.1, vmax: 55, can: 999 },
  patron: { paket: 't_suv_rescaldo', renk: '#14100c', boy: 1.4, r: 1.2, kutle: 2.6, vmax: 48, can: 3 },
};
// kova varlığının t anındaki yeri
export function kovaYeri(v, t, ag, c = {}) {
  const T = kis(t - v.ts, -0.1, 0.4), y = ag.yollar[v.yol], s = y.sar(v.s + v.v * T), o = y.ornek(s, _o), m = o.w - 1, d = kis(v.d + v.vd * T, -m, m), sn = Math.sin(o.yaw), cs = Math.cos(o.yaw);
  c.yol = v.yol; c.s = s; c.d = d; c.hiz = v.v; c.x = o.x - cs * d; c.z = o.z + sn * d; c.y = o.y + Math.tan(o.yatis) * d; c.yatis = o.yatis; c.egim = o.egim;
  c.yaw = o.yaw - Math.atan2(v.vd, Math.max(v.v, 8)) + (v.hal === 'kaza' ? (t - v.ht) * 5 * Math.exp(-(t - v.ht)) : 0);
  c.vx = sn * v.v - cs * v.vd; c.vz = cs * v.v + sn * v.vd; return c;
}
const _o = {};

export class Kovalayan { // yalnız host
  constructor(sim) { this.sim = sim; this.no = 0; this.z = new Map(); this.yayin = 0; }
  get liste() { return [...this.sim.v.values()].filter((v) => v.t === 'kova'); }
  etkin() { return this.liste.filter((v) => v.hal !== 'kaza' && v.hal !== 'vazgec'); }
  dogur(tur, yol, s, d, v) {
    const S = this.sim, k = S.ekle({ id: 'k' + ++this.no, t: 'kova', tur, yol, s, d, v, vd: 0, ts: S.t, can: KOVA[tur].can, hal: 'gel', ht: S.t, taraf: 0, hedef: -1 });
    this.z.set(k.id, { s, d, v, vd: 0, bekle: 2.2 + S.rasgele() * 1.5, taraf: S.rasgele() < 0.5 ? -1 : 1, sure: 0, kayip: 0, isaret: [-9, -9], saskin: 0, itki: 0 }); return k;
  }
  hal(k, hal) { if (k.hal !== hal) this.sim.degis(k, { hal, ht: +this.sim.t.toFixed(3) }); }
  hepsiVazgec() { for (const k of this.etkin()) this.hal(k, 'vazgec'); }
  temizle() { for (const k of this.liste) this.sim.sil(k.id); this.z.clear(); }
  saskinlat(sn) { for (const k of this.etkin()) if (k.tur === 'kara') { const q = this.z.get(k.id); q.saskin = sn; q.bekle = Math.max(q.bekle, 1.2); this.hal(k, 'saskin'); } }
  hasar(k, n, kim) {
    const S = this.sim; S.degis(k, { can: Math.max(0, Math.round(k.can - n)) });
    if (k.can <= 0) { const q = this.z.get(k.id); q.vd = 0; this.hal(k, 'kaza'); S.kovaDustu(k, kim); return true; } return false;
  }
  // tasiyan: 0|1|2(ikisi)
  adim(dt, oyn, tasiyan) {
    const S = this.sim, ag = S.ag, L = this.liste; if (!L.length) return; const say = (this.yayin -= dt) <= 0; if (say) this.yayin = 0.1;
    const traf = S.trafik.liste.filter((v) => !v.kz);
    for (const k of L) {
      const q = this.z.get(k.id); if (!q) { S.sil(k.id); continue; } const T = KOVA[k.tur], y = ag.yollar[k.yol], o = y.ornek(q.s), m = o.w - 1.05, gt = S.t - k.ht;
      if (k.hal === 'kaza' || k.hal === 'vazgec') {
        q.v = Math.max(0, q.v - (k.hal === 'kaza' ? 17 : 9) * dt); q.vd *= 1 - 2 * dt; q.s = y.sar(q.s + q.v * dt); q.d = kis(q.d + q.vd * dt, -m, m);
        const uzak = oyn.every((p) => Math.abs(ag.anaS(p.yol, p.s) - ag.anaS(k.yol, q.s)) > 140); if (gt > 9 || (gt > 3 && uzak)) { S.sil(k.id); this.z.delete(k.id); continue; }
      } else {
        let h = tasiyan === 0 || tasiyan === 1 ? tasiyan : Math.abs(ag.anaS(oyn[0].yol, oyn[0].s) - q.s) < Math.abs(ag.anaS(oyn[1].yol, oyn[1].s) - q.s) ? 0 : 1;
        if (k.tur === 'patron') { const g0 = Math.abs(oyn[0].s - q.s), g1 = Math.abs(oyn[1].s - q.s); if (k.hal === 'hazirlan' || k.hal === 'atak') h = k.hedef; else h = g0 < g1 ? 0 : 1; }
        if (k.hedef !== h) S.degis(k, { hedef: h });
        const p = oyn[h], g = y.fark(p.s, q.s), pv = Math.max(0, p.hiz); q.bekle -= dt; q.sure -= dt;
        let vh, dh = q.d, vdMax = 6.5; // hedef hız ve yanal konum
        const serbest = Math.abs(g) < 4.4 && Math.abs(p.d - q.d) > 2 && Math.abs(p.d - q.d) < 5.2;
        if (k.tur === 'kara') {
          vh = pv + kis(g * 0.55, -13, 17); if (g > 60) vh = Math.max(vh, 40);
          if (k.hal === 'saskin') { q.saskin -= dt; vh = Math.min(vh, pv * 0.62); dh = q.d + Math.sin(S.t * 5) * 1.5; if (q.saskin <= 0) this.hal(k, 'gel'); }
          else if (Math.abs(g) < 45) { let t = p.d + q.taraf * 3.2; if (Math.abs(t) > m) { q.taraf *= -1; t = p.d + q.taraf * 3.2; } dh = t; } else dh = p.d * 0.6 + q.taraf * 2;
          for (const e of L) if (e !== k && this.z.has(e.id)) { const r = this.z.get(e.id); if (Math.abs(r.s - q.s) < 6 && Math.abs(r.d - q.d) < 2.6) { q.v -= q.s < r.s ? 12 * dt : 0; if (r.taraf === q.taraf && r.no !== q.no) q.taraf *= -1; } }
        } else if (k.tur === 'polis') {
          const on = g < -4; vh = on ? Math.max(12, pv * 0.8) : pv + kis(g * 0.5 + 8, -6, 14); dh = on || Math.abs(g) > 9 ? p.d * 0.85 : p.d + q.taraf * 3.3; if (Math.abs(dh) > m) { q.taraf *= -1; dh = p.d + q.taraf * 3.3; }
          if (g < -40) vh = pv * 0.7; q.kayip = g > 120 ? q.kayip + dt : 0; if (q.kayip > 2.5) { this.hal(k, 'vazgec'); S.yay('polisAtlatildi', { id: k.id }); continue; }
        } else { // patron: hep biraz önde; yakalanınca omuz atar
          const lid = oyn[0].s > oyn[1].s ? oyn[0] : oyn[1], gl = q.s - lid.s; q.itki = Math.max(0, q.itki - dt);
          vh = kis(Math.max(0, lid.hiz) + kis((14 - gl) * 0.45, -20, 10), gl > 70 ? 20 : 27, Math.max(33, T.vmax - 3.5 * S.ortak.deneme) - (S.t % 11 > 7.5 ? 9 : 0)) /* ara ara teklemesi yaklaşma fırsatıdır */ + (q.itki > 0 ? 16 : 0); dh = Math.sin(S.t * 0.55) * m * 0.55;
        }
        if (k.hal === 'gel' && q.bekle <= 0 && serbest && k.tur !== 'polis') { this.hal(k, 'hazirlan'); q.sure = k.tur === 'patron' ? 0.95 : 0.8; q.yon = Math.sign(p.d - q.d); S.degis(k, { taraf: q.yon }); S.yay('kovaHazir', { id: k.id, kim: h, taraf: q.yon }); }
        if (k.hal === 'hazirlan') { vh = q.v; dh = q.d - q.yon * 0.5; if (q.sure <= 0) { this.hal(k, 'atak'); q.sure = 0.55; } }
        if (k.hal === 'atak') { vh = q.v; dh = q.d + q.yon * 5; vdMax = 11; if (q.sure <= 0) { this.hal(k, 'gel'); q.bekle = (k.tur === 'patron' ? 4.5 : 4) + S.rasgele() * 2.5; q.taraf = -q.yon; } }
        // barikat ve yıkık köprü
        for (const b of S.v.values()) if (b.t === 'barikat' && !b.kirik && b.yol === k.yol && b.s - q.s < 60 && b.s - q.s > 0) vh = Math.min(vh, Math.max(0, (b.s - q.s - 9) * 0.9));
        for (const b of S.seviye.bosluklar) if (b.yol === k.yol && q.s > b.s0 - 90) { this.hal(k, 'vazgec'); S.yay('kovaVazgec', { id: k.id }); }
        vh = kis(vh, 0, T.vmax + (q.itki > 0 ? 14 : 0)); q.v += kis(vh - q.v, -24 * dt, (k.tur === 'patron' ? 13 : 16) * dt);
        const vdh = kis((dh - q.d) * 2.6, -vdMax, vdMax); q.vd += kis(vdh - q.vd, -(k.hal === 'atak' ? 60 : 26) * dt, (k.hal === 'atak' ? 60 : 26) * dt);
        q.s = y.sar(q.s + (q.v / Math.max(0.6, 1 + o.k * q.d)) * dt); q.d += q.vd * dt;
        if (Math.abs(q.d) > m) { const sert = Math.abs(q.vd); q.d = kis(q.d, -m, m); q.vd *= -0.2; if (sert > 6 && k.hal === 'atak') { this.hal(k, 'gel'); q.bekle = 4.5; q.v *= 0.72; S.yay('kovaDuvar', { id: k.id }); if (k.tur === 'kara') { if (this.hasar(k, 40, -1)) continue; } } }
        if (k.yol && q.s > y.uz - 2) { S.degis(k, { yol: 0 }); q.s = ag.kol(1).s1; }
        for (const v of traf) { if (v.kz || v.yol !== k.yol) continue; const c = trafikYeri(v, S.t, ag, _c); if (Math.abs(y.fark(c.s, q.s)) < 3.6 && Math.abs(c.d - q.d) < 1.9) { S.trafik.carp(v, c.vx * 0.4 + Math.sin(o.yaw) * q.v * 0.8 - Math.cos(o.yaw) * Math.sign(c.d - q.d || 1) * 7, c.vz * 0.4 + Math.cos(o.yaw) * q.v * 0.8 + Math.sin(o.yaw) * Math.sign(c.d - q.d || 1) * 7, 4); q.v *= 0.85; S.yay('trafikKaza', { id: v.id, p: [+c.x.toFixed(1), +c.y.toFixed(1), +c.z.toFixed(1)] }); if (k.tur === 'kara') this.hasar(k, 15, -1); } }
      }
      if (say) S.degis(k, { s: +q.s.toFixed(2), d: +q.d.toFixed(2), v: +q.v.toFixed(2), vd: +q.vd.toFixed(2), ts: +S.t.toFixed(3) });
    }
  }
  it(k, dv, dvd) { const q = this.z.get(k.id); if (!q) return; q.v = Math.max(0, q.v + dv); q.vd = kis(q.vd + dvd, -12, 12); }
}
const _c = {};
export { TRAFIK_MODEL };
