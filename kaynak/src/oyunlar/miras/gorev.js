// Hikâye hedefleri: sıra, ölçüm, işaret yeri, başlama/bitiş olayları. s = MirasSim (host).
import { YER, HEDEF_YER, KATMAN } from './veri.js';
import { DNO } from './gelistirme.js';
const var_ = (id) => (s) => [s.ortak.al.includes(DNO[id]) ? 1 : 0, 1];
const yer = (ad) => (s) => { const [x, z] = HEDEF_YER[ad]; return [x, s.arazi.yuk(x, z), z]; };
const fark = (ad, m) => (s) => [Math.min(m, Math.floor((s.ist[ad] || 0) - (s.gb[ad] || 0))), m];
const nesne = (id) => (s) => { const v = s.v.get(id); if (!v) return null; return v.a ? [...v.p] : [v.p[0], s.arazi.yuk(v.p[0], v.p[2]), v.p[2]]; };
const YIGIN = (s) => [1, s.arazi.yuk(1, 20), 20];
const G = (gun, id, n, p, ek = {}) => ({ gun, id, n, p, ...ek });
export const HEDEFLER = [
  G(1, 'kaz', fark('vurus', 10), YIGIN, { bas: 'gun1', son: 'ilkkaz' }),
  // baştan beri toplanan/boşaltılan sayılır: kazarken sepeti dolan oyuncu "topla" hedefinde takılmasın
  G(1, 'topla', (s) => [Math.min(12, s.ist.toplanan), 12], () => null),
  G(1, 'erit', (s) => [Math.min(12, s.ist.dokulen), 12], () => YER.dokum, { son: 'ilkerit' }),
  G(1, 'ilk', (s) => [Math.min(1, s.ortak.al.length), 1], () => null, { son: 'ilkgelis' }),
  G(1, 'bes', (s) => [Math.min(5, s.ortak.al.length), 5], () => null, { son: 'ugultu' }),
  G(1, 'kasa1', (s) => [s.v.get('ks1').kim >= 0 || s.v.get('ks1').d ? 1 : 0, 1], nesne('ks1'), { son: 'kasabul' }),
  G(1, 'oku1', (s) => [s.v.get('ks1').d === 2 ? 1 : 0, 1], (s) => (s.v.get('ks1').kim >= 0 || s.v.get('ks1').d ? YER.okuyucu : nesne('ks1')(s)), { son: 'gun1son' }),
  G(2, 'halat', var_('t5'), () => null, { bas: 'gun2' }),
  G(2, 'vakum', var_('t3'), () => null),
  G(2, 'buzdolabi', (s) => [s.v.has('bz') ? 0 : 1, 1], (s) => (s.v.get('bz')?.kalk ? YER.kesim : nesne('bz')(s))),
  G(2, 'koruk', (s) => [Math.min(6, s.gk[0]) + Math.min(6, s.gk[1]), 12], () => YER.firin, { bas: 'koruk' }),
  G(2, 'siparis', fark('siparis', 1), () => YER.dokum, { basla: (s) => s._siparis(true), son: 'sipariston' }),
  G(3, 'ucelik', var_('k4'), () => null, { bas: 'gun3' }),
  G(3, 'katman2', fark('hac1', 60), yer('baba')),
  G(3, 'ehliyet', var_('a1'), () => null),
  G(3, 'fabrika', (s) => [Math.min(10, s.fab.satilan), 10], () => [YER.fabrika[0] + 11, 0, YER.fabrika[1] + 5], { son: 'fabrika' }),
  G(3, 'baba', (s) => [s.v.has('bb') ? 0 : 1, 1], (s) => (s.v.get('bb')?.kalk ? YER.kesim : nesne('bb')(s)), { son: 'babaac' }),
  G(4, 'kazma', var_('k7'), () => null, { bas: 'gun4' }),
  G(4, 'katman3', fark('hac2', 90), yer('jenerator'), { son: 'atolyebul' }),
  G(4, 'jenerator', (s) => [s.v.get('jenerator').bitti, 1], nesne('jenerator'), { son: 'jenerator' }),
  G(4, 'oyuncak', (s) => [Math.min(10, s.fab.oyuncak), 10], () => [YER.fabrika[0] + 11, 0, YER.fabrika[1] + 10], { son: 'oyuncak' }),
  G(5, 'delici', var_('k11'), () => null, { bas: 'gun5' }),
  G(5, 'guverte', (s) => [s.v.get('ambar').a, 1], yer('ambarKapak'), { son: 'guverte' }),
  G(5, 'ambar', (s) => [s.v.get('ambar').bitti, 1], nesne('ambar'), { son: 'ambar' }),
  G(5, 'kaptan', (s) => [s.v.get('kaptan').bitti, 1], nesne('kaptan'), { son: 'kaptanac' }),
  G(6, 'top', var_('g1'), () => null, { bas: 'gun6' }),
  G(6, 'safta', (s) => { const y = s.arazi.yuk(...HEDEF_YER.kabuk); return [Math.min(19, Math.max(0, Math.round(-y + 0.4))), 19]; }, yer('kabuk'), { son: 'kabukgor' }),
  G(6, 'kabuk', (s) => [s.arazi.yuk(...HEDEF_YER.kabuk) < -20.4 ? 1 : 0, 1], yer('kabuk')),
  G(7, 'devparca', (s) => { const d = s.v.get('dev'); return [d.par.reduce((a, b) => a + b, 0), 4]; }, (s) => { const l = ['bcak', 'kol', 'kazan'].map((i) => s.v.get(i)).filter(Boolean); if (!l.length) return YER.devAlani; return l.some((v) => v.kalk) ? YER.devAlani : nesne(l[0].id)(s); }, { bas: 'gun7' }),
  G(7, 'devkur', (s) => [s.v.get('devkur').bitti, 1], () => YER.devAlani, { son: 'devkur' }),
  G(7, 'dipkaz', (s) => { const k = s.v.get('ks25'); return k.a || k.d ? [130, 130] : fark('hac4', 130)(s); }, yer('dip')),
  G(7, 'dip', (s) => { const k = s.v.get('ks25'); return [k.kim >= 0 || k.d ? 1 : 0, 1]; }, nesne('ks25'), { son: 'dipbul' }),
  G(7, 'dipoku', (s) => [s.v.get('ks25').d === 2 ? 1 : 0, 1], (s) => (s.v.get('ks25').kim >= 0 || s.v.get('ks25').d ? YER.okuyucu : nesne('ks25')(s)), { son: 'anahtar' }),
  G(7, 'radyo', (s) => [s.v.get('radyokasa').bitti, 1], () => YER.radyo, { basla: (s) => s.degis(s.v.get('radyokasa'), { a: 1 }), son: 'radyoac' }),
  G(7, 'mektup', (s) => [Math.max(0, s.ortak.mektup - 1), 7], () => YER.radyo),
  G(7, 'secim', (s) => [s.ortak.son ? 1 : 0, 1], () => null, { bas: 'secim' }),
  G(7, 'serbest', () => [0, 1], () => null),
];
export const GNO = Object.fromEntries(HEDEFLER.map((g, i) => [g.id, i]));
export const GUN_ILK = [1, 2, 3, 4, 5, 6, 7].map((g) => HEDEFLER.findIndex((h) => h.gun === g));
export const GUN_SURE = [9, 14, 20, 22, 22, 18, 20]; // dakika: altın sınırı; 1,6 katı gümüş

