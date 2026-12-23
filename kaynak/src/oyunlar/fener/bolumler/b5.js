// 5. Son Fener: kule, Dalga, gerçek, son merdiven, seçim.
import { kutu, zemin, duvar, merdiven, bolge, model, cizim, cam } from './yardim.js';
import { sembolKur, yolUret } from './b2.js';
import { dalgaKur, dalgaAdim, dalgaYanki, dalgaBag, dalgaSifirla } from '../dalga.js';
import { ilerleme } from '../dunya.js';
const M = 'mobilya', Z = 'zindan', G = 'mezarlik', T = 'fener_ic', K2 = 6, K3 = 12, K4 = 18, UST = 24.6;
const TK = { x0: -4.8, z0: -1, en: 2.4, sut: 4, sat: 3 };
const tahtalar = []; for (let r = 0; r < TK.sat; r++) for (let c = 0; c < TK.sut; c++) tahtalar.push({ id: `b5.t${r}_${c}`, t: 'tahta', sat: r, sut: c, k: [TK.x0 + c * TK.en + 0.04, K2 - 0.25, TK.z0 + r * TK.en + 0.04, TK.x0 + (c + 1) * TK.en - 0.04, K2, TK.z0 + (r + 1) * TK.en - 0.04] });
const basamak = [0, 1, 2, 3, 4].map((i) => ({ id: 'b5.b' + (i + 1), t: 'kopru', k: [-1.2, 18.6 + 1.2 * i, -13.4 - 2.4 * i, 1.2, 18.8 + 1.2 * i, -11.6 - 2.4 * i], kal: 3.2, kapali: true, gorunum: 'basamak' }));
const sembolCan = (id, p, nota) => ({ id, t: 'can', p, r: 3.8, nota, sure: 1.5, sembol: 'capa', bulmaca: 'b5.bul' });

