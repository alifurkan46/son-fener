// Görev adımları: her tür { basla, adim, istek }. Yalnız host'ta çalışır; durum varlıklarda ve ortak'ta tutulur.
import { DUSMAN, YETENEK } from './veri.js';
import * as Y from './yapay.js';

const y2 = (x) => Math.round(x * 100) / 100;
const ic = (p, k) => p[0] >= k[0] && p[0] <= k[3] && p[1] >= k[1] - 0.6 && p[1] <= k[4] && p[2] >= k[2] && p[2] <= k[5];
const icte = (sim, k, bolge) => sim.yerinde(k) && !sim.ov(k).yer && ic(sim.oy[k].p, bolge);
const tutan = (sim, id) => [0, 1].filter((k) => !sim.ov(k).yer && (sim.oy[k].et || sim.oy[k].bag) === id && sim._yakinMi(k, sim.v.get(id).p, sim.v.get(id).r + 1));
const bak = (sim) => sim.harita.adimlar[sim.ortak.adim];
const konus = (sim, id) => id && sim.yay('konus', { id });
const ac = (sim, l, acik) => { for (const ad of l || []) { const v = sim.etAl(ad); if (v && v.acik !== acik) { sim.degis(v, { acik }); sim.yay(acik ? 'kapiAcildi' : 'kapiKapandi', { ad, p: [(v.k[0] + v.k[3]) / 2, v.k[1], (v.k[2] + v.k[5]) / 2] }); } } sim._dinamik(); };
const ak = (sim, l, evet) => { for (const ad of l) { const v = sim.etAl(ad); if (v) sim.degis(v, { ak: evet }); } };
const rs = (sim, n) => Math.floor(sim.rasgele() * n);

// ---- akış ----
export function baslat(sim, i, yeniden = false) {
  const a = sim.harita.adimlar[i], d = (sim.ad = { i, t: 0, bitti: 0, sira: [], arT: 1.2, orta: !a.orta, tetik: !a.tetik });
  sim.takT = 0; sim.takH = -9; sim.ipucuNo = 0; sim.adimD = (tur) => yerBul(sim, a, tur);
  if (!yeniden) sim.kayitNok = a.kayitYer || a.kayitRol ? [0, 1].map((k) => [...(sim.yerinde(k) && !sim.ov(k).yer ? sim.oy[k].p.map(y2) : a.kayit[k].slice(0, 3)), a.kayit[k][3]]) : null;
  if (a.kayitRol && !yeniden) d.rolK = true;
  sim.degisOrtak({ adim: i, gorev: a.gorev, alt: a.alt || '', ipucu: null, ger: a.ger || 0, dalga: null, kalan: 0, icerde: 0, isaretle: false });
  if (!yeniden) { sim.yay('gorev', { gorev: a.gorev, alt: a.alt || '' }); konus(sim, a.konusB); if (a.olayB) { sim.olayEkle(a.olayB); sim.yay('sahne', { ad: a.olayB }); } }
  ac(sim, a.acB, true); TUR[a.tur].basla?.(sim, a, d, yeniden);
}
export function kayitYeri(sim, k) { const a = bak(sim), q = sim.kayitNok?.[k] || a.kayit[k]; if (a.tur === 'asansor') { const v = sim.etAl(a.asansor); return [q[0], y2(sim.asansorY(v)) + 0.3, q[2], q[3]]; } return q; }
export function yeniden(sim) { // ikisi de düştü: son kayıt noktası
  sim._temizle(); for (const v of sim.v.values()) if (v.t === 'pil' && v.tas !== null) sim.degis(v, { tas: null, p: v.ev });
  sim.degisOrtak({ yenik: false }); for (const k of [0, 1]) { sim.canla(k); sim.isinla(k, kayitYeri(sim, k)); } sim.yay('yenidenBasladi', {}); baslat(sim, sim.ortak.adim, true);
}
export function adim(sim, dt) {
  const a = bak(sim), d = sim.ad; if (!a) return; d.t += dt;
  if (d.bitti) { d.bitti -= dt; if (d.bitti <= 0) gec(sim, a); return; }
  if (!d.orta && d.tetik && d.t > (a.tetik ? 0 : 9)) { d.orta = true; konus(sim, a.orta); }
  if (!d.tetik) { if ([0, 1].some((k) => icte(sim, k, a.tetik))) { d.tetik = true; d.t = 0; sim.ilerle(); } }
  // takılma: 40 sn ilerleme yoksa ipucu, 80 sn'de ikincisi
  sim.takT += dt; const n = Math.min(a.ipucu?.length || 0, Math.floor(sim.takT / 40)); if (n > 0 && sim.ortak.ipucu !== a.ipucu[n - 1]) { sim.degisOrtak({ ipucu: a.ipucu[n - 1] }); sim.yay('ipucu', { metin: a.ipucu[n - 1], no: n }); }
  if (TUR[a.tur].adim(sim, a, d, dt)) bitir(sim, a, d);
}
function bitir(sim, a, d) {
  if (a.kapatRobot) Y.hepsiniKapat(sim); if (a.olay) { sim.olayEkle(a.olay); sim.yay('sahne', { ad: a.olay }); } if (a.basarim) sim.basarimVer(a.basarim); if (a.statikKapat) sim.degisOrtak({ statik: false });
  ac(sim, a.kapat, false); konus(sim, a.konusS); sim.yay('adimBitti', { id: a.id }); sim.yon.zor = Math.min(1.4, sim.yon.zor + 0.02); sim.degisOrtak({ ipucu: null, isaretle: false, dalga: null, kalan: 0 }); d.bitti = Math.max(0.05, a.bekle || 0.6);
}
function gec(sim, a) { ac(sim, a.ac, true); const i = sim.ortak.adim + 1; if (i < sim.harita.adimlar.length) baslat(sim, i); else sim.bolumBitir(); }

