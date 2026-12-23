// SES MOTORU. Kullanım: import { ses } from '../ses/index.js'  (varsayılan dışa aktarım da aynı nesne)
//  ses.cal(ad, { p, guc, perde, gecikme })  -> { dur(sn), guc(x), perde(x), p(x), calan } | null
//      plinkfx adları ('hit-heavy' ya da 'hitHeavy') ve ek sesler: can, canKucuk, sisDudugu, yanki, fenerAc, fenerKapa, kopru, marti, kurek, telsiz, golge, buyukDalga, radyoAra
//  ses.dongu(ad, { p, guc, perde }) -> { guc(x), perde(x), p(x), dur(sn), devir(u, gaz) }
//      yagmur yagmur_ic ruzgar dalga ates motor makine istasyon magara su sehir gece fisilti gicirti bant firin lastik yol (+ her plinkfx sesi)
//      motor: perde(1) rölanti .. perde(2.7) kırmızı çizgi; ya da devir(0..1, gaz 0..1). p verilen araçta doppler kendiliğinden.
//  ses.muzik(tema | null, { gerilim, hemen }) ; ses.gerilim(0..1) ; ses.dinleyici(p, yaw) her karede (kendi içinde 25 Hz'e seyreltir) ; ses.ayar({ ana, muzik, efekt }) 0..1
//  ses.mekan('acik'|'magara'|'oda'|'metal') ; ses.nota(calgi, 'a4' | midi, { guc, sure, p }) ; ses.hazirla({ efektler, donguler, temalar }) ; ses.bastir(oran, sn)
//  ses.baslat() ilk dokunuşta (kendiliğinden de olur) ; muzik(undefined) çalana dokunmaz, muzik(null) susturur
//  ses.agda(true|false) ağ oyunu sürüyor mu (sekme gizliyken susma) ; ses.sustur(true|false) ; ses.yukleniyor(true|false) ağır yükleme sırasında müzik takılmasın ; ses.temizle() oyun kapanırken ; ses.durum()
import { Uretim } from './uretim.js';
import { Calan, calgiIste, hazirla as parcaHazirla } from './besteci.js';
import { Efektler, HAZIR, bul, adlar } from './efekt.js';
import { Donguler, donguAdlari } from './dongu.js';
import { Dinleyici, nokta } from './uzam.js';
import { TEMALAR } from './temalar/index.js';
import { perde as notaPerde } from './nota.js';
import { CALGI } from './calgilar.js';

const kis = (x, v = 1) => (Number.isFinite(+x) ? Math.max(0, Math.min(1, +x)) : v);
const MEKAN = { acik: 0.2, magara: 0.75, oda: 0.4, metal: 0.58 };
const BOS = { guc() {}, perde() {}, p() {}, devir() {}, dur() {}, calan: false };

