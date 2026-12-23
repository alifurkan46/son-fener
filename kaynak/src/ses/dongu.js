// Sürekli sesler: yağmur, rüzgâr, dalga, ateş, motor (devirli), makine... 3B yer, güç ve perde canlı değişir.
import { DONGU, MOTOR_DEVIR } from './ortamsesi.js';
import { bul } from './efekt.js';
import { nokta, yanas } from './uzam.js';
const TAKMA = { 'rain-loop': 'yagmur', rainLoop: 'yagmur', rain: 'yagmur', 'yağmur': 'yagmur', 'rain-burst': 'yagmur', 'wind-loop': 'ruzgar', windLoop: 'ruzgar', wind: 'ruzgar', 'rüzgar': 'ruzgar', firtina: 'ruzgar', 'ocean-wave': 'dalga', oceanWave: 'dalga', dalgalar: 'dalga', waves: 'dalga', deniz: 'dalga', 'fire-crackle': 'ates', fireCrackle: 'ates', fire: 'ates', 'ateş': 'ates', mesale: 'ates', 'engine-idle': 'motor', engineIdle: 'motor', engine: 'motor', machine: 'makine', 'force-field': 'makine', forceField: 'makine', hum: 'makine', ugultu: 'istasyon', underwater: 'su', sualti: 'su', city: 'sehir', 'şehir': 'sehir', cave: 'magara', 'mağara': 'magara', furnace: 'firin', 'fırın': 'firin', conveyor: 'bant', tire: 'lastik', 'tire-screech': 'lastik', road: 'yol', 'yağmur_iç': 'yagmur_ic', yagmurIc: 'yagmur_ic' };
// Dönüşte dengeli duyulsun diye ses başına düzeltme (dB) ve 3B mesafeler
const OZ = { yagmur: [-3], yagmur_ic: [-2], ruzgar: [-1], dalga: [0, 9, 90], ates: [1, 3, 26], makine: [-1, 4, 32], istasyon: [-1], magara: [2], su: [-1], sehir: [0], gece: [1], fisilti: [1, 6, 45], gicirti: [0, 5, 40], bant: [-2, 3, 28], firin: [-1, 4, 32], lastik: [-2, 6, 80], yol: [-1, 5, 60], motor: [-1, 7, 130] };
export const donguAdlari = () => [...Object.keys(DONGU), 'motor'];

