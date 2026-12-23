// 2. Batık Ev: Ela duvardaki işaretleri, Kerem çanların işaretlerini görür. Su yükselir. Ortada bir piyano.
import { kutu, zemin, duvar, merdiven, bolge, model, cizim, cam } from './yardim.js';
import { SEMBOLLER, suY } from '../dunya.js';
const M = 'mobilya', Z = 'zindan', S0 = 0.12, U = 4.4;
const D = 'duvar_kagidi';
const TK = { x0: -4.8, z0: -29, en: 2.4, sut: 4, sat: 6 };
const tahtalar = []; for (let r = 0; r < TK.sat; r++) for (let c = 0; c < TK.sut; c++) tahtalar.push({ id: `b2.t${r}_${c}`, t: 'tahta', sat: r, sut: c, k: [TK.x0 + c * TK.en + 0.04, -0.25, TK.z0 - (r + 1) * TK.en + 0.04, TK.x0 + (c + 1) * TK.en - 0.04, 0, TK.z0 - r * TK.en - 0.04] });
const sembolCan = (id, b, p, nota) => ({ id, t: 'can', p, r: 3.8, nota, sure: 1.5, sembol: 'capa', bulmaca: b });

export function yolUret(s, sut, sat) { // tahtalarda güvenli yol: yukarıdan aşağı, yana kıvrılan
  const yol = new Set(); let c = Math.floor(s.rasgele() * sut);
  for (let r = 0; r < sat; r++) {
    yol.add(r + '_' + c); if (r === sat - 1) break;
    const h = Math.floor(s.rasgele() * sut); while (c !== h) { c += Math.sign(h - c); yol.add(r + '_' + c); }
  }
  return yol;
}
export function karistir(s, l) { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(s.rasgele() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
export function sembolKur(s, bulmaca, canlar, n) {
  const l = karistir(s, SEMBOLLER).slice(0, canlar.length); canlar.forEach((id, i) => s.degis(s.v.get(id), { sembol: l[i] }));
  const c = karistir(s, l).slice(0, n); s.degis(s.v.get(bulmaca), { cozum: c }); return c;
}

export default {
  id: 'b2', no: 2, ad: 'Batık Ev', alt: 'Denizin altında, anahtar paspasın altında',
  muzik: { tema: 'fener_huzun', gerilim: 0.35 },
  ortam: { hdr: 'night', gok: { ust: '#04121a', ufuk: '#0d3238', alt: '#02090c', yildiz: 0, bulut: 0 }, sis: { renk: '#0f3338', yogunluk: 0.022 }, gunes: { yon: [0.3, 0.9, 0.2], renk: '#7fd0d6', guc: 0.7, golgeAlani: 22 }, dolgu: { ust: '#2a5a60', alt: '#1b1a14', guc: 0.75 }, yagmur: 0, toz: 0.5, ton: { doygunluk: 0.9, kontrast: 1.05, sicaklik: -0.05, kose: 0.45 } },
  ic: { tavan: true, kostik: true },             // görsel: tavanlar ve su ışığı oyunları
  su: { y0: S0, y1: S0, t0: 0, sure: 0 }, suGorunum: { renk: '#1c5a5f', derinRenk: '#062024', dalga: 0.08, kopuk: 0.1 },
  dusmeY: -1.9,
  baslangic: { ela: [-1, 0, 0], kerem: [1, 0, 0], yaw: 0 },
  ilkHedef: 'b2_antre',
  odalar: [ // görsel tavan ve ışık için
    { ad: 'Antre', k: [-3, 0, -8, 3, 4, 2] }, { ad: 'Salon', k: [-8, 0, -26, 8, 4, -8] }, { ad: 'Çürük oda', k: [-6, 0, -46, 6, 4, -26] }, { ad: 'Mutfak', k: [-7, 0, -64, 7, 4, -46] }, { ad: 'Merdiven', k: [3.3, 0, -75.6, 6.7, 8.4, -64] },
    { ad: 'Piyano odası', k: [-7, U, -92, 7, 8.4, -75.6] }, { ad: 'Çocuk odası', k: [-7, U, -108, 7, 12, -92] }, { ad: 'Tavan arası', k: [-7, 8.6, -122, 7, 12, -108] },
  ],
  kutular: [
    zemin(-3, -8, 3, 2, 0, 'parke'), zemin(-8, -26.3, 8, -8, 0, 'parke'), zemin(-6, -29, 6, -26.3, 0, 'parke'), zemin(-6, -46.3, 6, -43.4, 0, 'parke'), zemin(-7, -64.3, 7, -46.3, 0, 'karo'), zemin(3.3, -64.6, 6.7, -64.3, 0, 'parke'),
    ...duvar(-3.3, -8, -3, 2, 0, 4, D), ...duvar(3, -8, 3.3, 2, 0, 4, D), kutu(-3.3, 0, 2, 3.3, 4, 2.3, D, { tur: 'duvar' }),
    ...duvar(-8, -8.3, 8, -8, 0, 4, D, [[-1.2, 1.2, 2.8]]), ...duvar(-8.3, -26.3, -8, -8, 0, 4, D), ...duvar(8, -26.3, 8.3, -8, 0, 4, D), ...duvar(-8, -26.3, 8, -26, 0, 4, D, [[-1.2, 1.2, 2.8]]),
    ...duvar(-6.3, -46, -6, -26.3, -2, 4, D), ...duvar(6, -46, 6.3, -26.3, -2, 4, D), ...duvar(-7, -46.3, 7, -46, 0, 4, D, [[-1.2, 1.2, 2.8]]),
    ...duvar(-7.3, -64.3, -7, -46, 0, 4, 'karo_duvar'), ...duvar(7, -64.3, 7.3, -46, 0, 4, 'karo_duvar'), ...duvar(-7, -64.3, 7, -64, 0, 4, 'karo_duvar', [[3.6, 6.4, 2.8]]),
    ...merdiven(-64.6, 3.3, 6.7, 0, U, 11, 'z', -1, 'parke'), kutu(3, 0, -75.6, 3.3, 8.4, -64.3, D, { tur: 'duvar' }), kutu(6.7, 0, -75.6, 7, 8.4, -64.3, D, { tur: 'duvar' }),
    zemin(-7, -92.3, 7, -75.6, U, 'parke'), ...duvar(-7, -75.9, 7, -75.6, U, 8.4, D, [[3.3, 6.7, 8.4]]), ...duvar(-7.3, -92.3, -7, -75.6, U, 8.4, D), ...duvar(7, -92.3, 7.3, -75.6, U, 8.4, D), ...duvar(-7, -92.3, 7, -92, U, 8.4, D, [[-1.2, 1.2, 7.2]]),
    kutu(-1.1, U, -87.1, 1.1, U + 1.2, -86.2, 'piyano', { tur: 'esya', gorunmez: true }),
    zemin(-7, -108.3, 7, -92.3, U, 'parke'), ...duvar(-7.3, -108.3, -7, -92.3, U, 12, 'cocuk_duvar'), ...duvar(7, -108.3, 7.3, -92.3, U, 12, 'cocuk_duvar'), kutu(-7, 8.4, -92.3, 7, 12, -92, 'cocuk_duvar', { tur: 'duvar' }),
    kutu(-7, U, -108.3, 4.2, 12, -108, 'cocuk_duvar', { tur: 'duvar' }), kutu(6.6, U, -108.3, 7, 12, -108, 'cocuk_duvar', { tur: 'duvar' }), kutu(4.2, U, -108.3, 6.6, 8.2, -108, 'cocuk_duvar', { tur: 'duvar' }), kutu(4.2, 11, -108.3, 6.6, 12, -108, 'cocuk_duvar', { tur: 'duvar' }),
    kutu(-6.6, U, -98, -3.4, 5.5, -95, 'ranza', { tur: 'esya' }), kutu(-6.9, U, -102.1, -4.2, 6.6, -99.6, 'gardirop', { tur: 'esya' }), kutu(-6.9, 7.2, -106.6, -4, 7.6, -103.6, 'raf', { tur: 'esya' }), kutu(4, 7.2, -106.6, 6.9, 7.6, -103.6, 'raf', { tur: 'esya' }),
    zemin(4.2, -108.3, 6.6, -107.3, 8.6, 'tavan_tahta'), zemin(-7, -122.3, 7, -108.3, 8.6, 'tavan_tahta'), ...duvar(-7.3, -122.3, -7, -108.3, 8.6, 12, 'tavan_tahta'), ...duvar(7, -122.3, 7.3, -108.3, 8.6, 12, 'tavan_tahta'), ...duvar(-7, -122.3, 7, -122, 8.6, 12, 'tavan_tahta', [[-1.2, 1.2, 11]]),
    zemin(-5, -134, 5, -122.3, 8.6, 'kiremit'),
    // eşyalar (dekorla aynı yerde)
    kutu(-7.9, 0, -17.2, -6.7, 1, -14.2, 'esya', { gorunmez: true }), kutu(3.2, 0, -25.8, 5.2, 1, -24.6, 'esya', { gorunmez: true }), kutu(-6.9, 0, -57.2, -5.7, 1, -53, 'tezgah', { gorunmez: true }), kutu(5.8, 0, -56, 7, 1.9, -53, 'dolap', { gorunmez: true }), kutu(3.4, U, -99, 6.6, 5.4, -96, 'esya', { gorunmez: true }),
  ],
  varliklar: [
    { id: 'b2.h3', t: 'hatira', no: 'h3', p: [2.75, 1.4, -5.5], model: 'boy_cetveli' }, { id: 'b2.h4', t: 'hatira', no: 'h4', p: [6.9, 1.1, -22.5], model: 'dort_tabak' },
    { id: 'b2.bul1', t: 'bulmaca', cozum: [] }, { id: 'b2.yazi1', t: 'yazi', p: [-4.5, 2.3, -25.9], yon: [0, 0, 1], bulmaca: 'b2.bul1', bas: 0, son: 3, kim: 'ela' },
    sembolCan('b2.s1', 'b2.bul1', [-6.3, 1.7, -10.6], 0), sembolCan('b2.s2', 'b2.bul1', [6.3, 1.7, -10.6], 1), sembolCan('b2.s3', 'b2.bul1', [-6.3, 1.7, -20.6], 2), sembolCan('b2.s4', 'b2.bul1', [6.3, 1.7, -19.4], 3), sembolCan('b2.s5', 'b2.bul1', [0, 2.6, -15], 4),
    { id: 'b2.kapi1', t: 'kapi', k: [-1.2, 0, -26.25, 1.2, 2.8, -26.05], kosul: ['b2.bul1'], gorunum: 'ahsap' },
    ...tahtalar,
    { id: 'b2.bul2', t: 'bulmaca', cozum: [] },
    { id: 'b2.yazi2', t: 'yazi', p: [-6.9, 2.6, -51], yon: [1, 0, 0], bulmaca: 'b2.bul2', bas: 0, son: 1, sira: 1, kim: 'ela' }, { id: 'b2.yazi3', t: 'yazi', p: [6.9, 2.8, -58.5], yon: [-1, 0, 0], bulmaca: 'b2.bul2', bas: 1, son: 2, sira: 2, kim: 'ela' }, { id: 'b2.yazi4', t: 'yazi', p: [-3, 2.8, -63.9], yon: [0, 0, 1], bulmaca: 'b2.bul2', bas: 2, son: 3, sira: 3, kim: 'ela' }, { id: 'b2.yazi5', t: 'yazi', p: [4, 2.6, -46.4], yon: [0, 0, -1], bulmaca: 'b2.bul2', bas: 3, son: 4, sira: 4, kim: 'ela' },
    sembolCan('b2.m1', 'b2.bul2', [-5.4, 2.4, -48.6], 0), sembolCan('b2.m2', 'b2.bul2', [5.4, 2.4, -49.6], 1), sembolCan('b2.m3', 'b2.bul2', [-5, 2.4, -61.5], 2), sembolCan('b2.m4', 'b2.bul2', [2, 2.4, -61.5], 3), sembolCan('b2.m5', 'b2.bul2', [0, 2.6, -55], 4),
    { id: 'b2.kapi2', t: 'kapi', k: [3.6, 0, -64.25, 6.4, 2.8, -64.05], kosul: ['b2.bul2'], gorunum: 'ahsap' },
    { id: 'b2.ayna', t: 'ayna', k: [-6.98, 4.7, -82, -6.9, 7.4, -79.4], yansiyan: 'ela' },
    { id: 'b2.piyano', t: 'piyano', p: [0, U, -85.6], genis: 0.6, bayrak: 'piyanoda', diyalog: 'b2_piyano_basi', yerler: [{ p: [0.5, U, -85.25], yaw: 0 }, { p: [-0.5, U, -85.25], yaw: 0 }],
      notalar: [['ela', 1], ['ela', 2], ['kerem', 3], ['kerem', 2], ['ela', 1], ['ela', 3], ['kerem', 4], ['kerem', 3], ['ela', 2], ['kerem', 2], ['ela', 3], ['kerem', 3], ['ela', 4], ['kerem', 1], ['ela', 1], ['kerem', 1]].map(([kim, tus]) => ({ kim, tus })), soz: { 4: 'b2_piyano_1', 8: 'b2_piyano_2', 12: 'b2_piyano_3', 16: 'b2_piyano_4' } },
    { id: 'b2.kapi3', t: 'kapi', k: [-1.2, U, -92.25, 1.2, 7.2, -92.05], kosul: ['b2.piyano'], gorunum: 'ahsap' },
    { id: 'b2.k1', t: 'kopru', k: [-4, 7.4, -105.8, 4, 7.6, -104.2], kal: 2.8 },
    { id: 'b2.sis1', t: 'sis', k: [4.2, 8.6, -108.35, 6.6, 11, -107.95], kosul: ['b2.can1'] }, { id: 'b2.can1', t: 'can', p: [-3, 10.6, -114.5], r: 6.5, nota: 1, kalici: true },
    { id: 'b2.kol1', t: 'kol', p: [-5.5, 9.4, -117], gerek: 0.8 }, { id: 'b2.kol2', t: 'kol', p: [5.5, 9.4, -117], gerek: 0.8 },
    { id: 'b2.kapi4', t: 'kapi', k: [-1.2, 8.6, -122.25, 1.2, 11, -122.05], kosul: ['b2.kol1', 'b2.kol2'], gorunum: 'tavan_kapagi' },
    cam('b2', 1, [-7.2, 0.8, -24.8]), cam('b2', 2, [3.6, 0.7, -35]), cam('b2', 3, [-6.3, 1.7, -55]), cam('b2', 4, [6.2, 5.1, -90.8]), cam('b2', 5, [5, 6.2, -97.5]), cam('b2', 6, [-6.2, 9.3, -120.6]),
  ],
  bolgeler: [
    { id: 'b2_giris', k: bolge(-3, 0, -8, 3, 3, 2), kim: 'ikisi', diyalog: 'b2_giris' },
    { id: 'b2_salon', k: bolge(-8, 0, -26, 8, 3, -9), kim: 'ikisi', diyalog: 'b2_salon', hedef: 'b2_salon', kayit: { ela: [-1, 0, -10], kerem: [1, 0, -10] } },
    { id: 'b2_curuk', k: bolge(-6, -0.5, -29, 6, 3, -26.6), kim: 'ikisi', kosul: ['b2.kapi1'], diyalog: 'b2_curuk', hedef: 'b2_curuk', kayit: { ela: [-1, 0, -27.6], kerem: [1, 0, -27.6] } },
    { id: 'b2_curukBitti', k: bolge(-6, -0.5, -46, 6, 3, -43.6), kim: 'ikisi', diyalog: 'b2_curuk_bitti', hedef: 'b2_mutfaga', kayit: { ela: [-1, 0, -45], kerem: [1, 0, -45] } },
    { id: 'b2_mutfak', k: bolge(-7, 0, -63, 7, 3, -47.5), kim: 'ikisi', diyalog: 'b2_mutfak', hedef: 'b2_mutfak', kayit: { ela: [-1, 0, -48], kerem: [1, 0, -48] }, olay: 'mutfakSu' },
    { id: 'b2_mutfakBitti', kosul: ['b2.bul2'], diyalog: 'b2_mutfak_bitti', hedef: 'b2_yukari', olay: 'suCek' },
    { id: 'b2_ust', k: bolge(-7, U, -91, 7, 7, -76.2), kim: 'ikisi', diyalog: 'b2_ust', hedef: 'b2_piyano', kayit: { ela: [4.5, U, -77.5], kerem: [5.5, U, -77.5] } },
    { id: 'b2_ayna', k: bolge(-7, U, -83, -3, 7, -78.5), kim: 'biri', diyalog: 'b2_ayna' },
    { id: 'b2_piyanoda', kosul: ['piyanoda'], hedef: 'b2_cal' },
    { id: 'b2_piyanoBitti', kosul: ['b2.piyano'], hedef: 'b2_cocuk_git' },
    { id: 'b2_cocuk', k: bolge(-7, U, -107, 7, 8, -93), kim: 'ikisi', diyalog: 'b2_cocuk', hedef: 'b2_tirman', kayit: { ela: [-1, U, -94], kerem: [1, U, -94] }, olay: 'cocukSu' },
    { id: 'b2_rafta', k: bolge(4, 7.6, -107, 7, 10, -103), kim: 'kerem', diyalog: 'b2_rafta' },
    { id: 'b2_catiArasi', k: bolge(-7, 8.6, -121.5, 7, 11, -108.6), kim: 'ikisi', diyalog: 'b2_cati', hedef: 'b2_kollar', kayit: { ela: [4.6, 8.6, -110], kerem: [5.8, 8.6, -110] }, olay: 'suDurdur' },
    { id: 'b2_son', k: bolge(-5, 8.6, -134, 5, 12, -123.5), kim: 'ikisi', kosul: ['b2.kapi4'], bitir: true },
  ],
  atlamalar: [[[-5, 4.4, -94.4], [-5, 5.5, -95]], [[-5.5, 5.5, -98], [-5.5, 6.6, -99.6]], [[-5.5, 6.6, -102.1], [-5.5, 7.6, -103.6]], [[5.4, 7.6, -106.6], [5.4, 8.6, -107.3]]],
  dekor: [
    model(M, 'rug_rectangle_A', [0, 0.01, -3], 1.57, 1), model(M, 'cabinet_small_decorated', [-2.4, 0, -6.8], 1.57, 1), model(M, 'pictureframe_medium', [-2.95, 2, -2], 1.57, 1), model(M, 'pictureframe_small_A', [-2.95, 1.9, -3.4], 1.57, 1), cizim('askilik', [2.7, 0, -1.2], -1.57, 1), cizim('terlikler', [2.4, 0, 0.8], 0, 1, { cift: 4 }),
    model(M, 'couch_pillows', [-7.2, 0, -15.7], 1.57, 1), model(M, 'rug_oval_A', [-3.4, 0.01, -15.7], 1.57, 1.2), model(M, 'table_low', [-4.4, 0, -15.7], 1.57, 0.9, { yuzer: true }), model(M, 'armchair', [6.9, 0, -15], -1.57, 1), model(M, 'lamp_standing', [-7.2, 0, -12.8], 0, 1, { isik: '#ffcf8a', titrek: true }), model(M, 'cabinet_medium_decorated', [4.2, 0, -25.2], 0, 1), model(M, 'pictureframe_large_B', [7.9, 2.2, -12.8], -1.57, 1), model(M, 'pictureframe_large_A', [-7.9, 2.3, -22.5], 1.57, 1), model(M, 'shelf_B_large_decorated', [7.9, 1.9, -17], -1.57, 1), model(M, 'table_medium', [6.9, 0, -22.5], 0, 0.95), model(M, 'chair_A_wood', [5.4, 0, -22.5], 1.57, 1), model(M, 'chair_A_wood', [6.9, 0, -20.9], 3.1, 1),
    cizim('perde', [7.9, 0.4, -10.2], -1.57, 1), cizim('perde', [-7.9, 0.4, -10.2], 1.57, 1), cizim('yosun', [-7.6, 0, -9], 0, 1.2), cizim('yosun', [7.5, 0, -24.8], 1, 1), cizim('baliklar', [0, 3.2, -17], 0, 1, { adet: 9, alan: 6 }),
    cizim('kirik_dosemeler', [0, -0.2, -36], 0, 1), cizim('yosun', [-5.6, -1.6, -34], 0, 1.8), cizim('yosun', [5.5, -1.6, -40], 0, 1.6), cizim('baliklar', [0, -1.1, -36], 0, 1, { adet: 14, alan: 4 }), model(M, 'pictureframe_small_B', [-5.95, 1.9, -31], 1.57, 1), model(M, 'pictureframe_small_C', [5.95, 1.9, -38], -1.57, 1),
    cizim('mutfak_tezgahi', [-6.3, 0, -55.1], 1.57, 1), cizim('buzdolabi', [6.4, 0, -54.5], -1.57, 1), model(M, 'table_medium_long', [0, 0, -58], 0, 0.8, { yuzer: true }), model(M, 'chair_B_wood', [1.6, 0, -58], -1.2, 1, { yuzer: true }), model(M, 'chair_B_wood', [-1.7, 0, -57.4], 1.9, 1, { yuzer: true }), model(Z, 'plate_stack', [-6.3, 1, -54], 0, 0.7), model(M, 'shelf_A_big', [6.9, 2.1, -61], -1.57, 1),
    cizim('piyano', [0, U, -86.65], 0, 1), model(M, 'chair_stool_wood', [-0.5, U, -85.2], 0, 0.9), model(M, 'chair_stool_wood', [0.5, U, -85.2], 0, 0.9), model(M, 'rug_rectangle_stripes_A', [0, U + 0.01, -84.8], 0, 1.4), model(M, 'lamp_table', [1.7, U, -87], 0, 0.9, { isik: '#ffcf8a' }), model(M, 'cactus_medium_A', [-1.8, U, -87], 0, 0.9), model(M, 'armchair_pillows', [5.8, U, -84.6], -1.57, 1), model(M, 'shelf_B_large_decorated', [6.9, 6.2, -81], -1.57, 1), model(M, 'pictureframe_large_A', [0, 7, -91.9], 0, 1), model(M, 'book_set', [-6, U + 0.25, -90.8], 0.4, 1), cizim('pencere_deniz', [-6.95, 6, -87], 1.57, 1.6), cizim('baliklar', [-5, 6.8, -78], 0, 1, { adet: 6, alan: 2 }),
    model(M, 'bed_single_A', [-5, U, -96.5], 1.57, 1), model(M, 'bed_single_B', [5, U, -97.5], 1.57, 1), cizim('gardirop', [-5.55, U, -100.85], 1.57, 1), cizim('oyuncak_tekne', [2.6, U, -94], 0.4, 1, { yuzer: true }), cizim('yildiz_tavan', [0, 11.9, -100], 0, 1), model(M, 'rug_oval_B', [0, U + 0.01, -99], 0, 1.4), model(M, 'pictureframe_small_A', [6.95, 6.4, -101], -1.57, 1), cizim('cocuk_resmi', [6.95, 6.2, -103], -1.57, 1, { konu: 'fener' }), cizim('cocuk_resmi', [-6.95, 6, -94], 1.57, 1, { konu: 'iki_cocuk' }), model(M, 'pillow_A', [-1.5, U + 0.1, -101], 0.5, 1, { yuzer: true }),
    model(Z, 'trunk_large_A', [-5.7, 8.6, -111], 0.4, 1), model(Z, 'trunk_medium_B', [-4.2, 8.6, -110], 1.2, 1), model(Z, 'box_small', [6, 8.6, -120.6], 0.3, 1), model(M, 'lamp_standing', [3, 8.6, -121], 0.2, 0.9), cizim('orumcek_agi', [-6.6, 11, -121.6], 0, 1.4), cizim('eski_bisiklet', [-2.6, 8.6, -121], 1.4, 1), cizim('baca', [3.6, 8.6, -131], 0, 1), cizim('kasaba_silueti', [0, -2, -190], 3.14, 1, { isikli: true }),
  ],
  kur(s) {
    sembolKur(s, 'b2.bul1', ['b2.s1', 'b2.s2', 'b2.s3', 'b2.s4', 'b2.s5'], 3); sembolKur(s, 'b2.bul2', ['b2.m1', 'b2.m2', 'b2.m3', 'b2.m4', 'b2.m5'], 4);
    const yol = yolUret(s, TK.sut, TK.sat); for (const t of tahtalar) s.degis(s.v.get(t.id), { curuk: !yol.has(t.sat + '_' + t.sut) });
    s.hd.suHiz = 1;
  },
  _su(s, y0, y1, sure) { s.degisOrtak({ su: { y0, y1, t0: s.t, sure } }); s.yay('su', { y0, y1, sure }); },
  olay(s, ad) {
    if (ad === 'mutfakSu') { s.hd.suAlt = 0; this._su(s, S0, 3, 210 * s.hd.suHiz); }
    else if (ad === 'suCek') this._su(s, suY(s.ortak.su, s.t), S0, 4);
    else if (ad === 'cocukSu') this._su(s, 3.6, 9.6, 190 * s.hd.suHiz);
    else if (ad === 'suDurdur') this._su(s, suY(s.ortak.su, s.t), 7.8, 6);
  },
  adim(s, dt) {
    const e = s.oy[s.kimdir('ela')], y = suY(s.ortak.su, s.t); const yukselen = s.ortak.su.y1 > s.ortak.su.y0;
    s.hd.bogul = yukselen && y - e.p[1] > 1.5 ? (s.hd.bogul || 0) + dt : 0;
    if (yukselen && y - e.p[1] > 0.9) s.bir('suUyari' + (s.bayrak('b2_cocuk') ? 2 : 1), () => s.konus('b2_su_uyari'));
    if (s.hd.bogul > 1.5) { s.hd.bogul = 0; s.hd.suHiz += 0.35; s.ortak.sayac.dusme++; s.kayitDon('su'); s.konus('b2_su_basti'); }
  },
  kayitDondu(s) { if (s.bayrak('b2_catiArasi')) return; if (s.bayrak('b2_cocuk')) this.olay(s, 'cocukSu'); else if (s.bayrak('b2_mutfak') && !s.sart('b2.bul2')) this.olay(s, 'mutfakSu'); },
};
