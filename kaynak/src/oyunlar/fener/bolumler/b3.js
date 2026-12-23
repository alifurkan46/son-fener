// 3. Gölge Pazarı: Kerem kabuğu kırar, Ela yakar; Bağ dolunca birlikte ışık patlaması.
import { kutu, zemin, duvar, bolge, model, cizim, cam } from './yardim.js';
import { golgeEkle, golgeler } from '../golge.js';
const M = 'mobilya', Z = 'zindan', G = 'mezarlik', S = 'sehir';
const bina = (x0, z0, x1, z1, h, ek) => kutu(x0, -0.5, z0, x1, h, z1, 'bina', { tur: 'bina', ...ek });
const tezgah = (x, z, don, renk, mal) => cizim('pazar_tezgahi', [x, 0, z], don, 1, { renk, mal });
const engelK = (id, x, z, y = 0) => ({ id, t: 'engel', k: [-x, y, z - 0.2, x, y + 5, z + 0.2], gorunum: 'golge_perdesi' });

export default {
  id: 'b3', no: 3, ad: 'Gölge Pazarı', alt: 'Tezgâhlar açık, satıcılar yok',
  muzik: { tema: 'fener_firtina', gerilim: 0.4 },
  ortam: { hdr: 'night', gok: { ust: '#120f22', ufuk: '#4a2f45', alt: '#0c0a14', yildiz: 0.1, bulut: 0.9 }, sis: { renk: '#2c2136', yogunluk: 0.02 }, gunes: { yon: [0.4, 0.7, -0.3], renk: '#8f86c4', guc: 0.7, golgeAlani: 34 }, dolgu: { ust: '#4a3b62', alt: '#201816', guc: 0.65 }, yagmur: 0.45, toz: 0.15, ton: { doygunluk: 1.05, kontrast: 1.12, sicaklik: 0.08, kose: 0.4 } },
  islak: true, dusmeY: -1.4, dusmeCan: true,
  deniz: { y: -1, renk: '#1a1a30', derinRenk: '#07060f', dalga: 0.15, kopuk: 0.2 },
  baslangic: { ela: [-1, 0, 0], kerem: [1, 0, 0], yaw: 0 },
  ilkHedef: 'b3_telsiz',
  kutular: [
    zemin(-8, -14, 8, 3, 0, 'arnavut'), zemin(-10, -40, 10, -14, 0, 'arnavut'), zemin(-6, -44, 6, -40, 0, 'arnavut'), zemin(-6, -58, 6, -52, 0, 'arnavut'), zemin(-12, -88, 12, -58, 0, 'arnavut'), zemin(-9, -104.3, 9, -88, 0, 'arnavut'), zemin(-14, -140, 14, -104.3, 0, 'arnavut'), zemin(-6, -157, 6, -140, 0.0, 'iskele'),
    bina(-9, 3, 9, 4, 7), bina(-14, -14, -8, 4, 7), bina(8, -14, 14, 4, 8), bina(-15, -40, -10, -14, 8), bina(10, -40, 15, -14, 7),
    bina(-12, -44, -6, -40, 6), bina(6, -44, 12, -40, 7), bina(-12, -58, -6, -52, 7), bina(6, -58, 12, -52, 6), bina(-17, -88, -12, -58, 8), bina(12, -88, 17, -58, 9), bina(-15, -104, -9, -88, 6), bina(9, -104, 15, -88, 7),
    ...duvar(-14, -104.6, 14, -104.2, 0, 5, 'tas_duvar', [[-2, 2, 3.6]]), bina(-19, -140, -14, -104.6, 9), bina(14, -140, 19, -104.6, 8), bina(-14, -141, -6, -140, 6), bina(6, -141, 14, -140, 6),
    // tezgâh gövdeleri (kenarlarda; ortası dövüş için boş)
    ...[[-8.7, -20], [-8.7, -28], [8.7, -24], [8.7, -33], [-10.7, -63], [-10.7, -75], [10.7, -70], [10.7, -82], [-12.6, -112], [12.6, -116], [-12.6, -130], [12.6, -133]].map(([x, z]) => kutu(x - 0.9, 0, z - 1.4, x + 0.9, 1.1, z + 1.4, 'tezgah', { tur: 'esya', gorunmez: true })),
    kutu(-0.6, 0, -96.6, 0.6, 5, -95.4, 'esya', { tur: 'esya', gorunmez: true }), // çınar gövdesi
    ...[-1, 1].map((s) => kutu(s * 4.7, 0, -140, s * 5.95, 6, -138.5, 'esya', { tur: 'esya', gorunmez: true })), // saatli geçidin ayakları
    kutu(7.4, 0, -137.7, 10.8, 0.7, -135.5, 'esya', { tur: 'esya', gorunmez: true }), // tellal kürsüsü
    kutu(-7, 0, -11.4, -5.6, 2.4, -9.8, 'buf', { tur: 'esya', gorunmez: true }),
    kutu(6.4, 0, -101.6, 8.2, 1.1, -99.4, 'ocak', { tur: 'esya', gorunmez: true }),
  ],
  varliklar: [
    { id: 'b3.telsiz1', t: 'telsiz', p: [-5.3, 1.3, -10.6], ela: 'b3_telsiz_ela', kerem: 'b3_telsiz_kerem', caliyor: true, bayrak: 'b3_telsiz1', hedef: 'b3_pazara', genis: 0.4 },
    engelK('b3.e1a', 10, -14.8), engelK('b3.e1b', 10, -39.8),
    { id: 'b3.k1', t: 'kopru', k: [-1.5, -0.2, -52, 1.5, 0, -44] },
    { id: 'b3.sis1', t: 'sis', k: [-6, -0.5, -54, 6, 7, -53.6], kosul: ['b3.can1'] }, { id: 'b3.can1', t: 'can', p: [0, 4, -62], r: 6.6, nota: 2, kalici: true },
    engelK('b3.e2a', 12, -58.8), engelK('b3.e2b', 12, -87.8),
    { id: 'b3.l1', t: 'kristal', p: [-6.5, 2.7, -68], gerek: 1.5, dusus: 0.05, alan: 5, gorunum: 'pazar_feneri' }, { id: 'b3.l2', t: 'kristal', p: [6.5, 2.7, -68], gerek: 1.5, dusus: 0.05, alan: 5, gorunum: 'pazar_feneri' }, { id: 'b3.l3', t: 'kristal', p: [0, 2.7, -80], gerek: 1.5, dusus: 0.05, alan: 5, gorunum: 'pazar_feneri' },
    { id: 'b3.bank', t: 'oturak', p: [-4.5, 0, -96], genis: 0.8, bayrak: 'cay', diyalog: 'b3_cay', yerler: [{ p: [-4.5, 0, -96.5], yaw: -1.57 }, { p: [-4.5, 0, -95.5], yaw: -1.57 }] },
    { id: 'b3.telsiz2', t: 'telsiz', p: [5.2, 1.3, -100.6], ela: 'b3_telsiz2_ela', kerem: 'b3_telsiz_kerem', caliyor: false, bayrak: 'b3_telsiz2', genis: 0.3 },
    { id: 'b3.kapi1', t: 'kapi', k: [-2, 0, -104.5, 2, 3.6, -104.3], kosul: ['cay'], gorunum: 'demir' },
    engelK('b3.e3a', 14, -105.6), engelK('b3.e3b', 14, -139.8),
    { id: 'b3.l4', t: 'kristal', p: [-8.5, 2.7, -123], gerek: 1.5, dusus: 0.05, alan: 5, gorunum: 'pazar_feneri' }, { id: 'b3.l5', t: 'kristal', p: [8.5, 2.7, -123], gerek: 1.5, dusus: 0.05, alan: 5, gorunum: 'pazar_feneri' },
    { id: 'b3.h5', t: 'hatira', no: 'h5', p: [8.8, 1.7, -92], model: 'ilan' }, { id: 'b3.h6', t: 'hatira', no: 'h6', p: [-8.2, 0.9, -102.6], model: 'belge' },
    cam('b3', 1, [6.8, 0.7, 1.6]), cam('b3', 2, [-9.2, 0.7, -37.8]), cam('b3', 3, [5.2, 0.7, -42]), cam('b3', 4, [-11.2, 0.7, -86]), cam('b3', 5, [8.2, 0.7, -89.2]), cam('b3', 6, [5, 0.7, -147]),
  ],
  arenalar: [
    { id: 'pazar1', k: bolge(-10, -0.5, -37.5, 10, 4, -17), kapilar: ['b3.e1a', 'b3.e1b'], diyalog: 'b3_ilk_golge', hedef: 'b3_dovus',
      dalgalar: [[['golge', [0, 0, -34]]], [['golge', [-5, 0, -36]], ['golge', [5, 0, -36]]], [['golge', [-6, 0, -20]], ['golge', [6, 0, -20]], ['golge', [0, 0, -37]]]],
      kayit: { ela: [-1, 0, -38], kerem: [1, 0, -38] }, sonraDiyalog: 'b3_pazar1_bitti', sonraHedef: 'b3_kanal' },
    { id: 'pazar2', k: bolge(-12, -0.5, -85, 12, 4, -61), kapilar: ['b3.e2a', 'b3.e2b'], diyalog: 'b3_pazar2', hedef: 'b3_dovus2',
      dalgalar: [[['golge', [-6, 0, -82]], ['golge', [6, 0, -82]], ['fisilti', [0, 0, -85]]], [['hirsiz', [-9, 0, -84]], ['hirsiz', [9, 0, -84]], ['golge', [0, 0, -84]]], [['iri', [0, 0, -83]], ['fisilti', [-8, 0, -84]], ['golge', [8, 0, -84]]]],
      kayit: { ela: [-1, 0, -86], kerem: [1, 0, -86] }, sonraDiyalog: 'b3_pazar2_bitti', sonraHedef: 'b3_cay' },
    { id: 'tellal', k: bolge(-14, -0.5, -137, 14, 4, -108), kapilar: ['b3.e3a', 'b3.e3b'], diyalog: 'b3_tellal', hedef: 'b3_tellal', gecikme: 1.5,
      dalgalar: [[['tellal', [0, 0, -130]]]], kayit: { ela: [-1, 0, -137], kerem: [1, 0, -137] }, sonraDiyalog: 'b3_tellal_bitti', sonraHedef: 'b3_iskele' },
  ],
  bolgeler: [
    { id: 'b3_giris', k: bolge(-8, -0.5, -14, 8, 3, 3), kim: 'ikisi', diyalog: 'b3_giris' },
    { id: 'b3_kanal', k: bolge(-6, -0.5, -44, 6, 3, -40.5), kim: 'ikisi', diyalog: 'b3_kanal', kayit: { ela: [-1, 0, -41], kerem: [1, 0, -41] }, kosul: ['arena_pazar1'] },
    { id: 'b3_kanalGecti', k: bolge(-6, -0.5, -58, 6, 3, -52), kim: 'kerem', diyalog: 'b3_kanal_gecti' },
    { id: 'b3_bag', kosul: ['arena_pazar1'], olay: 'bagAc' },
    { id: 'b3_bahce', k: bolge(-9, -0.5, -103.5, 9, 3, -89.5), kim: 'ikisi', diyalog: 'b3_bahce', kayit: { ela: [-1, 0, -90], kerem: [1, 0, -90] }, kosul: ['arena_pazar2'], olay: 'telsizCal' },
    { id: 'b3_caySonra', kosul: ['cay'], hedef: 'b3_meydan' },
    { id: 'b3_meydan', k: bolge(-5, -0.5, -107.5, 5, 3, -104.9), kim: 'ikisi', kayit: { ela: [-1, 0, -102.5], kerem: [1, 0, -102.5] } },
    { id: 'b3_son', k: bolge(-6, -0.5, -157, 6, 4, -149), kim: 'ikisi', kosul: ['arena_tellal'], bitir: true },
  ],
  atlamalar: [],
  dekor: [
    cizim('bufe', [-6.3, 0, -10.6], 1.57, 1, { yazi: 'GAZETE • SAKIZ • DENİZ SUYU' }), tezgah(-8.7, -20, 1.57, '#8c3b3b', 'balik'), tezgah(-8.7, -28, 1.57, '#3b6f8c', 'narenciye'), tezgah(8.7, -24, -1.57, '#6b4f8a', 'baharat'), tezgah(8.7, -33, -1.57, '#8a6b2f', 'kasik'), tezgah(-10.7, -63, 1.57, '#2f7a63', 'findik'), tezgah(-10.7, -75, 1.57, '#8c3b3b', 'corap'), tezgah(10.7, -70, -1.57, '#3b6f8c', 'balik'), tezgah(10.7, -82, -1.57, '#8a6b2f', 'saat'), tezgah(-12.6, -112, 1.57, '#6b4f8a', 'mektup'), tezgah(12.6, -116, -1.57, '#2f7a63', 'semsiye'), tezgah(-12.6, -130, 1.57, '#3b6f8c', 'ayna'), tezgah(12.6, -133, -1.57, '#8c3b3b', 'can_yelegi'),
    ...[-18, -26, -34, -62, -70, -78, -86, -110, -122, -134].map((z, i) => cizim('fener_dizisi', [0, 5.4, z], 0, 1, { en: Math.abs(z) > 104 ? 27 : Math.abs(z) > 57 ? 23 : 19, renk: i % 2 ? '#ffb45a' : '#ff8a5a' })),
    cizim('bayrak_dizisi', [0, 6, -7], 0, 1, { en: 15 }), cizim('sokak_lambasi', [7.2, 0, -12.6], Math.PI, 1, { yanik: true }), cizim('sokak_lambasi', [-5.4, 0, -43], 0, 1, { yanik: false }), cizim('sokak_lambasi', [5.4, 0, -56.5], Math.PI, 1, { yanik: true, titrek: true }),
    model(Z, 'crates_stacked', [6.6, 0, -4], 0.3, 1), model(Z, 'barrel_large', [-7, 0, -4], 0, 0.8), model(Z, 'barrel_small_stack', [-6.6, 0, -1], 1.5, 0.9), model(Z, 'box_stacked', [8.6, 0, -16.6], 0.2, 0.7), model(Z, 'keg_decorated', [-8.6, 0, -16.4], 1.57, 0.7), model(Z, 'crates_stacked', [-10.6, 0, -59.8], 1, 0.8), model(Z, 'barrel_large', [10.8, 0, -61], 0, 0.9), model(Z, 'box_large', [10.9, 0, -77], 0.4, 0.8), model(Z, 'crates_stacked', [-12.6, 0, -107.4], 0.3, 1), model(Z, 'barrel_small_stack', [12.8, 0, -124], 1.6, 1),
    cizim('cay_bahcesi_cinar', [0, 0, -96], 0, 1), cizim('cay_ocagi', [7.3, 0, -100.5], -1.57, 1), model(G, 'bench', [-5, 0, -96], 1.57, 1), model(M, 'table_low', [-3.2, 0, -96], 1.57, 0.6), cizim('cay_bardagi', [-3.2, 0.32, -96.4], 0, 1, { duman: true }), cizim('cay_bardagi', [-3.2, 0.32, -95.6], 0, 1, { duman: false }), model(Z, 'table_small', [3.6, 0, -92], 0, 0.8), model(Z, 'stool', [4.5, 0, -92], 0, 0.9), model(Z, 'stool', [2.7, 0, -92.2], 0, 0.9), model(Z, 'table_small', [4, 0, -96.6], 0.4, 0.8), model(Z, 'stool', [4.8, 0, -97], 0, 0.9), model(G, 'post_lantern', [-7.6, 0, -90], 0, 0.9), model(G, 'post_lantern', [7.6, 0, -95], 3.14, 0.9), cizim('ilan_panosu', [8.85, 1.7, -92], -1.57, 1), cizim('kedi', [2.2, 0.5, -90.6], 1, 1),
    cizim('meydan_saati', [0, 0, -139.2], 0, 1, { saat: '03:17' }), model(S, 'bench', [-12, 0, -121], 1.57, 5), model(S, 'bench', [12, 0, -128], -1.57, 5), cizim('tellal_kursusu', [9.1, 0, -136.6], 0, 1),
    cizim('kayik_bagli', [0, -0.9, -159], 0, 1), model(G, 'post_lantern', [-5, 0, -142], 0, 0.9), model(G, 'post_lantern', [5, 0, -150], 3.14, 0.9), cizim('ip_babasi', [-5, 0, -154]), cizim('ip_babasi', [5, 0, -154]), cizim('deniz_feneri', [0, 0, -330], 0, 1.2, { yanik: false }), cizim('balik_agi', [-5.4, 0, -148], 1.57), cizim('can_simidi', [5.9, 1, -141.4], 0),
  ],
  olay(s, ad) { if (ad === 'bagAc') s.degisOrtak({ bagAc: true, bag: 0 }); if (ad === 'telsizCal') { s.degis(s.v.get('b3.telsiz2'), { caliyor: true }); s.yay('telsizCaliyor', { id: 'b3.telsiz2' }); } },
  adim(s) {
    if (s.ortak.bag >= 100) s.bir('bagIlk', () => s.konus('bag_doldu'));
    const t = golgeler(s).find((v) => v.tur === 'tellal'); if (!t) return;
    for (const [esik, ad] of [[0.68, 't1'], [0.36, 't2']]) if (t.can < t.canMax * esik && s.bir(ad)) { s.konus('b3_' + ad); golgeEkle(s, 'golge', [-9, 0, -134]); golgeEkle(s, ad === 't1' ? 'golge' : 'fisilti', [9, 0, -134]); }
  },
  kayitDondu(s) { s.hd.bir.delete('t1'); s.hd.bir.delete('t2'); },
};