// ---- robot kaynakları ----
function yerBul(sim, a, tur) { // görünmeyen ve uzak kapıyı yeğle
  const l = a.dogum || []; if (!l.length) return null; let iyi = null, m = -1e9;
  for (const p of l) { if (tur === 'keskin' && l.some((q) => q[1] > l[0][1] + 1 || q[1] > 1) && p[1] < Math.max(...l.map((q) => q[1])) - 1) continue; if (DUSMAN[tur].buyuk && p !== l[0]) continue; let s = Math.random() * 6; for (const k of [0, 1]) { const o = sim.oy[k], u = Math.hypot(p[0] - o.p[0], p[2] - o.p[2]); if (u < 9) s -= (9 - u) * 4; else s -= Math.max(0, u - 22) * 0.3; if (sim.gorusVar([o.p[0], o.p[1] + 1.4, o.p[2]], [p[0], p[1] + 1, p[2]])) s -= 4; } if (s > m) { m = s; iyi = p; } }
  return iyi || l[0];
}
function cikar(sim, a, tur) { const p = yerBul(sim, a, tur); if (!p) return; Y.dogur(sim, tur, [p[0] + (Math.random() - 0.5) * 1.2, p[1], p[2] + (Math.random() - 0.5) * 1.2]); }
function torba(sayilar) { const l = []; for (const t in sayilar) for (let i = 0; i < sayilar[t]; i++) l.push(t); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.sort((x, y) => (DUSMAN[y].buyuk || 0) - (DUSMAN[x].buyuk || 0)); }
function sizdir(sim, a, d, dt) { // sürekli ama yönetmenin ayarladığı akış
  if (!a.sizinti) return; const n = Y.sayDusman(sim), k = Y.kat(sim); d.arT -= dt; if (n >= Math.max(1, Math.round(a.esz * k)) || d.arT > 0) return;
  d.arT = a.ara / Math.max(0.6, k); if (!d.sira.length) d.sira = torba(a.sizinti); let t = d.sira.pop(); if (t === 'keskin' || t === 'kalkanli') { let v = 0; for (const e of sim.v.values()) if (e.tur === t) v++; if (v >= (t === 'keskin' ? 1 : 2)) t = 'surunen'; }
  if (a.tur === 'asansor') asansorDogur(sim, a, t); else cikar(sim, a, t);
}
function asansorDogur(sim, a, t) { const v = sim.etAl(a.asansor), h = sim.harita.asansorler[0], y = sim.asansorY(v), s = Math.random() < 0.5 ? -1 : 1; if (t === 'ucan') Y.dogur(sim, t, [s * 7.8, y + 5.5, (Math.random() - 0.5) * 10], { tam: true }); else Y.dogur(sim, t, [s * 6.3, y, h.z0 + 1 + Math.random() * 13], { beyin: { asn: v } }); }
const ikiTut = (sim, l) => { const t = l.map((id) => tutan(sim, sim.etAl(id).id)); return { t, ikisi: t[0].length && t[1].length && !(t[0].length === 1 && t[1].length === 1 && t[0][0] === t[1][0]) }; };

