// KARA ZİNDAN: dört patron. Hepsinin en az bir evresi iki kişinin aynı anda iş yapmasını ister.
import { DUSMANLAR } from './veri.js';
import { PATRON_AD, PATRON_ALT } from './hikaye.js';
import { bosYer } from './harita.js';
import { yuv, kis } from './yardimci.js';
const RAD = Math.PI / 180, TAU = Math.PI * 2;

export const patronMetotlari = {
  patronBasla(o) {
    const kat = this.haritaKat, M = o.nokta.M[0], f = this.patronFaz, ids = []; const uz = [0, -1];
    const yer = (dx, dz) => [M[0] + dx, M[1] + dz]; void uz;
    if (kat === 0) { const e = this.dusmanEkle('mezarci', o, yer(0, 0), { sure: 2.4 }); this._patronHazir(e, f, [0.66, 0.33]); ids.push(e.id); this.gorev('mezarci'); }
    else if (kat === 1) { for (const [t, x] of [['kizil', -3.5], ['mavi', 3.5]]) { const e = this.dusmanEkle(t, o, yer(x, 0), { sure: 2.4 }); if (f) this.degis(e, { can: Math.round(e.max * 0.6) }); const z = this.zihin.get(e.id); z.faz = f; z.sabit = t === 'kizil' ? 0 : 1; ids.push(e.id); } this.gorev('muhafiz'); }
    else if (kat === 2) { const e = this.dusmanEkle('katip', o, yer(0, 0), { sure: 2.4 }); this._patronHazir(e, f, [0.66, 0.32]); ids.push(e.id); this.gorev('katip'); }
    else { const e = this.dusmanEkle('kral', o, yer(0, 0), { sure: 2.6 }); this._patronHazir(e, f, [0.6, 0.25]); ids.push(e.id); this.gorev('kral'); }
    this.degisOrtak({ patron: { ids, ad: kat === 1 ? 'İkiz Muhafızlar' : PATRON_AD[this.v.get(ids[0]).tur], alt: [PATRON_ALT.mezarci, PATRON_ALT.muhafiz, PATRON_ALT.katip, PATRON_ALT.kral][kat], faz: f, geri: 0 } });
    this.yay('patronBasladi', { kat, ids, ad: this.ortak.patron.ad, alt: this.ortak.patron.alt, devam: f > 0 }); this.konus(`k${kat + 1}_patron`); this.pV = { ek: 0 };
  },
  _patronHazir(e, f, es) { const z = this.zihin.get(e.id); z.esikler = es; z.faz = f; z.esik = Math.round(e.max * (es[f] ?? 0)); if (f) this.degis(e, { can: Math.round(e.max * es[f - 1]) }); },
  _pf(f) { this.patronFaz = Math.max(this.patronFaz, f); this.degisOrtak({ patron: { ...this.ortak.patron, faz: f } }); this.yay('patronFaz', { faz: f }); this.ilerle(); },
  patronAdim(o, V, dt) { // yardımcılar ve özel evreler
    const P = this.ortak.patron; if (!P) return; const kat = this.haritaKat, W = this.pV; W.ek -= dt;
    if (kat === 1) { this._ikizAdim(o, dt); return; }
    const e = this.v.get(P.ids[0]), z = this.zihin.get(P.ids[0]); if (!e || !z) return;
    const gomulu = [0, 1].some((i) => this.kah(i).gomulu > this.t);
    if (kat === 0 && !z.dokunulmaz) this.gorev(gomulu ? 'gomulu' : 'mezarci');
    // eşik: patron korunaklı evreye geçer
    if (z.esik && e.can <= z.esik && !z.dokunulmaz && z.faz < 3 && e.s !== 'dogus') this._korun(o, e, z);
    if (z.dokunulmaz) {
      const n = this.kalan(o.i) - 1;
      if (kat === 0 && W.ek <= 0 && n < 3 && W.ekSay < 3) { W.ek = 9; W.ekSay++; this._ekAsker(o, 'iskelet', 2); }
      if (kat === 2) { if (![...this.v.values()].some((v) => v.t === 'dusman' && v.tur.startsWith('kure') && v.s !== 'olu')) this._korunBitti(e, z, 5); else if (W.ek <= 0 && n < 5 && W.ekSay < 3) { W.ek = 14; W.ekSay++; this._ekAsker(o, 'iskelet', 2); } }
      if (kat === 3 && z.faz !== 3 && W.ek <= 0 && n < 3 && W.ekSay < 4) { W.ek = 10; W.ekSay++; this._ekAsker(o, 'madenci', 2); }
    }
    if (kat === 3 && z.faz === 3) this._kralSon(o, e, z, dt);
    if (kat === 2 && W.kopya) this._kopyaAdim(o, e, z, dt);
    if (kat === 2 && W.pay && this.t >= W.pay.t) this._payBitti(e, z);
  },
  _ekAsker(o, tur, n) { for (let i = 0; i < n; i++) { const kul = this.pV.kul || (this.pV.kul = []); if (kul.length > 3) kul.length = 0; this.dusmanEkle(tur, o, this._dogumYeri(o, tur, kul), { bos: true }); } },
  _merkez(e, z, o) { const m = o.nokta.M[0]; this._birak(e, z); this.yay('isinlandi', { id: e.id, a: [yuv(z.x), 0, yuv(z.z)], b: [m[0], 0, m[1]] }); z.x = m[0]; z.z = m[1]; z.ix = z.iz = 0; this.degis(e, { don: 0 }); },
  _korun(o, e, z) {
    const kat = this.haritaKat; this._merkez(e, z, o); z.dokunulmaz = 1; this.degis(e, { ortu: 1 }); this.pV.ek = 1.5; this.pV.ekSay = 0; this.yay('patronKorundu', { id: e.id, kat });
    const D = (c, a) => { const v = this.v.get(this.odaV[o.i].d[c]); if (v) this.degis(v, { acik: a, dolu: 0, basili: 0 }); };
    if (kat === 0) { D(1, true); D(2, true); this.gorev('mezarci_fener'); this.konus('k1_patron_ortu'); }
    else if (kat === 2) { for (const i of [0, 1]) { const q = o.nokta[i + 1][0]; this.dusmanEkle('kure' + i, o, q, { sahip: i, bos: true, sure: 0.8 }); } this.pV.kopya = null; for (const [id, v] of [...this.v]) if (v.tur === 'kopya') { this.sil(id); this.zihin.delete(id); } this.gorev('katip_kure'); this.konus('k3_patron_kalkan'); }
    else if (kat === 3) { if (z.faz === 0) { D(1, true); D(2, true); this.gorev('kral_zincir'); this.konus('k4_patron_zincir'); } else this._hatirla(o, e, z); }
  },
  _korunBitti(e, z, sn) {
    z.dokunulmaz = 0; z.faz++; z.esik = Math.round(e.max * (z.esikler[z.faz] ?? 0)); this.degis(e, { ortu: 0 }); this._pf(z.faz); this._sersem(e, z, sn); this.degis(e, { acikT: yuv(this.t + sn) });
    const kat = this.haritaKat; this.gorev(['mezarci', '', 'katip', 'kral'][kat]); if (kat === 0) this.konus('k1_patron_yari'); if (kat === 2) { this.pV.kopyaT = this.t + sn + 3; this.pV.silT = this.t + sn + 6; }
  },
  patronMekanik(tur, l) { // eş zamanlı çift tamam
    const o = this.yol[this.ortak.oda], P = this.ortak.patron; if (!P) return; const e = this.v.get(P.ids[0]), z = this.zihin.get(P.ids[0]); if (!z?.dokunulmaz) return;
    if (tur === 'fener') { for (const [id, w] of [...this.zihin]) { const a = this.v.get(id); if (a !== e && w.bos) this.oldur(a, w, 0); } this._korunBitti(e, z, 6); }
    if (tur === 'zincir') { if (l.some((v) => v.no === 1)) { for (const c of '34') this.degis(this.v.get(this.odaV[o.i].d[c]), { acik: true, dolu: 0 }); this.yay('zincirKoptu', { kalan: 1 }); } else { this.yay('zincirKoptu', { kalan: 0 }); this._korunBitti(e, z, 7); } }
  },
  // true dönerse olağan ölüm işlenmez
  patronOldu(e, z, kim) {
    if (e.tur === 'kizil' || e.tur === 'mavi') {
      const es = [...this.v.values()].find((v) => v.t === 'dusman' && v.patron && v.id !== e.id); this._birak(e, z); this.degis(e, { s: 'baygin', st: yuv(this.t), ss: 0, can: 0 }); this.yay('muhafizDustu', { id: e.id, tur: e.tur, p: e.p }); this.ilerle();
      if (!es || es.s === 'baygin') { const o = this.yol[this.ortak.oda], p = e.p; for (const v of [e, es]) if (v) this.oldur(v, this.zihin.get(v.id) || z, kim); this.sonra(1.2, () => this.patronBitti(p)); this.degisOrtak({ patron: { ...this.ortak.patron, geri: 0 } }); void o; return true; }
      this.pV.geri = this.t + 15; this.konus('k2_patron_tek'); return true;
    }
    if (e.tur === 'kral') { this.degis(e, { can: 1 }); return true; } // kral vurularak yenilmez
    for (const [id, w] of [...this.zihin]) { const a = this.v.get(id); if (a && a !== e) this.oldur(a, w, 0); }
    this.oldur(e, z, kim); this.yay('patronYenildi', { id: e.id, tur: e.tur, p: e.p }); this.sonra(1.5, () => this.patronBitti(e.p)); return true;
  },

  // ================= davranış =================
  _patronDavran(e, z, dt) { if (z.dokunulmaz) { this['_kor_' + e.tur]?.(e, z, dt); return; } this['_p_' + e.tur](e, z, dt); },
  _daireler(n, r, hasar, yay, ek) { const l = []; for (let i = 0; i < n; i++) { const q = this.ok(i % 2); if (!this.ayakta(i % 2) && this.ayakta(1 - (i % 2))) continue; const a = this.rasgele() * TAU, u = i < 2 ? 0 : this.zar(1.5, yay); l.push({ tip: 'daire', p: [q.x + Math.cos(a) * u, q.z + Math.sin(a) * u], r, hasar, itme: 4, ...ek }); } return l; },
  _p_mezarci(e, z, dt) {
    const hz = 1 - z.faz * 0.1, uz = z.sira % 4 === 2 || z.sira % 4 === 3, i = this._yaklas(e, z, dt, uz ? 14 : 3.8, 9); if (i < 0) return; const q = this._nisanla(z, i); const s = z.sira++ % 4;
    if (s === 0 || (s === 2 && z.faz === 0)) this._saldir(e, z, { ad: 'kurek', klip: '2H_Melee_Attack_Slice', haz: 1.0 * hz, top: 1.1, teh: [this._koni(z, 5, 140, 18, 9)], an: z.faz > 1 ? (a, w) => { w.zincir = 1; } : null });
    else if (s === 1) this._saldir(e, z, { ad: 'gom', klip: '2H_Melee_Attack_Chop', haz: 1.15 * hz, top: 1.4, teh: [{ tip: 'daire', p: [z.x + Math.sin(z.yon) * 2.4, z.z + Math.cos(z.yon) * 2.4], r: 3.8, hasar: 22, itme: 9, yakin: 1 }], an: (a) => this.yay('yerSars', { p: a.p, r: 4 }) });
    else if (s === 2) { const t = this.kah(1 - i).dusmus ? null : { tip: 'daire', p: [q.x, q.z], r: 1.7, hasar: 8, etki: 'gom', delici: 1 }; this._saldir(e, z, { ad: 'gomme', klip: 'Spellcast_Raise', haz: 1.25, top: 1, teh: t ? [t] : this._daireler(3, 2.2, 14, 4) }); }
    else this._saldir(e, z, { ad: 'toprak', klip: 'Throw', haz: 1.2 * hz, top: 0.9, teh: this._daireler(4 + z.faz * 2, 2.2, 15, 5), an: z.faz > 0 ? (a, w) => { if (this.kalan(e.oda) < 4) this._ekAsker(w.oda, 'iskelet', 1); } : null });
  },
  _kor_mezarci(e, z, dt) { z.bekle -= dt; z.yon += dt * 0.8; if (z.bekle <= 0) { z.bekle = 5.4; for (const h of this._daireler(2, 2.1, 12, 3)) this._tehlike(e, { sure: 1.3, ...h }); } },

  // ---- ikizler: önleri kalkanlı; her biri bir oyuncuya kilitlenir, arada değişirler ----
  _ikizAdim(o, dt) {
    const l = [...this.v.values()].filter((v) => v.t === 'dusman' && v.patron && v.s !== 'olu'), W = this.pV; if (l.length < 2) return; const bay = l.find((v) => v.s === 'baygin'), ay = l.find((v) => v.s !== 'baygin');
    if (this.patronFaz === 0 && l.some((v) => v.can < v.max * 0.6)) { this._pf(1); for (const v of l) { const z = this.zihin.get(v.id); if (z) z.faz = 1; } this.konus('k2_patron_yari'); }
    W.deg = (W.deg ?? 9) - dt; if (W.deg <= 0) { W.deg = 9; for (const v of l) { const z = this.zihin.get(v.id); if (z) z.sabit = 1 - z.sabit; } this.yay('ikizDegis', {}); }
    if (bay && ay) { const n = Math.max(0, Math.ceil(W.geri - this.t)); this.gorev('muhafiz_tek', { n }); if (this.ortak.patron.geri !== n) this.degisOrtak({ patron: { ...this.ortak.patron, geri: n } }); if (n <= 0) { this.degis(bay, { can: Math.round(bay.max * 0.35) }); this._durum(bay, this.zihin.get(bay.id), 'dogus', 2); this.degisOrtak({ patron: { ...this.ortak.patron, geri: 0 } }); this.yay('muhafizKalkti', { id: bay.id }); } } else this.gorev('muhafiz');
  },
  _ikiz(e, z, dt) {
    if (z.kiskirtT > this.t) z.hedef = z.kiskirt; else if (this.ayakta(z.sabit)) { z.hedef = z.sabit; z.hedefT = this.t + 1; }
    const uz = z.sira % 3 === 2, i = this._yaklas(e, z, dt, uz ? 9 : 3, 9); if (i < 0) return; const q = this._nisanla(z, i), s = z.sira++ % 3, hz = z.faz ? 0.9 : 1;
    if (s === 0) this._saldir(e, z, { ad: 'kes', klip: '1H_Melee_Attack_Slice_Horizontal', haz: 0.9 * hz, top: 1.5, teh: [this._koni(z, 3.8, 130, 17, 7)] });
    else if (s === 1) this._saldir(e, z, { ad: 'ez', klip: '1H_Melee_Attack_Chop', haz: 1.05 * hz, top: 1.7, teh: [{ tip: 'daire', p: [z.x + Math.sin(z.yon) * 2, z.z + Math.cos(z.yon) * 2], r: 3, hasar: 20, itme: 8, yakin: 1 }], an: (a) => this.yay('yerSars', { p: a.p, r: 3 }) });
    else { const boy = kis(Math.hypot(q.x - z.x, q.z - z.z) + 3, 6, 13); this._saldir(e, z, { ad: 'hucum', klip: 'Block', haz: 1.15 * hz, top: 1.9, teh: [{ tip: 'cizgi', p: [z.x, z.z], yon: z.yon, en: 2.6, boy, hasar: 20, itme: 10, yakin: 1 }, ...(z.faz ? [{ tip: 'daire', p: [z.x + Math.sin(z.yon) * boy, z.z + Math.cos(z.yon) * boy], r: 3, hasar: 16, itme: 8, sure: 1.15 * hz + 0.45 }] : [])], an: (a, w) => { w.atil = { dx: Math.sin(w.yon), dz: Math.cos(w.yon), hiz: boy / 0.3, kalan: 0.3 }; } }); }
  },
  _p_kizil(e, z, dt) { this._ikiz(e, z, dt); }, _p_mavi(e, z, dt) { this._ikiz(e, z, dt); },

  // ---- Kemik Büyücü ----
  _halkaMermi(e, z, n, tur, hasar, faz = 0) { for (let k = 0; k < n; k++) this._mermi(e, tur, faz + (k / n) * TAU, hasar, { menzil: 20, on: 1 }); },
  _p_katip(e, z, dt) {
    const o = z.oda, W = this.pV, i = this._hedef(e, z); if (i < 0) return; const q = this.ok(i); this._bak(z, q.x, q.z, dt); z.bekle -= dt; const m = Math.hypot(q.x - z.x, q.z - z.z); if (W.kopya) { if (z.bekle <= 0) this._kopyaAt(e, z); return; }
    if (m < 6) this._git(e, z, z.x * 2 - q.x, z.z * 2 - q.z, DUSMANLAR.katip.hiz, dt); if (z.bekle > 0) return;
    if (z.faz === 1 && this.t > (W.kopyaT || 0) && this.ayakta(0) && this.ayakta(1)) { this._kopyaBasla(o, e, z); return; }
    if (z.faz === 2 && this.t > (W.silT || 0) && !W.pay && this.ayakta(0) && this.ayakta(1)) { this._silme(o, e, z); return; }
    const s = z.sira++ % 4, h = 1 - z.faz * 0.08;
    if (s === 0) this._saldir(e, z, { ad: 'yelpaze', klip: 'Spellcast_Shoot', haz: 0.9 * h, top: 0.8, don: 8, an: (a, w) => { for (const k of [-0.5, -0.25, 0, 0.25, 0.5]) this._mermi(a, 'kor', w.yon + k, 13); } });
    else if (s === 1) this._saldir(e, z, { ad: 'daireler', klip: 'Spellcast_Raise', haz: 1.25 * h, top: 0.9, teh: this._daireler(5 + z.faz, 2.4, 16, 5, { etki: 'ates' }) });
    else if (s === 2) this._saldir(e, z, { ad: 'halka', klip: 'Spellcast_Long', haz: 1.1 * h, top: 1.3, an: (a, w) => { this._halkaMermi(a, w, 12, 'yazi', 13); if (w.faz) this.sonra(0.7, () => { if (this.zihin.has(a.id) && a.s !== 'sersem') this._halkaMermi(a, w, 12, 'yazi', 13, 0.26); }); } });
    else { const l = o.nokta.d, y = l[Math.floor(this.rasgele() * l.length)]; this.yay('isinlandi', { id: e.id, a: [yuv(z.x), 0, yuv(z.z)], b: [y[0], 0, y[1]] }); z.x = y[0]; z.z = y[1]; z.bekle = 1.3; }
  },
  _kor_katip(e, z, dt) { z.bekle -= dt; z.yon += dt; if (z.bekle <= 0) { z.bekle = 3.6; this._halkaMermi(e, z, 9, 'yazi', 11, this.rasgele()); } },
  _kopyaBasla(o, e, z) {
    const l = [...o.nokta.d]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(this.rasgele() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } this.pV.goren = 1 - (this.pV.goren ?? 1); z.x = l[0][0]; z.z = l[0][1]; z.yon = 0; z.bekle = 3;
    this.degis(e, { gor: this.pV.goren, p: [l[0][0], 0, l[0][1]] }); for (let i = 1; i < 4; i++) { const k = this.dusmanEkle('kopya', o, l[i], { bos: true, sure: 0.2 }); this.degis(k, { can: e.can, max: e.max }); this.zihin.get(k.id).bekle = 3 + i * 0.2; } this.pV.kopya = this.t + 16; this.yay('kopyalandi', { goren: this.pV.goren, id: e.id }); this.gorev('katip_kopya'); this.konus('k3_patron_yari'); z.kopCan = e.can; z.yan = 0;
  },
  _kopyaAt(e, z) { z.bekle = 4.2; const i = this._hedef(e, z); if (i < 0) return; this._nisanla(z, i); this._saldir(e, z, { ad: 'yelpaze', klip: 'Spellcast_Shoot', haz: 1.1, top: 0.6, an: (a, w) => this._mermi(a, 'kor', w.yon, 11) }); },
  _p_kopya(e, z, dt) { const i = this._hedef(e, z); if (i >= 0) { const q = this.ok(i); this._bak(z, q.x, q.z, dt); } z.bekle -= dt; if (z.bekle <= 0) this._kopyaAt(e, z); },
  _kopyaAdim(o, e, z) {
    const sil = (v) => { this.yay('kopyaSoldu', { id: v.id, p: v.p }); this.zihin.delete(v.id); this.sil(v.id); }, l = [...this.v.values()].filter((v) => v.tur === 'kopya'); let bit = false;
    for (const v of l) if (v.can < v.max * 0.999 && v.can < (z.kopCan || 1e9)) { const w = this.zihin.get(v.id); if (w) this._halkaMermi(v, w, 8, 'yazi', 11); sil(v); }
    if (e.can < z.kopCan) { bit = true; this._sersem(e, z, 3.5); this.degis(e, { acikT: yuv(this.t + 3.5) }); this.yay('gercekBulundu', { id: e.id }); } else if (this.t > this.pV.kopya) { bit = true; this._halkaMermi(e, z, 14, 'yazi', 13); }
    if (bit) { for (const v of [...this.v.values()].filter((x) => x.tur === 'kopya')) sil(v); this.pV.kopya = null; this.pV.kopyaT = this.t + 17; this.degis(e, { gor: -1 }); this.gorev('katip'); this.ilerle(); }
  },
  _silme(o, e, z) {
    const m = o.nokta.M[0], sr = 5.5, p = [[m[0] - 6, m[1] + 2], [m[0] + 6, m[1] + 2]]; for (const q of p) this._tehlike(e, { kim: 'pay', tip: 'daire', p: q, r: 2.4, sure: sr, gorsel: 1, ozel: 'paylas' }); this.pV.pay = { t: this.t + sr, p }; this._saldir(e, z, { ad: 'silme', klip: 'Spellcast_Summon', haz: sr, top: 0.8 }); z.pay = 1; this.gorev('katip_daire'); this.konus('k3_patron_silme'); this.yay('silmeBasladi', { sure: sr, p });
  },
  _payBitti(e, z) {
    const P = this.pV.pay, ic = (i, q) => { const a = this.ok(i); return this.ayakta(i) && Math.hypot(a.x - q[0], a.z - q[1]) < 2.8; }, tek = !this.ayakta(0) || !this.ayakta(1), ok = tek ? [0, 1].some((i) => ic(i, P.p[0]) || ic(i, P.p[1])) : (ic(0, P.p[0]) && ic(1, P.p[1])) || (ic(1, P.p[0]) && ic(0, P.p[1])); this.pV.pay = null; this.pV.silT = this.t + 20; this.yay('silmeBitti', { ok });
    if (ok) { this._sersem(e, z, 4); this.degis(e, { acikT: yuv(this.t + 4) }); } else for (const i of [0, 1]) if (this.ayakta(i)) this.kahramanaVur(i, this.stat(i).canMax * 0.45, { kaynak: e.id }); this.gorev('katip');
  },

  // ---- Unutulan Kral ----
  _halka(e, p, ilk, n, hasar, ara = 0.42) { for (let k = 0; k < n; k++) this._tehlike(e, { tip: 'halka', p, ic: 1.5 + k * 2.6, r: 3.6 + k * 2.6, hasar, itme: 5, sure: ilk + k * ara, delici: 1 }); },
  _p_kral(e, z, dt) {
    const uz = z.sira % 5 === 2 || z.sira % 5 === 4, i = this._yaklas(e, z, dt, uz ? 15 : 4.2, 9); if (i < 0) return; const q = this._nisanla(z, i), s = z.sira++ % 5, h = 1 - z.faz * 0.12;
    if (s === 0) this._saldir(e, z, { ad: 'savur', klip: '2H_Melee_Attack_Slice', haz: 0.95 * h, top: 0.9, teh: [this._koni(z, 5.6, 150, 19, 9)] });
    else if (s === 1) { const p = [z.x + Math.sin(z.yon) * 2, z.z + Math.cos(z.yon) * 2]; this._saldir(e, z, { ad: 'ez', klip: '2H_Melee_Attack_Chop', haz: 1.15 * h, top: 2.3, teh: [{ tip: 'daire', p, r: 3.4, hasar: 24, itme: 10, yakin: 1 }], an: (a) => { this.yay('yerSars', { p: a.p, r: 9 }); this._halka(a, p, 0.45, 3 + z.faz, 16); } }); }
    else if (s === 2) { const boy = kis(Math.hypot(q.x - z.x, q.z - z.z) + 3, 7, 16); this._saldir(e, z, { ad: 'hucum', klip: '2H_Melee_Attack_Spin', haz: 1.15 * h, top: 1.6, teh: [{ tip: 'cizgi', p: [z.x, z.z], yon: z.yon, en: 3.2, boy, hasar: 21, itme: 11, yakin: 1 }], an: (a, w) => { w.atil = { dx: Math.sin(w.yon), dz: Math.cos(w.yon), hiz: boy / 0.32, kalan: 0.32 }; } }); }
    else if (s === 3) this._saldir(e, z, { ad: 'don', klip: '2H_Melee_Attack_Spinning', haz: 1.2 * h, top: 1.3, teh: [{ tip: 'daire', p: [z.x, z.z], r: 4.6, hasar: 20, itme: 10, yakin: 1 }] });
    else this._saldir(e, z, { ad: 'kaya', klip: 'Taunt', haz: 1.35 * h, top: 0.9, teh: this._daireler(6 + z.faz * 2, 2.3, 17, 6), an: () => { this.yay('kayaDustu', {}); if (z.faz && this.kalan(e.oda) < 4) this._ekAsker(z.oda, 'madenci', 1); } });
  },
  _kor_kral(e, z, dt) { z.bekle -= dt; if (z.faz === 3) return; if (z.bekle <= 0) { z.bekle = 5; for (const h of this._daireler(2, 2.2, 14, 3)) this._tehlike(e, { sure: 1.35, ...h }); } },
  _hatirla(o, e, z) { z.faz = 3; this._pf(2); this.degis(e, { diz: 1 }); this._durum(e, z, 'diz'); z.dalga = 4; z.kaya = 6; z.ad = 0; [5, 6].forEach((c, i) => { const q = o.nokta[c][0]; this.ekle({ t: 'yarim', no: i + 1, p: [q[0], 0, q[1]], oda: o.i }); }); this.gorev('kral_yarim'); this.konus('k4_patron_dur'); this.yay('kralDiz', { id: e.id, p: e.p }); },
  _kralSon(o, e, z, dt) {
    if (z.bitti) return; z.dalga -= dt; z.kaya -= dt;
    const ver = [0, 1].filter((i) => { const k = this.kah(i), q = this.ok(i); return k.tasi && !k.dusmus && this.oy[i].tut === e.id && Math.hypot(q.x - z.x, q.z - z.z) < 5; });
    if (!ver.length) { if (z.dalga <= 0) { z.dalga = 5.5; this._halka(e, [z.x, z.z], 1.1, 5, 12, 0.5); this.yay('kralAgit', { p: e.p }); } if (z.kaya <= 0) { z.kaya = 3.6; for (const h of this._daireler(2, 2, 12, 3)) this._tehlike(e, { sure: 1.4, ...h }); } } else { z.dalga = Math.max(z.dalga, 2.5); z.kaya = Math.max(z.kaya, 1.5); }
    z.ad = kis(z.ad + (ver.length === 2 ? dt / 2 : -dt * 0.5), 0, 1); if (z.ad !== (e.dolu || 0)) this._yavas(e, 'dolu', z.ad); if (ver.length) this.ilerleT = Math.max(this.ilerleT, this.t - 20);
    if (z.ad >= 1) { z.bitti = 1; for (const i of [0, 1]) this.degis(this.kah(i), { tasi: 0 }); this.yay('temizle', {}); this.tehKayit.clear(); for (const [id, w] of [...this.zihin]) { const a = this.v.get(id); if (a && a !== e) this.oldur(a, w, 0); } this.degis(e, { s: 'huzur', st: yuv(this.t), ortu: 0 }); this.zihin.delete(e.id); this.yay('patronYenildi', { id: e.id, tur: 'kral', p: e.p }); this.patronBitti(e.p); }
  },
  _yarimBirak(k, i) { const q = this.ok(i), p = bosYer(this.harita, q.x, q.z), o = this.yol[this.ortak.oda]; this.ekle({ t: 'yarim', no: k.tasi, p: [yuv(p[0]), 0, yuv(p[1])], oda: o.i }); this.degis(k, { tasi: 0 }); },
};