export class Donguler {
  constructor(ctx, uretim, { cikis, oda, dinleyici }) { Object.assign(this, { ctx, u: uretim, cikis, oda, d: dinleyici }); this.canli = new Set(); this.uyarilan = new Set(); }
  hazirla(l) { return Promise.all(l.map((a) => TAKMA[a] || a).flatMap((a) => (a === 'motor' ? MOTOR_DEVIR.map((_, i) => this._motor(i, 1).soz) : DONGU[a] ? [this._ortam(a, 1).soz] : []))); }
  _motor(i, o) { return this.u.iste('m:' + i, { tur: 'motor', no: i }, o); }
  _ortam(a, o) { return this.u.iste('d:' + a, { tur: 'dongu', ad: a }, o); }
  ac(ad0, { p = null, guc = 1, perde = 1, ref, menzil, gir = 0.5, yanki, doppler = true } = {}) {
    const ad = TAKMA[ad0] || ad0, c = this.ctx, motor = ad === 'motor', kendi = motor || DONGU[ad], b = kendi ? null : bul(ad0);
    if (!kendi && !b) { if (!this.uyarilan.has(ad0)) { this.uyarilan.add(ad0); console.warn('döngü bulunamadı:', ad0); } return { guc() {}, perde() {}, p() {}, devir() {}, dur() {} }; }
    const oz = OZ[ad] || [0, 5, 50], v = { ad, q: nokta(p), guc: +guc >= 0 ? +guc : 1, x: +perde || 1, ref: ref ?? oz[1] ?? 6, menzil: menzil ?? oz[2] ?? 60, db: 10 ** (oz[0] / 20), yanki: yanki ?? (p ? 0.4 : 0.06), dop: 1, doppler, yuk: 0.6, src: [], bitti: false, gir: c.createGain(), f: c.createBiquadFilter(), g: c.createGain(), pan: c.createStereoPanner(), y: c.createGain() };
    v.g.gain.value = 0; v.f.type = 'lowpass'; v.f.Q.value = 0.5; v.f.frequency.value = 20000; v.gir.connect(v.f); v.f.connect(v.g); v.g.connect(v.pan); v.pan.connect(this.cikis); v.g.connect(v.y); v.y.connect(this.oda); this.canli.add(v);
    const kaynak = (k, i) => { if (!k?.buf || v.bitti) return; const s = c.createBufferSource(), sg = c.createGain(); s.buffer = k.buf; s.loop = true; if (k.dongu) { s.loopStart = k.dongu[0]; s.loopEnd = k.dongu[1]; } s.connect(sg); sg.connect(v.gir); sg.gain.value = motor ? 0 : 1; s.start(0, Math.random() * (k.buf.duration * 0.9)); v.src[i] = { s, g: sg }; if (motor) this._devir(v, 0.02); else s.playbackRate.value = v.x; this._yerles(v, gir / 3); };
    if (motor) MOTOR_DEVIR.forEach((_, i) => { const k = this._motor(i, 10); k.buf ? kaynak(k, i) : k.soz.then(() => kaynak(k, i)); });
    else { const k = kendi ? this._ortam(ad, 10) : this.u.iste('l:' + b.ad, b.ek ? { tur: 'ek', ad: b.ad } : { tur: 'plink', ses: b.ses, dondur: !b.ses.loop }, 10); k.buf ? kaynak(k, 0) : k.soz.then(() => kaynak(k, 0)); }
    const self = this;
    return {
      guc(x) { x = +x; if (x >= 0 && Math.abs(x - v.guc) > 0.002) { v.guc = Math.min(4, x); self._yerles(v, 0.06); } },
      perde(x) { x = +x; if (x > 0 && Math.abs(x - v.x) > 0.0015) { v.x = Math.max(0.05, Math.min(8, x)); self._perde(v); } },
      // yalnız 'motor': u 0..1 (rölanti..kırmızı çizgi), yuk 0..1 (gaz)
      devir(u, yuk) { const x = Math.sqrt((900 + 6300 * Math.max(0, Math.min(1, +u || 0))) / 950); if (yuk !== undefined && Math.abs(yuk - v.yuk) > 0.01) { v.yuk = Math.max(0, Math.min(1, +yuk || 0)); v.ykD = true; } if (Math.abs(x - v.x) > 0.0015 || v.ykD) { v.ykD = false; v.x = x; self._perde(v); self._yerles(v, 0.06); } },
      p(x) { const y = nokta(x); if (y) { v.q = y; if (!self.d.var) return; } },
      dur(sn = 0.4) { self._kapat(v, sn); }, get calan() { return !v.bitti; },
    };
  }
  _perde(v) { if (v.ad === 'motor') this._devir(v, 0.045); else v.src[0]?.s.playbackRate.setTargetAtTime(v.x * v.dop, this.ctx.currentTime, 0.05); }
  // perde 1 = rölanti (950 dev/dk), 2.6 ≈ 6400. Devir = 950·x²
  _devir(v, sn) {
    const rpm = Math.max(650, Math.min(7800, 950 * v.x * v.x)), t = this.ctx.currentTime, D = MOTOR_DEVIR; let i = 0; while (i < D.length - 2 && rpm > D[i + 1]) i++; const u = Math.max(0, Math.min(1, Math.log(rpm / D[i]) / Math.log(D[i + 1] / D[i])));
    v.src.forEach((q, j) => { yanas(q.g.gain, j === i ? Math.cos((u * Math.PI) / 2) : j === i + 1 ? Math.sin((u * Math.PI) / 2) : 0, t, sn); if (Math.abs(j - i - 0.5) < 2) yanas(q.s.playbackRate, (rpm / D[j]) * v.dop, t, sn, 0.0015); });
  }
  _yerles(v, sn, dt = 0) {
    if (v.bitti) return; const y = v.q && this.d.var ? this.d.hesap(v.q, v.ref, v.menzil) : { g: 1, pan: 0, kes: 20000, uz: 0 }, t = this.ctx.currentTime, m = v.ad === 'motor', G = y.g * v.guc * v.db * (m ? 0.6 + 0.4 * v.yuk : 1);
    yanas(v.g.gain, G, t, sn); yanas(v.pan.pan, y.pan, t, Math.min(sn, 0.1), 0.02); yanas(v.f.frequency, m ? Math.min(y.kes, 1500 + 9000 * v.yuk) : y.kes, t, 0.05, 0.03); yanas(v.y.gain, v.yanki, t, 0.1);
    if (dt > 0 && v.q && v.doppler && (m || v.ad === 'yol')) { const hiz = v.uz === undefined ? 0 : (y.uz - v.uz) / dt; v.hz = (v.hz || 0) * 0.8 + Math.max(-70, Math.min(70, hiz)) * 0.2; const d = 340 / (340 + v.hz); if (Math.abs(d - v.dop) > 0.003) { v.dop = d; this._perde(v); } } v.uz = y.uz;
  }
  guncelle(dt) { for (const v of this.canli) if (v.q) this._yerles(v, 0.05, dt); }
  _kapat(v, sn) { if (v.bitti) return; v.bitti = true; this.canli.delete(v); const t = this.ctx.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, Math.max(0.01, sn / 4)); const l = v.src.filter(Boolean), at = () => { for (const q of l) { q.s.disconnect(); q.g.disconnect(); } for (const n of [v.gir, v.f, v.g, v.pan, v.y]) n.disconnect(); }; if (!l.length) return at(); let kalan = l.length; for (const q of l) { q.s.onended = () => { if (!--kalan) at(); }; q.s.stop(t + sn * 1.6 + 0.02); } }
  hepsiniKes(sn = 0.4) { for (const v of [...this.canli]) this._kapat(v, sn); }
}