export class SesMotoru {
  // ctx verilirse (OfflineAudioContext) onun üstünde kurulur
  constructor(ctx = null) { this._ctx = ctx; this._kurulu = false; this._ay = { ana: 0.9, muzik: 0.7, efekt: 0.9 }; this._d = new Dinleyici(); this._ger = 0; this._tema = null; this._mekan = 'acik'; this._ag = null; this._eski = []; this._radyo = -1; this._sus = false; this._bekD = new Set(); if (!ctx && typeof window !== 'undefined' && typeof document !== 'undefined') this._kilitAc(); }
  get var() { return this._kurulu || !!this._ctx || typeof globalThis.AudioContext !== 'undefined'; }
  get ctx() { this._kur(); return this._ctx; }
  _kilitAc() {
    const ac = () => { this._kur(); if (this._ctx?.state === 'suspended' && !(document.hidden && !this._agda())) this._ctx.resume().catch(() => {}); };
    this._acici = ac; for (const o of ['pointerdown', 'keydown', 'touchend', 'gamepadconnected']) addEventListener(o, ac, { capture: true, passive: true });
    this._gizli = () => { if (!this._kurulu) return; if (document.hidden) { if (!this._agda()) this._ctx.suspend().catch(() => {}); else this._tikla(); } else this._ctx.resume().catch(() => {}); }; document.addEventListener('visibilitychange', this._gizli);
  }
  _agda() { if (this._ag !== null) return this._ag; const o = globalThis.__sf?.oturum; return !!o && (o.durum === 'bagli' || o.durum === 'koptu'); }
  _kur() {
    if (this._kurulu || this._olmaz) return; const Ctx = globalThis.AudioContext; if (!this._ctx && !Ctx) { this._olmaz = true; return; }
    let c; try { c = this._ctx ||= new Ctx({ latencyHint: 'interactive' }); } catch (h) { this._olmaz = true; console.warn('ses açılamadı', h); return; } this._kurulu = true;
    const G = (v = 1) => { const n = c.createGain(); n.gain.value = v; return n; };
    // Yol: müzik/efekt -> ana -> sınırlayıcı -> yumuşak tavan -> çıkış
    this._ana = G(0); this._mz = G(0); this._mzB = G(1); this._ef = G(0); this._odaG = G(1); this._odaC = G(1); this._salG = G(1);
    const sn = (this._sinir = c.createDynamicsCompressor()); sn.threshold.value = -5; sn.knee.value = 3; sn.ratio.value = 20; sn.attack.value = 0.002; sn.release.value = 0.16;
    const on = G(0.45), sh = c.createWaveShaper(), n = 4097, e = new Float32Array(n); for (let i = 0; i < n; i++) { const x = ((i / (n - 1)) * 2 - 1) / 0.45, a = Math.abs(x); e[i] = Math.sign(x) * (a < 0.8 ? a : 0.8 + 0.17 * Math.tanh((a - 0.8) / 0.17)); } sh.curve = e;
    const hp = c.createBiquadFilter(), hs = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38; hs.type = 'highshelf'; hs.frequency.value = 4800; hs.gain.value = 3; this._mzB.connect(hp); hp.connect(hs); hs.connect(this._mz); // derin uğultuyu kes, biraz hava ekle
    this._mz.connect(this._ana); this._ef.connect(this._ana); this._odaC.connect(this._ef); this._ana.connect(sn); sn.connect(on); on.connect(sh); sh.connect(c.destination); this._son = sh;
    this._ayarla(0); this.u = new Uretim(c.sampleRate, Math.max(1, Math.min(3, (globalThis.navigator?.hardwareConcurrency || 4) >> 1)));
    const sal = (this._salon = c.createConvolver()); sal.normalize = false; const sg = G(0.42); this._salG.connect(sal); sal.connect(sg); sg.connect(this._mzB);
    this.u.iste('o:salon', { tur: 'oda', ad: 'salon' }, 30).soz.then((k) => k && (sal.buffer = k.buf));
    this._e = new Efektler(c, this.u, { cikis: this._ef, oda: this._odaG, dinleyici: this._d, bastir: (o, s, t) => this.bastir(o, s, t) }); this._dg = new Donguler(c, this.u, { cikis: this._ef, oda: this._odaG, dinleyici: this._d });
    this._odaKur(this._mekan); if (!this._cevrimdisi) { this._e.hazirla(HAZIR, 0); this._saat = setInterval(() => this._tikla(), 60); }
  }
  _ayarla(sn = 0.05) { if (!this._kurulu) return; const t = this._ctx.currentTime, e = (x) => x ** 1.7; for (const [n, v] of [[this._ana, this._sus ? 0 : e(this._ay.ana) * 0.92], [this._mz, e(this._ay.muzik) * 1.55], [this._ef, e(this._ay.efekt) * 1.3]]) sn ? n.gain.setTargetAtTime(v, t, sn) : (n.gain.value = v); }
  _calisir() { this._kur(); return this._kurulu && (this._cevrimdisi || this._ctx.state === 'running'); }

