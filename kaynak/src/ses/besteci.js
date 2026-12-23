// Besteci: parça tanımını ölçü ölçü notaya çevirir ve Web Audio'da çalar. Katmanlar gerilime göre ölçü (ya da yarım ölçü) başında açılıp kapanır.
import { cozumle, akorlar, hz, perde } from './nota.js';
import { CALGI } from './calgilar.js';
import { rast } from './dsp.js';

export const dogru = (l, x) => { if (typeof l === 'number') return l; if (x <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (x <= l[i][0]) { const [a, b] = l[i - 1], [c, d] = l[i]; return b + ((d - b) * (x - a)) / (c - a); } return l[l.length - 1][1]; };
const dB = (x) => 10 ** (x / 20);

// ---- hazırlık: metinleri bir kez çöz, ölçüleri denetle ----
export function hazirla(p) {
  if (p._hazir) return p;
  p.olcu = p.vurus.reduce((a, b) => a + b, 0);
  p.adimSn = 60 / p.bpm / 4;
  p.yasak = (p.yasak || []).map((s) => Math.round(perde(s + '4')) % 12);
  p.diziPc = p.dizi ? p.dizi.split(' ').map((s) => ((perde(s + '4') % 12) + 12) % 12).sort((a, b) => a - b) : null;
  for (const ad in p.bolumler) {
    const b = p.bolumler[ad]; b.ad = ad; b.akorlar = akorlar(b.akor); b.uz = b.akorlar.length; b.parti = {};
    for (const k in b.nota || {}) { const n = cozumle(b.nota[k], p.olcu, `${p.ad}/${ad}/${k}`); if (n.boy !== b.uz * p.olcu) throw new Error(`${p.ad}/${ad}/${k}: ${n.boy / p.olcu} ölçü, akorlar ${b.uz}`); if (!p.katmanlar.some((q) => q.id === k)) throw new Error(`${p.ad}/${ad}: katman yok ${k}`); b.parti[k] = n; }
  }
  for (const k of p.katmanlar) {
    k.id ||= k.c; k.g ||= [[0, 1]]; if (typeof k.g === 'number') k.g = [[0, k.g]];
    const bak = (d, ad) => { if (d.length % p.olcu) throw new Error(`${p.ad}/${k.id}/${ad}: desen ${d.length} adım, ölçü ${p.olcu}`); };
    if (k.desen) { if (typeof k.desen === 'string') k.desen = { '*': k.desen }; for (const a in k.desen) if (k.desen[a]) bak(k.desen[a], a); }
    if (k.kit) for (const a in k.kit) for (const v in k.kit[a]) bak(k.kit[a][v], a + '.' + v);
    for (const c of k.kit ? Object.values(k.kit).flatMap((o) => Object.keys(o)) : [k.c]) if (!CALGI[c]) throw new Error(`${p.ad}: çalgı yok ${c}`);
  }
  for (const s of p.sira) if (!p.bolumler[s]) throw new Error(`${p.ad}: bölüm yok ${s}`);
  p._hazir = true; return p;
}
const tonlar = (a, lo, hi, yasak) => { const l = []; for (let n = lo; n <= hi; n++) if (a.sesler.includes(n % 12) && !yasak.includes(n % 12)) l.push(n); return l; };
// Akor yayılımı: önceki akora en az hareketle bağlan
function yay(a, k, on, yasak) {
  const [lo, hi] = k.alan || [55, 74], n = k.ses_ || 3, l = tonlar(a, lo, hi, yasak), c = (lo + hi) / 2; let en = null, ep = 1e9;
  for (let i = 0; i + n <= l.length || i === 0; i++) { const v = l.slice(i, i + n); if (!v.length) break; const m = v.reduce((x, y) => x + y, 0) / v.length; let u = Math.abs(m - c) * 0.25; if (on) for (const x of v) u += Math.min(...on.map((y) => Math.abs(x - y))); if (u < ep) { ep = u; en = v; } }
  return en || [lo + ((a.kok - lo % 12 + 12) % 12)];
}
// Bir katmanın bir ölçülük notaları: [{ a: adım, s: süre, n: midi, h: hız, m, c?, on? }]
export function olcuUret(p, k, b, i, r, bellek, sonraki) {
  const S = p.olcu, ak = b.akorlar[i], bolum = Math.floor(S / ak.length), cikis = [], akorAt = (a) => ak[Math.min(ak.length - 1, Math.floor(a / bolum))];
  if (k.bolum && !k.bolum.includes(b.ad)) return cikis;
  const vurgu = (a) => { let t = 0; for (let v = 0; v < p.vurus.length; v++) { if (a === t) return v === 0 ? 1 : 0.92; t += p.vurus[v]; } return a % 2 ? 0.74 : 0.82; };
  if (k.kit) {
    const dolgu = k.kit.dolgu && i === b.uz - 1 && b.uz >= 4, d = dolgu ? k.kit.dolgu : k.kit[b.ad] || k.kit['*']; if (!d) return cikis;
    for (const v in d) { const s = d[v], o = (i * S) % s.length; for (let a = 0; a < S; a++) { const c = s[o + a]; if (c === '.') continue; const h = c === 'X' ? 1 : c === 'x' ? 0.75 : c === 'o' ? 0.48 : c === '?' ? (r() < 0.45 ? 0.4 : 0) : 0.28; if (h) cikis.push({ a, s: 2, n: 60, h, c: v, m: '' }); } }
    return cikis;
  }
  const pt = b.parti[k.id] || (k.ayni && b.parti[k.ayni]);
  if (pt) {
    const bas = i * S;
    for (let j = 0; j < pt.length; j++) { const e = pt[j]; if (e.a < bas || e.a >= bas + S) continue;
      let m = e.m; if (k.sus && !m && e.s >= 4 && r() < k.sus) m = "'"; // kendiliğinden çarpma: her tekrar biraz farklı
      cikis.push({ a: e.a - bas, s: e.s, n: e.n + (k.kay || 0), h: vurgu(e.a - bas) * (m.includes('^') ? 1.15 : 1), m, on: j ? pt[j - 1].n + (k.kay || 0) : null }); }
    if (k.titret) { const l = []; for (const e of cikis) { if (!e.m.includes('*') && e.s < k.titret) { l.push(e); continue; } const w = k.vurma || 2; for (let a = 0; a < e.s; a += w) l.push({ ...e, a: e.a + a, s: w, h: e.h * (a ? 0.55 + 0.25 * Math.min(1, a / e.s) : 1), m: a ? '' : e.m }); } return l; }
    return cikis;
  }
  if (k.tarz === 'melodi' || k.ayni) return cikis;
  if (k.tarz === 'dem') { const uy = bellek._uyan === k.id; if (i === 0 || k.herOlcu || uy) for (const n of k.notalar) cikis.push({ a: 0, s: S * (k.herOlcu ? 1 : b.uz - i), n, h: 0.9, m: '' }); return cikis; }
  if (k.tarz === 'rastgele') { // seyrek, akordan seçilen ışıltılar
    const l = tonlar(ak[0], k.alan[0], k.alan[1], p.yasak); for (let a = 0; a < S; a += k.aralik || 4) if (l.length && r() < (k.olasilik ?? 0.25)) cikis.push({ a, s: 4, n: l[Math.floor(r() * l.length)], h: 0.45 + 0.5 * r(), m: '' }); return cikis;
  }
  const desen = k.desen && (b.ad in k.desen ? k.desen[b.ad] : k.desen['*']);
  if (k.tarz === 'akor' && !desen) { for (let c = 0; c < ak.length; c++) { bellek[k.id] = yay(ak[c], k, bellek[k.id], p.yasak); // aynı akor sürüyorsa bağlı kal
      const surer = c === 0 && i > 0 && bellek._uyan !== k.id && k.bagli !== false && b.akorlar[i - 1].at(-1).ad === ak[0].ad; if (surer) continue; let s = c === ak.length - 1 ? S - c * bolum : bolum; if (c === ak.length - 1 && k.bagli !== false) for (let j = i + 1; j < b.uz && b.akorlar[j].length === 1 && b.akorlar[j][0].ad === ak[c].ad; j++) s += S; for (const n of bellek[k.id]) cikis.push({ a: c * bolum, s, n, h: 0.85, m: '' }); } return cikis; }
  if (!desen) return cikis;
  const o = (i * S) % desen.length;
  for (let a = 0; a < S; a++) {
    const c = desen[o + a]; if (c === '.' || c === '-') continue; let s = 1; while (a + s < S && desen[o + a + s] === '-') s++;
    const kr = akorAt(a), h = vurgu(a);
    if (k.tarz === 'bas') {
      const lo = k.lo ?? 33, bul = (pc) => lo + ((pc - (lo % 12) + 12) % 12), kok = bul(kr.bas); let n = c === '1' ? kok : c === '8' ? kok + 12 : c === '5' ? kok + ((kr.bes - kr.bas + 12) % 12) : c === '4' ? kok - ((kr.bas - kr.bes + 12) % 12) : c === '3' ? kok + ((kr.uc - kr.bas + 12) % 12) : null;
      if (c === 'y') { const sn = bul((b.akorlar[i + 1]?.[0] || sonraki || kr).bas); n = sn + (kok > sn ? 2 : -2); if (p.diziPc && !p.diziPc.some((q) => Math.abs(q - (n % 12)) < 0.5)) n += kok > sn ? -1 : 1; }
      if (n !== null) cikis.push({ a, s, n, h, m: '' });
    } else if (k.tarz === 'arp') { const l = tonlar(kr, (k.alan || [57, 84])[0], (k.alan || [57, 88])[1] + 12, p.yasak), n = l[parseInt(c, 36)]; if (n !== undefined) cikis.push({ a, s, n, h, m: '' }); }
    else if (k.tarz === 'akor') { bellek[k.id] = yay(kr, k, bellek[k.id], p.yasak); const g = c === 'X' ? 1 : c === 'x' ? 0.75 : 0.5; bellek[k.id].forEach((n, j) => cikis.push({ a, s, n, h: g, m: k.tara ? 'T' + j : '' })); }
  }
  return cikis;
}
export const kokNota = (c, n) => { const g = CALGI[c].adim || 3; return Math.round(n / g) * g; };
export const calgiIste = (u, c, n, onc) => { const v = CALGI[c].vurmali, k = v ? 60 : kokNota(c, n); return u.iste(`c:${c}:${v ? 0 : k}`, { tur: 'calgi', ad: c, f: v ? 100 : hz(k) }, onc); };
// Parçanın kullandığı bütün örnekler; ilk iki bölüm ve açık katmanlar öne alınır.
export function gerekli(p, g = 0.5) {
  hazirla(p); const m = new Map(), r = rast(3);
  [...new Set(p.sira)].forEach((ad, bi) => { const b = p.bolumler[ad], bel = {}; for (let i = 0; i < b.uz; i++) for (const k of p.katmanlar) { const once = bi < 2 && dogru(k.g, g) > 0.02 ? 2 : 1; for (const e of olcuUret(p, k, b, i, r, bel)) { const c = e.c || k.c, v = CALGI[c].vurmali ? 60 : kokNota(c, e.n), a = c + ':' + v; if ((m.get(a)?.[2] || 0) < once) m.set(a, [c, v, once]); } } });
  for (const [c] of p.yuksel || []) if (!m.has(c + ':60')) m.set(c + ':60', [c, 60, 1]);
  return [...m.values()];
}

export class Calan {
  // cikis: müzik yolu, yanki: ortak salon yankısı girişi
  constructor(ctx, p, { cikis, yanki, uretim, gerilim = 0, tohum = (Math.random() * 1e9) | 0, tek = false }) {
    hazirla(p); this.ctx = ctx; this.p = p; this.u = uretim; this.r = rast(tohum); this.gerilim = gerilim; this.g = gerilim; this.tek = tek; this.sesler = new Set(); this.kacan = 0; this.bellek = {}; this.notaSayisi = 0; this.bittiMi = false;
    const G = (v = 1) => { const n = ctx.createGain(); n.gain.value = v; return n; };
    this.ana = G(dB(p.seviye || 0)); this.sol = G(1); this.sol.connect(this.ana); this.ana.connect(cikis);
    this.yk = G(dB(p.seviye || 0)); this.yk.connect(yanki); this.dugum = [this.ana, this.sol, this.yk];
    if (p.eko) { const [a, geri, mi] = p.eko, d = ctx.createDelay(2), f = ctx.createBiquadFilter(), gb = G(geri), c = G(mi), pn = ctx.createStereoPanner(); f.type = 'lowpass'; f.frequency.value = 2600; d.delayTime.value = Math.min(1.9, a * p.adimSn); pn.pan.value = 0.35; this.eko = G(1); this.eko.connect(d); d.connect(f); f.connect(gb); gb.connect(d); f.connect(c); c.connect(pn); pn.connect(this.sol); this.dugum.push(d, f, gb, c, pn, this.eko); }
    this.kat = p.katmanlar.map((k) => {
      const gir = G(1), duz = G(0), pan = ctx.createStereoPanner(); pan.pan.value = k.yon || 0; let uc = gir, fl = null;
      if (k.filtre) { fl = ctx.createBiquadFilter(); fl.type = k.filtre.tur || 'lowpass'; fl.Q.value = k.filtre.q || 0.7; fl.frequency.value = dogru(k.filtre.f, gerilim); gir.connect(fl); uc = fl; }
      uc.connect(duz); duz.connect(pan); pan.connect(this.sol); const l = [gir, duz, pan]; if (fl) l.push(fl);
      if (k.yanki) { const y = G(k.yanki); pan.connect(y); y.connect(this.yk); l.push(y); }
      if (k.eko && this.eko) { const y = G(k.eko); pan.connect(y); y.connect(this.eko); l.push(y); }
      let lfo = null; const vib = CALGI[k.c]?.vib; if (vib && k.vib !== 0) { lfo = ctx.createOscillator(); lfo.frequency.value = vib[0]; lfo.start(); l.push(lfo); }
      this.dugum.push(...l); return { k, gir, duz, fl, lfo, vib: (k.vib ?? 1) * (vib?.[1] || 0), hedef: 0, olaylar: [] };
    });
    this.sIdx = 0; this.bIdx = 0; this.vIdx = 0; this.tur = 0; this.t = null; this.olcuNo = 0;
  }
  hazirlik(oncelik = 1) { // -> { ilk: Promise, hepsi: Promise }
    const l = gerekli(this.p, this.gerilim).map(([c, n, o]) => [calgiIste(this.u, c, n, oncelik + o), o]);
    this.kayitlar = l.map((x) => x[0]);
    return { ilk: Promise.all(l.filter((x) => x[1] === 2).map((x) => x[0].soz)), hepsi: Promise.all(l.map((x) => x[0].soz)) };
  }
  basla(t) { this.t = t; this.t0 = t; for (const q of this.kat) { q.hedef = dogru(q.k.g, this.gerilim); q.duz.gain.setValueAtTime(q.hedef * dB(q.k.ses || 0), t); } this.g = this.gerilim; }
  get bolum() { return this.p.bolumler[this.p.sira[this.sIdx]]; }
  // ufuk zamanına kadar olan vuruşları yerleştirir
  planla(ufuk) {
    let koru = 0;
    while (this.t !== null && !this.bittiMi && this.t < ufuk && koru++ < 5000) {
      const p = this.p, b = this.bolum;
      if (this.t < this.ctx.currentTime - 0.6) { this._kay(); continue; } // sekme uyumuş: geçmişi üst üste çalma
      if (this.bitisT && this.t >= this.bitisT - 0.01) { this.bittiMi = true; break; }
      if (this.vIdx === 0) { const sn = p.bolumler[p.sira[this.sIdx + 1] ?? p.sira[p.donus || 0]]; for (const q of this.kat) { const acik = dogru(q.k.g, this.gerilim) > 0.015; this.bellek._uyan = acik && !(q.hedef > 0.015) ? q.k.id : null; q.olaylar = acik || q.hedef > 0.015 ? olcuUret(p, q.k, b, this.bIdx, this.r, this.bellek, sn?.akorlar[0]?.[0]) : []; } }
      const orta = this.vIdx === Math.ceil(p.vurus.length / 2) && p.olcu * p.adimSn > 1.9; // uzun ölçülerde yarıda da tepki ver
      if (this.vIdx === 0 || (orta && Math.abs(this.gerilim - this.g) > 0.12)) this._gecis(this.vIdx === 0);
      const a0 = p.vurus.slice(0, this.vIdx).reduce((x, y) => x + y, 0), a1 = a0 + p.vurus[this.vIdx], baz = this.t - a0 * p.adimSn;
      for (const q of this.kat) if (q.hedef > 0.015) for (const e of q.olaylar) if (e.a >= a0 && e.a < a1) this._cal(q, e, baz + this._salla(e.a) * p.adimSn);
      this._ilerle(a1 - a0);
    }
  }
  _salla(a) { const s = this.p.salla || 0; return a % 2 ? a + s : a; }
  _ilerle(ad) { const p = this.p; this.t += ad * p.adimSn; if (++this.vIdx >= p.vurus.length) { this.vIdx = 0; this.olcuNo++; if (++this.bIdx >= this.bolum.uz) { this.bIdx = 0; if (++this.sIdx >= p.sira.length) { this.sIdx = p.donus || 0; this.tur++; if (this.tek) this.bittiMi = true; } } } }
  _kay() { this._ilerle(this.p.vurus[this.vIdx]); for (const q of this.kat) if (this.vIdx === 0) q.olaylar = []; }
  _gecis(bas) {
    const g = this.gerilim, onceki = this.g, t = this.t, sn = Math.min(1.2, this.p.olcu * this.p.adimSn * 0.3);
    for (const q of this.kat) {
      const h = dogru(q.k.g, g); if (Math.abs(h - q.hedef) > 0.004) { q.duz.gain.cancelScheduledValues(t); q.duz.gain.setTargetAtTime(h * dB(q.k.ses || 0), t, h > q.hedef ? sn * 0.18 : sn * 0.45); if (q.hedef <= 0.015 && h > 0.015 && !bas) { this.bellek._uyan = q.k.id; q.olaylar = olcuUret(this.p, q.k, this.bolum, this.bIdx, this.r, this.bellek); } q.hedef = h; }
      if (q.fl) q.fl.frequency.setTargetAtTime(dogru(q.k.filtre.f, g), t, sn * 0.6);
    }
    if (g - onceki > 0.22 && this.p.yuksel && this.olcuNo > 0) for (const [c, v] of this.p.yuksel) this._ornek({ c, t, n: 60, h: v, cikis: this.sol, yanki: 0.35 });
    this.g = g;
  }
  _cal(q, e, t) {
    const p = this.p, k = q.k, c = e.c || k.c, C = CALGI[c], adim = p.adimSn, tar = e.m[0] === 'T' ? +e.m.slice(1) * (k.tara || 0.012) : 0;
    t += tar + (this.r() - 0.5) * (k.insan ?? 0.008); const h = e.h * (0.93 + 0.14 * this.r()); let sure = e.s * adim * (e.m.includes('.') ? 0.45 : k.boy || 0.98);
    this._ornek({ c, t, n: e.n, h: h * (k.hiz || 1), sure, q, cikis: q.gir, m: e.m, on: e.on, kes: C.surekli || k.sustur });
  }
  _ust(n) { const d = this.p.diziPc; if (!d) return n + 2; const pc = n % 12; for (const x of d) if (x > pc + 0.6) return n + x - pc; return n + 12 + d[0] - pc; }
  _ornek({ c, t, n, h, sure = 1, q, cikis, m = '', on = null, kes = false, yanki = 0 }) {
    const ctx = this.ctx, C = CALGI[c], v = C.vurmali; let kn = v ? 60 : kokNota(c, n), k = calgiIste(this.u, c, n, 5);
    if (!k.buf) { this.kacan++; let bul = null; if (!v) for (let d = 1; d < 4 && !bul; d++) for (const y of [-d, d]) { const z = this.u.kutu.get(`c:${c}:${kn + y * (C.adim || 3)}`); if (z?.buf) { bul = z; kn += y * (C.adim || 3); break; } } if (!bul) return; k = bul; }
    const gec = ctx.currentTime - t; if (gec > 0.09) { if (!C.surekli || gec > sure * 0.6) return; sure -= gec; h *= 0.9; } // geç kalan vuruşları yığma, uzun notaya ortadan gir
    t = Math.max(t, ctx.currentTime + 0.002);
    const s = ctx.createBufferSource(), g = ctx.createGain(), hz1 = v ? 1 + (this.r() - 0.5) * 0.03 : 2 ** ((n - kn) / 12); s.buffer = k.buf; const R = s.playbackRate; R.setValueAtTime(hz1, t);
    if (!v) {
      if (m.includes('/') && on !== null) { R.setValueAtTime(2 ** ((on - kn) / 12), t); R.exponentialRampToValueAtTime(hz1, t + Math.min(0.13, sure * 0.4)); }
      else if (m.includes("'")) { R.setValueAtTime(2 ** ((this._ust(n) - kn) / 12), t); R.setValueAtTime(hz1, t + Math.min(0.055, sure * 0.3)); }
      else if (m.includes('~')) { const u = 2 ** ((this._ust(n) - kn) / 12); let i = 0; for (let x = t + 0.07; x < t + sure * 0.8; x += 0.068) R.setValueAtTime(i++ % 2 ? hz1 : u, x); R.setValueAtTime(hz1, t + sure * 0.82); }
      else if (C.vib && this.r() < 0.35) { R.setValueAtTime(hz1 * 0.985, t); R.exponentialRampToValueAtTime(hz1, t + 0.07); } // hafif alttan giriş
    }
    let bit = t + (k.buf.duration / hz1), dur = 0;
    if (kes) {
      const br = C.birak || 0.1; if (C.surekli) { s.loop = true; s.loopStart = k.dongu[0]; s.loopEnd = k.dongu[1]; }
      const y = Math.max(0.03, sure); g.gain.setValueAtTime(h, t); if (C.surekli && y > 0.7 && q?.lfo) { g.gain.setValueAtTime(h * 0.8, t); g.gain.linearRampToValueAtTime(h, t + y * 0.45); g.gain.linearRampToValueAtTime(h * 0.82, t + y); }
      const son = t + y; if (C.surekli || son < bit) { g.gain.setTargetAtTime(0, son, br / 3.2); bit = Math.min(C.surekli ? 1e9 : bit, son + br * 2.2); dur = bit; }
    } else g.gain.setValueAtTime(h, t);
    let vg = null; if (q?.lfo && sure > 0.34) { vg = ctx.createGain(); vg.gain.setValueAtTime(0, t + 0.16); vg.gain.linearRampToValueAtTime(q.vib, t + Math.min(0.6, sure * 0.7)); q.lfo.connect(vg); vg.connect(s.detune); }
    s.connect(g); g.connect(cikis); let yg = null; if (yanki) { yg = ctx.createGain(); yg.gain.value = yanki; g.connect(yg); yg.connect(this.yk); }
    s.start(t); if (dur) s.stop(dur); this.notaSayisi++; const kay = { s, g, bit }; this.sesler.add(kay);
    s.onended = () => { this.sesler.delete(kay); s.disconnect(); g.disconnect(); if (yg) yg.disconnect(); if (vg) { (() => { try { q.lfo.disconnect(vg); } catch { /* bağ zaten kopmuş */ } })(); vg.disconnect(); } };
  }
  // t anında başlayarak sn saniyede söner, sonra her şeyi bırakır
  bitir(t, sn = 1.6) {
    if (this.kapaniyor) return; this.kapaniyor = true; this.bitisT = t; for (const n of [this.ana, this.yk]) { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(0, t, sn / 4); }
    const bek = Math.max(0, t + sn * 1.6 - this.ctx.currentTime) * 1000; this._son = setTimeout(() => this.kapat(), bek);
  }
  kapat() { clearTimeout(this._son); this.bittiMi = true; for (const v of this.sesler) { try { v.s.onended = null; v.s.stop(); v.s.disconnect(); v.g.disconnect(); } catch {} } this.sesler.clear(); for (const q of this.kat) q.lfo?.stop(); for (const n of this.dugum) n.disconnect(); this.dugum = []; this.kapandi = true; }
  sonrakiOlcu() { if (this.t === null) return null; const p = this.p; let t = this.t; for (let v = this.vIdx; v && v < p.vurus.length; v++) t += p.vurus[v] * p.adimSn; return t; }
}