// Bölüm seçince başlangıç durumu (kayıtsız). Her gün öncekilerin üstüne eklenir.
const EK = [
  { al: [], para: 0 },
  { al: ['k1', 't1', 'f1', 'k2', 't2'], para: 120, cukur: [[-5, 15, 1.8]] },
  { al: ['t5', 't3', 'k3', 'f2', 't4', 'f3', 'f4', 'e1', 's1', 'k6', 'k5', 'e2', 'e3'], para: 600, cukur: [[6, 14.5, 0.6]] },
  { al: ['k4', 'k8', 'a1', 't7', 't8', 'f5', 'a2', 'k9', 'f7', 's2', 's3'], para: 6000, cukur: [[-11, 8, -5.5]] },
  { al: ['k7', 'k10', 'a3', 'a4', 'a5', 'a10', 'a8', 't9', 't11', 't12', 'f6', 'f8', 'f11', 'k12', 'e4', 'a7', 'a6', 's4', 's5'], para: 70000, cukur: [[-9, 13, -11], [-2, 1, -9]] },
  { al: ['k11', 'k13', 't13', 'f9', 'a9', 'a12', 'e5', 'e6', 'a13', 'e7', 'a15', 's6'], para: 700000, cukur: [[-2, -6, -13], [5, 9, -12]] },
  { al: ['k14', 'k15', 'k16', 'g1', 'f10', 'a14', 'e8', 't15'], para: 2500000, cukur: [[5, 9, -21], [12, 3, -8.5]] },
];
export function onAyar(s, gun) {
  const al = []; let para = 0; const cukur = [];
  for (let i = 0; i < gun; i++) { for (const a of EK[i].al) al.push(DNO[a]); para = EK[i].para; cukur.push(...(EK[i].cukur || [])); }
  s.para = para; s.degisOrtak({ al, para });
  const v = (id) => s.v.get(id);
  if (gun >= 2) { s._kasaBitir(v('ks1'), true); s._kasetAl(1, true); }
  if (gun >= 3) { s.sil('bz'); s._kasetAl(2, true); }
  if (gun >= 4) { s.sil('bb'); s._kasetAl(3, true); s._planKur('ilk', [-11, 8]); }
  if (gun >= 5) { s.degis(v('jenerator'), { a: 1, n: 1, bitti: 1 }); s._kasetAl(4, true); s._planKur('oyuncak', [-9, 13]); s.fab.oyuncak = 10; }
  if (gun >= 6) { s.arazi.koni(-2, -6, -13); s.degis(v('ambar'), { a: 1, n: 1, bitti: 1 }); s.arazi.ambarAc(); s.degis(v('kaptan'), { a: 1, bitti: 1 }); s._kasetAl(5, true); }
  if (gun >= 7) { s._kasetAl(6, true); s.fab.oyuncak = 40; s.degis(v('dev'), { par: [0, 0, 0, 1] }); }
  for (const [x, z, y] of cukur) s.arazi.koni(x, z, Math.max(y, KATMAN[4].alt / 100));
}
