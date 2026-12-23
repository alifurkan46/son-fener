// KARA ZİNDAN: düşman davranışları (yalnız host). Her saldırı önce yerde uyarı verir (tehlike), sonra vurur.
import { DUSMANLAR, KAT_CAN, KAT_HASAR, SECKINLER, ZORLUK, MERMILER } from './veri.js';
import { carp, goruyor, akis, akisYon, bosYer, dolu } from './harita.js';
import { yuv, aciFark } from './yardimci.js';
const RAD = Math.PI / 180;

export const dusmanMetotlari = {
  dusmanEkle(tur, o, [x, z], { secki = null, bos = false, sure = 1.15, sahip = -1, can, yon } = {}) {
    const D = DUSMANLAR[tur], S = secki ? SECKINLER[secki] : null, a = this.ok(0), b = this.ok(1), yn = Math.hypot(a.x - x, a.z - z) < Math.hypot(b.x - x, b.z - z) ? a : b;
    const max = Math.round(D.can * (D.patron ? 1 : KAT_CAN[this.haritaKat]) * ZORLUK[this.ortak.zorluk].can * (S ? S.can : 1)), y = yon ?? Math.atan2(yn.x - x, yn.z - z);
    const e = this.ekle({ t: 'dusman', tur, p: [yuv(x), 0, yuv(z)], yon: yuv(y), can: can ?? max, max, s: 'dogus', st: yuv(this.t), ss: sure, k: null, don: 0, yan: 0, isr: 0, secki, patron: !!D.patron, oda: o.i, sahip });
    this.zihin.set(e.id, { x, z, y: 0, yon: y, kalan: sure, bekle: this.zar(0.4, 1.4), poise: D.poise, ix: 0, iz: 0, bos, hedef: -1, hedefT: 0, sira: 0, yanlama: this.rasgele() < 0.5 ? 1 : -1, faz: 0, kon: this.zar(0, 0.1), oda: o });
    this.yay('dogdu', { id: e.id, tur, p: e.p, secki }); return e;
  },
  // ---- saldırı duyurusu ----
  _tehlike(e, x) {
    const h = { no: ++this.no, kim: x.kim ?? e.id, tip: x.tip, p: x.p.map(yuv), yon: yuv(x.yon || 0), r: x.r || 0, ic: x.ic || 0, aci: x.aci || 0, en: x.en || 0, boy: x.boy || 0, t0: yuv(this.t), tv: yuv(this.t + x.sure), kal: x.kal || 0, tik: x.tik || 0.5, hasar: Math.round((x.hasar || 0) * KAT_HASAR[this.haritaKat] * (e.secki ? SECKINLER[e.secki].hasar : 1)), itme: x.itme || 0, etki: x.etki || (e.secki === 'buzlu' ? 'buz' : null) };
    for (const a of ['delici', 'yakin', 'gorsel', 'ozel']) if (x[a]) h[a] = x[a];
    this.tehKayit.set(h.no, { ...h, dusmana: x.dusmana || 0 }); this.yay('tehlike', h); return h;
  },
  _mermi(e, tur, yon, hasar, { p, menzil = 18, etki = null, on = 0.7 } = {}) {
    const z = this.zihin.get(e.id), no = ++this.no, M = MERMILER[tur], q = p || [z.x + Math.sin(yon) * on, z.z + Math.cos(yon) * on], h = Math.round(hasar * KAT_HASAR[this.haritaKat] * (e.secki ? SECKINLER[e.secki].hasar : 1));
    this.tehKayit.set('m' + no, { kim: e.id, hasar: h, tv: this.t, kal: menzil / M.hiz }); this.yay('dmermi', { no, tur, p: q.map(yuv), yon: yuv(yon), hiz: M.hiz, r: M.r, menzil, etki, sahip: e.id });
  },
  _tehlikeHost() {
    for (const [no, h] of this.tehKayit) {
      if (h.dusmana && this.t >= h.tv && !h.uyg) { h.uyg = 1; this.yay('patladi', { p: [h.p[0], 0, h.p[1]], r: h.r }); for (const e of [...this.v.values()]) { if (this.vurulur(e) && e.id !== h.kim) { const z = this.zihin.get(e.id); if (z && this.sekilde(h, z.x, z.z, DUSMANLAR[e.tur].r)) this.dusmanaVur(e, h.kimin || 0, { ham: h.dusmana, tur: 'ates', itme: 8, poise: 60, yak: 1, zincir: 1, p: h.p, yakin: 1 }); } else if (e.t === 'kirilir' && Math.hypot(e.p[0] - h.p[0], e.p[2] - h.p[1]) < h.r) this._kir(e, 0); } }
      if (this.t > h.tv + h.kal + 3) this.tehKayit.delete(no);
    }
  },
  _birak(e, z) { // süren hazırlığı iptal et
    if (e.s === 'hazirlik') { this.yay('tehlikeIptal', { kim: e.id }); for (const [no, h] of this.tehKayit) if (h.kim === e.id && h.tv > this.t) this.tehKayit.delete(no); }
    z.sal = null; z.atil = null; z.atal = null; if (e.s !== 'olu') this.degis(e, { s: 'yuru', st: yuv(this.t), ss: 0, k: null }); z.kalan = 0;
  },
  _sersem(e, z, sn) {
    if (e.s === 'olu' || z.dokunulmaz) return; z.poise = DUSMANLAR[e.tur].poise * (e.patron ? 1 + (z.serS = (z.serS || 0) + 1) * 0.25 : 1); this._birak(e, z); z.kalan = sn; this.degis(e, { s: 'sersem', st: yuv(this.t), ss: sn, k: null }); this.yay('sersemledi', { id: e.id, sn, p: e.p });
  },
  // x: { ad, klip, haz, top, teh: [...], an(e,z), don: hazırlıkta hedefe dön, donT }
  _saldir(e, z, x) { z.sal = x; z.kalan = x.haz; this.degis(e, { s: 'hazirlik', st: yuv(this.t), ss: x.haz, k: x.klip, a: x.ad, yon: yuv(z.yon) }); for (const h of x.teh || []) this._tehlike(e, { sure: x.haz, ...h }); z.top = x.top; },
  _bak(z, x, y, dt, hiz = 9) { z.yon += aciFark(Math.atan2(x - z.x, y - z.z), z.yon) * Math.min(1, dt * hiz); },

  // ---- hedef ----
  _hedef(e, z) {
    if (z.kiskirtT > this.t && this.ayakta(z.kiskirt)) return z.kiskirt;
    if (z.hedef >= 0 && this.ayakta(z.hedef) && this.t < z.hedefT) return z.hedef;
    let en = 1e9, s = -1; for (const i of [0, 1]) if (this.ayakta(i)) { const q = this.ok(i), m = Math.hypot(q.x - z.x, q.z - z.z) + (i === z.hedef ? -1.5 : 0); if (m < en) { en = m; s = i; } }
    z.hedef = s; z.hedefT = this.t + 2.5; return s;
  },
  _jeton(i) { let n = 0; for (const [id, z] of this.zihin) { const e = this.v.get(id); if (e?.s === 'hazirlik' && z.hedef === i) n++; } return n; },
  // ---- yürüme: görüyorsa düz, görmüyorsa akış alanı; birbirini iter ----
  _git(e, z, x, y, hiz, dt, uz) {
    const D = DUSMANLAR[e.tur]; hiz *= (z.yavas > 0 ? 0.55 : 1) * (e.secki ? SECKINLER[e.secki].hiz : 1); let dx = x - z.x, dz = y - z.z; const m = Math.hypot(dx, dz); if (m < 0.1) return m; dx /= m; dz /= m;
    if (uz && !(z.gor > 0)) { const v = akisYon(this.harita, uz, z.x, z.z); if (v) [dx, dz] = v; }
    let ax = dx, az = dz;
    for (const [id, w] of this.zihin) { if (w === z) continue; const e2 = this.v.get(id); if (!e2 || e2.s === 'gomuk') continue; const r = D.r + DUSMANLAR[e2.tur].r + 0.25, qx = z.x - w.x, qz = z.z - w.z, q = Math.hypot(qx, qz); if (q < r && q > 0.01) { ax += (qx / q) * (1 - q / r) * 1.6; az += (qz / q) * (1 - q / r) * 1.6; } }
    const p = [z.x + ax * hiz * dt, z.z + az * hiz * dt]; carp(this.harita, p, Math.min(0.9, D.r), this.dinamik()); z.x = p[0]; z.z = p[1]; return m;
  },
  _gorus(z, q, dt) { z.gorT = (z.gorT || 0) - dt; if (z.gorT <= 0) { z.gorT = 0.18; const yakin = Math.hypot(q.x - z.x, q.z - z.z) < 2.6; /* dibindeyken ince çizgi: köşeye yaslanan oyuncu görünmez olmasın */ z.gor = goruyor(this.harita, z.x, z.z, q.x, q.z, this.dinamik(), yakin ? 0.02 : 0.45, true) ? 1 : 0; } return z.gor; },

  // ================= ana adım =================
  _dusmanAdim(e, z, dt) {
    if (e.s === 'olu') return; const t = this.t, D = DUSMANLAR[e.tur];
    if (z.yan > 0) { z.yan -= dt; z.yanT = (z.yanT ?? 0.5) - dt; if (z.yanT <= 0) { z.yanT = 0.5; this.dusmanaVur(e, z.yanK, { ham: z.yanH, tur: 'ates', dot: 1 }); if (e.s === 'olu') return; } }
    if (z.soguk && t - z.sogukT > 1.2) z.soguk = Math.max(0, z.soguk - dt * 5); z.yavas = Math.max(0, (z.yavas || 0) - dt); if (z.kalkanKirik && z.kalkanKirik < t) z.kalkanKirik = 0;
    if (!e.patron) z.poise = Math.min(D.poise, z.poise + dt * D.poise * 0.25);
    if (Math.abs(z.ix) + Math.abs(z.iz) > 0.05) { const n = Math.max(1, Math.ceil(((Math.abs(z.ix) + Math.abs(z.iz)) * dt) / 0.3)), p = [z.x, z.z]; for (let i = 0; i < n; i++) { p[0] += (z.ix * dt) / n; p[1] += (z.iz * dt) / n; carp(this.harita, p, Math.min(0.9, D.r), this.dinamik()); } z.x = p[0]; z.z = p[1]; const s = Math.exp(-dt * 7); z.ix *= s; z.iz *= s; }
    for (const tz of this.harita.tuzaklar) if (tz.oda === e.oda && e.s !== 'gomuk' && Math.abs(tz.p[0] - z.x) < tz.yari && Math.abs(tz.p[2] - z.z) < tz.yari && this.tuzakFaz(tz) === 2 && t - (z.tz || -9) > 1.4) { z.tz = t; this.dusmanaVur(e, 0, { ham: 20 * KAT_CAN[this.haritaKat], tur: 'fizik', dot: 1 }); if (e.s === 'olu') return; }
    if (!(e.don > t)) {
      z.kalan -= dt;
      switch (e.s) {
        case 'dogus': if (z.kalan <= 0) this._durum(e, z, 'yuru'); break;
        case 'hazirlik': {
          const h = z.sal, q = z.hedef >= 0 ? this.ok(z.hedef) : null; if (h?.don && q && z.kalan > h.haz * 0.45) this._bak(z, q.x, q.z, dt, h.don);
          if (h?.sur) h.sur(e, z, dt);
          if (z.kalan <= 0) { this.degis(e, { s: 'toparlan', st: yuv(t), ss: z.top }); z.kalan = z.top; z.sal = null; h?.an?.(e, z); } break;
        }
        case 'toparlan': case 'sersem': if (z.kalan <= 0) { this._durum(e, z, 'yuru'); z.kalkanAc = 0; } break;
        case 'gomuk': this._gomuk(e, z, dt); break;
        case 'baygin': case 'diz': break;
        default: if (e.patron || e.tur === 'kopya') this._patronDavran(e, z, dt); else (this['_d_' + e.tur] || this._d_iskelet).call(this, e, z, dt);
      }
      if (z.atil) { const a = z.atil, p = [z.x, z.z], u = Math.min(dt, a.kalan), n = Math.max(1, Math.ceil((a.hiz * u) / 0.3)); for (let i = 0; i < n; i++) { p[0] += (a.dx * a.hiz * u) / n; p[1] += (a.dz * a.hiz * u) / n; carp(this.harita, p, Math.min(0.9, D.r), this.dinamik()); } z.x = p[0]; z.z = p[1]; a.kalan -= dt; if (a.kalan <= 0) z.atil = null; }
    }
    z.kap = (z.kap || 0) - dt; if (z.kap <= 0) { z.kap = 0.5; if (dolu(this.harita, z.x, z.z, this._kapKap)) { const q = bosYer(this.harita, z.x, z.z); z.x = q[0]; z.z = q[1]; } else if (z.son && !e.patron && e.s === 'yuru' && Math.hypot(z.son[0] - z.x, z.son[1] - z.z) < 0.02 && !(e.don > t)) { z.dur = (z.dur || 0) + 1; if (z.dur > 16 && !e.tur.startsWith('kure')) { z.dur = 0; const q = bosYer(this.harita, z.oda.m[0], z.oda.m[1]); if (!(z.gor > 0)) { z.x = q[0]; z.z = q[1]; } } } else z.dur = 0; z.son = [z.x, z.z]; }
    z.kon -= dt; if (z.kon <= 0) { z.kon += 0.1; if (Math.abs(e.p[0] - z.x) + Math.abs(e.p[2] - z.z) + Math.abs(e.p[1] - z.y) > 0.04) this.degis(e, { p: [yuv(z.x), yuv(z.y), yuv(z.z)] }); if (Math.abs(aciFark(e.yon, z.yon)) > 0.07) this.degis(e, { yon: yuv(z.yon) }); }
  },
  _durum(e, z, s, sn = 0) { this.degis(e, { s, st: yuv(this.t), ss: sn, k: null }); z.kalan = sn; if (s === 'yuru') z.bekle = this.zar(0.35, 1); },
  _bosGez(e, z, dt) { this._bak(z, z.oda.m[0], z.oda.m[1], dt, 2); },

  // ortak yaklaşma: menzile gir, sıra gelene dek çevrele. true = vurabilir
  _yaklas(e, z, dt, menzil, jeton = this.haritaKat > 0 ? 3 : 2) {
    const i = this._hedef(e, z); if (i < 0) { this._bosGez(e, z, dt); return -1; } const q = this.ok(i), D = DUSMANLAR[e.tur], gor = this._gorus(z, q, dt), m = Math.hypot(q.x - z.x, q.z - z.z); z.bekle -= dt; this._bak(z, q.x, q.z, dt);
    const sira = this._jeton(i) < jeton;
    if (m > menzil || !gor) { if (sira || m > 5.5 || !gor) this._git(e, z, q.x, q.z, D.hiz, dt, this.akislar[i]); else { const a = Math.atan2(z.x - q.x, z.z - q.z) + z.yanlama * 0.5; this._git(e, z, q.x + Math.sin(a) * 4.6, q.z + Math.cos(a) * 4.6, D.hiz * 0.55, dt); } return -1; }
    if (z.bekle > 0 || !sira) { const a = Math.atan2(z.x - q.x, z.z - q.z) + z.yanlama * 0.6, r = sira ? menzil * 0.9 : 4.4; this._git(e, z, q.x + Math.sin(a) * r, q.z + Math.cos(a) * r, D.hiz * 0.45, dt); return -1; }
    return i;
  },
  _koni(z, r, aci, hasar, itme, ek) { return { tip: 'koni', p: [z.x, z.z], yon: z.yon, r, aci: aci * RAD, hasar, itme, yakin: 1, ...ek }; },
  _nisanla(z, i) { const q = this.ok(i); z.yon = Math.atan2(q.x - z.x, q.z - z.z); return q; },

  // ---- türler ----
  _d_iskelet(e, z, dt) { const i = this._yaklas(e, z, dt, 1.9); if (i < 0) return; this._nisanla(z, i); this._saldir(e, z, { ad: 'kes', klip: '1H_Melee_Attack_Slice_Diagonal', haz: 0.68, top: 0.6, teh: [this._koni(z, 2.4, 105, 11, 4)] }); },
  _d_savasci(e, z, dt) {
    const i = this._yaklas(e, z, dt, 2.2); if (i < 0) return; this._nisanla(z, i); z.sira++;
    if (z.sira % 3 === 0) this._saldir(e, z, { ad: 'savur', klip: '1H_Melee_Attack_Chop', haz: 0.95, top: 1.1, teh: [this._koni(z, 3.2, 170, 18, 8)] }); else this._saldir(e, z, { ad: 'kes', klip: '1H_Melee_Attack_Slice_Horizontal', haz: 0.75, top: 0.85, teh: [this._koni(z, 2.7, 110, 14, 5)] });
  },
  _d_okcu(e, z, dt) {
    const i = this._hedef(e, z); if (i < 0) return this._bosGez(e, z, dt); const q = this.ok(i), m = Math.hypot(q.x - z.x, q.z - z.z), gor = this._gorus(z, q, dt), D = DUSMANLAR.okcu; this._bak(z, q.x, q.z, dt); z.bekle -= dt;
    if (!gor || m > 12) this._git(e, z, q.x, q.z, D.hiz, dt, this.akislar[i]); else if (m < 5) this._git(e, z, z.x * 2 - q.x, z.z * 2 - q.z, D.hiz, dt); else { const a = Math.atan2(z.x - q.x, z.z - q.z) + z.yanlama * 0.5; this._git(e, z, q.x + Math.sin(a) * 8, q.z + Math.cos(a) * 8, D.hiz * 0.5, dt); if (this.rasgele() < dt * 0.4) z.yanlama *= -1; }
    if (z.bekle <= 0 && gor && m < 13) { this._nisanla(z, i); this._saldir(e, z, { ad: 'ok', klip: '2H_Ranged_Shoot', haz: 0.85, top: 0.7, don: 10, teh: [], sur: null, an: (a, w) => { this._mermi(a, 'kemik', w.yon, 10); z.bekle = 2; } }); this.yay('nisanAldi', { id: e.id, kim: i, sure: 0.85 }); }
  },
  _d_buyucu(e, z, dt) {
    const i = this._hedef(e, z); if (i < 0) return this._bosGez(e, z, dt); const q = this.ok(i), m = Math.hypot(q.x - z.x, q.z - z.z), gor = this._gorus(z, q, dt), D = DUSMANLAR.buyucu; this._bak(z, q.x, q.z, dt); z.bekle -= dt; z.isin = (z.isin || 3) - dt;
    if (m < 3.6 && z.isin <= 0) { z.isin = 7; const l = [...(z.oda.nokta.r || []), ...(z.oda.nokta.d || [])].sort((a, b) => Math.hypot(b[0] - q.x, b[1] - q.z) - Math.hypot(a[0] - q.x, a[1] - q.z)), h = l[Math.floor(this.rasgele() * Math.min(3, l.length))] || z.oda.m; this.yay('isinlandi', { id: e.id, a: [yuv(z.x), 0, yuv(z.z)], b: [yuv(h[0]), 0, yuv(h[1])] }); z.x = h[0]; z.z = h[1]; z.bekle = 0.7; return; }
    if (!gor || m > 11) this._git(e, z, q.x, q.z, D.hiz, dt, this.akislar[i]); else if (m < 5) this._git(e, z, z.x * 2 - q.x, z.z * 2 - q.z, D.hiz * 0.8, dt);
    if (z.bekle <= 0 && gor && m < 12) { this._nisanla(z, i); const o = this.oy[i], u = 0.35; this._saldir(e, z, { ad: 'ates', klip: 'Spellcast_Raise', haz: 1.1, top: 0.8, teh: [{ tip: 'daire', p: [q.x + o.vx * u, q.z + o.vz * u], r: 2.3, hasar: 15, itme: 3, etki: 'ates' }], an: () => { z.bekle = 2.4; } }); }
  },
  _d_hancerli(e, z, dt) {
    const i = this._yaklas(e, z, dt, 5.2); if (i < 0) return; const q = this._nisanla(z, i), boy = 6; if (Math.hypot(q.x - z.x, q.z - z.z) < 1.5) { this._saldir(e, z, { ad: 'kes', klip: 'Dualwield_Melee_Attack_Slice', haz: 0.55, top: 0.6, teh: [this._koni(z, 2.2, 120, 10, 3)] }); return; }
    this._saldir(e, z, { ad: 'atil', klip: 'Dualwield_Melee_Attack_Chop', haz: 0.62, top: 1, teh: [{ tip: 'cizgi', p: [z.x, z.z], yon: z.yon, en: 1.5, boy, hasar: 13, itme: 4, yakin: 1 }], an: (a, w) => { w.atil = { dx: Math.sin(w.yon), dz: Math.cos(w.yon), hiz: boy / 0.2, kalan: 0.2 }; } });
  },
  _d_cagirici(e, z, dt) {
    const i = this._hedef(e, z); if (i < 0) return this._bosGez(e, z, dt); const q = this.ok(i), m = Math.hypot(q.x - z.x, q.z - z.z), gor = this._gorus(z, q, dt), D = DUSMANLAR.cagirici; this._bak(z, q.x, q.z, dt); z.bekle -= dt;
    if (!gor || m > 12) this._git(e, z, q.x, q.z, D.hiz, dt, this.akislar[i]); else if (m < 7) this._git(e, z, z.x * 2 - q.x, z.z * 2 - q.z, D.hiz, dt);
    if (z.bekle > 0) return; z.sira++; const bag = [...this.zihin].filter(([, w]) => w.anne === e.id).length;
    if (bag < 4 && z.sira % 2 === 1) this._saldir(e, z, { ad: 'cagir', klip: 'Spellcast_Summon', haz: 1.4, top: 1, an: (a, w) => { for (let k = 0; k < 2 + (this.haritaKat > 2 ? 1 : 0); k++) { const c = this.rasgele() * 6.28, p = bosYer(this.harita, w.x + Math.cos(c) * 2.4, w.z + Math.sin(c) * 2.4); const y = this.dusmanEkle('iskelet', w.oda, p, { bos: true, can: Math.round(24 * KAT_CAN[this.haritaKat]) }); this.zihin.get(y.id).anne = a.id; } w.bekle = 4; } });
    else if (gor && m < 13) this._saldir(e, z, { ad: 'yelpaze', klip: 'Spellcast_Shoot', haz: 0.9, top: 0.9, don: 8, an: (a, w) => { for (const k of [-0.3, 0, 0.3]) this._mermi(a, 'kor', w.yon + k, 11, { etki: 'ates' }); w.bekle = 2.6; } });
  },
  _d_barutcu(e, z, dt) { const i = this._hedef(e, z); if (i < 0) return this._bosGez(e, z, dt); const q = this.ok(i); this._gorus(z, q, dt); this._bak(z, q.x, q.z, dt); if (this._git(e, z, q.x, q.z, DUSMANLAR.barutcu.hiz, dt, this.akislar[i]) < 1.9 && z.gor) this._patlat(e, z, 0.9, 1); },
  _patlat(e, z, sure, canli) {
    if (z.patladi) return; z.patladi = 1; const h = this._tehlike(e, { kim: 'x' + e.id, tip: 'daire', p: [z.x, z.z], r: 3.1, hasar: 22, itme: 9, sure, etki: 'ates', dusmana: Math.round(55 * KAT_CAN[this.haritaKat]) }); this.yay('fitil', { id: e.id, p: e.p, sure, no: h.no });
    if (canli) { z.kalan = sure; z.top = 0.1; z.sal = { haz: sure, an: () => this.oldur(e, z, -1) }; this.degis(e, { s: 'hazirlik', st: yuv(this.t), ss: sure, k: 'Taunt', a: 'fitil' }); }
  },
  _d_dev(e, z, dt) {
    const i = this._yaklas(e, z, dt, z.sira % 2 ? 7 : 3, 4); if (i < 0) return; const q = this._nisanla(z, i), m = Math.hypot(q.x - z.x, q.z - z.z); z.sira++;
    if (m > 3.6) this._saldir(e, z, { ad: 'hucum', klip: '2H_Melee_Attack_Slice', haz: 1.05, top: 1.5, teh: [{ tip: 'cizgi', p: [z.x, z.z], yon: z.yon, en: 2.8, boy: 9, hasar: 20, itme: 9, yakin: 1 }], an: (a, w) => { w.atil = { dx: Math.sin(w.yon), dz: Math.cos(w.yon), hiz: 32, kalan: 0.25 }; } });
    else this._saldir(e, z, { ad: 'ez', klip: '2H_Melee_Attack_Chop', haz: 1.1, top: 1.4, teh: [{ tip: 'daire', p: [z.x + Math.sin(z.yon) * 1.6, z.z + Math.cos(z.yon) * 1.6], r: 3.5, hasar: 22, itme: 9, yakin: 1 }], an: (a, w) => this.yay('yerSars', { p: a.p, r: 3.5 }) });
  },
  _d_madenci(e, z, dt) {
    z.dal = (z.dal ?? this.zar(1.5, 4)) - dt; const i = this._hedef(e, z); if (i < 0) return this._bosGez(e, z, dt); const q = this.ok(i), m = Math.hypot(q.x - z.x, q.z - z.z);
    if (z.dal <= 0 && m > 3.5) { z.dal = this.zar(7, 10); this.degis(e, { s: 'gomuk', st: yuv(this.t), ss: 1.5 }); z.kalan = 1.5; this.yay('daldi', { id: e.id, p: e.p }); return; }
    const j = this._yaklas(e, z, dt, 1.9); if (j < 0) return; this._nisanla(z, j); this._saldir(e, z, { ad: 'kazma', klip: '1H_Melee_Attack_Chop', haz: 0.7, top: 0.7, teh: [this._koni(z, 2.4, 80, 13, 4)] });
  },
  _gomuk(e, z, dt) {
    const i = this._hedef(e, z), q = i >= 0 ? this.ok(i) : { x: z.x, z: z.z }, dx = q.x - z.x, dz = q.z - z.z, m = Math.hypot(dx, dz); if (m > 0.3 && z.kalan > 0.1) { const u = Math.min(m, 7.5 * dt), p = [z.x + (dx / m) * u, z.z + (dz / m) * u]; carp(this.harita, p, 0.45, this.dinamik()); z.x = p[0]; z.z = p[1]; }
    if (z.kalan <= 0) this._saldir(e, z, { ad: 'cikis', klip: 'Spawn_Ground_Skeletons', haz: 0.85, top: 0.9, teh: [{ tip: 'daire', p: [z.x, z.z], r: 2.2, hasar: 16, itme: 7, yakin: 1 }], an: (a) => this.yay('cikti', { id: a.id, p: a.p }) });
  },
  _d_kacan(e, z, dt) {
    const o = z.oda; if (!z.uz) { const g = this.harita.kapilar.find((q) => q.oda === o.i && q.rol === 'giris'); z.cik = [g.p[0], g.p[2]]; z.uz = akis(this.harita, z.cik, [o.x0 - 3, o.z0 - 3, o.x1 + 3, o.z1 + 3]); }
    z.gor = 0; this._bak(z, z.cik[0], z.cik[1], dt); if (this._git(e, z, z.cik[0], z.cik[1], DUSMANLAR.kacan.hiz, dt, z.uz) < 1.5) { this.yay('kacti', { id: e.id, p: e.p }); this.zihin.delete(e.id); this.sil(e.id); }
  },
  _d_kure0() {}, _d_kure1() {},
};
