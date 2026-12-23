// KARA ZİNDAN: host tarafı. Oda akışı, hasar, birleşimler, ganimet, seviye, hikâye, bitiş.
import { SINIFLAR, SINIF_SIRA, GUCLER, MERMILER, YUVALAR, esyaUret, esyaPuan, yetenekBekleme, seviyeXp, SEVIYE_EN, DUSMANLAR, KAT_HASAR, SECKINLER, ZORLUK, KARSILASMA, AYIN_DALGA, KAT_SURE } from './veri.js';
import { KATLAR, KUNYELER, YAZITLAR, MUHTAR_NOT, SONLAR, DIYALOG_SURE, ipucuMetni, BIRLESIM_AD } from './hikaye.js';
import { akis, bosYer } from './harita.js';
import { yuv, kis, aciFark, sayi, nokta } from './yardimci.js';

const KAT_XP = [2.2, 2.3, 2.3, 2.3];
const NAD_SANS = [[0.62, 0.32, 0.06, 0], [0.3, 0.48, 0.19, 0.03], [0.08, 0.5, 0.34, 0.08], [0, 0.4, 0.44, 0.16]];
const p3 = (x, z, y = 0) => [yuv(x), y, yuv(z)];
export const BOLUMLER = ['kat1', 'kat2', 'kat3', 'kat4'];