  // ---- efektler ----
  cal(ad, o) { if (!this._calisir()) return null; return this._e.cal(ad, o || {}); }
  dongu(ad, o) { // ses henüz kilitliyse bile döngü kurulur, kilit açılınca duyulur
    this._kur(); if (!this._kurulu) return { ...BOS }; return this._dg.ac(ad, o || {});
  }
  nota(calgi, nota, { guc = 1, sure = 1.2, p = null, yanki = 0.35, gecikme = 0 } = {}) {
    if (!this._calisir() || !CALGI[calgi]) return; const n = typeof nota === 'number' ? nota : notaPerde(nota), k = calgiIste(this.u, calgi, n, 25), c = this._ctx, C = CALGI[calgi], t0 = c.currentTime + gecikme;
    const cal = () => { if (!k.buf) return; const gr = C.adim || 3, kn = C.vurmali ? n : Math.round(n / gr) * gr, s = c.createBufferSource(), g = c.createGain(), pn = c.createStereoPanner(), y = c.createGain(), q = nokta(p), yr = q && this._d.var ? this._d.hesap(q, 8, 60) : { g: 1, pan: 0 }, t = Math.max(t0, c.currentTime), br = C.birak || 0.1; s.buffer = k.buf; s.playbackRate.value = 2 ** ((n - kn) / 12); if (C.surekli) { s.loop = true; [s.loopStart, s.loopEnd] = k.dongu; } g.gain.setValueAtTime(guc * yr.g * 0.9, t); g.gain.setTargetAtTime(0, t + sure, br / 3); pn.pan.value = yr.pan; y.gain.value = yanki; s.connect(g); g.connect(pn); pn.connect(this._ef); g.connect(y); y.connect(this._salG); s.start(t); s.stop(t + sure + br * 2.5); s.onended = () => { for (const x of [s, g, pn, y]) x.disconnect(); }; };
    k.buf ? cal() : k.soz.then(() => { if (c.currentTime - t0 < 0.4) cal(); });
  }
  dinleyici(p, yaw) { const an = performance.now(), dt = Math.min(0.2, (an - (this._dt || an)) / 1000); if (this._dt && dt < 0.04) { this._d.koy(p, yaw); return; } this._dt = an; this._d.koy(p, yaw); if (this._kurulu) { this._e.guncelle(); this._dg.guncelle(dt); } }
  mekan(ad, sn = 0.8) { if (!(ad in MEKAN) || ad === this._mekan) return; this._mekan = ad; if (this._kurulu) this._odaKur(ad, sn); }
  _odaKur(ad, sn = 0.8) {
    const c = this._ctx; this.u.iste('o:' + ad, { tur: 'oda', ad }, 15).soz.then((k) => { if (!k || this._mekan !== ad || this._oda?.ad === ad) return; const t = c.currentTime, v = c.createConvolver(), g = c.createGain(); v.normalize = false; v.buffer = k.buf; g.gain.value = 0; g.gain.setTargetAtTime(MEKAN[ad], t, sn / 3); this._odaG.connect(v); v.connect(g); g.connect(this._odaC); const e = this._oda; if (e) { e.g.gain.setTargetAtTime(0, t, sn / 3); setTimeout(() => { try { this._odaG.disconnect(e.v); } catch {} e.v.disconnect(); e.g.disconnect(); }, sn * 2500 + 3500); } this._oda = { ad, v, g }; });
  }
  bastir(oran = 0.5, sn = 0.5, t = this._ctx?.currentTime) { if (!this._kurulu) return; const g = this._mzB.gain; g.cancelScheduledValues(t); g.setTargetAtTime(kis(oran), t, 0.04); g.setTargetAtTime(1, t + Math.max(0.1, sn), 0.35); }

  // ---- müzik ----
  muzik(tema, { gerilim, hemen = false } = {}) {
    if (gerilim !== undefined) this.gerilim(gerilim); if (tema === undefined) return; tema = tema || null; // undefined: çalan sürsün, null: sus
    if (tema && !TEMALAR[tema]) { console.warn('tema yok:', tema); return; }
    if (tema === this._tema) { if (this._cl) this._cl.gerilim = this._ger; return; } this._tema = tema; this._kur(); if (!this._kurulu) return; this._gec(tema, hemen);
  }
  gerilim(x) { this._ger = kis(x, this._ger); if (this._cl) this._cl.gerilim = this._ger; if (this._sirada) this._sirada.gerilim = this._ger; }
  _gec(tema, hemen, ara = false) {
    const no = (this._gno = (this._gno || 0) + 1), T = tema && TEMALAR[tema]; if (this._sirada) { this._sirada.kapat(); this._sirada = null; }
    if (!T) { this._sondur(this._ctx.currentTime + 0.05, 1.4); return; }
    let p = T; if (T.liste) { this._radyo = this._radyo < 0 ? Math.floor(Math.random() * T.liste.length) : (this._radyo + 1) % T.liste.length; p = T.liste[this._radyo]; }
    const y = new Calan(this._ctx, p, { cikis: this._mzB, yanki: this._salG, uretim: this.u, gerilim: this._ger, tek: !!T.liste }); this._sirada = y; const h = y.hazirlik(8);
    const git = () => {
      if (no !== this._gno || this._sirada !== y) return; const an = this._ctx.currentTime, e = this._cl; let t = an + 0.1; if (e?.t && !e.bittiMi) { const s = e.sonrakiOlcu(), en = hemen || T.hemen ? 0.12 : 2.6; t = s && s - an > 0.08 && s - an < en ? s : an + (hemen || T.hemen ? 0.1 : 0.35); }
      this._sondur(t, T.hemen || hemen ? 0.5 : 1.8); if (ara) { this._e.cal('radyoAra', { guc: 0.7 }); t = an + 1.1; } this._sirada = null; this._cl = y; y.gerilim = this._ger; y.basla(t); this._tikla();
    };
    Promise.race([h.ilk, new Promise((r) => setTimeout(r, 5000))]).then(() => { if (this._ctx.state === 'running' || this._cevrimdisi) git(); else this._bekleyenGit = git; }); // kilit açılana dek başlama
  }
  _sondur(t, sn) { if (!this._cl) return; this._cl.bitir(t, sn); this._eski.push(this._cl); this._cl = null; }
  _tikla() {
    const c = this._ctx; if (!c || c.state !== 'running') return; if (this._bekleyenGit) { const g = this._bekleyenGit; this._bekleyenGit = null; g(); }
    // Ne kadar ileriyi yerleştirelim: ana iş parçacığı takılırsa (yükleme, gölgelendirici derleme) müzik kesilmesin
    const sa = performance.now(); if (this._sonTik && sa - this._sonTik > 220) this._takildi = sa + 12000; this._sonTik = sa;
    const ileri = globalThis.document?.hidden ? 2.6 : this._yuk ? 5 : sa < (this._takildi || 0) ? 1.6 : 0.6; if (this._cl) { this._cl.planla(c.currentTime + ileri); if (this._cl.bittiMi && this._cl.tek && !this._cl.kapaniyor) { const T = TEMALAR[this._tema]; if (T?.liste && this._cl.t - c.currentTime < 0.9) { this._cl.bitir(c.currentTime + 1.2, 1); this._eski.push(this._cl); this._cl = null; this._gec(this._tema, false, true); } } }
    for (const e of this._eski) if (!e.kapandi && !e.bittiMi) e.planla(Math.min(c.currentTime + ileri, e.bitisT)); this._eski = this._eski.filter((e) => !e.kapandi);
  }