export default {
  id: 'b5', no: 5, ad: 'Son Fener', alt: 'Nöbet defterinin son sayfası',
  muzik: { tema: 'fener_final', gerilim: 0.4 },
  ortam: { hdr: 'night', gok: { ust: '#060a14', ufuk: '#1f3040', alt: '#04070c', yildiz: 0, bulut: 1 }, sis: { renk: '#16222e', yogunluk: 0.012 }, gunes: { yon: [-0.4, 0.7, -0.4], renk: '#90a8cc', guc: 0.8, golgeAlani: 26 }, dolgu: { ust: '#3a4a5c', alt: '#1c1712', guc: 0.6 }, yagmur: 0, toz: 0.3, ton: { doygunluk: 0.92, kontrast: 1.12, sicaklik: 0, kose: 0.45 } },
  ortamCati: { yagmur: 1, toz: 0, simsek: true }, ortamSakin: { gok: { ust: '#0c1730', ufuk: '#6b7fa0', alt: '#0a1220', yildiz: 1, bulut: 0.1 }, yagmur: 0, dolgu: { ust: '#52688a', alt: '#1c1a1c', guc: 0.7 } },
  deniz: { y: -4, renk: '#132c38', derinRenk: '#04090e', dalga: 1.4, kopuk: 0.9 },
  dusmeY: -3, dusme: [bolge(-10, 3.9, -1, 10, 4.9, 6.2), bolge(-9, 8, -24, 9, 16.5, -11.6), bolge(-40, 6, -60, 40, 16, -24)],
  baslangic: { ela: [-1, 0, 8], kerem: [1, 0, 8], yaw: 0 },
  ilkHedef: 'b5_kat1',
  katlar: [{ ad: 'Çark Dairesi', y: 0 }, { ad: 'Sınıf', y: K2 }, { ad: 'Nöbet Odası', y: K3 }, { ad: 'Balkon', y: K4 }, { ad: 'Lamba Odası', y: UST }],
  kutular: [
    zemin(-10, -10, 10, 10, 0, 'tas_ic'),
    // dış kabuk ve iç bölmeler
    kutu(-10.3, 0, -10.3, -10, K3, 10.3, T, { tur: 'duvar' }), kutu(-10, 0, -10.3, 10, K4 - 0.4, -10, T, { tur: 'duvar' }), kutu(-10, 0, 10, 10, K4 - 0.4, 10.3, T, { tur: 'duvar' }),
    ...duvar(10, -10, 10.3, 10, 0, K2, T), ...duvar(10, -10, 10.3, 10, K2, K3, T, [[-9.8, -7.6, K2 + 3]]), ...duvar(10, -10, 10.3, 10, K3, K4 - 0.4, T, [[7.6, 9.8, K3 + 3]]), ...duvar(-10.3, -10, -10, 10, K3, K4 - 0.4, T, [[7.6, 9.8, K3 + 3]]),
    kutu(13.5, 0, -10.3, 13.8, K4, 10.3, T, { tur: 'duvar' }), kutu(10.3, 0, -10.3, 13.5, K4, -10, T, { tur: 'duvar' }), kutu(10.3, 0, 10, 13.5, K4, 10.3, T, { tur: 'duvar' }), kutu(-13.8, K3 - 1, -10.3, -13.5, 22, 10.3, T, { tur: 'duvar' }), kutu(-13.5, K3 - 1, -10.3, -10.3, 22, -10, T, { tur: 'duvar' }), kutu(-13.5, K3 - 1, 10, -10.3, 22, 10.3, T, { tur: 'duvar' }),
    // kat 2 (ortası çürük tahta) — asansör boşluğu x±1.7, z -6.7..-3.3
    zemin(-10, -10, 10, -6.7, K2, 'parke'), zemin(-10, -6.7, -1.7, -3.3, K2, 'parke'), zemin(1.7, -6.7, 10, -3.3, K2, 'parke'), zemin(-10, -3.3, 10, -1, K2, 'parke'), zemin(-10, 6.2, 10, 10, K2, 'parke'),
    kutu(-3.4, K2, 7.9, 3.4, K2 + 2.8, 8.15, 'kara_tahta', { tur: 'esya' }),
    zemin(10.3, -10, 13.5, -7.5, K2, 'tas_ic'), ...merdiven(-7.5, 10.3, 13.5, K2, K3, 15, 'z', 1, 'tas_ic'), zemin(10, 7.5, 13.5, 10, K3, 'tas_ic'), zemin(10, -9.8, 10.3, -7.6, K2, 'tas_ic'),
    zemin(-10, -10, 10, 10, K3, 'parke'), zemin(-13.5, 7.5, -10, 10, K3, 'tas_ic'), ...merdiven(7.5, -13.5, -10.3, K3, K4, 15, 'z', -1, 'tas_ic'), zemin(-13.5, -10, -10.3, -7.5, K4, 'tas_ic'),
    zemin(-10.3, -11, 11, 11, K4, 'metal'),
    ...duvar(-10.6, -11, -10.3, 11, K4, 22, 'korkuluk', [[-9.8, -7.6, 22]], { saydam: true }), kutu(11, K4, -11, 11.3, 22, 11, 'korkuluk', { tur: 'korkuluk', saydam: true }), kutu(-10.6, K4, 11, 11.3, 22, 11.3, 'korkuluk', { tur: 'korkuluk', saydam: true }), kutu(-10.6, K4, -11.3, -1.5, 22, -11, 'korkuluk', { tur: 'korkuluk', saydam: true }), kutu(1.5, K4, -11.3, 11.3, 22, -11, 'korkuluk', { tur: 'korkuluk', saydam: true }),
    zemin(-1.5, -11.4, 1.5, -11, K4, 'metal'),
    zemin(-5, -34, 5, -23.6, UST, 'metal'), kutu(-5.3, UST, -34, -5, UST + 4, -23.6, 'cam_duvar', { tur: 'duvar', saydam: true }), kutu(5, UST, -34, 5.3, UST + 4, -23.6, 'cam_duvar', { tur: 'duvar', saydam: true }), kutu(-5, UST, -34.3, 5, UST + 4, -34, 'cam_duvar', { tur: 'duvar', saydam: true }), kutu(-1.2, UST, -31.2, 1.2, UST + 1, -28.8, 'lamba_ayak', { tur: 'ayak', gorunmez: true }),
    kutu(-9.8, K3, -9.9, -7.4, K3 + 1.9, -9, 'dolap', { gorunmez: true }), kutu(2.6, K3, -9.8, 5.4, K3 + 1, -8.4, 'masa', { gorunmez: true }),
  ],
  varliklar: [
    { id: 'b5.levha1', t: 'levha', p: [-6, 0, 2] }, { id: 'b5.kr1', t: 'kristal', p: [-6, 3.4, -8.8], gerek: 1.3, dusus: 0.35, gorunum: 'cark_lambasi' },
    { id: 'b5.asansor', t: 'hareketli', k: [-1.6, -0.3, -6.6, 1.6, 0.06, -3.4], yol: [0, 5.94, 0], sure: 4.5, kosul: ['b5.levha1', 'b5.kr1'], gorunum: 'asansor' },
    { id: 'b5.can1', t: 'can', p: [-8.6, 7.8, -9], r: 4, nota: 0, kalici: true },
    { id: 'b5.bul', t: 'bulmaca', cozum: [] }, { id: 'b5.yazi1', t: 'yazi', p: [0, K2 + 1.6, 8.25], yon: [0, 0, 1], bulmaca: 'b5.bul', bas: 0, son: 4, kim: 'ela' },
    sembolCan('b5.s1', [-8.6, 7.6, -2.2], 0), sembolCan('b5.s2', [8.6, 7.6, -2.2], 1), sembolCan('b5.s3', [8.6, 7.6, -8.8], 2), sembolCan('b5.s4', [0, 7.8, -9.3], 3), sembolCan('b5.s5', [0.4, 8.2, -1.6], 4),
    ...tahtalar,
    { id: 'b5.kapi1', t: 'kapi', k: [10.05, K2, -9.8, 10.25, K2 + 3, -7.6], kosul: ['b5.bul'], gorunum: 'demir' },
    { id: 'b5.e3a', t: 'engel', k: [9.9, K3, 7.6, 10.2, K3 + 3, 9.8], gorunum: 'golge_perdesi' },
    { id: 'b5.f1', t: 'kristal', p: [-5.5, K3 + 2.6, 0], gerek: 1.5, dusus: 0.05, alan: 4.5, gorunum: 'pazar_feneri' }, { id: 'b5.f2', t: 'kristal', p: [5.5, K3 + 2.6, 0], gerek: 1.5, dusus: 0.05, alan: 4.5, gorunum: 'pazar_feneri' },
    { id: 'b5.telsiz', t: 'telsiz', p: [4.6, K3 + 1.2, -9], genis: 0.4, ela: 'b5_telsiz_ela', kerem: 'b5_telsiz_kerem', caliyor: false, bayrak: 'riza_son', hedef: 'b5_cati' },
    { id: 'b5.h9', t: 'hatira', no: 'h9', p: [2.9, K3 + 1.2, -8.8], model: 'nobet_defteri' }, { id: 'b5.h10', t: 'hatira', no: 'h10', p: [-8.6, K3 + 1.4, -8.8], model: 'yagmurluk' },
    { id: 'b5.kapi2', t: 'kapi', k: [-10.25, K3, 7.6, -10.05, K3 + 3, 9.8], kosul: ['riza_son'], gorunum: 'demir' },
    { id: 'b5.e4', t: 'engel', k: [-10.6, K4, -9.8, -10.3, 22, -7.6], gorunum: 'su_perdesi' }, { id: 'b5.e5', t: 'engel', k: [-1.5, K4, -11.3, 1.5, 22, -11], gorunum: 'korkuluk', aktif: true },
    ...[[-7.5, -5.5], [7.5, -5.5], [-7.5, 6.5], [7.5, 6.5]].map(([x, z], i) => ({ id: 'b5.l' + (i + 1), t: 'kristal', p: [x, K4 + 2.4, z], gerek: 1.8, dusus: 0.1, kalici: true, kapali: true, gorunum: 'balkon_feneri' })),
    { id: 'b5.bank', t: 'oturak', p: [0, K4, 8], genis: 1, kapali: true, bayrak: 'yanyana', diyalog: 'b5_gercek', yerler: [{ p: [-0.6, K4, 8], yaw: 0 }, { p: [0.6, K4, 8], yaw: 0 }] },
    { id: 'b5.sis', t: 'sis', k: [-1.5, K4, -11.35, 1.5, 22, -11.05], ters: true },
    ...basamak,
    { id: 'b5.lamba', t: 'buyukLamba', p: [0, UST + 2.2, -30], yanik: false },
    cam('b5', 1, [9, 0.7, 9]), cam('b5', 2, [-9, 6.7, 9]), cam('b5', 3, [12, 9.8, 0.2]), cam('b5', 4, [9, K3 + 0.7, -9]), cam('b5', 5, [-12, K4 + 0.7, -9]), cam('b5', 6, [9.6, K4 + 0.7, 9.8]),
  ],
  arenalar: [
    { id: 'nobet', k: bolge(-10, K3, -9, 8.8, K3 + 4, 9.5), kapilar: ['b5.e3a'], diyalog: 'b5_nobet', hedef: 'b5_dovus',
      dalgalar: [[['golge', [-6, K3, -7]], ['golge', [6, K3, -6]], ['hirsiz', [0, K3, -7]]], [['iri', [0, K3, -6]], ['fisilti', [-8, K3, -7]], ['fisilti', [8, K3, -7]]]],
      kayit: { ela: [-1, K3, 6], kerem: [1, K3, 6] }, sonraDiyalog: 'b5_nobet_bitti', sonraHedef: 'b5_telsiz' },
  ],
  bolgeler: [
    { id: 'b5_giris', k: bolge(-10, 0, -10, 10, 4, 10), kim: 'ikisi', diyalog: 'b5_giris' },
    { id: 'b5_keremYukari', k: bolge(-10, K2, -10, 10, 9, -1), kim: 'kerem', diyalog: 'b5_yukarida', hedef: 'b5_can' },
    { id: 'b5_asansor', kosul: ['b5.can1'], olay: 'asansor', hedef: 'b5_bin' },
    { id: 'b5_kat2', k: bolge(-10, K2, -10, 10, 9, -1), kim: 'ikisi', diyalog: 'b5_kat2', hedef: 'b5_kat2', kayit: { ela: [-4, K2, -8], kerem: [4, K2, -8] } },
    { id: 'b5_cozuldu', kosul: ['b5.bul'], olay: 'saglamla', diyalog: 'b5_cozuldu', hedef: 'b5_merdiven' },
    { id: 'b5_kat3', k: bolge(10, K3, 7.4, 13.5, K3 + 3, 10), kim: 'ikisi', kayit: { ela: [12.6, K3, 8.8], kerem: [11.4, K3, 8.8] }, olay: 'bagAc' },
    { id: 'b5_telsizCal', kosul: ['arena_nobet'], olay: 'telsizCal' },
    { id: 'b5_balkon', k: bolge(-9.4, K4, -11, 11, 22, 11), kim: 'ikisi', diyalog: 'b5_balkon', hedef: 'b5_dalga', kayit: { ela: [-1.5, K4, 7], kerem: [1.5, K4, 7] }, olay: 'dalga' },
    { id: 'b5_dagildi', kosul: ['dalgaBitti'], olay: 'dagildi' },
    { id: 'b5_yanyana', kosul: ['yanyana'], hedef: 'b5_dinle' },
    { id: 'b5_sisDurdu', k: bolge(-2, K4, -11, 2, 21, -9.6), kim: 'kerem', kosul: ['gercekBitti'], olay: 'durdu' },
    { id: 'b5_tirman1', k: bolge(-1.4, 19.8, -16.6, 1.4, 23, -13.8), kim: 'ela', kosul: ['devredildi'], diyalog: 'b5_tirman_1' },
    { id: 'b5_tirman2', k: bolge(-1.4, 22, -21.4, 1.4, 25, -18.6), kim: 'ela', kosul: ['devredildi'], diyalog: 'b5_tirman_2' },
    { id: 'b5_tepe', k: bolge(-5, UST, -34, 5, 29, -25), kim: 'ela', kosul: ['devredildi'], olay: 'tepe' },
  ],
  atlamalar: [[[0, 18, -11.3], [0, 18.8, -11.6]], ...[0, 1, 2, 3].map((i) => [[0, 18.8 + 1.2 * i, -13.4 - 2.4 * i], [0, 20 + 1.2 * i, -14 - 2.4 * i]]), [[0, 23.6, -23], [0, 24.6, -23.6]]],
  dekor: [
    cizim('dev_carklar', [-8.6, 2.4, 6], 1.57, 1), cizim('dev_carklar', [8.8, 2.6, -3], -1.57, 1.2), cizim('asansor_zinciri', [0, 0, -5], 0, 1, { boy: 12 }), cizim('yag_varili', [8.6, 0, 6]), model(Z, 'crates_stacked', [8, 0, 2.6], 0.3, 0.9), model(Z, 'barrel_large', [-8.6, 0, -4], 0, 0.8), model(Z, 'barrel_small_stack', [-8.4, 0, 9], 0, 0.9), model(Z, 'torch_mounted', [-4, 3, 9.95], 3.14, 1, { isik: '#ffb066' }), model(Z, 'torch_mounted', [4, 3, 9.95], 3.14, 1, { isik: '#ffb066' }), model(Z, 'rubble_half', [6, 0, -9.4], 0, 0.5), model(Z, 'keyring_hanging', [-9.9, 2.2, 0], 1.57, 0.9),
    cizim('okul_sirasi', [-7, K2, 8.6], 3.14, 1), cizim('okul_sirasi', [6.4, K2, 8.6], 3.14, 1), cizim('harita', [-9.95, 8.2, -5], 1.57, 1.3, { konu: 'karadeniz' }), model(M, 'shelf_B_large_decorated', [-5, 8, -9.95], 0, 1), model(M, 'cabinet_medium_decorated', [6, K2, -9.4], 0, 1), model(M, 'book_set', [7, K2 + 1.2, -9.4], 0.2, 1), cizim('flama', [9.95, 9, 2], -1.57, 1), cizim('kirik_dosemeler', [0, 5.8, 2.6], 0, 1), model(M, 'lamp_table', [5.2, K2 + 1, -9.4], 0, 0.8, { isik: '#ffcf8a' }),
    model(M, 'bed_single_A', [8.6, K3, -5.4], 0, 1), model(M, 'table_medium_long', [4, K3, -9.1], 0, 0.9), model(M, 'chair_A_wood', [4, K3, -7.8], 0, 1), cizim('nobet_cizelgesi', [0, K3 + 2.2, -9.95], 0, 1.2, { satirlar: ['Pzt: Rıza', 'Sal: Kerem', 'Çar: Ela'] }), model(M, 'cabinet_medium', [-8.6, K3, -9.4], 0, 0.95), model(M, 'rug_rectangle_B', [0, K3 + 0.01, 0], 0, 1.8), cizim('soba', [-9, K3, 3], 1.57, 1, { yanik: false }), cizim('caydanlik', [-9, K3 + 1.1, 3]), model(M, 'pictureframe_large_B', [9.95, K3 + 2.2, 0], -1.57, 1), cizim('pencere_deniz', [0, K3 + 2.4, 9.95], 3.14, 1.4), cizim('duvar_saati', [-3.4, K3 + 2.8, -9.95], 0, 1, { saat: '03:17' }),
    cizim('balkon_direkleri', [0, K4, 0], 0, 1), cizim('sis_dudugu', [9.4, K4, -9.4], 0.8, 1), model(G, 'bench', [0, K4, 8.5], 3.14, 1.1), cizim('ip_babasi', [-9.4, K4, 9.6]), cizim('merdiven_iskeleti', [0, K4, -17], 0, 1, { kirik: true }), cizim('lamba_odasi', [0, UST, -29], 0, 1), cizim('nobet_defteri_kursusu', [3.6, UST, -26], 0, 1), cizim('kasaba_silueti', [0, -4, 120], 0, 1.4, { isikli: true }), cizim('yikim_iskelesi', [22, -4, 10], 0, 1.6),
  ],
  kur(s) {
    sembolKur(s, 'b5.bul', ['b5.s1', 'b5.s2', 'b5.s3', 'b5.s4', 'b5.s5'], 4);
    const yol = yolUret(s, TK.sut, TK.sat); for (const t of tahtalar) s.degis(s.v.get(t.id), { curuk: !yol.has(t.sat + '_' + t.sut) });
  },
  olay(s, ad) {
    const v = (id) => s.v.get(id);
    if (ad === 'asansor') { const a = v('b5.asansor'); const ust = ilerleme(a, s.t) > 0.5; s.degis(a, { tekrar: true, faz: +(ust ? a.sure - s.t : -s.t).toFixed(3) }); }
    if (ad === 'saglamla') { for (const t of tahtalar) s.degis(v(t.id), { curuk: false, kirik: false }); s.yay('dosemeSaglam', {}); }
    if (ad === 'bagAc') { s.degisOrtak({ bagAc: true }); }
    if (ad === 'telsizCal') { s.degis(v('b5.telsiz'), { caliyor: true }); s.yay('telsizCaliyor', { id: 'b5.telsiz' }); }
    if (ad === 'dalga') { s.engel(['b5.e4'], true); dalgaKur(s); s.yay('dalgaGeldi', {}); }
    if (ad === 'dagildi') { s.degisOrtak({ bagAc: false, bag: 0, dusuk: [false, false], can: [3, 3] }); s.engel(['b5.e4'], false); s.degis(v('b5.bank'), { kapali: false }); s.konus('b5_dagildi'); s.hedef('b5_otur'); s.hd.gercek = 1; }
    if (ad === 'durdu') { s.konus('b5_gecemiyor'); s.hedef('b5_ver'); s.degisOrtak({ verilebilir: true }); }
    if (ad === 'tepe') { s.konus('b5_tepe'); s.hd.tepe = 1; s.hedef('b5_tepede'); }
  },
  fenerVerildi(s) {
    if (s.bayrak('devredildi')) return; s.degisOrtak({ fener: s.kimdir('kerem'), sonsuz: true, verilebilir: false }); s.bayrakKoy('devredildi'); for (const b of basamak) s.degis(s.v.get(b.id), { kapali: false });
    s.yay('fenerDevredildi', { kim: s.kimdir('kerem') }); s.konus('b5_devir'); s.hedef('b5_tirman');
  },
  sonYanki(s) { if (s.hd.sonT) return; s.hd.sonT = s.t; s.hedef('b5_cevap'); },
  yanki(s, q) { dalgaYanki(s, q); },
  bag(s) { return dalgaBag(s); },
  kayitDondu(s) { if (s.v.has('b5.dalga')) dalgaSifirla(s); },
  adim(s, dt) {
    if (s.ortak.bag >= 100 && !s.v.has('b5.dalga')) s.bir('bagIlk', () => s.konus('bag_doldu'));
    if (s.v.has('b5.dalga')) dalgaAdim(s, dt);
    if (s.hd.gercek === 1 && s.bayrak('yanyana')) { if (s.ortak.diyalog?.id === 'b5_gercek') s.hd.gercek = 2; }
    if (s.hd.gercek === 2 && s.sozBitti()) { s.hd.gercek = 3; s.bayrakKoy('gercekBitti'); s.degisOrtak({ otur: [null, null] }); s.degis(s.v.get('b5.bank'), { kapali: true }); s.engel(['b5.e5'], false); s.hedef('b5_tepeye'); }
    if (s.hd.tepe === 1 && s.sozBitti()) { s.hd.tepe = 2; s.degisOrtak({ sonSes: true }); s.hedef('b5_seslen'); }
    if (s.hd.sonT && s.t > s.hd.sonT + 5) s.bir('sessiz', () => s.konus('b5_sessiz'));
    if (s.hd.bir.has('sessiz') && s.sozBitti() && s.t > s.hd.sonT + 7) s.bir('secimAcildi', () => { s.bolumBitir(); s.secimAc(); });
  },
};