const TUR = {
  // ikisi de bölgeye girsin (ya da her bölgeye biri)
  var: { adim(sim, a, d) { let n; if (a.bolgeler) { const [p, q] = a.bolgeler; const A = [0, 1].map((k) => icte(sim, k, p)), B = [0, 1].map((k) => icte(sim, k, q)); if ((A[0] && B[1]) || (A[1] && B[0])) n = 2; else n = A[0] || A[1] || B[0] || B[1] ? 1 : 0; } else n = [0, 1].filter((k) => icte(sim, k, a.bolge)).length; if (n !== sim.ortak.icerde) { sim.degisOrtak({ icerde: n }); if (n) sim.ilerle(); } return n === 2; } },
  dalga: {
    basla(sim, a, d, y) { d.no = y ? sim.dalgaNo || 0 : 0; d.ara = 0.4; d.sira = null; },
    adim(sim, a, d, dt) {
      if (!d.tetik) return false; const n = Y.sayDusman(sim), k = Y.kat(sim);
      if (!d.sira) { if ((d.ara -= dt) > 0) return false; sim.dalgaNo = d.no; d.sira = torba(a.dalgalar[d.no]); d.arT = 0; sim.degisOrtak({ dalga: [d.no + 1, a.dalgalar.length] }); sim.yay('dalga', { no: d.no + 1, toplam: a.dalgalar.length }); }
      const kal = n + d.sira.length; if (kal !== sim.ortak.kalan) sim.degisOrtak({ kalan: kal }); const isr = kal > 0 && kal <= 2; if (isr !== sim.ortak.isaretle) sim.degisOrtak({ isaretle: isr });
      d.arT -= dt; if (d.sira.length && d.arT <= 0 && n < Math.max(2, Math.round(a.esz * k))) { cikar(sim, a, d.sira.shift()); d.arT = 0.7 / k; }
      if (kal > 0) return false; if (sim.yon.stres < 0.35) sim.yon.zor = Math.min(1.4, sim.yon.zor + 0.06); if (++d.no < a.dalgalar.length) { d.sira = null; d.ara = 3.2 + sim.yon.stres * 3; return false; } sim.dalgaNo = 0; return true;
    },
  },
  ikili: {
    basla(sim, a) { ak(sim, a.iki, true); for (const id of a.iki) sim.degis(sim.etAl(id), { il: 0 }); if (a.patron) kale(sim, (e) => { if (!e.kub) { sim.degis(e, { kub: true, acik: [] }); sim.yay('kaleKalkan', { acik: true }); } }); },
    adim(sim, a, d, dt) {
      sizdir(sim, a, d, dt); const { t, ikisi } = ikiTut(sim, a.iki); d.il = Math.max(0, Math.min(1, (d.il || 0) + (ikisi ? dt / a.sure : -dt)));
      a.iki.forEach((id, i) => { const v = sim.etAl(id), m = t[i].length ? 1 : 0; if (v.tut !== m) { sim.degis(v, { tut: m }); if (m) sim.ilerle(); } if (Math.abs(v.il - d.il) > 0.04 || (d.il === 1 && v.il < 1)) sim.degis(v, { il: y2(d.il) }); });
      if (d.il < 1) return false; ak(sim, a.iki, false); for (const id of a.iki) sim.degis(sim.etAl(id), { bitti: true, il: 1, tut: 0 }); if (a.patron) kale(sim, (e) => sim.degis(e, { kub: false })), sim.yay('kaleKalkan', { acik: false }); return true;
    },
  },
  hack: {
    basla(sim, a, d, y) { const v = sim.etAl(a.term); sim.degis(v, { ak: true, il: y ? y2(v.il * 0.7) : 0 }); d.il = v.il; d.vur = [0, 0]; },
    adim(sim, a, d, dt) {
      sizdir(sim, a, d, dt); const v = sim.etAl(a.term), t = tutan(sim, v.id); if (t.length) { d.il = Math.min(1, d.il + dt / a.sure); sim.takT = 0; } if ((t[0] ?? null) !== (v.kim ?? null)) sim.degis(v, { kim: t[0] ?? null });
      if (Math.abs(d.il - v.il) > 0.008 || (d.il >= 1 && v.il < 1)) sim.degis(v, { il: Math.round(d.il * 1000) / 1000 }); if (d.il < 1) return false; sim.degis(v, { ak: false, bitti: true, il: 1, kim: null }); sim.yay('hackBitti', { id: v.id }); return true;
    },
    istek(sim, a, d, ad, q, kim) { if (ad !== 'hackVur') return; const v = sim.etAl(a.term); if (!tutan(sim, v.id).includes(kim) || sim.t < d.vur[kim]) return; d.vur[kim] = sim.t + 0.55; d.il = Math.min(1, d.il + 0.035); },
  },
  al: { // iki oyuncu da alır
    basla(sim, a) { ak(sim, [a.et], true); },
    adim(sim, a) { const v = sim.etAl(a.et); return v.alan[0] && v.alan[1]; },
    istek(sim, a, d, ad, q, kim) { const v = sim.etAl(a.et); if (ad !== 'tik' || q.id !== v.id || v.alan[kim] || !sim._yakinMi(kim, v.p, 4)) return; const l = [...v.alan]; l[kim] = true; sim.degis(v, { alan: l }); if (!sim.ortak.silahlar.includes(v.silah)) sim.degisOrtak({ silahlar: [...sim.ortak.silahlar, v.silah] }); sim.yay('silahAlindi', { kim, silah: v.silah }); sim.ilerle(); },
  },
  oku: {
    basla(sim, a) { ak(sim, a.etl, true); },
    adim(sim, a) { return a.etl.every((id) => sim.etAl(id).bitti) && (!a.ikisi || [0, 1].every((k) => sim._yakinMi(k, sim.etAl(a.etl[0]).p, 9))); },
    istek(sim, a, d, ad, q, kim) { const v = sim.v.get(q.id); if (ad !== 'tik' || !v || !a.etl.includes(v.ad) || v.bitti || !sim._yakinMi(kim, v.p, 5)) return; sim.degis(v, { bitti: true }); sim.yay('bakildi', { id: v.id, ad: v.ad, kim, kapsul: v.kim || null }); sim.ilerle(); },
  },
  sifre: { // her odanın ekranında ÖBÜR kapının şifresi var
    basla(sim, a, d) { ak(sim, a.panolar, true); for (const id of a.panolar) { const v = sim.etAl(id); if (!v.kod) sim.degis(v, { kod: [0, 0, 0, 0].map(() => 1 + rs(sim, 5)), gir: [], bitti: false }); } },
    adim(sim, a) { return a.panolar.every((id) => sim.etAl(id).bitti); },
    istek(sim, a, d, ad, q, kim) { const v = sim.v.get(q.id); if (ad === 'sifre' && v && a.panolar.includes(v.ad)) sifreGir(sim, v, q.n, kim); },
  },
  tasi: {
    basla(sim, a, d, y) { ak(sim, a.yuvalar, true); if (!y) a.piller.forEach((p, i) => sim.ekle({ id: `pil${i}_${sim.bolum}`, t: 'pil', p, ev: p, tas: null, yuva: null })); d.n = 0; },
    adim(sim, a, d, dt) { sizdir(sim, a, d, dt); return a.yuvalar.every((id) => sim.etAl(id).dolu); },
    istek(sim, a, d, ad, q, kim) {
      if (!sim._canli(kim)) return; const el = sim.tasiyor(kim);
      if (ad === 'birak' && el) { sim.degis(el, { tas: null, p: sim._yereKoy(kim) }); sim.yay('pilBirakildi', { kim }); return; } if (ad !== 'tik') return; const v = sim.v.get(q.id); if (!v || !sim._yakinMi(kim, v.p, 4)) return;
      if (v.t === 'pil' && !el && v.tas === null && !v.yuva) { sim.degis(v, { tas: kim }); sim.yay('pilAlindi', { kim, id: v.id }); sim.ilerle(); }
      else if (v.tur === 'yuva' && el && !v.dolu) { sim.degis(el, { tas: null, yuva: v.id, p: v.p }); sim.degis(v, { dolu: true, ak: false }); sim.yay('pilTakildi', { kim, id: v.id, p: v.p }); sim.ilerle(); }
    },
  },
  kule: { // biri haritayı görür, biri direğe yürür
    basla(sim, a, d, y) {
      ak(sim, [a.kule, a.konsol], true); for (const e of sim.v.values()) if (e.t === 'et' && e.tur === 'konsol' && e.ad !== a.konsol) sim.degis(e, { ak: false });
      const v = sim.etAl(a.kule); if (!v.kod) { const h = rs(sim, 8); sim.degis(v, { kod: [0, 0, 0].map(() => 1 + rs(sim, 5)), gir: [], hedef: h, aci: (h + 2 + rs(sim, 5)) % 8, sifreTamam: false, goruldu: false }); }
      const k = sim.etAl(a.konsol); sim.degis(k, { kule: v.id, yol: a.yol, isT: 0 }); d.statik0 = sim.adimStatik; sim.adimStatik = false; if (y) for (const i of [0, 1]) sim.oh[i].isT = 0;
    },
    adim(sim, a, d, dt) {
      sizdir(sim, a, d, dt); const v = sim.etAl(a.kule), yakin = [0, 1].some((k) => sim._yakinMi(k, v.p, 6)); if (yakin && !v.goruldu) { sim.degis(v, { goruldu: true }); sim.ilerle(); if (!sim.adimStatik) sim.basarimVer('ist_goz'); }
      // yürüyen yol aldıkça ilerleme say
      let u = 1e9; for (const k of [0, 1]) u = Math.min(u, Math.hypot(sim.oy[k].p[0] - v.p[0], sim.oy[k].p[2] - v.p[2])); if (u < (d.uz ?? 1e9) - 5) { d.uz = u; sim.ilerle(); }
      if (!v.sifreTamam || v.aci !== v.hedef) return false; sim.degis(v, { bitti: true, ak: false }); sim.degis(sim.etAl(a.konsol), { ak: false, bitti: true }); for (const e of [...sim.v.values()]) if (e.t === 'isaret') sim.sil(e.id); sim.yay('kuleTamam', { id: v.id, p: v.p }); return true;
    },
    istek(sim, a, d, ad, q, kim) {
      const v = sim.etAl(a.kule), k = sim.etAl(a.konsol);
      if (ad === 'cevir' && q.id === v.id && sim._yakinMi(kim, v.p, 5)) { sim.degis(v, { aci: (v.aci + 1) % 8 }); sim.yay('kuleDondu', { id: v.id, aci: v.aci }); sim.takT = Math.min(sim.takT, 30); return; }
      if (!sim._yakinMi(kim, k.p, 4)) return; const P = Array.isArray(q.p) && Number.isFinite(q.p[0]) && Number.isFinite(q.p[1]) ? [y2(q.p[0]), y2(q.p[1])] : null, [x0, z0, x1, z1] = sim.harita.sinir;
      if (ad === 'sifre' && !v.sifreTamam) sifreGir(sim, v, q.n, kim);
      else if (ad === 'isaret' && P && P[0] > x0 && P[0] < x1 && P[1] > z0 && P[1] < z1) { let i = [...sim.v.values()].find((e) => e.t === 'isaret'); if (i) sim.degis(i, { p: [P[0], 0, P[1]], no: i.no + 1 }); else sim.ekle({ t: 'isaret', p: [P[0], 0, P[1]], no: 1, kim }); }
      else if (ad === 'simsek' && P) { // radarcının silahı: haritadan şimşek
        if (sim.t < (sim.oh[kim].isT || 0)) return; sim.oh[kim].isT = sim.t + 8; sim.degis(k, { isT: y2(sim.t + 8) }); const p = [P[0], 0.4, P[1]]; sim.yay('simsek', { p, r: 6 });
        for (const e of [...sim.v.values()]) { if (e.t !== 'dusman') continue; const b = sim.beyin.get(e.id); if (Math.hypot(b.p[0] - p[0], b.p[2] - p[2]) > 6) continue; Y.hasarVer(sim, e, 'govde', 46, kim); if (sim.v.has(e.id)) Y.sersemlet(sim, e, 2.4); }
      }
    },
  },
  kol: { // a kolu tutulunca köprü uzar; b kolu kalıcı yapar
    basla(sim, a) { ak(sim, [a.a, a.b], true); },
    adim(sim, a, d, dt) {
      const A = sim.etAl(a.a), B = sim.etAl(a.b), k = sim.etAl(a.kopru), ta = tutan(sim, A.id).length ? 1 : 0, tb = tutan(sim, B.id).length ? 1 : 0; d.bir = ta ? 0.5 : Math.max(0, (d.bir || 0) - dt); d.il = Math.max(0, Math.min(1, (d.il || 0) + (tb ? dt / 1.2 : -dt)));
      if (A.tut !== ta) { sim.degis(A, { tut: ta }); sim.ilerle(); } if (B.tut !== tb) { sim.degis(B, { tut: tb }); sim.ilerle(); } if (Math.abs(B.il - d.il) > 0.06) sim.degis(B, { il: y2(d.il) });
      const acik = d.bir > 0 || d.il >= 1; if (k.acik !== acik) { sim.degis(k, { acik }); sim._dinamik(); sim.yay(acik ? 'kopruUzadi' : 'kopruCekildi', { p: [0, k.k[4], (k.k[2] + k.k[5]) / 2] }); }
      if (d.il < 1) return false; sim.degis(k, { acik: true, sabit: true }); ak(sim, [a.a, a.b], false); for (const v of [A, B]) sim.degis(v, { bitti: true, tut: 0, il: 1 }); return true;
    },
  },
  asansor: {
    basla(sim, a, d, y) { const v = sim.etAl(a.asansor); if (!v.git) { sim.degis(v, { git: true, t0: y2(sim.t + 1.5), y: v.y0 }); sim.yay('asansorKalkti', { ad: a.asansor }); } },
    adim(sim, a, d, dt) { const v = sim.etAl(a.asansor), y = sim.asansorY(v), kal = Math.ceil(Math.abs(y - v.y1) / v.hiz); sim.takT = 0; if (kal !== sim.ortak.kalan) sim.degisOrtak({ kalan: kal }); if (sim.t > v.t0) { if (Math.abs(y - v.y1) > 3.5) sizdir(sim, a, d, dt); } if (y !== v.y1) return false; sim.degis(v, { git: false, y: v.y1 }); sim.yay('asansorDurdu', { ad: a.asansor }); return true; },
  },
  bekle: { basla(sim, a, d) { d.gec = [false, false]; }, adim(sim, a, d) { return d.t > a.sn || (d.gec[0] && d.gec[1]); }, istek(sim, a, d, ad, q, kim) { if (ad === 'atla' && a.atla && !d.gec[kim]) { d.gec[kim] = true; sim.yay('atlamak', { kim }); if (d.gec[0] && d.gec[1]) sim.yay('konusSus', {}); } } },
  patron: {
    basla(sim, a, d) { Y.kaleEvre(sim, a.evre); d.ekT = 9; },
    adim(sim, a, d, dt) {
      let bit = false; kale(sim, (e, b) => { bit = b.evreBitti || (a.evre === 1 && e.sol <= 0 && e.sag <= 0); const kal = a.evre === 1 ? e.sol + e.sag : e.can; if (kal !== d.kal) { d.kal = kal; sim.ilerle(); } });
      d.ekT -= dt; if (d.ekT <= 0) { d.ekT = 13 / Math.max(0.6, Y.kat(sim)); if (Y.sayDusman(sim) < 2) for (const t of torba(a.ek)) cikar(sim, a, t); }
      if (!bit) return false; Y.hepsiniKapat(sim); sim.yay('tehlikeSil', {}); sim.tehKayit.clear(); sim.yay('kaleEvreBitti', { evre: a.evre }); if (a.evre === 3) { kale(sim, (e, b) => { Y.durum(sim, e, b, 'diz'); }); sim.basarimVer('ist_kale'); sim.yay('odul', { tane: 40, neden: 'KALE durdu' }); } return true;
    },
  },
  secim: {
    basla(sim, a, d) { ak(sim, a.koltuklar, true); d.fis = [false, false]; },
    adim(sim, a, d, dt) {
      for (const k of [0, 1]) if (!d.fis[k] && a.koltuklar.some((id) => sim._yakinMi(k, sim.etAl(id).p, 4))) { d.fis[k] = true; sim.yay('fisilti', { kim: k, id: sim.ortak.rol[k] }); sim.ilerle(); }
      if (!sim.gizli[0] || !sim.gizli[1]) return false; sim.sonuBaslat(); return false;
    },
    istek(sim, a, d, ad, q, kim) { // öbürünün kabinine girilmez; söylenen geri alınmaz
      const v = sim.v.get(q.id); if (ad !== 'secim' || !v || !a.koltuklar.includes(v.ad) || (q.s !== 'birak' && q.s !== 'otur') || sim.gizli[kim] || !sim._yakinMi(kim, v.p, 4) || (v.sahip ?? kim) !== kim) return;
      sim.gizli[kim] = q.s; sim.degis(v, { sahip: kim, bitti: true }); const l = [...sim.ortak.secildi]; l[kim] = true; sim.degisOrtak({ secildi: l }); sim.yay('secildi', { kim }); if (!l[1 - kim]) konus(sim, 'turna_beklet'); sim.ilerle();
    },
  },
};
function kale(sim, fn) { for (const v of sim.v.values()) if (v.tur === 'kale') { fn(v, sim.beyin.get(v.id)); return; } }
function sifreGir(sim, v, n, kim) {
  n |= 0; if (n < 1 || n > 5 || !sim._yakinMi(kim, v.tur === 'pano' ? v.p : sim.oy[kim].p, 4) || v.bitti) return; const g = [...(v.gir || []), n]; sim.degis(v, { gir: g }); if (g.length < v.kod.length) return;
  if (g.every((x, i) => x === v.kod[i])) { sim.degis(v, v.tur === 'pano' ? { bitti: true } : { sifreTamam: true }); sim.yay('sifreDogru', { id: v.id }); sim.ilerle(); } else { sim.yay('sifreYanlis', { id: v.id, kim }); sim.degis(v, { gir: [] }); }
}
export function istek(sim, ad, q, kim) {
  if (!q || typeof q !== 'object' || sim.ortak.yenik) return;
  if (ad === 'tik') { const v = sim.v.get(q.id); if (v?.t === 'et' && v.tur === 'gunluk') { if (!sim._yakinMi(kim, v.p, 5)) return; const l = [...sim.ortak.gunluk]; if (l.includes(v.ad)) return; l.push(v.ad); sim.degisOrtak({ gunluk: l }); sim.sil(v.id); sim.yay('gunluk', { id: v.ad, kim }); sim.yay('odul', { tane: 5, neden: 'Kayıt bulundu' }); if (l.length >= 14) sim.basarimVer('ist_arsiv'); sim._kaydet(); return; } }
  const a = bak(sim), d = sim.ad; if (a && !d.bitti) TUR[a.tur].istek?.(sim, a, d, ad, q, kim);
}