  // ---- ayarlar ve yaşam ----
  baslat() { this._kur(); if (this._ctx?.state === 'suspended' && this._ctx.resume) this._ctx.resume().catch(() => {}); } // dokunuş içinde çağrılırsa kilidi açar
  ayar(a) { if (a && typeof a === 'object') { for (const k of ['ana', 'muzik', 'efekt']) if (a[k] !== undefined) this._ay[k] = kis(a[k], this._ay[k]); this._ayarla(); } return { ...this._ay }; }
  yukleniyor(x = true) { this._yuk = !!x; if (x) this._tikla(); } // bölüm yüklenmeden hemen önce true: müzik 5 sn ileriden yerleştirilir
  sustur(x = true) { this._sus = !!x; this._ayarla(); }
  agda(x) { this._ag = x === null || x === undefined ? null : !!x; if (globalThis.document?.hidden) this._gizli?.(); }
  hazirla({ efektler = [], donguler = [], temalar = [] } = {}) { this._kur(); if (!this._kurulu) return Promise.resolve(); return Promise.all([this._e.hazirla(efektler, 3), this._dg.hazirla(donguler), ...temalar.filter((t) => TEMALAR[t] && !TEMALAR[t].liste).map((t) => { const y = new Calan(this._ctx, TEMALAR[t], { cikis: this._mzB, yanki: this._salG, uretim: this.u, gerilim: 0.5 }), h = y.hazirlik(1).hepsi; y.kapat(); return h; })]).then(() => {}); }
  temizle() { if (!this._kurulu) return; this._e.hepsiniKes(); this._dg.hepsiniKes(); this.mekan('acik'); this._d.var = false; }
  kapat() { clearInterval(this._saat); if (this._acici) { for (const o of ['pointerdown', 'keydown', 'touchend', 'gamepadconnected']) removeEventListener(o, this._acici, { capture: true }); document.removeEventListener('visibilitychange', this._gizli); } if (!this._kurulu) return; for (const c of [this._cl, this._sirada, ...this._eski]) c?.kapat(); this._cl = this._sirada = null; this._eski = []; this._e.hepsiniKes(); this._dg.hepsiniKes(0.01); this.u.kapat(); this._ctx.close?.().catch(() => {}); this._kurulu = false; this._ctx = null; }
  durum() { return { acik: this._ctx?.state || 'yok', tema: this._tema, parca: this._cl?.p.ad || null, bolum: this._cl?.t != null ? this._cl.bolum.ad : null, olcu: this._cl?.olcuNo ?? 0, gerilim: this._ger, mekan: this._mekan, efekt: this._e?.canli.size || 0, dongu: this._dg?.canli.size || 0, nota: this._cl?.sesler.size || 0, kacan: this._cl?.kacan || 0, eski: this._eski.length, bekleyen: this.u ? this.u.kuyruk.length + this.u.bekleyen.size : 0, bellekMB: this.u ? +(this.u.bayt / 1048576).toFixed(1) : 0, isci: this.u?.isciler.length || 0 }; }
}
SesMotoru.prototype.adlar = adlar; SesMotoru.prototype.donguAdlari = donguAdlari; SesMotoru.prototype.varMi = (ad) => !!bul(ad); SesMotoru.prototype.temalar = Object.keys(TEMALAR);
export const ses = new SesMotoru();
export { TEMALAR, Calan, parcaHazirla };
export default ses;
