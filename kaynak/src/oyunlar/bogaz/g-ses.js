// Boğaz Gecesi görseli: ses. Motor devri, yağmur, lastik, siren, trafik ve duruma göre müzik.
const kis = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export class Sesler {
  constructor(ses) { this.ses = ses; this.L = {}; this.tr = [null, null]; this.t = 0; this.son = {}; ses.hazirla?.({ donguler: ['motor', 'yagmur', 'ruzgar', 'lastik', 'yol', 'sehir', 'dalga'], efektler: ['whoosh', 'car-crash', 'hit-heavy', 'metal-clang', 'car-horn', 'boost', 'countdown', 'countdown-go', 'coin-soft', 'tire-screech', 'glass-break', 'crate-break'], temalar: ['bogaz', 'bogaz_kovalama'] }); }
  cal(ad, o) { return this.ses.cal(ad, o); }
  az(ad, sn, o, k = ad) { if (this.t - (this.son[k] ?? -9) < sn) return; this.son[k] = this.t; return this.ses.cal(ad, o); }
  _d(k, ad, guc, o = {}) { let d = this.L[k]; if (!d) { if (guc < 0.01) return null; d = this.L[k] = { d: this.ses.dongu(ad, { guc: 0.001, ...o }), g: 0 }; } if (Math.abs(d.g - guc) > 0.004 || (guc < 0.01 && d.g)) { d.d.guc(guc); d.g = guc; } if (o.p) d.d.p(o.p); if (guc < 0.005) { d.d.dur(0.5); delete this.L[k]; return null; } return d.d; }
  muzik(tema, ger) { if (this._m !== tema) { this._m = tema; this.ses.muzik(tema, { gerilim: ger }); } else if (Math.abs((this._g ?? -1) - ger) > 0.03) this.ses.gerilim(ger); this._g = ger; }
  kare(dt, D) { // D: { durum, o, es, ek, kam, kamYaw, tunel, yagmur, deniz, polis, kova, yakin, gaz, safak, kovalama, son, hik }
    this.t += dt; const { ses } = this, { o, es } = D, sur = D.surus; ses.dinleyici(D.kam, D.kamYaw); ses.mekan(D.garaj ? 'metal' : D.tunel ? 'magara' : 'acik');
    const h = Math.abs(o.hiz), hz = kis(h / 60); const m = this._d('motor', 'motor', sur ? 0.34 + 0.2 * D.gaz : D.garaj ? 0.1 : 0); m?.devir?.(kis((o.devir || 0.15) * 0.93 + (o.nitroAcik ? 0.09 : 0) + Math.sin(this.t * 31) * 0.004), D.gaz);
    const e = this._d('es', 'motor', sur && D.esVar ? 0.5 : 0, { p: [es.x, es.y + 0.5, es.z] }); e?.devir?.(kis(es.devir || 0.2), 0.7);
    this._d('yagmur', D.tunel || D.garaj ? 'yagmur_ic' : 'yagmur', (D.tunel ? 0 : D.garaj ? 0.3 : 0.42) * kis(D.yagmur * 1.2)); this._d('ruzgar', 'ruzgar', sur ? hz * hz * (D.ruzgar ? 0.75 : 0.42) : 0.04)?.perde?.(0.8 + hz * 0.7); this._d('yol', 'yol', sur && !o.hava ? hz * 0.34 : 0)?.perde?.(0.7 + hz * 0.6);
    this._d('lastik', 'lastik', sur && !o.hava && (o.drift || (o.elFreni && h > 8) || o.kaza) ? 0.42 : 0)?.perde?.(0.85 + hz * 0.35); this._d('sehir', 'sehir', D.deniz || D.tunel ? 0.05 : 0.16); this._d('dalga', 'dalga', D.deniz && !D.tunel ? 0.24 * (1 - hz * 0.6) : 0);
    const P = D.polis; this._d('siren', 'siren', P ? 0.42 : 0, P ? { p: [P.x, P.y + 1, P.z] } : {}); if (D.patron) this._d('patron', 'motor', 0.7, { p: [D.patron.x, D.patron.y, D.patron.z] })?.devir?.(0.42, 1); else this._d('patron', 'motor', 0); this._d('kaset', 'bant', D.kaset && D.kaset.uz < 60 ? 0.5 : 0, D.kaset ? { p: D.kaset.p } : {});
    for (const i of [0, 1]) { const y = D.yakin[i]; this._d('tr' + i, 'motor', y && sur ? 0.34 : 0, y ? { p: [y.x, y.y + 0.5, y.z] } : {})?.devir?.(0.2 + kis((y?.hiz || 0) / 40) * 0.3, 0.4); }
    // müzik
    if (D.garaj) this.muzik('bogaz', 0.12); else if (D.final || D.safak > 0.02) this.muzik('veda', D.final ? 0.8 : 0.25 + D.safak * 0.5); else if (D.sonuc) this.muzik('kazandin', 0.5); else if (D.kovalama) this.muzik('bogaz_kovalama', kis(0.6 + D.kovalama * 0.14 + (D.nitro ? 0.1 : 0))); else if (!D.hik && D.surus) this.muzik('bogaz_kovalama', D.son ? 0.95 : 0.45 + hz * 0.25); else this.muzik('bogaz', kis(0.22 + hz * 0.5 + (D.nitro ? 0.22 : 0)));
    // ara sıra şehir: vapur düdüğü, martı
    if (this.t > (this._dd ?? 14)) { this._dd = this.t + 24 + Math.random() * 30; if (D.deniz && !D.garaj) ses.cal(Math.random() < 0.6 ? 'sisDudugu' : 'marti', { guc: 0.32, p: [D.kam[0] - 60 + Math.random() * 120, 6, D.kam[2] + 90], menzil: 400, ref: 60 }); }
  }
  kapat() { for (const k in this.L) this.L[k].d.dur(0.2); this.L = {}; this.ses.temizle?.(); }
}