export const hostMetotlari = {
  ok(i) { const o = this.oy[i]; return i !== this.ben && o.ham ? { x: o.ham[0], z: o.ham[1] } : { x: o.p[0], z: o.p[2] }; },
  ayakta(i) { const k = this.kah(i); return !!k && !k.dusmus; },
  konus(id) { if (this.olduDiyalog.has(id)) return 0; this.olduDiyalog.add(id); this.yay('diyalog', { id }); return DIYALOG_SURE(id); },
  ilerle() { this.ilerleT = this.t; if (this.ortak.ipucu) this.degisOrtak({ ipucu: null }); },
  gorev(id, ek) { const g = this.ortak.gorev; if (g?.id === id && g.n === ek?.n && g.kim === ek?.kim) return; if (g?.id !== id) this.ilerle(); this.degisOrtak({ gorev: { id, ...ek } }); },
  yolOda(i) { return this.yol[i]; },

  // ================= kat kurulumu =================
  _katKur(ilk) {
    const h = this.harita, kat = this.haritaKat, on = 'k' + kat + '_';
    for (const [id, v] of [...this.v]) if (v.t !== 'kahraman') this.sil(id);
    this.zihin.clear(); this.tehKayit.clear(); this.akislar = [null, null];
    this.yol = h.odalar.filter((o) => o.yol >= 0); this.odaD = h.odalar.map(() => 0); this.odaD[0] = 1; this.odaV = h.odalar.map(() => ({}));
    this.patronFaz = 0; this.katT = this.t; this.katIst = { dusme: 0, yenilgi: 0, dokunulan: 0, oldurme0: [...this.ist.oldurme], hasar0: [...this.ist.hasar] }; this.yenilgiSay = {};
    for (const q of h.kapilar) this.ekle({ id: on + 'kp' + q.i, t: 'kapi', i: q.i, tur: q.tur, rol: q.rol, oda: q.oda, p: q.p, yaw: q.yaw, acik: q.rol === 'giris', ...(q.tur === 'catlak' ? { can: 4 } : {}) });
    h.kirilir.forEach((q, i) => this.ekle({ id: on + 'f' + i, t: 'kirilir', tur: q.tur, p: p3(q.x, q.z) }));
    for (const o of h.odalar) {
      const n = o.nokta, tek = (c, f) => (n[c] || []).forEach((q, i) => f(q, i)), duz = (c, tur, ek) => tek(c, (q) => { const e = this.ekle({ id: `${on}d${o.i}_${c}`, t: 'duzenek', tur, no: +c || 0, oda: o.i, p: p3(q[0], q[1]), acik: false, dolu: 0, basili: 0, sahip: -1, ...ek }); (this.odaV[o.i].d ||= {})[c] = e.id; });
      tek('H', (q) => this.ekle({ t: 'kamp', p: p3(...q), oda: o.i }));
      tek('W', (q, i) => this.ekle({ t: 'kaide', sinif: SINIF_SIRA[i % 4], p: p3(...q), oda: o.i }));
      tek('Z', (q) => this.ekle({ t: 'zorluk', p: p3(...q), oda: o.i }));
      tek('m', (q) => this.ekle({ t: 'yazit', tur: 'not', metin: MUHTAR_NOT[kat], kim: 'Muhtar Rasim', p: p3(...q), oda: o.i, okundu: false }));
      tek('Y', (q) => this.ekle({ t: 'yazit', tur: 'duvar', metin: YAZITLAR[kat][o.tip === 'kuyu' ? 1 : 0], kim: 'Yazıt', p: p3(...q), oda: o.i, okundu: false }));
      tek('B', (q) => this.ekle({ t: 'bohcaci', p: p3(...q), oda: o.i }));
      tek('S', (q, i) => this._tezgah(q, i, o.i));
      const kn = o.tip === 'hazine' ? 1 : o.tip === 'gizli' ? 2 : 0;
      tek('N', (q) => { const K = KUNYELER[kat * 3 + kn]; if (K.id !== 'ilyas') this.ekle({ t: 'kunye', no: kat * 3 + kn, kunye: K.id, p: p3(...q), oda: o.i }); });
      tek('C', (q) => this.ekle({ t: 'sandik', tur: o.tip === 'gizli' ? 'altin' : 'tahta', p: p3(...q), oda: o.i, acik: false, kilit: o.tip === 'hazine', yaw: 0 }));
      if (o.tip === 'levha' || o.tip === 'nobet') for (const c of '1234') duz(c, 'levha', { acik: true });
      if (o.tip === 'kollar') for (const c of '12') duz(c, 'kol');
      if (o.tip === 'run') { duz('1', 'levha', { acik: true }); const s = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(this.rasgele() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } '5678'.split('').forEach((c, i) => duz(c, 'run', { acik: true, sembol: i, kati: 0.45 })); this.odaV[o.i].sira = s; this.odaV[o.i].adim = 0; tek('R', (q) => { this.odaV[o.i].tahta = this.ekle({ t: 'tahta', p: p3(...q), oda: o.i, sira: null, adim: 0 }).id; }); }
      if (o.tip === 'ayin') duz('A', 'ocak', { kati: 0.8 });
      if (o.tip === 'patron') { if (kat === 0) for (const c of '12') duz(c, 'fener', { kati: 0.4 }); if (kat === 3) { for (const c of '1234') duz(c, 'zincir', { kati: 0.5 }); duz('X', 'muhur', { kati: 0.6 }); duz('Q', 'kapi', { kati: 0.6 }); } }
    }
    this._od(); this.degisOrtak({ oda: 0, patron: null, ipucu: null });
    for (const i of [0, 1]) { const k = this.kah(i); this.degis(k, { kor: true, dusmus: false, kaldir: 0, gomulu: 0, tasi: 0, kalkan: 0, ofke: 0, buzK: 0, alevB: 0 }); if (k.sinif) this.degis(k, { can: this.stat(i).canMax, iksir: this.stat(i).iksirEn }); }
    this.ilerle(); this.gorev(this.kah(0).sinif && this.kah(1).sinif ? 'ocak' : 'sinif');
    this.sonra(ilk ? 1 : 0.6, () => { this.yay('bolumAdi', { kat, ad: KATLAR[kat].ad, alt: KATLAR[kat].alt }); this.konus(`k${kat + 1}_giris`); });
  },
  _tezgah(q, i, oda) {
    const kat = this.haritaKat, f = [25, 60 + kat * 25, 60 + kat * 25, 110 + kat * 40][i % 4], tur = ['iksir', 'esya0', 'esya1', 'guc'][i % 4], v = { t: 'tezgah', tur, fiyat: f, p: p3(...q), oda, satildi: false };
    if (i % 4 === 1 || i % 4 === 2) v.kime = (i % 4) - 1; this.ekle(v);
  },
  _tezgahDoldur() { for (const v of this.v.values()) if (v.t === 'tezgah' && v.kime !== undefined && !v.esya) this.degis(v, { esya: esyaUret(() => this.rasgele(), { kat: this.haritaKat, kim: v.kime, sinif: this.kah(v.kime).sinif, nadirlik: this.haritaKat > 1 ? 2 : 1, yuva: this._zayifYuva(v.kime) }) }); },
  _zayifYuva(i) { const e = this.kah(i).esya; return [...YUVALAR].sort((a, b) => esyaPuan(e[a]) - esyaPuan(e[b]))[0]; },
  _od() { this.degisOrtak({ od: this.odaD.join('') }); },
  _kapi(oda, rol, acik) { for (const v of this.v.values()) if (v.t === 'kapi' && v.oda === oda.i && v.tur !== 'catlak' && v.rol === rol && v.acik !== acik) { this.degis(v, { acik }); this.yay('kapi', { id: v.id, acik, p: v.p }); } },
  icerde(o, i, pay) { const q = this.ok(i); return q.x > o.x0 + pay && q.x < o.x1 - pay && q.z > o.z0 + pay && q.z < o.z1 - pay; },
  ikisi(o, pay = 2) { return this.icerde(o, 0, pay) && this.icerde(o, 1, pay); },
  kalan(oda) { let n = 0; for (const v of this.v.values()) if (v.t === 'dusman' && v.s !== 'olu' && v.tur !== 'kacan' && (oda === undefined || v.oda === oda)) n++; return n; },

  // ================= ana adım =================
  adimHost(dt) {
    if (!this.bagli) return;
    if (this.ilerleT === undefined) this.ilerleT = this.t;
    this.sayaclar.akis = (this.sayaclar.akis || 0) - dt;
    if (this.sayaclar.akis <= 0) { this.sayaclar.akis = 0.35; const o = this.yol[this.ortak.oda], s = [o.x0 - 9, o.z0 - 9, o.x1 + 9, o.z1 + 9]; if (this.zihin.size) for (const i of [0, 1]) { const q = this.ok(i); this.akislar[i] = akis(this.harita, [q.x, q.z], s, (this.dinamik(), this._kapKap)); } }
    this._kahramanAdim(dt);
    if (this.ortak.faz === 'oyun') { this._odaAdim(dt); this._yanOda(dt); if (this.katBitti) this._merdivenBak(); }
    this._duzenekAdim(dt);
    for (const [id, z] of this.zihin) { const e = this.v.get(id); if (!e) { this.zihin.delete(id); continue; } this._dusmanAdim(e, z, dt); }
    this._alanAdim(dt); this._tehlikeHost();
    if (this.ortak.faz === 'secim') this._secimAdim(dt); else if (this.ortak.faz === 'oku') this._okuAdim(dt);
    if (this._hsr.length) { this.yay('hasarlar', { l: this._hsr }); this._hsr = []; }
    // takılma ipucu
    const g = this.ortak.gorev?.id; if (this.t - this.ilerleT > 40 && ipucuMetni(g) && this.ortak.faz !== 'son') { this.ilerleT = this.t - 8; this.degisOrtak({ ipucu: g }); this.yay('ipucu', { id: g, metin: ipucuMetni(g) }); }
  },
  _kahramanAdim(dt) {
    let dusen = 0;
    for (const i of [0, 1]) {
      const k = this.kah(i); if (!k.sinif) continue; const st = this.stat(i), e = 1 - i;
      if (k.dusmus) dusen++; if (this.oy[i].e === 'kac') k._kac = this.t;
      if (k.can > st.canMax) this.degis(k, { can: st.canMax });
      if (k.kalkan > 0) { k._kz = (k._kz || 0) + dt; if (k._kz > 6) this.degis(k, { kalkan: 0 }); }
      // eşi tutuyor mu
      const o = this.oy[i];
      if (o.tut === 'k' + e && !k.dusmus) {
        const q = this.kah(e), a = this.ok(i), b = this.ok(e);
        if (Math.hypot(a.x - b.x, a.z - b.z) < 3.4) {
          if (q.dusmus) { const y = q.kaldir + dt / (2 / (1 + st.r('kaldir'))); q._kt = this.t; if (y >= 1) this._kaldir(e, st.r('kaldir') ? 0.6 : 0.45, i); else this._yavas(q, 'kaldir', y); }
          else if (q.gomulu > this.t) { const y = q.kaldir + dt / 0.8; q._kt = this.t; if (y >= 1) { this.degis(q, { gomulu: 0, kaldir: 0 }); this.yay('kurtuldu', { kim: e, p: p3(b.x, b.z) }); this.ilerle(); } else this._yavas(q, 'kaldir', y); }
        }
      }
      if (k.kaldir > 0 && this.t - (k._kt || 0) > 0.4) this._yavas(k, 'kaldir', Math.max(0, k.kaldir - dt * 0.4));
      if (k.gomulu && k.gomulu <= this.t) this.degis(k, { gomulu: 0, kaldir: 0 });
      if (k.bekleyen > 0 && !k.secenek) this.degis(k, { secenek: this._secenek(k) });
    }
    if (dusen === 2 && !this._yen) { this._yen = 1; this.ist.yenilgi++; this.katIst.yenilgi++; this.yay('yenilgi', {}); this.sonra(2.4, () => { this._yen = 0; this._yeniden(); }); }
  },
  // Sık değişen oranı saniyede ~10 kez yolla
  _yavas(v, a, y) { v['_y' + a] = (v['_y' + a] || 0) + 1; if (v['_y' + a] % 6 === 0 || y <= 0 || y >= 1) this.degis(v, { [a]: Math.round(y * 1e4) / 1e4 }); else v[a] = y; },
  _kaldir(i, oran, kim) { const k = this.kah(i), st = this.stat(i); this.degis(k, { dusmus: false, kaldir: 0, can: Math.round(st.canMax * oran), kalkan: kim >= 0 && this.stat(kim).r('kaldir') ? Math.round(st.canMax * 0.4) : 0 }); k._kz = 0; this.yay('kalkti', { kim: i, kaldiran: kim ?? -1, p: p3(this.ok(i).x, this.ok(i).z) }); this.ilerle(); },
  _secenek(k) {
    const uyg = Object.keys(GUCLER).filter((a) => (!GUCLER[a].sinif || GUCLER[a].sinif === k.sinif) && (k.guc[a] || 0) < GUCLER[a].en), sinifli = uyg.filter((a) => GUCLER[a].sinif), s = [];
    const al = (l) => { const u = l.filter((x) => !s.includes(x)); if (u.length) s.push(u[Math.floor(this.rasgele() * u.length)]); };
    al(sinifli.length ? sinifli : uyg); al(uyg); al(uyg); return s;
  },

  // ================= istekler =================
  istekGeldi(ad, v, kim) {
    if ((this.ortak.faz === 'son' && ad !== 'atla') || !v || typeof v !== 'object') return; const k = this.kah(kim); if (!k) return;
    if (ad === 'oku') { this._okuBas(kim); return; }
    if (ad === 'guclendir') { const g = k.secenek?.[v.i | 0]; if (g) { const eski = this.stat(kim).canMax, guc = { ...k.guc, [g]: (k.guc[g] || 0) + 1 }; this.degis(k, { guc, bekleyen: k.bekleyen - 1, secenek: null }); const st = this.stat(kim); this.degis(k, { can: k.dusmus ? 0 : k.can + Math.max(0, st.canMax - eski), iksir: g === 'iksir' ? k.iksir + 1 : k.iksir }); this.yay('guclendi', { kim, id: g }); } return; }
    if (ad === 'atla') { this._atla = this._atla || [0, 0]; this._atla[kim] = this.t; if (Math.abs(this._atla[0] - this._atla[1]) < 2.5) { this._atla = [0, -99]; this.yay('diyalogAtla', {}); if (this._epilog) { const f = this._epilog; this._epilog = null; f(); } } return; }
    const s = SINIFLAR[k.sinif], o = this.ok(kim), st = this.stat(kim); if (ad === 'etkiles') { this._etkiles(String(v.id), kim, k, o); return; }
    if (ad === 'isabet') { this._isabetGeldi(v, kim, k); return; }
    if (ad === 'topla') { const e = this.v.get(String(v.id)); if (e?.t === 'kure' && Math.hypot(e.p[0] - o.x, e.p[2] - o.z) < 4 && !k.dusmus) { this.sil(e.id); this._iyilestir(kim, 0.16 * st.canMax); this.yay('kureAlindi', { kim, p: e.p }); } return; }
    if (k.dusmus || !s) return;
    if (ad === 'tuzak') { const z = this.harita.tuzaklar[v.i | 0]; if (z && Math.hypot(z.p[0] - o.x, z.p[2] - o.z) < 5 && this.t - (k._tz || -9) > 0.7) { k._tz = this.t; this.kahramanaVur(kim, 13 * KAT_HASAR[this.haritaKat], {}); } return; }
    if (ad === 'iksir') { if (k.iksir > 0 && this.t - (k._ik || -9) > 0.8) { k._ik = this.t; this.degis(k, { iksir: k.iksir - 1 }); this._iyilestir(kim, st.iksir * st.canMax); if (st.es.yemin && this.ayakta(1 - kim)) this._iyilestir(1 - kim, st.iksir * 0.5 * this.stat(1 - kim).canMax); this.yay('iksirIcildi', { kim }); } return; }
    if (ad === 'birak') { const y = String(v.yuva); if (YUVALAR.includes(y) && k.esya[y]) { const e = k.esya[y]; this.degis(k, { esya: { ...k.esya, [y]: undefined } }); this._ganimet(o.x + 0.8, o.z, e, -1); } return; }
    if (k.tasi) return;
    const son = this.sonYet[kim], hazir = (a) => { const b = yetenekBekleme(k, a, st) * 0.7; if (this.t - (son[a] ?? -99) < b) return false; son[a] = this.t; return true; };
    switch (ad) {
      case 'vur': {
        const a = String(v.a), d = a === 'ag' || a === 'agv' ? s.ag : a[0] === 'k' ? s.kombo[+a[1]] : a === 'y1' || a === 'y2' || a === 'y3' ? s[a] : null, p = nokta(v.p); if (!d || !p || d.mermi || !Array.isArray(v.h)) return;
        if (Math.hypot(p[0] - o.x, p[1] - o.z) > 6) return;
        if (a[0] === 'y' && d.tip !== 'don') { if (!hazir(a)) return; } else {
          const en = ((d.tik || d.sure || 0.4) * 0.45) / st.seri; if (this.t - (son['v' + a] ?? -9) < en) return; son['v' + a] = this.t;
          if (d.tip === 'don') { if (this.t - (son.donB ?? -99) > d.sure + 2.4) { if (!hazir(a)) return; son.donB = this.t; } }
        }
        const g = kis(sayi(v.g, 1), 0, 1), yon = sayi(v.yon); let m = a === 'agv' ? d.m0 + (d.m - d.m0) * g : d.m, tur = 'fizik', yak = 0;
        const donen = d.tip === 'don'; if (donen) { for (const q of this.v.values()) if (q.t === 'alan' && q.tur === 'alev' && Math.hypot(q.p[0] - p[0], q.p[2] - p[1]) < q.r + 1.5) this._tutustur(kim); if (k.alevB > this.t) { m *= 1.7; tur = 'ates'; yak = 1; } }
        if (k.sinif === 'buyucu') tur = 'buz';
        if (a === 'y2' && k.sinif === 'sovalye') this._meydan(kim, st, p);
        if (d.tip === 'atla') { this.yay('yerSars', { p: p3(p[0], p[1]), r: d.menzil }); }
        for (const id of v.h.slice(0, 24)) this._hedefVur(String(id), kim, p, d.menzil + 3.2, { m, tur, yak, agir: !!d.agir && (a !== 'agv' || g > 0.9), itme: d.itme, poise: d.poise * (a === 'agv' ? 0.4 + g * 0.6 : 1), sersem: d.sersem ? d.sersem + (k.sinif === 'sovalye' ? st.r('s_darbe') * 0.6 : 0) : 0, buz: d.buz || (d.tur === 'ayaz' ? 1.5 : 0), yavas: a === 'y2' && k.sinif === 'barbar' && st.r('b_yer') ? 2.5 : 0, yon, yakin: 1 });
        break;
      }
      case 'at': {
        const a = String(v.a), d = a === 'seken' ? null : a === 'agv' ? s.ag : a[0] === 'k' ? s.kombo[+a[1]] : s[a], p = nokta(v.p); if (!p || (a !== 'seken' && !d?.mermi) || !Array.isArray(v.yon) || v.yon.length > 3 || !v.yon.every(Number.isFinite) || Math.hypot(p[0] - o.x, p[1] - o.z) > (a === 'seken' ? 24 : 6)) return;
        if (a[0] === 'y') { if (!hazir(a)) return; } else { const en = a === 'seken' ? 0.02 : (d.sure * 0.45) / st.seri; if (this.t - (son['a' + a] ?? -9) < en) return; son['a' + a] = this.t; }
        const g = kis(sayi(v.g, 1), 0, 1), tur = a === 'seken' ? 'seken' : d.mermi;
        this.atislar.set(kim * 1e6 + (v.n | 0), { t: this.t, a, tur, p, m: a === 'seken' ? 1.5 + g : d.m0 ? d.m0 + (d.m - d.m0) * g : d.m, agir: !!d?.agir && g > 0.9, itme: d?.itme || 3, poise: d?.poise || 12, vur: new Set(), yan: v.yon.length });
        this.yay('oyuncuMermi', { kim, n: v.n | 0, a, tur, p, yon: v.yon, menzil: Math.min(24, sayi(v.menzil, 14)), g });
        if (a === 'seken' && sayi(v.menzil) && this.oy[1 - kim].blok) this._birlesim('sekme', p3(p[0], p[1]));
        if (this.atislar.size > 80) for (const [q, w] of this.atislar) if (this.t - w.t > 3) this.atislar.delete(q);
        break;
      }
      case 'mermiVur': {
        const A = this.atislar.get(kim * 1e6 + (v.n | 0)), p = nokta(v.p); if (!A || !p || this.t - A.t > 3 || Math.hypot(p[0] - A.p[0], p[1] - A.p[1]) > 27 || !Array.isArray(v.h)) return;
        const M = MERMILER[A.tur], j = v.j | 0, ates = A.tur === 'ates' || A.tur === 'alevtopu'; let ilk = true;
        for (const x of v.h.slice(0, 14)) { const id = String(x), im = id + (A.yan > 1 ? ':' + j : ''); if (A.vur.has(im)) continue; A.vur.add(im); this._hedefVur(id, kim, p, (M.alan || 0) + 3.4, { m: A.m * (j && A.a !== 'seken' ? 0.45 : 1) * (ates && !ilk ? 0.6 : 1), tur: ates ? 'ates' : 'fizik', yak: ates ? 1 : 0, agir: A.agir, itme: A.itme, poise: A.poise, mermi: 1 }); ilk = false; }
        if (ates && v.pat) this._ates(p[0], p[1], M.alan, kim, A.tur === 'alevtopu');
        break;
      }
      case 'alan': { const a = String(v.a), d = s[a], p = nokta(v.p); if (d?.tip !== 'alan' || !p || Math.hypot(p[0] - o.x, p[1] - o.z) > d.uzak + 4 || !hazir(a)) return; const R = { sancak: 1 + st.r('s_sancak') * 0.3, girdap: 1 + st.r('m_girdap') * 0.25, yag: 1 + st.r('a_yag') * 0.25, yagmur: 1 }[d.alan], om = d.omur + (d.alan === 'sancak' ? st.r('s_sancak') * 3 : d.alan === 'yagmur' ? st.r('a_yagmur') * 1.5 : 0); this._alan(d.alan, p[0], p[1], d.r * R, om, kim); break; }
      case 'ozel': if (k.sinif === 'barbar' && hazir('y3')) { this.degis(k, { ofke: this.t + 8 + st.r('b_ofke') * 4 }); this.yay('ofke', { kim }); } break;
      case 'isaretle': { const e = this.v.get(String(v.id)); if (k.sinif === 'avci' && e?.t === 'dusman' && hazir('y3')) { this.degis(e, { isr: yuv(this.t + 9) }); this.yay('isaretlendi', { id: e.id, kim }); } break; }
      case 'buzkalkan': { const q = this.kah(1 - kim); if (k.sinif === 'buyucu' && this.oy[1 - kim].blok && q.buzK < this.t + 5) { if (q.buzK < this.t) this._birlesim('buzkalkan', p3(this.ok(1 - kim).x, this.ok(1 - kim).z)); this.degis(q, { buzK: yuv(this.t + 9) }); } break; }
      case 'tutustur': if (k.sinif === 'buyucu') this._tutustur(1 - kim); break;
      case 'golge': { const p = nokta(v.p); if (p && st.es.golge && Math.hypot(p[0] - o.x, p[1] - o.z) < 10 && this.t - (k._go || -9) > 0.6) { k._go = this.t; this.yay('golgePatladi', { p: p3(p[0], p[1]) }); for (const e of [...this.v.values()]) if (this.vurulur(e) && Math.hypot(e.p[0] - p[0], e.p[2] - p[1]) < 3.2) this.dusmanaVur(e, kim, { m: 1.1, tur: 'fizik', itme: 4, poise: 14, p }); } break; }
    }
  },
  _hedefVur(id, kim, p, uzak, x) {
    const e = this.v.get(id); if (!e) return; const z = this.zihin.get(id), ex = z ? z.x : e.p[0], ez = z ? z.z : e.p[2]; if (Math.hypot(ex - p[0], ez - p[1]) > uzak + (e.t === 'dusman' ? DUSMANLAR[e.tur].r : 1)) return;
    if (e.t === 'dusman') this.dusmanaVur(e, kim, { ...x, p }); else if (e.t === 'kirilir') this._kir(e, kim);
    else if (e.t === 'kapi' && e.tur === 'catlak' && !e.acik && x.m > 0) { if (this.t - (e._vt || -9) < 0.12) return; e._vt = this.t; const c = e.can - (x.agir ? 2 : 1); if (c <= 0) { this.degis(e, { acik: true, can: 0 }); this.ist.gizli++; this.yay('duvarYikildi', { id, p: e.p }); this.konus('gizli_ilk'); if (this.ist.gizli + (this.kayit.gizli | 0) >= 3) this.yay('basarim', { id: 'z_gizli' }); } else { this.degis(e, { can: c }); this.yay('duvarCatladi', { id, p: e.p, can: c }); } }
  },
  _kir(e, kim) {
    this.sil(e.id); this.yay('kirildi', { p: e.p, tur: e.tur, kim }); const r = this.rasgele();
    if (r < 0.14) this._kure(e.p[0], e.p[2]); else if (r < 0.6) this._altin(2 + Math.floor(this.rasgele() * 4), e.p);
  },
  _altin(n, p) { n = Math.round(n * Math.max(this.stat(0).altin, this.stat(1).altin)); this.degisOrtak({ altin: this.ortak.altin + n }); this.yay('altin', { n, p }); },
  _kure(x, z) { const q = bosYer(this.harita, x, z); this.ekle({ t: 'kure', p: p3(q[0], q[1]) }); },
  _iyilestir(i, n) { const k = this.kah(i); if (k.dusmus || !k.sinif) return; const c = Math.min(this.stat(i).canMax, k.can + n); if (c > k.can) this.degis(k, { can: Math.round(c) }); },
  _meydan(kim, st, p) { for (const [id, z] of this.zihin) if (Math.hypot(z.x - p[0], z.z - p[1]) < 9) { z.kiskirt = kim; z.kiskirtT = this.t + 5; } for (const i of [0, 1]) { const k = this.kah(i); if (k.dusmus) continue; k._kz = 0; this.degis(k, { kalkan: Math.round(this.stat(i).canMax * 0.2 * (1 + st.r('s_meydan'))) }); } this.yay('meydan', { kim, p: p3(p[0], p[1]) }); },
  _tutustur(i) { const k = this.kah(i); if (k.sinif !== 'barbar' || this.oy[i].e !== 'y1') return; if (k.alevB < this.t) this._birlesim('kasirga', p3(this.ok(i).x, this.ok(i).z)); this.degis(k, { alevB: yuv(this.t + 3) }); },
  _birlesim(id, p) {
    const n = (this.ist.birlesim[id] = (this.ist.birlesim[id] || 0) + 1); this.yay('birlesim', { id, ad: BIRLESIM_AD[id][0], aciklama: BIRLESIM_AD[id][1], p, ilk: n === 1 }); this.konus('birlesim_ilk');
    if (Object.keys(this.ist.birlesim).length === 4 && n === 1) this.yay('basarim', { id: 'z_birlesim' });
  },

  // ================= oyuncunun aldığı hasar =================
  _isabetGeldi(v, kim, k) {
    if (k.dusmus) return; let h;
    if (v.m !== undefined) { h = this.tehKayit.get('m' + (v.m | 0)); if (!h || h.bitti) return; h.bitti = 1; this.yay('mermiBitti', { no: v.m | 0 }); } else {
      h = this.tehKayit.get(v.h | 0); if (!h || this.t < h.tv - 0.35 || this.t > h.tv + (h.kal || 0) + 1.2) return;
      if (h.kal) { if (this.t - (h['s' + kim] ?? -9) < (h.tik || 0.5) * 0.6) return; h['s' + kim] = this.t; } else { if (h['v' + kim]) return; h['v' + kim] = 1; }
    }
    const engel = k.sinif === 'sovalye' ? v.engel | 0 : 0, e = this.v.get(h.kim), z = this.zihin.get(h.kim);
    if (engel && !h.delici) {
      this.yay('engellendi', { kim, tam: engel === 2 }); if (z && !e?.patron && h.yakin) { if (engel === 2) this._sersem(e, z, 1.4); if (k.buzK > this.t) this._usut(e, z, 5, kim); }
      if (engel === 2 && e?.patron) z.poise -= 40;
      this.kahramanaVur(kim, h.hasar * 0.12, { kaynak: h.kim, engel: 1 });
    } else {
      this.kahramanaVur(kim, h.hasar, { kaynak: h.kim });
      if (h.etki === 'gom' && !k.dusmus) { this.degis(k, { gomulu: yuv(this.t + 7), kaldir: 0 }); this.yay('gomuldu', { kim, p: p3(this.ok(kim).x, this.ok(kim).z) }); }
      if (z && h.yakin && this.stat(kim).es.dikenli) this.dusmanaVur(e, kim, { m: 0.8, tur: 'fizik', itme: 0, poise: 10, p: [z.x, z.z] });
    }
  },
  kahramanaVur(i, n, { kaynak, engel } = {}) {
    const k = this.kah(i), st = this.stat(i); if (k.dusmus || !k.sinif || this.ortak.faz !== 'oyun') return;
    n *= (1 - st.zirh) * ZORLUK[this.ortak.zorluk].hasar * (1 - this.ortak.dua * 0.12); n = Math.min(n, st.canMax * 0.5); if (this._sancakta(i)) n *= 0.85; n = Math.max(1, Math.round(n));
    let kl = k.kalkan; const em = Math.min(kl, n); if (em) this.degis(k, { kalkan: kl - em }); const c = k.can - (n - em); this.degis(k, { can: Math.max(0, c) });
    const e = this.v.get(kaynak); this.yay('oyuncuVuruldu', { kim: i, n, engel: !!engel, p: e ? e.p : null });
    if (c > 0) return;
    if (st.es.kor && k.kor) { this.degis(k, { kor: false, can: Math.round(st.canMax * 0.5) }); this.yay('korYandi', { kim: i }); return; }
    this.degis(k, { dusmus: true, kaldir: 0, gomulu: 0, kalkan: 0 }); this.ist.dusme++; this.katIst.dusme++; this.yay('dustu', { kim: i, p: p3(this.ok(i).x, this.ok(i).z) });
    if (k.tasi) this._yarimBirak(k, i); if (i === 0) this.konus('duello_dus');
  },
  _sancakta(i) { const q = this.ok(i); for (const v of this.v.values()) if (v.t === 'alan' && v.tur === 'sancak' && Math.hypot(v.p[0] - q.x, v.p[2] - q.z) < v.r) return true; return false; },

  // ================= düşmanın aldığı hasar =================
  // x: { m, tur, agir, itme, poise, sersem, buz, yak, yavas, p:[x,z] vuruş yeri, dot, yakin, ham }
  dusmanaVur(e, kim, x) {
    const z = this.zihin.get(e.id); if (!z || e.s === 'olu') return 0; const D = DUSMANLAR[e.tur], st = this.stat(kim), k = this.kah(kim), t = this.t;
    if (z.dokunulmaz || e.s === 'gomuk' || (e.sahip >= 0 && e.sahip !== kim)) { if (!x.dot) this._hsr.push([e.id, 0, 32, kim]); return 0; }
    if (e.tur === 'kral' && z.faz === 3) { this._hsr.push([e.id, 0, 32, kim]); return 0; }
    if (e.tur === 'kacan' && !z.dok) { z.dok = 1; this.ist.dokunulan++; this.katIst.dokunulan++; this.degisOrtak({ dokunma: this.ist.dokunulan }); }
    let h = x.ham || st.hasar * x.m, kod = (x.agir ? 2 : 0) | (x.tur === 'ates' ? 4 : 0) | (x.tur === 'buz' ? 8 : 0) | (x.dot ? 64 : 0); const donuk = e.don > t, w = e.patron ? 14 : D.r > 0.8 ? 5 : 1;
    const q = x.p && x.yakin ? x.p : [this.ok(kim).x, this.ok(kim).z], dx = z.x - q[0], dz = z.z - q[1], dm = Math.hypot(dx, dz) || 1;
    // ön kalkan
    if (D.onKalkan && !x.dot && !donuk && !z.kalkanKirik && e.s !== 'sersem' && Math.abs(aciFark(Math.atan2(-dx, -dz), z.yon)) < 1.15) {
      const acik = e.s === 'toparlan';
      if (e.patron) { if (!acik) { h *= 0.14; kod |= 16; } else h *= 0.75; } else if (!acik) { if (x.agir || x.sersem) { z.kalkanKirik = t + 4; this.degis(e, { kk: yuv(t + 4) }); this.yay('kalkanKirildi', { id: e.id, p: e.p }); this._sersem(e, z, 1.1); } else { h *= 0.18; kod |= 16; } }
    }
    if (!x.dot && this.rasgele() < st.kritik) { h *= 1.8; kod |= 1; }
    if (e.isr > t) h *= 1.25 + this._isaretGuc() * 0.15; if (this._sancakta(kim)) h *= 1.25; if (k.ofke > t) h *= 1.35;
    if (st.r('yoldas')) { const a = this.ok(0), b = this.ok(1); if (Math.hypot(a.x - b.x, a.z - b.z) < 8) h *= 1 + st.r('yoldas') * 0.1; }
    if (st.r('kacinma') && this.oy[kim].e !== 'kac' && t - (k._kac || -9) < 1.6) h *= 1 + st.r('kacinma') * 0.25; if (st.es.devkiran && (e.patron || e.secki)) h *= 1.25; h *= 1 + this.ortak.dua * 0.06;
    if (e.patron && (e.s === 'sersem' || e.acikT > t)) h *= 1.4;
    // birleşimler
    const bg = 1 + st.r('b_parca') * 0.5, yakinlar = (r, f) => { for (const [id, w2] of [...this.zihin]) { const e2 = this.v.get(id); if (e2 && e2 !== e && this.vurulur(e2) && Math.hypot(w2.x - z.x, w2.z - z.z) < r + DUSMANLAR[e2.tur].r) f(e2); } };
    if (!x.dot && !x.zincir) {
      if (donuk && x.agir) { h *= 1 + 1.5 * bg; this.degis(e, { don: 0 }); this._birlesim('parcalanma', e.p); const s = h * 0.45; yakinlar(3.4, (e2) => this.dusmanaVur(e2, kim, { ham: s, tur: 'buz', itme: 5, poise: 25, buz: 3, zincir: 1, p: [z.x, z.z], yakin: 1 })); }
      else if (e.s === 'sersem' && x.agir && k.sinif === 'barbar' && z.sersKim !== undefined && z.sersKim !== kim) { h *= 1.6 * bg; z.sersKim = undefined; this._birlesim('ors', e.p); }
      else if (e.isr > t && x.agir) { h *= 1.5 * bg; this.degis(e, { isr: 0 }); this._birlesim('avlanma', e.p); }
      z.sv ||= [-9, -9]; z.sv[kim] = t; if (t - z.sv[1 - kim] < 0.3 && t - (z.ik || -9) > 3.5 && (D.can > 80 || e.patron)) { z.ik = t; h *= 1.5; this._birlesim('ikili', e.p); }
      if (st.es.firtina && (k._fs = (k._fs || 0) + 1) % 6 === 0) { const l = []; yakinlar(7, (e2) => l.length < 3 && l.push(e2)); if (l.length) this.yay('simsek', { p: e.p, l: l.map((q2) => q2.p) }); for (const e2 of l) this.dusmanaVur(e2, kim, { ham: st.hasar * 0.8, tur: 'fizik', itme: 1, poise: 8, zincir: 1, p: [z.x, z.z] }); }
    }
    h = Math.max(1, Math.round(h * (z.kk || 1)));
    // patron eşikleri: tek vuruşta aşama atlanmasın
    const alt = z.esik ?? 0; let can = e.can - h; if (can < alt && alt > 0) { h = Math.max(1, Math.round(e.can - alt)); can = alt; }
    this.degis(e, { can: Math.max(0, Math.round(can)) }); this._hsr.push([e.id, h, kod, kim]); this.ist.hasar[kim] += h;
    if (this.t - this.ilerleT > 4 && !e.patron) this.ilerle(); else if (e.patron && !(kod & 48)) this.ilerleT = Math.max(this.ilerleT, this.t - 25);
    const cal = st.calma + (k.ofke > t ? 0.05 : 0); if (cal && !x.dot) { k._cal = (k._cal || 0) + h * cal; if (k._cal >= 1) { this._iyilestir(kim, Math.floor(k._cal)); k._cal %= 1; } }
    // durumlar
    const buz = (x.buz || 0) + (!x.dot && st.ayaz ? st.ayaz * 10 : 0); if (buz) this._usut(e, z, buz, kim);
    if (x.yak || (!x.dot && !x.zincir && st.yakici)) { z.yanH = Math.max(z.yan > 0 ? z.yanH || 0 : 0, st.hasar * (x.yak ? 0.16 * (1 + st.r('m_alev') * 0.6) : st.yakici * 0.35)); z.yan = 3; z.yanK = kim; if (!(e.yan > t + 2)) this.degis(e, { yan: yuv(t + 3) }); }
    if (x.yavas) { z.yavas = Math.max(z.yavas || 0, x.yavas); }
    if (can <= 0) { if (this.patronOldu && e.patron && this.patronOldu(e, z, kim)) return h; this.oldur(e, z, kim); return h; }
    if (x.dot) return h;
    if (e.s !== 'dogus') { const g = (x.itme || 0) / w; z.ix += (dx / dm) * g * 1.7; z.iz += (dz / dm) * g * 1.7; }
    z.poise -= (x.poise || 0) * st.poise * (kod & 16 ? 0.35 : 1); if (x.sersem && !e.patron) { z.sersKim = kim; this._sersem(e, z, x.sersem); } else if (z.poise <= 0 && this.t > (z.sersB || 0)) { z.sersB = this.t + (e.patron ? 12 : 2.6); z.sersKim = kim; this._sersem(e, z, e.patron ? 2.6 : D.r > 0.8 ? 1.8 : 0.45); }
    return h;
  },
  _isaretGuc() { return Math.max(this.kah(0).sinif === 'avci' ? this.stat(0).r('a_isaret') : 0, this.kah(1).sinif === 'avci' ? this.stat(1).r('a_isaret') : 0); },
  _usut(e, z, n, kim) {
    if (e.don > this.t || z.donB > this.t || e.tur.startsWith('kure')) return; z.soguk = (z.soguk || 0) + n; z.sogukT = this.t; z.yavas = Math.max(z.yavas || 0, 1);
    if (z.soguk >= (e.patron ? 75 : DUSMANLAR[e.tur].r > 0.8 ? 18 : 8)) { z.soguk = 0; const sn = (e.patron ? 1.6 : 2.4) + this.stat(kim).r('m_buz') * 0.8; z.donB = this.t + sn + (e.patron ? 10 : 2); this.degis(e, { don: yuv(this.t + sn) }); this._birak(e, z); this.yay('dondu', { id: e.id, p: e.p }); }
  },
  oldur(e, z, kim) {
    const D = DUSMANLAR[e.tur]; this._birak(e, z); this.zihin.delete(e.id); this.degis(e, { s: 'olu', st: yuv(this.t), can: 0 }); this.ist.oldurme[kim >= 0 ? kim : 0]++;
    this.yay('oldu', { id: e.id, tur: e.tur, p: e.p, kim, secki: e.secki || null }); if (e.tur === 'barutcu' && !z.patladi) this._patlat(e, z, 0.55);
    this.sonra(e.patron ? 6 : 2.6, () => this.sil(e.id));
    if (!z.bos) { this.degisOrtak({ xp: this.ortak.xp + Math.round(D.xp * KAT_XP[this.haritaKat] * (e.secki ? 3 : 1)) }); if (D.altin) this._altin(D.altin * (e.secki ? 4 : 1) * (1 + this.haritaKat * 0.35), e.p); }
    const dar = [0, 1].some((i) => this.kah(i).can < this.stat(i).canMax * 0.4); if (!e.patron && e.tur !== 'kacan' && !e.tur.startsWith('kure') && this.rasgele() < (dar ? 0.17 : 0.06)) this._kure(z.x, z.z);
    if (e.secki) { this._dusur(e.p[0], e.p[2], 0, 1); this._dusur(e.p[0], e.p[2], 1, 1); }
  },

  // ================= ganimet =================
  _nadir(en = 0) { const s = NAD_SANS[this.haritaKat]; let r = this.rasgele(), n = 0; for (; n < 3; n++) if ((r -= s[n]) < 0) break; return Math.max(en, n); },
  _dusur(x, z, kim, en = 0, yuva) { const e = esyaUret(() => this.rasgele(), { kat: this.haritaKat, kim, sinif: this.kah(kim).sinif || 'sovalye', nadirlik: this._nadir(en), yuva: yuva || (this.rasgele() < 0.5 ? this._zayifYuva(kim) : undefined) }); this._ganimet(x, z, e, kim); },
  _ganimet(x, z, esya, kime) { const a = this.rasgele() * 6.28, p = bosYer(this.harita, x + Math.cos(a) * 1.3, z + Math.sin(a) * 1.3); const v = this.ekle({ t: 'ganimet', esya, kime, p: p3(p[0], p[1]) }); this.yay('ganimetDustu', { id: v.id, kime, n: esya.n, p: v.p }); },
  _etkiles(id, kim, k, o) {
    const v = this.v.get(id); if (!v || !v.p || k.dusmus) return; const b = this._etkBilgi(v, kim, k); if (!b || b.tut || Math.hypot(v.p[0] - o.x, v.p[2] - o.z) > 4.5 + (b.pay || 0)) return;
    switch (v.t) {
      case 'kaide': { const guc = {}; let geri = 0; for (const a in k.guc) if (GUCLER[a].sinif) geri += k.guc[a]; else guc[a] = k.guc[a]; const ilk = !k.sinif; this.degis(k, { sinif: v.sinif, guc, bekleyen: k.bekleyen + geri + (ilk ? this.basSeviye - 1 : 0), seviye: this.ortak.seviye, secenek: null });
        if (ilk && this.haritaKat > 0) { const e = {}; for (const y of YUVALAR) e[y] = esyaUret(() => this.rasgele(), { kat: this.haritaKat - 1, kim, sinif: v.sinif, nadirlik: Math.min(2, this.haritaKat), yuva: y }); this.degis(k, { esya: e }); }
        while (ilk && k.bekleyen > 3) { const s = this._secenek(k); this.degis(k, { guc: { ...k.guc, [s[0]]: (k.guc[s[0]] || 0) + 1 }, bekleyen: k.bekleyen - 1 }); }
        this.degis(k, { can: this.stat(kim).canMax, iksir: this.stat(kim).iksirEn }); this.yay('sinifSecildi', { kim, sinif: v.sinif }); this.ilerle(); break; }
      case 'zorluk': { const l = Object.keys(ZORLUK), z = l[(l.indexOf(this.ortak.zorluk) + 1) % l.length]; this.degisOrtak({ zorluk: z }); this.yay('zorluk', { id: z, ad: ZORLUK[z].ad }); break; }
      case 'kunye': { this.sil(id); this._kunyeBul(v.kunye, kim, v.p); break; }
      case 'yazit': { this.degis(v, { okundu: true }); this.yay('yazitOkundu', { id, kim, baslik: v.kim, metin: v.metin }); if (this.haritaKat === 2 && v.tur === 'duvar') this.konus('k3_defter'); break; }
      case 'ganimet': { const e = v.esya, eski = k.esya[e.yuva]; const oran = k.can / this.stat(kim).canMax; this.sil(id); this.degis(k, { esya: { ...k.esya, [e.yuva]: e } }); this.degis(k, { can: Math.max(1, Math.round(this.stat(kim).canMax * oran)) }); this.yay('kusandi', { kim, esya: e }); if (e.n === 3) this.yay('basarim', { id: 'z_efsane', kim }); if (eski) this._ganimet(o.x, o.z, eski, -1); break; }
      case 'sandik': { this.degis(v, { acik: true }); this.ist.sandik++; const en = v.tur === 'altin' ? 2 : v.tur === 'patron' ? 2 : 1; this.yay('sandikAcildi', { id, tur: v.tur, p: v.p, kim }); for (const i of [0, 1]) { this._dusur(v.p[0], v.p[2] + 1.6, i, en); if (v.tur === 'patron') this._dusur(v.p[0], v.p[2] + 1.6, i, 1); } this._altin(v.tur === 'altin' ? 45 : 25, v.p); this.yay('odul', { tane: v.tur === 'altin' ? 8 : 4, neden: 'Sandık' }); break; }
      case 'tezgah': {
        if (this.ortak.altin < v.fiyat) { this.yay('parasiz', { kim, fiyat: v.fiyat }); return; } this.degisOrtak({ altin: this.ortak.altin - v.fiyat });
        if (v.tur === 'iksir') { for (const i of [0, 1]) this.degis(this.kah(i), { iksir: Math.min(this.kah(i).iksir + 1, this.stat(i).iksirEn + 1) }); } else { this.degis(v, { satildi: true }); if (v.tur === 'guc') { for (const i of [0, 1]) this.degis(this.kah(i), { bekleyen: this.kah(i).bekleyen + 1 }); } else this._ganimet(v.p[0], v.p[2] + 1.6, v.esya, v.kime); }
        this.yay('satinAlindi', { kim, tur: v.tur, id }); break;
      }
      case 'duzenek': if (v.tur === 'run') this._runBas(v, kim); break;
      case 'yarim': this.sil(id); this.degis(k, { tasi: v.no }); this.yay('yarimAlindi', { kim, no: v.no }); this.ilerle(); break;
    }
  },
  _kunyeBul(id, kim, p) {
    if (!this.ortak.kunye.includes(id)) this.degisOrtak({ kunye: [...this.ortak.kunye, id] }); const K = KUNYELER.find((x) => x.id === id), T = this.tumKunye();
    this.yay('kunyeBulundu', { id, kim, ad: K.ad, is: K.is, metin: K.metin, p, sayi: T.length }); this.yay('odul', { tane: 5, neden: `Künye: ${K.ad}` }); this.ilerle();
    if (T.length >= 12) this.yay('basarim', { id: 'z_kunye' }); if (T.length <= 3 && K.is === 'Kazmacı') this.konus('k1_kunye'); /* replik "kazmacı yazıyor" diyor */ this._kaydet();
  },
  tumKunye() { const s = new Set([...(this.ortak.kunyeEski || []), ...this.ortak.kunye]); return KUNYELER.filter((k) => s.has(k.id)).map((k) => k.id); },

  // ================= alanlar (yağ, alev, sancak, girdap, ok yağmuru) =================
  _alan(tur, x, z, r, omur, kim, ek) { const v = this.ekle({ t: 'alan', tur, p: p3(x, z), r: yuv(r), bas: yuv(this.t), bit: yuv(this.t + omur), kim, ...ek }); this.yay('alanAcildi', { id: v.id, tur, p: v.p, r: v.r, kim }); return v; },
  _ates(x, z, r, kim, iz) {
    let yandi = false; for (const v of [...this.v.values()]) if (v.t === 'alan' && v.tur === 'yag' && Math.hypot(v.p[0] - x, v.p[2] - z) < v.r + r) { this.sil(v.id); const a = Math.max(this.stat(0).r('a_yag'), this.stat(1).r('a_yag')); this._alan('alev', v.p[0], v.p[2], v.r * 1.15, 6, kim, { g: 1.15 * (1 + a * 0.4) }); this._birlesim('alevseli', v.p); yandi = true; }
    if (iz && !yandi) this._alan('alev', x, z, 2.2, 2.6, kim, { g: 0.5 });
  },
  _alanAdim(dt) {
    for (const v of [...this.v.values()]) {
      if (v.t !== 'alan') continue; if (this.t >= v.bit) { this.sil(v.id); continue; }
      v._t = (v._t || 0) - dt; const per = { sancak: 1, yag: 0.4, alev: 0.45, girdap: 0.45, yagmur: 0.3 }[v.tur]; const tik = v._t <= 0; if (tik) v._t += per;
      if (v.tur === 'girdap') for (const [id, z] of this.zihin) { const e = this.v.get(id); if (!e || e.s === 'gomuk') continue; const dx = v.p[0] - z.x, dz = v.p[2] - z.z, m = Math.hypot(dx, dz); if (m < v.r + 1 && m > 0.6 && !e.patron && !e.tur.startsWith('kure')) { const g = (DUSMANLAR[e.tur].r > 0.8 ? 2 : 6) * dt; z.x += (dx / m) * g; z.z += (dz / m) * g; } }
      if (!tik) continue;
      if (v.tur === 'sancak') { for (const i of [0, 1]) { const q = this.ok(i); if (Math.hypot(q.x - v.p[0], q.z - v.p[2]) < v.r) this._iyilestir(i, this.stat(i).canMax * 0.025); } continue; }
      const alevli = v.tur === 'yagmur' && [...this.v.values()].some((a) => a.t === 'alan' && a.tur === 'alev' && Math.hypot(a.p[0] - v.p[0], a.p[2] - v.p[2]) < a.r + v.r * 0.5);
      for (const [id, z] of [...this.zihin]) {
        const e = this.v.get(id); if (!e || !this.vurulur(e) || Math.hypot(z.x - v.p[0], z.z - v.p[2]) > v.r + DUSMANLAR[e.tur].r * 0.5) continue;
        if (v.tur === 'yag') { z.yavas = Math.max(z.yavas || 0, 0.6); continue; }
        const m = v.tur === 'alev' ? 0.42 * v.g : v.tur === 'girdap' ? 0.25 * (1 + this.stat(v.kim).r('m_girdap')) : 0.45 * (alevli ? 1.4 : 1);
        this.dusmanaVur(e, v.kim, { m, tur: v.tur === 'alev' || alevli ? 'ates' : 'fizik', yak: v.tur === 'alev' || alevli ? 1 : 0, itme: 0, poise: v.tur === 'yagmur' ? 4 : 1, dot: 1, p: [v.p[0], v.p[2]] });
      }
    }
  },

  // ================= mekanizmalar =================
  _duzenekAdim(dt) {
    const gr = new Map();
    for (const v of this.v.values()) if (v.t === 'duzenek' && v.acik) {
      let n = 0;
      if (v.tur === 'levha') { for (const i of [0, 1]) { const q = this.ok(i); if (!this.kah(i).dusmus && Math.max(Math.abs(q.x - v.p[0]), Math.abs(q.z - v.p[2])) < 1.35) n |= 1 << i; } } else if (v.tur !== 'run') for (const i of [0, 1]) { const q = this.ok(i); if (this.oy[i].tut === v.id && !this.kah(i).dusmus && Math.hypot(q.x - v.p[0], q.z - v.p[2]) < 4) n |= 1 << i; }
      if (n !== v.basili) { this.degis(v, { basili: n }); this.yay('duzenek', { id: v.id, tur: v.tur, basili: n, p: v.p }); if (n) this.ilerleT = Math.max(this.ilerleT, this.t - 20); }
      if (v.tur === 'kol' || v.tur === 'fener' || v.tur === 'zincir') { const a = v.oda + v.tur; if (!gr.has(a)) gr.set(a, []); gr.get(a).push(v); }
    }
    for (const [a, l] of gr) { // eş zamanlı çiftler: ikisi de tutulunca dolar
      const hep = l.length > 1 && l.every((v) => v.basili) && new Set(l.map((v) => v.basili)).size > 1, y = kis(l[0].dolu + (hep ? dt / 1 : -dt * 0.25), 0, 1);
      if (y >= 1) { for (const v of l) this.degis(v, { acik: false, dolu: 1, basili: 0 }); this.yay('ciftTamam', { tur: l[0].tur, p: l.map((v) => v.p) }); this.ilerle(); this._ciftOldu(l[0].tur, l); } else if (y !== l[0].dolu) for (const v of l) this._yavas(v, 'dolu', y);
    }
  },
  _ciftOldu(tur, l) { if (tur === 'kol') this.odaV[l[0].oda].cekildi = 1; else this.patronMekanik?.(tur, l); },
  _runBas(v, kim) {
    const V = this.odaV[v.oda]; if (V.bitti) return; const dogru = V.sira[V.adim] === v.sembol; this.yay('runBasildi', { id: v.id, dogru, kim, p: v.p, adim: V.adim });
    if (dogru) { V.adim++; this.degis(v, { dolu: 1 }); this.ilerle(); } else { V.adim = 0; for (const c of '5678') this.degis(this.v.get(V.d[c]), { dolu: 0 }); if (this.kalan(v.oda) < 3) this.dusmanEkle('iskelet', this.yol[this.ortak.oda], [v.p[0], v.p[2]], { uzak: 1 }); }
    const T = this.v.get(V.tahta); this.degis(T, { adim: V.adim });
  },

  // ================= oda akışı =================
  _odaAdim(dt) {
    const o = this.yol[this.ortak.oda], V = this.odaV[o.i], d = this.odaD[o.i], kat = this.haritaKat; if (!o) return;
    if (d === 0) { this.odaD[o.i] = 1; this._od(); }
    if (d === 3) return;
    const cik = this.harita.kapilar.find((q) => q.oda === o.i && q.rol === 'cikis' && q.tur !== 'catlak' && q.karsi === this.yol[this.ortak.oda + 1]?.i);
    const kapida = () => cik && [0, 1].every((i) => { const q = this.ok(i); return !this.kah(i).dusmus && Math.hypot(q.x - cik.p[0], q.z - cik.p[2]) < 5.5; });
    if (o.tip === 'ocak') { if (this.kah(0).sinif && this.kah(1).sinif) { this.gorev('ocak'); if (kat === 0) this.konus('k1_sinif'); if (kapida()) this._odaBitti(o); } else this.gorev('sinif'); return; }
    if (o.tip === 'kuyu') {
      if (d === 1 && this.ikisi(o, 1.5) && !V.gir) { V.gir = 1; this._tezgahDoldur(); this.gorev('kuyu'); this.konus(`k${kat + 1}_kuyu`); for (const i of [0, 1]) { if (this.kah(i).dusmus) this._kaldir(i, 1, -1); this.degis(this.kah(i), { can: this.stat(i).canMax, iksir: Math.max(this.kah(i).iksir, this.stat(i).iksirEn) }); } this.yay('dinlendi', {}); this._kaydet(); }
      if (V.gir && kapida()) this._odaBitti(o); return;
    }
    if (d === 1) { // odaya giriş
      const n = [0, 1].filter((i) => this.icerde(o, i, 1.6)).length; if (n === 0) this.gorev('sonraki'); else if (n === 1) this.gorev('bekle');
      if (n === 2 && this.ikisi(o, 1.6)) { this.odaD[o.i] = 2; this._od(); if (o.tip !== 'kacis') this._kapi(o, 'giris', false); this.ilerle(); this.yay('odaBasladi', { oda: o.i, tip: o.tip }); this._odaKur(o, V); } return;
    }
    // savaş sırasında dışarıda kalan olursa içeri al
    if (o.tip !== 'kacis') for (const i of [0, 1]) if (!this.icerde(o, i, -1.2)) { V['dis' + i] = (V['dis' + i] || 0) + dt; if (V['dis' + i] > 1.2) { V['dis' + i] = 0; this._isinla(i, this._girisYer(o, i)); } } else V['dis' + i] = 0;
    this['_oda_' + o.tip](o, V, dt);
  },
  _girisYer(o, i) { const q = this.harita.kapilar.find((k) => k.oda === o.i && k.rol === 'giris'), Y = { K: [0, -1], D: [1, 0], B: [-1, 0], G: [0, 1] }[o.yon]; return [q.p[0] + Y[0] * 3 + (i ? 0.7 : -0.7) * Math.abs(Y[1]), q.p[2] + Y[1] * 3 + (i ? 0.7 : -0.7) * Math.abs(Y[0])]; },
  _isinla(i, p) { this.oy[i].ham = i === this.ben ? null : p.slice(); this.yay('isinla', { kim: i, p: p.map(yuv) }); },
  _odaKur(o, V) {
    V.t = 0; V.dalga = 0;
    if (o.tip === 'savas') { const s = KARSILASMA[this.haritaKat][Math.min(o.basamak, KARSILASMA[this.haritaKat].length - 1)]; V.dalgalar = s[Math.floor(this.rasgele() * s.length)]; this._dalga(o, V.dalgalar[0]); this.gorev('savas', { n: this.kalan(o.i) }); }
    else if (o.tip === 'patron') { this._tezgahDoldur(); this.patronBasla(o); }
    else { this.gorev(o.tip); if (o.tip === 'nobet') this.konus('k2_nobet'); if (o.tip === 'run') this.konus('k3_run'); if (o.tip === 'ayin') { this.konus('k1_ayin'); this.degis(this.v.get(V.d.A), { acik: true, dolu: 0 }); V.bek = 3; } if (o.tip === 'kollar') { V.adim = 0; this._dalga(o, this._ara(4)); } if (o.tip === 'kacis') this.konus('k2_kacis'); }
  },
  _ara(n) { const k = this.haritaKat; return [[['iskelet', n]], [['iskelet', n - 1], ['hancerli', 1]], [['iskelet', n - 1], ['buyucu', 1]], [['madenci', n - 1], ['okcu', 1]]][k]; },
  _dalga(o, l) { const kul = []; for (const [t, n] of l) for (let i = 0; i < n; i++) { const sec = t.endsWith('!'), tur = sec ? t.slice(0, -1) : t; this.dusmanEkle(tur, o, this._dogumYeri(o, tur, kul), { secki: sec ? Object.keys(SECKINLER)[Math.floor(this.rasgele() * 4)] : null }); } this.yay('dalga', { oda: o.i }); },
  _dogumYeri(o, tur, kul) {
    const uz = tur === 'okcu' || tur === 'buyucu' || tur === 'cagirici', l = [...((uz && o.nokta.r) || o.nokta.d || [o.m])], a = this.ok(0), b = this.ok(1); let en = -1e9, s = l[0];
    for (const q of l) { const m = Math.min(Math.hypot(q[0] - a.x, q[1] - a.z), Math.hypot(q[0] - b.x, q[1] - b.z)); const p = Math.min(m, 9) + this.rasgele() * 4 - kul.filter((x) => x[0] === q[0] && x[1] === q[1]).length * 6; if (p > en) { en = p; s = q; } }
    kul.push(s); return bosYer(this.harita, s[0] + this.zar(-0.7, 0.7), s[1] + this.zar(-0.7, 0.7));
  },
  _oda_savas(o, V) { const n = this.kalan(o.i), son = V.dalga >= V.dalgalar.length - 1; this.gorev('savas', { n }); if (!son && n <= 1) { V.dalga++; this._dalga(o, V.dalgalar[V.dalga]); this.ilerle(); } else if (son && n === 0) { if (this.haritaKat === 0 && o.basamak === 0) this.konus('k1_ilk'); if (this.haritaKat === 3 && o.basamak === 1) this.konus('k4_su'); this._odaBitti(o); } },
  _oda_levha(o, V, dt) {
    if (!V.pusu) { const a = this.v.get(V.d[1]), b = this.v.get(V.d[2]), ok = a.basili && b.basili && a.basili !== b.basili; V.t = ok ? V.t + dt : Math.max(0, V.t - dt); if (V.t > 0) for (const x of [a, b]) this._yavas(x, 'dolu', V.t); if (V.t >= 1) { V.pusu = 1; for (const x of [a, b]) this.degis(x, { dolu: 1 }); this.yay('ciftTamam', { tur: 'levha', p: [a.p, b.p] }); this._dalga(o, this._ara(4)); } }
    else { this.gorev('savas', { n: this.kalan(o.i) }); if (!this.kalan(o.i)) this._odaBitti(o); }
  },
  _oda_nobet(o, V) {
    const Y = { K: [0, -1], D: [1, 0], B: [-1, 0], G: [0, 1] }[o.yon], yer = (q) => (q.x - o.m[0]) * Y[0] + (q.z - o.m[1]) * Y[1], bas = (c) => this.v.get(V.d[c]).basili, p = [this.ok(0), this.ok(1)];
    for (const [b, x] of [['a', bas(1) || bas(2)], ['b', bas(3) || bas(4)]]) {
      const kp = this.harita.kapilar.find((q) => q.oda === o.i && q.rol === 'bant' + b), v = this.v.get(`k${this.haritaKat}_kp${kp.i}`), ust = p.some((q) => q.x > kp.k[0] - 0.5 && q.x < kp.k[2] + 0.5 && q.z > kp.k[1] - 0.5 && q.z < kp.k[3] + 0.5), ac = !!x || (v.acik && ust);
      if (ac !== v.acik) { this.degis(v, { acik: ac }); this.yay('kapi', { id: v.id, acik: ac, p: v.p }); }
      V['s' + b] = (kp.p[0] - o.m[0]) * Y[0] + (kp.p[2] - o.m[1]) * Y[1];
    }
    if (!V.orta && p.some((q) => yer(q) > V.sa + 2.3)) { V.orta = 1; this.ilerle(); this._dalga(o, [['iskelet', 2]]); if (this.haritaKat === 3) this._dalga(o, [['madenci', 1]]); }
    if (!V.kuzey && p.some((q) => yer(q) > V.sb + 2.3)) { V.kuzey = 1; this.ilerle(); }
    if (p.every((q) => yer(q) > V.sb + 2.2) && !this.kalan(o.i)) this._odaBitti(o);
  },
  _oda_kollar(o, V) {
    const kol = [this.v.get(V.d[1]), this.v.get(V.d[2])];
    if (V.adim % 2 === 0) { this.gorev('savas', { n: this.kalan(o.i) }); if (!this.kalan(o.i)) { V.adim++; V.cekildi = 0; for (const k of kol) this.degis(k, { acik: true, dolu: 0, basili: 0 }); this.gorev('kollar'); } }
    else if (V.cekildi) { V.adim++; if (V.adim >= 4) this._odaBitti(o); else this._dalga(o, this._ara(5)); }
  },
  _oda_run(o, V) { const l = this.v.get(V.d[1]), T = this.v.get(V.tahta), g = !!l.basili; if (g !== !!T.sira) this.degis(T, { sira: g ? V.sira : null }); if (V.adim >= 4) { V.bitti = 1; this._odaBitti(o); } },
  _oda_ayin(o, V, dt) {
    const a = this.v.get(V.d.A), n = (a.basili & 1) + (a.basili >> 1); if (n) { this._yavas(a, 'dolu', Math.min(1, a.dolu + (dt / 26) * (n === 2 ? 1.35 : 1))); }
    V.bek -= dt; if (V.bek <= 0 && this.kalan(o.i) < 5 && V.dalga < 5) { V.bek = 7; V.dalga++; const l = AYIN_DALGA[this.haritaKat], d = {}; for (let i = 0; i < 3; i++) { const t = l[Math.floor(this.rasgele() * l.length)]; d[t] = (d[t] || 0) + 1; } this._dalga(o, Object.entries(d)); }
    if (a.dolu >= 1 && !V.yandi) { V.yandi = 1; this.degis(a, { acik: false, dolu: 1, basili: 0 }); this.yay('ocakYandi', { p: a.p }); for (const [id, z] of [...this.zihin]) { const e = this.v.get(id); if (e?.oda === o.i) { this.oldur(e, z, 0); } } this._odaBitti(o); }
  },
  _oda_kacis(o, V, dt) {
    V.t += dt; if (V.sayi === undefined) { V.sayi = 0; V.bek = 0.6; } V.bek -= dt;
    if (V.sayi < 9 && V.bek <= 0) { V.bek = 0.55; V.sayi++; const l = o.nokta.d, q = l[V.sayi % l.length]; this.dusmanEkle('kacan', o, [q[0] + this.zar(-0.8, 0.8), q[1] + this.zar(-0.8, 0.8)], {}); }
    const n = [...this.v.values()].filter((v) => v.t === 'dusman' && v.tur === 'kacan' && v.s !== 'olu').length;
    if (V.sayi >= 9 && !n) { this.kaciGordu = 1; this.konus(this.katIst.dokunulan ? 'k2_kacis_vurdu' : 'k2_kacis_dost'); this._odaBitti(o); }
  },
  _oda_patron(o, V, dt) { this.patronAdim(o, V, dt); },
  _odaBitti(o) {
    this.odaD[o.i] = 3; this._kapi(o, 'giris', true); this._kapi(o, 'cikis', true); this.ilerle(); this.degisOrtak({ dua: 0 });
    for (const i of [0, 1]) if (this.kah(i).dusmus) this._kaldir(i, 0.4, -1);
    const sv = o.tip === 'savas' || o.tip === 'levha' || o.tip === 'kollar' || o.tip === 'ayin' || o.tip === 'patron';
    if (o.tip === 'savas' || o.tip === 'ayin' || o.tip === 'kollar') for (const i of [0, 1]) { if (this.rasgele() < 0.6) this._dusur(o.m[0], o.m[1], i); if (this.kah(i).can < this.stat(i).canMax * 0.6) this._kure(o.m[0] + this.zar(-2, 2), o.m[1] + this.zar(-2, 2)); this._iyilestir(i, this.stat(i).canMax * 0.12); }
    this.yay('odaBitti', { oda: o.i, tip: o.tip }); if (sv) { this.yay('odul', { tane: 1, neden: 'Oda' }); this._seviye(); }
    if (o.tip !== 'patron') { this.degisOrtak({ oda: this.ortak.oda + 1 }); this.odaD[this.yol[this.ortak.oda].i] = 1; this.gorev('sonraki'); } this._od();
  },
  _seviye() { let s = this.ortak.seviye, xp = this.ortak.xp, n = 0; while (s < SEVIYE_EN && xp >= seviyeXp(s)) { xp -= seviyeXp(s); s++; n++; } if (!n) return; this.degisOrtak({ seviye: s, xp }); for (const i of [0, 1]) { const k = this.kah(i), eski = this.stat(i).canMax; this.degis(k, { seviye: s, bekleyen: k.bekleyen + n }); this.degis(k, { can: Math.min(this.stat(i).canMax, k.can + this.stat(i).canMax - eski + Math.round(this.stat(i).canMax * 0.2)) }); } this.yay('seviye', { seviye: s }); },
  _yanOda() {
    for (const o of this.harita.odalar) { if (o.tip !== 'hazine' && o.tip !== 'gizli') continue; const V = this.odaV[o.i];
      if (o.tip === 'gizli') { if (this.odaD[o.i] !== 3 && [0, 1].some((i) => this.icerde(o, i, 0.5))) { this.odaD[o.i] = 3; this._od(); } continue; }
      if (this.odaD[o.i] < 2 && [0, 1].some((i) => this.icerde(o, i, 1.2)) && this.odaD[this.yol[this.ortak.oda].i] !== 2) { this.odaD[o.i] = 2; this._od(); V.bas = this.t; this.yay('odaBasladi', { oda: o.i, tip: o.tip }); this._dalga(o, this._ara(3)); }
      else if (this.odaD[o.i] === 2 && !this.kalan(o.i)) { this.odaD[o.i] = 3; this._od(); for (const v of this.v.values()) if (v.t === 'sandik' && v.oda === o.i) this.degis(v, { kilit: false }); this.yay('odaBitti', { oda: o.i, tip: o.tip }); this._seviye(); }
    }
  },
  // ================= yenilgi: son güvenli noktadan devam =================
  _yeniden() {
    const o = this.yol[this.ortak.oda], V = this.odaV[o.i], n = (this.yenilgiSay[o.i] = (this.yenilgiSay[o.i] || 0) + 1);
    for (const [id, v] of [...this.v]) if (v.t === 'dusman' || v.t === 'alan' || v.t === 'kure' || v.t === 'yarim') { this.sil(id); this.zihin.delete(id); }
    for (const q of this.harita.odalar) if (q.tip === 'hazine' && this.odaD[q.i] === 2) this.odaD[q.i] = 1;
    this.tehKayit.clear(); this.yay('temizle', {});
    if (this.odaD[o.i] === 2) { this.odaD[o.i] = 1; this._kapi(o, 'giris', true); this.odaV[o.i] = { d: V.d, sira: V.sira, tahta: V.tahta, adim: o.tip === 'run' ? 0 : undefined }; for (const v of this.v.values()) { if (v.t === 'duzenek' && v.oda === o.i) this.degis(v, { dolu: 0, basili: 0, acik: v.tur === 'levha' || v.tur === 'run' }); if (v.t === 'kapi' && v.oda === o.i && v.tur === 'diken') this.degis(v, { acik: false }); } }
    this._od(); const q = this.ortak.oda > 0 ? this.yol[this.ortak.oda - 1] : o; const g = q.tip === 'ocak' ? q.nokta.e : null;
    for (const i of [0, 1]) { const k = this.kah(i), st = this.stat(i); this.degis(k, { dusmus: false, kaldir: 0, gomulu: 0, tasi: 0, can: st.canMax, kalkan: 0, iksir: Math.max(2, k.iksir) }); const y = g ? g[i % g.length] : [q.m[0] + (i ? 1.4 : -1.4), q.m[1] + 1.6], p = bosYer(this.harita, y[0], y[1]); this._isinla(i, p); }
    this.degisOrtak({ patron: null, dua: Math.min(4, n - 1 + (o.tip === 'patron' ? 1 : 0)) }); this.gorev('sonraki'); this.yay('yenidenBasla', { dua: this.ortak.dua });
  },

  // ================= kat sonu / kayıt / final =================
  patronBitti(p) {
    const kat = this.haritaKat, o = this.yol[this.ortak.oda], tamam = ['z_ilkkat', 'z_muhafiz', 'z_katip', 'z_kral'][kat]; this.yay('basarim', { id: tamam }); this._odaBitti(o); this.degisOrtak({ patron: null });
    this.yay('odul', { tane: 15 + kat * 5, neden: KATLAR[kat].ad }); if (!this.katIst.dusme) this.yay('basarim', { id: 'z_dusmeden' }); if (kat === 1 && !this.katIst.dokunulan) this.yay('basarim', { id: 'z_merhamet' });
    this.konus(`k${kat + 1}_patron_son`);
    if (kat < 3) { this._bolumSonu(false); const q = [...o.nokta.M[0]]; this.ekle({ t: 'sandik', tur: 'patron', p: p3(q[0], q[1] - 3), oda: o.i, acik: false, kilit: false, yaw: 0 }); this.ekle({ t: 'merdiven', p: p3(q[0], q[1]), oda: o.i }); this.gorev('merdiven'); this.katBitti = 1; this._kaydet(kat + 1); } else { this._kunyeBul('ilyas', -1, p); this.sonra(DIYALOG_SURE('k4_patron_son') + 0.5, () => { this.konus('secim'); for (const c of 'XQ') this.degis(this.v.get(this.odaV[o.i].d[c]), { acik: true, dolu: 0 }); this.degisOrtak({ faz: 'secim' }); this.gorev('secim'); this.yay('secimAcildi', {}); }); }
  },
  _bolumSonu(son) {
    const kat = this.haritaKat, sure = Math.round(this.t - this.katT), k = this.katIst, [a, g] = KAT_SURE[kat], fark = (x, y) => [x[0] - y[0], x[1] - y[1]].map(Math.round); const bul = this.ortak.kunye.filter((id) => Math.floor(KUNYELER.findIndex((q) => q.id === id) / 3) === kat).length;
    this.yay('bolumSonu', { bolum: BOLUMLER[kat], istatistik: { sure, dusme: k.dusme, yenilgi: k.yenilgi, oldurme: fark(this.ist.oldurme, k.oldurme0), hasar: fark(this.ist.hasar, k.hasar0), birlesim: Object.values(this.ist.birlesim).reduce((x, y) => x + y, 0) }, madalya: sure <= a && !k.yenilgi ? 'altin' : sure <= g && k.yenilgi < 3 ? 'gumus' : 'bronz', toplanan: bul, toplam: 3, son });
  },
  _merdivenBak() { for (const v of this.v.values()) if (v.t === 'merdiven' && !this._geciyor && [0, 1].every((i) => !this.kah(i).dusmus && Math.hypot(this.ok(i).x - v.p[0], this.ok(i).z - v.p[2]) < 2.8)) { this._geciyor = 1; this.yay('katGecis', { kat: this.haritaKat + 1 }); this.sonra(1.4, () => { this._geciyor = 0; this.katBitti = 0; const kat = this.haritaKat + 1; this.degisOrtak({ kat, faz: 'oyun' }); this.yay('katBasladi', { kat, tohum: this.tohum }); this._katKur(false); this._kaydet(kat); }); } },
  eskiSon() { return Array.isArray(this.kayit.sonlar) ? this.kayit.sonlar.filter((x) => x === 'kapi' || x === 'muhur') : []; },
  _kaydet(enKat) {
    const kat = this.haritaKat; this._enKat = Math.max(this._enKat || 0, this.kayit.enKat | 0, kat, enKat || 0);
    this.yay('kaydet', { veri: { surum: 1, enKat: this._enKat, sonlar: this._sonlar || this.eskiSon(), kunye: this.tumKunye(), gizli: (this.kayit.gizli | 0) + this.ist.gizli, altin: this.ortak.altin, zorluk: this.ortak.zorluk, kahraman: [0, 1].map((i) => { const k = this.kah(i); return k.sinif ? { sinif: k.sinif, seviye: k.seviye, guc: k.guc, esya: k.esya, bekleyen: k.bekleyen, kat: Math.max(kat, enKat || 0) } : this.kayit.kahraman?.[i] || null; }) } });
  },
  _secimAdim(dt) {
    const V = this.odaV[this.yol[this.ortak.oda].i], a = this.v.get(V.d.X), b = this.v.get(V.d.Q);
    for (const v of [a, b]) { const y = kis(v.dolu + (v.basili === 3 ? dt / 2.2 : -dt), 0, 1); if (y !== v.dolu) this._yavas(v, 'dolu', y); if (y >= 1) { for (const q of [a, b]) this.degis(q, { acik: false }); this._son(v.tur); return; } }
    if (a.basili && b.basili) { V.fark = (V.fark || 0) + dt; if (V.fark > 1.2) { V.fark = -12; this.yay('diyalog', { id: 'farkli' }); } } else if (V.fark > 0) V.fark = 0; else if (V.fark < 0) V.fark = Math.min(0, V.fark + dt);
  },
  _son(tur) {
    this.yay('secimYapildi', { son: tur }); this.ilerle();
    if (tur === 'muhur') { this.degisOrtak({ faz: 'son', son: 'muhur' }); this.gorev('son'); this._epilogKur('muhur', 'son_muhur'); return; }
    const l = this.tumKunye(); this.degisOrtak({ faz: 'oku', son: 'kapi', oku: { i: 0, n: l.length, id: l[0], kim: 0 } }); this._okuT = 0; this.gorev('oku', { kim: 0, n: 0 });
  },
  _okuAdim(dt) { this._okuT += dt; if (this._okuT > 9) this._okuIleri(-1); },
  _okuBas(kim) { if (this.ortak.faz === 'oku' && this.ortak.oku.kim === kim && this._okuT > 0.5) this._okuIleri(kim); },
  _okuIleri(kim) {
    const l = this.tumKunye(), o = this.ortak.oku, K = KUNYELER.find((k) => k.id === o.id); this._okuT = 0; this.ilerle(); this.yay('adOkundu', { i: o.i, n: l.length, id: K.id, ad: K.ad, is: K.is, kim });
    const i = o.i + 1; if (i < l.length) { this.degisOrtak({ oku: { i, n: l.length, id: l[i], kim: i % 2 } }); this.gorev('oku', { kim: i % 2, n: i }); } else { this.degisOrtak({ faz: 'son', oku: null }); this.gorev('son'); this._epilogKur('kapi', 'son_kapi'); }
  },
  _epilogKur(son, diy) {
    const n = 12 - this.tumKunye().length, S = SONLAR[son]; let metin = S.metin; if (son === 'kapi') { metin = metin.replace('{adlar}', n ? S.eksik.replace('{n}', n) : S.tam); if (!this.ist.dokunulan && this.kaciGordu) metin += S.merhamet; }
    this.yay('basarim', { id: son === 'kapi' ? 'z_kapi' : 'z_muhur' }); this._sonlar = [...new Set([...(this.eskiSon()), son])]; this._kaydet(3);
    const sure = this.konus(diy); const bit = () => { if (this._bitti) return; this._bitti = 1; this._bolumSonu(true); this.yay('oyunSonu', { son: S.ad, id: son, metin, istatistik: { ...this.ist, kunye: 12 - n } }); };
    this._epilog = bit; this.sonra(sure + 2, bit);
  },

  // ================= hedef işaretleri (iki tarafta da çalışır) =================
  hedefNoktalari(kim = this.ben) {
    const g = this.ortak.gorev?.id, h = this.harita, yol = h.odalar.filter((o) => o.yol >= 0), o = yol[this.ortak.oda], l = []; if (!o || !g) return l;
    const bul = (f) => [...this.v.values()].filter(f), ekle = (v, metin) => l.push({ p: v.p, id: v.id, metin }), k = this.kah(kim), es = this.kah(1 - kim);
    if (k && !k.dusmus && es && (es.dusmus || es.gomulu > this.t)) { const q = this.oy[1 - kim].p; l.push({ p: [q[0], 0, q[2]], id: es.id, metin: es.dusmus ? 'Eşini kaldır' : 'Çıkar', onemli: true }); }
    const gir = h.kapilar.find((q) => q.oda === o.i && q.rol === 'giris'), cik = h.kapilar.find((q) => q.oda === o.i && q.rol === 'cikis' && q.tur !== 'catlak' && q.karsi === yol[this.ortak.oda + 1]?.i);
    switch (g) {
      case 'sinif': if (!k?.sinif) for (const v of bul((x) => x.t === 'kaide')) ekle(v, SINIFLAR[v.sinif].ad); break;
      case 'ocak': case 'kuyu': if (cik) l.push({ p: cik.p, metin: 'Kapı' }); break;
      case 'sonraki': case 'bekle': l.push({ p: gir ? [(gir.p[0] + o.m[0]) / 2, 0, (gir.p[2] + o.m[1]) / 2] : [o.m[0], 0, o.m[1]], metin: 'Sonraki oda' }); break;
      case 'savas': { const d = bul((x) => this.vurulur(x)); if (d.length <= 3) for (const v of d) { const q = this.konum(v.id); l.push({ p: [q.x, 0, q.z], id: v.id, metin: '' }); } break; }
      case 'levha': case 'kollar': for (const v of bul((x) => x.t === 'duzenek' && x.oda === o.i && x.acik)) ekle(v, v.tur === 'kol' ? 'Kol' : 'Levha'); break;
      case 'nobet': for (const v of bul((x) => x.t === 'duzenek' && x.oda === o.i)) ekle(v, 'Levha'); break;
      case 'run': for (const v of bul((x) => x.oda === o.i && (x.t === 'tahta' || (x.t === 'duzenek' && x.tur === 'run')))) ekle(v, v.t === 'tahta' ? 'Sıra' : 'Taş'); break;
      case 'ayin': for (const v of bul((x) => x.t === 'duzenek' && x.tur === 'ocak' && x.oda === o.i)) ekle(v, 'Ocak'); break;
      case 'mezarci_fener': case 'kral_zincir': for (const v of bul((x) => x.t === 'duzenek' && x.acik && x.oda === o.i)) ekle(v, v.tur === 'fener' ? 'Fener' : 'Zincir'); break;
      case 'katip_kure': for (const v of bul((x) => x.t === 'dusman' && x.sahip === kim && this.vurulur(x))) ekle(v, 'Senin küren'); break;
      case 'kral_yarim': if (k.tasi) for (const v of bul((x) => x.tur === 'kral')) ekle(v, 'Künyeyi götür'); else for (const v of bul((x) => x.t === 'yarim')) ekle(v, 'Künye yarısı'); break;
      case 'katip_daire': for (const x of this.tehlikeler) if (x.ozel === 'paylas') l.push({ p: [x.p[0], 0, x.p[1]], metin: 'Daire' }); break;
      case 'merdiven': for (const v of bul((x) => x.t === 'merdiven')) ekle(v, 'Merdiven'); break;
      case 'secim': for (const v of bul((x) => x.t === 'duzenek' && (x.tur === 'muhur' || x.tur === 'kapi'))) ekle(v, v.tur === 'muhur' ? 'Mühür' : 'Kapı'); break;
    }
    return l;
  },
};
