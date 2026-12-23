// Boğaz Gecesi: yollar, hedefler ve yol üstü nesneleri. Tamamı belirlenimli (iki tarafta aynı).
import { yolYaz, pistYaz, YolAgi, SERIT } from './yol.js';

// Aşama türleri: drift, ikili, hortum, al, paylas, aktar, var, korna, kacis, ayrim, patron, yanyana, secim, teslim
// s: bitiş etiketi, tempo: süre sınırı hesabı (m/s), konus: aşama başlayınca, yolda: [[etiket, ekMetre, konuşma]]
const BOLUM = {
  b1: {
    yol: `[sanayi] t0 *basla d170 R60r95 d90 L75r80 d100 R70r72 d110 L55r90 *driftSon d150 *gise d60 [sahil] d260 R35r260 d380 L50r240 d420 *havaSon d120 t0 L30r220 d320 *al d80 t9
      d200 L40r200 d300 R65r170y+6 d240 *paylasSon d180 L35r240y-4 d350 *mahalle [eski] R50r90 d140 L80r70 d120 R60r80 d100 [sahil] L45r160 d420 R30r260 d380 L35r180 d200 t0 d400 [liman] R40r140 d260 *son d90`,
    hava: { saat: 1.2, yagmur: 0.55, sis: 0.35 }, sure: [265, 330], kasetler: [['driftSon', -210, 6], ['havaSon', -260, -6.8], ['mahalle', 250, -5.4]],
    tupler: [['gise', 380], ['havaSon', -90], ['al', 420], ['paylasSon', -120], ['paylasSon', 380], ['mahalle', 620], ['son', -900]], rampalar: [['havaSon', -300, -4.5]],
    asamalar: [
      { tur: 'drift', s: 'driftSon', hedef: 'Virajda drift yap, nitronu doldur', alt: 'Gazdayken Boşluk + yön. Bırakmak için ters yöne kır.', ipucu: 'Hızlan, viraja girerken Boşluk tuşuna basıp dönüş yönünü tut. Yapamasan da yol seni bekler: devam et.', konus: 'b1_basla', yolda: [['basla', 330, 'b1_virajlar']] },
      { tur: 'ikili', s: 'gise', hedef: 'Gişede iki ışıklı kareye aynı anda girin', alt: 'Biriniz sola, biriniz sağa', ipucu: 'Kapının önünde iki parlak kare var. Her birinde bir araba durunca kapı kalkar.', yolda: [['driftSon', 10, 'b1_gise']] },
      { tur: 'hortum', s: 'havaSon', hedef: 'Eşinin tam arkasına gir, hava yastığını kullan', alt: 'Arkada kalan hızlanır, nitrosu dolar', ipucu: 'Eşinin 5 ile 25 metre arkasında, aynı hizada dur. Rüzgâr çizgileri görünce doğru yerdesin.', konus: 'b1_sahil' },
      { tur: 'al', s: 'al', kim: 0, paket: 'Teneke kutu', hedef: 'Işıklı alanda durun ve paketi alın', alt: 'İkiniz de alanın içinde yavaşlayın', ipucu: 'Turuncu ışıklı alanın içinde ikinizin de durması gerekiyor.', sonra: 'b1_al' },
      { tur: 'paylas', s: 'paylasSon', hedef: 'Q ile nitronu eşinle paylaş', alt: 'Shift: nitro. Kıl payı geçişler ve driftler onu doldurur.', ipucu: 'Q tuşu nitronun dörtte birini eşine yollar. Yakın olmanız yeter.', konus: 'b1_yol' },
      { tur: 'teslim', s: 'son', tempo: 25, hedef: 'Paketi balıkçı barınağına yetiştirin', alt: 'Hüsnü Kaptan bekliyor', ipucu: 'Sahil yolunu izleyin; limanın sonunda ışıklı alanda ikiniz birden durun.', yolda: [['mahalle', -40, 'b1_eski']], sonra: 'b1_son' },
    ],
  },
  b2: {
    yol: `[eski] t0 *basla d220 L45r100 d180 *al d80 [sehir] t9 d260 R50r150 d320 L70r120 d260 R40r200 d300 *aktarSon d200 L35r220 d380 R60r130 d300 t4 d300 L40r180 d260 *kepenk [tunel] d120 R55r260y-8 d420 L60r240 d380y+8 *tunelSon
      [sahil] t12 d200 R40r220 d420 L55r180 d460 *kornaSon [eski] R70r70 d160 L85r65 d140 R60r75 d160 L50r90 d180 [sehir] t7 R45r160 d360 L40r200 d300 t0 d400 *son d90`,
    hava: { saat: 2.1, yagmur: 0.8, sis: 0.5 }, sure: [285, 350], kasetler: [['aktarSon', -420, 6.6], ['kepenk', 560, -5.8], ['kornaSon', 320, 5]],
    tupler: [['al', 400], ['aktarSon', -250], ['aktarSon', 420], ['kepenk', -380], ['kepenk', 700], ['tunelSon', 300], ['tunelSon', 900], ['kornaSon', 500], ['son', -900]], rampalar: [],
    asamalar: [
      { tur: 'al', s: 'al', kim: 1, paket: 'Cam sandığı', kirilgan: true, hedef: 'Işıklı alanda durun ve sandığı alın', alt: 'Bu paket camdan: taşıyan nitro kullanamaz', ipucu: 'İkinizin de ışıklı alanda durması gerekiyor.', konus: 'b2_basla', sonra: 'b2_al' },
      { tur: 'aktar', s: 'aktarSon', hedef: 'Yan yana gelin, E ile paketi eşine geçir', alt: 'Taşıyan çarparsa sandık zarar görür', ipucu: 'Arabalar 9 metreden yakınken ikinizden biri E tuşuna bassın.', konus: 'b2_sehir' },
      { tur: 'var', s: 'kepenk', tempo: 24, hedef: 'Tünelin kepenkleri inmeden içeri girin', alt: 'Öndeki yolu açsın, taşıyan rahat geçsin', ipucu: 'Taşıyan nitro kullanamaz. Taşımayan öne geçip trafiği açsın, taşıyan boşluktan geçsin.', konus: 'b2_kepenk' },
      { tur: 'var', s: 'tunelSon', hedef: 'Tüneli birlikte geçin', alt: '', ipucu: 'İkinizin de tünelden çıkması gerekiyor.', yolda: [['kepenk', 150, 'b2_tunel']] },
      { tur: 'korna', s: 'kornaSon', hedef: 'F ile kornaya bas, trafik yol versin', alt: 'Taşımayanın kornası daha uzağa gider', ipucu: 'Aynı şeritteki arabalar kornayı duyunca kenara çekilir.', konus: 'b2_korna' },
      { tur: 'teslim', s: 'son', tempo: 24, hedef: 'Sandığı Eleni Hanım’ın stüdyosuna götürün', alt: 'Eski sokaklar dar: acele etmeyin', ipucu: 'Virajlara yavaş girin. Stüdyonun önündeki ışıklı alanda ikiniz birden durun.', yolda: [['kornaSon', 60, 'b2_eski']], sonra: 'b2_son' },
    ],
  },
  b3: {
    yol: `[sehir] t0 *basla d240 R35r160 d200 d160 *al d90 t8 d260 L50r150 d350 R40r210 d280 *kara d200 [otoyol] t10 L35r300 d500 R60r260y+8 d480 L45r240 d420y-8 *k1 [sanayi] t2 d220 R70r85 d260 *b1 d170 L80r80 d240 *b2 d200 R55r110 d280 *b3 d200
      [otoyol] t3 L40r260y+10 d360y+4 t0 d300 *rampa d20 *bosluk d160 *k2 d150 [sahil] t8 d160y-10 R45r200 d480 L55r220 d420 R30r260 d360 L40r180 t0 d420 [eski] d140 *son d90`,
    hava: { saat: 3.3, yagmur: 0.95, sis: 0.45 }, sure: [300, 375], kasetler: [['al', 520, -6.4], ['k1', -330, 7.6], ['k2', 700, -6.6]],
    tupler: [['al', 380], ['kara', -200], ['kara', 420], ['kara', 1000], ['k1', -300], ['k1', 330], ['b1', 230], ['b2', 230], ['b3', 330], ['rampa', -260], ['k2', 520], ['k2', 1200], ['son', -800]],
    rampalar: [['rampa', 0, 0, 19, 18, 3]], bosluk: [['bosluk', 0, 24]],
    asamalar: [
      { tur: 'al', s: 'al', kim: 0, paket: 'Hesap defteri', hedef: 'Işıklı alanda durun ve defteri alın', alt: '', ipucu: 'İkinizin de ışıklı alanda durması gerekiyor.', konus: 'b3_basla', sonra: 'b3_al' },
      { tur: 'var', s: 'kara', hedef: 'Fırıncı Zehra’ya doğru yola çıkın', alt: '', ipucu: 'Yolu izleyin.' },
      { tur: 'kacis', s: 'k1', kova: { tur: 'kara', n: 2, her: 14 }, hedef: 'Siyah arabalardan kaçın, paketi koruyun', alt: 'Paket kimdeyse ona gelirler. E ile el değiştirin, şaşırsınlar!', ipucu: 'Siyah araba yanına gelip farını yakınca fren yap: ıskalar, bariyere çarpar. Yandan omuz da atabilirsin.', konus: 'b3_kara', yolda: [['kara', 900, 'b3_otoyol']] },
      { tur: 'kacis', s: 'k2', kova: { tur: 'kara', n: 2, her: 16 }, barikat: ['b1', 'b2', 'b3'], hedef: 'Paketi taşımayan barikatları kırsın', alt: 'Hızlı gir, ortasından geç', ipucu: 'Barikata paketi TAŞIMAYAN hızla çarpmalı. Taşıyan çarparsa durur. Gerekirse E ile paketi değiştirin.', konus: 'b3_barikat', yolda: [['rampa', -420, 'b3_rampa']] },
      { tur: 'teslim', s: 'son', tempo: 24, hedef: 'Defteri Fırıncı Zehra’ya götürün', alt: 'İzinizi kaybettiler. Nefes alın.', ipucu: 'Sahilden devam edin, fırının önünde ikiniz birden durun.', yolda: [['k2', 260, 'b3_sakin']], sonra: 'b3_son' },
    ],
  },
  b4: {
    yol: `[liman] t0 *basla d200 L40r130 d280 *al d90 [sehir] t8 d240 R45r180 d300 [sahil] t4 *ay0 d320 L25r500 d520 R30r450 d360 *ay1 d220 [otoyol] t10 R40r260 d450 L50r280 d420 R35r300 d380 *polisSon [sehir] t4 d200 *ay2 d320 R28r480 d470 L30r420 d400 *ay3 t0 d170 *kopruKapi d60
      [kopru] t5 d320y+24 d900 *orta d500 d320y-20 *kopruSon [sahil] t6 d150 L55r170 d380 R45r200 d300 t0 d360 [eski] L35r140 d120 *son d90`,
    hava: { saat: 4.5, yagmur: 0.7, sis: 0.6 }, sure: [345, 430], kasetler: [['al', 460, 6.4], ['polisSon', -420, -7.6], ['kopruSon', -260, 7.8]],
    tupler: [['al', 380], ['ay1', 160], ['ay1', 700], ['polisSon', -650], ['polisSon', -120], ['kopruKapi', 420], ['orta', 200], ['kopruSon', 420]], rampalar: [['ay1', 480, 5]],
    kollar: [
      { ad: 'tunel', a: 'ay0', b: 'ay1', profil: [[0, 0, 0], [0.32, -85, -5], [0.68, -85, -5], [1, 0, 0]], bolge: [[0, 'sehir', { t: 3 }], [0.24, 'tunel', { t: 6, w: 7.6 }], [0.76, 'sehir', { t: 3 }]] },
      { ad: 'tepe', a: 'ay2', b: 'ay3', profil: [[0, 0, 0], [0.32, 80, 12], [0.68, 80, 12], [1, 0, 0]], bolge: [[0, 'sehir', { t: 3 }], [0.24, 'eski', { t: 4, w: 7.6 }], [0.76, 'sehir', { t: 3 }]] },
    ],
    asamalar: [
      { tur: 'al', s: 'al', kim: 2, paket: 'Mühür ve kütük', hedef: 'Işıklı alanda durun, paketin iki yarısını alın', alt: 'İkiniz de taşıyorsunuz', ipucu: 'İkinizin de ışıklı alanda durması gerekiyor.', konus: 'b4_basla', sonra: 'b4_al' },
      { tur: 'var', s: 'ay0', hedef: 'Yol ayrımına gidin', alt: 'Biriniz sola (tünel), biriniz sağa (sahil)', ipucu: 'Yolu izleyin.', konus: 'b4_ayrim' },
      { tur: 'ayrim', s: 'ay1', kol: 1, hedef: 'Ayrı yollardan gidin, birbirinize kapı açın', alt: 'Işıklı kemerden geçmen eşinin bariyerini kaldırır', ipucu: 'Bariyerin kapalıysa eşin henüz kemerinden geçmemiştir. Eşin beklerken sen gaza bas!', yolda: [['ay0', 620, 'b4_kapida']] },
      { tur: 'kacis', s: 'polisSon', kova: { tur: 'polis', n: 2, her: 22 }, hedef: 'Polisi atlatın, ama çarpmayın', alt: 'Hız kazanın, nitronuzu paylaşın', ipucu: 'Polis önünüze geçip yavaşlatmaya çalışır. Yanından geçin; hızlı olana yetişemez.', konus: 'b4_polis' },
      { tur: 'ayrim', s: 'kopruKapi', kol: 2, esZaman: 12, hedef: 'Köprüye aynı anda varın', alt: 'Ayrı yollar, tek kapı: hızınızı eşinize göre ayarlayın', ipucu: 'Üstteki göstergede eşinin nerede olduğu yazar. Öndeysen yavaşla, gerideysen nitroya bas.', konus: 'b4_ayrim2' },
      { tur: 'var', s: 'kopruSon', hedef: 'Köprüyü geçin', alt: '', ipucu: 'Köprüden devam edin.', konus: 'b4_kopru', yolda: [['orta', 250, 'b4_neco']] },
      { tur: 'teslim', s: 'son', tempo: 23, hedef: 'Mührü Sabri Öğretmen’e götürün', alt: '', ipucu: 'Işıklı alanda ikiniz birden durun.', sonra: 'b4_son' },
    ],
  },
  b5: {
    yol: `[sanayi] t0 *basla d220 R45r120 d200 *al d90 t5 d200 [otoyol] t9 L50r240 d400 R40r280 d420 *kule [kule] t4 L45r260 d320 *b1 d280 R50r200 d260 *b2 d300 *kuleSon d120 [sehir] t3 *ay0 d320 L24r480 d420 R26r460 d360 *ay1 d150 [otoyol] t5 *patron d500 R50r300 d600 L60r280 d550 R40r320 d600 L35r340 d500 R45r300 d500 *patronSon
      d200 [sahil] t0 L30r260 d200 *yan [kopru] t0 d340y+26 d500 *y2 d150 R14r1500 *y3 d420 L14r1500 d330 d340y-22 *yanSon [sahil] t0 cift w11 d260 *secim d160`,
    hava: { saat: 5.9, yagmur: 0.45, sis: 0.4, safak: 'yan' }, sure: [360, 450], kasetler: [['al', 560, -7.6], ['kuleSon', -180, 7.6], ['yan', 420, -7.8]],
    tupler: [['al', 350], ['kule', -200], ['kule', 330], ['b1', 160], ['b2', 160], ['ay1', 100], ['patron', 300], ['patron', 800], ['patron', 1300], ['patron', 1850], ['patron', 2400], ['patron', 2950], ['patron', 3500], ['patron', 4000]], rampalar: [['patron', 1050, 5], ['patron', 2650, -5]],
    kollar: [{ ad: 'ara', a: 'ay0', b: 'ay1', profil: [[0, 0, 0], [0.32, 75, 0], [0.68, 75, 0], [1, 0, 0]], bolge: [[0, 'sehir', { t: 2 }], [0.24, 'eski', { t: 3, w: 7.6 }], [0.76, 'sehir', { t: 2 }]] }],
    asamalar: [
      { tur: 'al', s: 'al', kim: 1, paket: 'Neco’nun zarfı', hedef: 'Işıklı alanda durun ve zarfı alın', alt: '', ipucu: 'İkinizin de ışıklı alanda durması gerekiyor.', konus: 'b5_basla', sonra: 'b5_al' },
      { tur: 'var', s: 'kule', hedef: 'Kule yoluna çıkın', alt: '', ipucu: 'Yolu izleyin.' },
      { tur: 'kacis', s: 'kuleSon', kova: { tur: 'kara', n: 3, her: 13 }, barikat: ['b1', 'b2'], hedef: 'Kulenin önünden geçin', alt: 'Barikatı taşımayan kırar. E ile el değiştirin.', ipucu: 'Barikata paketi taşımayan hızla çarpmalı. Taşıyan arkasından geçer.', konus: 'b5_kule' },
      { tur: 'ayrim', s: 'ay1', kol: 1, hedef: 'Ayrılın, birbirinize kapı açın', alt: 'Işıklı kemer eşinin bariyerini kaldırır', ipucu: 'Bariyerin kapalıysa eşin henüz kemerinden geçmemiştir.', konus: 'b5_ayrim' },
      { tur: 'patron', s: 'patronSon', kayit: 'patron', hedef: 'Haşmet Bey’in arabasına peş peşe vurun', alt: 'İki darbe arası 3 saniyeyi geçmesin', ipucu: 'Biriniz sağdan, biriniz soldan yaklaşın. İlk vuruştan sonra halka dolarken ikinci oyuncu vursun.', konus: 'b5_patron' },
      { tur: 'yanyana', s: 'yanSon', limit: 33, hedef: 'Yan yana sürün', alt: 'Bu kez acele yok', ipucu: 'Eşinle aynı hizada kal.', konus: 'b5_patronSon', yolda: [['yan', 120, 'b5_kopru1'], ['y2', 0, 'b5_kopru2'], ['y3', 60, 'b5_kopru3'], ['y3', 900, 'b5_kopru4']] },
      { tur: 'secim', s: 'secim', limit: 24, hedef: 'Yolunuzu seçin', alt: 'Sol: Adliye, zarfı teslim et. Sağ: Eski sokak, zarfı Neco’ya ver.', ipucu: 'Yolun soluna ya da sağına geçip kapıdan geçin. İkiniz farklı da seçebilirsiniz.' },
    ],
  },
};

const PIST = {
  sahil: { ad: 'Sahil Turu', nokta: [[0, 0, 2], [0, 260, 2], [20, 540, 2], [140, 760, 3], [330, 820, 5], [470, 720, 6], [500, 540, 6], [620, 400, 5], [800, 330, 4], [860, 160, 3], [760, 0, 2], [560, -40, 2], [420, 60, 2], [270, 40, 2], [170, -120, 2], [40, -170, 2]], bolge: [[0, 'sahil', { yon: 'tek', t: 3 }], [0.3, 'sehir', { yon: 'tek', t: 4 }], [0.62, 'liman', { t: 0, yon: 'tek', w: 9 }], [0.8, 'sahil', { yon: 'tek', t: 0 }]], tup: 7, rampa: [[0.12, 5]], hava: { saat: 23, yagmur: 0.2, sis: 0.2 }, sure: [72, 86], tempo: 34 },
  tunel: { ad: 'Tünel Halkası', nokta: [[0, 0, 2], [0, 200, 2], [-40, 400, -2], [60, 560, -5], [240, 560, -6], [310, 400, -6], [240, 250, -4], [330, 110, -2], [500, 130, 0], [570, 290, 1], [700, 370, 2], [820, 260, 3], [790, 80, 3], [640, -60, 2], [440, -90, 2], [240, -130, 2], [60, -170, 2]], bolge: [[0, 'sehir', { yon: 'tek', t: 2, w: 9 }], [0.16, 'tunel', { t: 3, w: 9 }], [0.44, 'sanayi', { yon: 'tek', t: 0, w: 9 }], [0.7, 'tunel', { t: 0, w: 9 }], [0.86, 'sehir', { yon: 'tek', t: 0, w: 9 }]], tup: 7, rampa: [], hava: { saat: 2, yagmur: 0.7, sis: 0.4 }, sure: [70, 84], tempo: 32 },
  tepe: { ad: 'Yedi Tepe', nokta: [[0, 0, 4], [0, 240, 12], [80, 430, 20], [260, 480, 14], [400, 380, 8], [560, 400, 18], [660, 560, 26], [840, 600, 20], [960, 450, 12], [920, 260, 8], [780, 140, 14], [640, 180, 20], [500, 120, 16], [440, -60, 8], [280, -160, 4], [90, -160, 3]], bolge: [[0, 'eski', { yon: 'tek', t: 0, w: 8.5 }], [0.3, 'sehir', { yon: 'tek', t: 3, w: 9 }], [0.65, 'eski', { yon: 'tek', t: 0, w: 8.5 }]], tup: 7, rampa: [[0.09, 0], [0.42, -4], [0.9, 4]], hava: { saat: 4, yagmur: 0.4, sis: 0.5 }, sure: [66, 80], tempo: 32 },
};

const onbellek = new Map();
export function seviyeKur(id) {
  if (!onbellek.has(id)) onbellek.set(id, id.startsWith('b') ? hikayeKur(id) : pistKur(id));
  return onbellek.get(id);
}
const rampaYap = (s, d, en = 6, boy = 16, h = 2.1) => ({ yol: 0, s, d, en, boy, h });

function hikayeKur(id) {
  const T = BOLUM[id]; if (!T) throw new Error('bölüm yok: ' + id);
  const { yol, etiket } = yolYaz(0, T.yol, { y: 3 }), ag = new YolAgi(yol), E = (e, k = 0) => { if (etiket[e] === undefined) throw new Error('etiket yok ' + e); return etiket[e] + k; };
  for (const k of T.kollar || []) ag.kolEkle(k.ad, E(k.a), E(k.b), k.profil, k.bolge);
  const S = { id, mod: 'hikaye', ag, etiket, kapali: false, hava: T.hava, sure: T.sure, uz: yol.uz };
  S.rampalar = (T.rampalar || []).map(([e, k, d, en, boy, h]) => rampaYap(E(e, k), d, en, boy, h));
  S.bosluklar = (T.bosluk || []).map(([e, k, b]) => ({ yol: 0, s0: E(e, k), s1: E(e, k) + b }));
  S.kasetler = T.kasetler.map(([e, k, d], i) => ({ id: id + '_' + i, no: i, yol: 0, s: E(e, k), d }));
  S.tupler = []; T.tupler.forEach(([e, k], i) => { const w = yol.ornek(E(e, k)).w; for (const j of [0, 1]) S.tupler.push({ id: 't' + i + '_' + j, yol: 0, s: E(e, k) + j * 14, d: SERIT[(i * 3 + j * 2 + 1) % 4] * w }); });
  for (const k of ag.kollar) for (const f of [0.35, 0.62]) for (const no of [0, k.no]) { const a = k.s0 + (k.s1 - k.s0) * f, s = no ? ag.koldaS(no, a) : a; S.tupler.push({ id: `tk${k.no}_${no}_${f}`, yol: no, s, d: f < 0.5 ? 2 : -2 }); }
  // aşamalar: etiketleri sayıya çevir
  let once = 0; S.kapilar = []; S.barikatlar = []; S.dugmeler = [];
  S.asamalar = T.asamalar.map((a, i) => {
    const s1 = E(a.s), s0 = a.kayit ? E(a.kayit) : once; once = s1; const b = { ...a, no: i, s0, s: s1, yolda: (a.yolda || []).map(([e, k, c]) => ({ s: E(e, k), id: c })) };
    if (a.tempo) b.sure = Math.round((s1 - s0) / a.tempo + 14);
    if (a.tur === 'al') { b.kayitS = Math.max(0, s0); S.kapilar.push({ id: 'kp' + i, yol: 0, s: s1 + 24, asama: i, tur: 'bariyer' }); }
    if (a.tur === 'teslim') S.kapilar.push({ id: 'kp' + i, yol: 0, s: s1 + 26, asama: i, tur: 'bariyer' });
    if (a.tur === 'ikili') { S.kapilar.push({ id: 'kp' + i, yol: 0, s: s1 + 14, asama: i, tur: 'gise' }); const w = yol.ornek(s1).w; b.kareler = [{ yol: 0, s: s1, d: -w * 0.5 }, { yol: 0, s: s1, d: w * 0.5 }]; }
    if (a.barikat) for (const e of a.barikat) S.barikatlar.push({ id: 'br' + e, yol: 0, s: E(e), asama: i });
    if (a.kol) {
      const k = ag.kol(a.kol), at = (no, f) => { const q = k.ana0 + 20 + (k.ana1 - k.ana0 - 40) * f; return no ? ag.koldaS(no, q) : q; };
      // düğme bir yolda, bariyer öteki yolda; sıra hep çözülebilir
      [[k.no, 0.06, 0, 0.26], [0, 0.36, k.no, 0.44], [k.no, 0.54, 0, 0.66], [0, 0.74, k.no, 0.86]].forEach(([dy, df, ky, kf], q) => {
        S.kapilar.push({ id: `kk${k.no}_${q}`, yol: ky, s: at(ky, kf), asama: i, tur: 'capraz' }); S.dugmeler.push({ id: `dg${k.no}_${q}`, yol: dy, s: at(dy, df), kapi: `kk${k.no}_${q}`, asama: i });
      });
      if (a.esZaman) S.kapilar.push({ id: 'kp' + i, yol: 0, s: s1 + 30, asama: i, tur: 'kopru' });
    }
    return b;
  });
  S.tabelalar = tabelaKur(id, S, T); return S;
}
function tabelaKur(id, S, T) {
  const t = [], ek = (s, metin, tur = 'yon', yol = 0) => t.push({ yol, s, metin, tur });
  for (const a of S.asamalar) {
    if (a.tur === 'al') ek(a.s - 160, 'PAKET 150 m'); if (a.tur === 'teslim') { ek(a.s - 500, 'TESLİMAT 500 m'); ek(a.s - 200, 'TESLİMAT 200 m'); }
    if (a.tur === 'ikili') ek(a.s - 140, 'ÇİFT GİŞE'); if (a.barikat) for (const b of a.barikat) ek(S.etiket[b] - 170, 'YOL KAPALI', 'uyari');
    if (a.kol) { const k = S.ag.kol(a.kol), sol = k.yol.izdusum && k.ana.length && T.kollar[a.kol - 1].profil[1][1] < 0; ek(k.s0 - 90, sol ? '◄ TÜNEL   SAHİL ►' : id === 'b5' ? '◄ CADDE   ARA YOL ►' : '◄ SAHİL   TEPE ►', 'ayrim'); }
    if (a.tur === 'secim') { ek(a.s - 230, '◄ ADLİYE   ESKİ SOKAK ►', 'ayrim'); ek(a.s - 60, '◄ ADLİYE   ESKİ SOKAK ►', 'ayrim'); }
  }
  if (S.bosluklar.length) { ek(S.bosluklar[0].s0 - 320, 'KÖPRÜ YIKIK', 'uyari'); ek(S.bosluklar[0].s0 - 150, 'KÖPRÜ YIKIK', 'uyari'); }
  return t;
}

function pistKur(id) {
  const [mod, ad] = id.split('_'), P = PIST[ad]; if (!P || !['yaris', 'zaman'].includes(mod)) throw new Error('pist yok: ' + id);
  const yol = pistYaz(0, P.nokta.map(([x, z, y]) => [x * 1.22, z * 1.22, y * 1.1]), P.bolge), ag = new YolAgi(yol);
  const S = { id, mod, pistAd: P.ad, ag, etiket: {}, kapali: true, hava: P.hava, sure: P.sure, tempo: P.tempo, uz: yol.uz, tur: 3, asamalar: [], kapilar: [], barikatlar: [], dugmeler: [], bosluklar: [], kasetler: [], tabelalar: [] };
  S.rampalar = P.rampa.map(([o, d]) => rampaYap(o * yol.uz, d, 6, 15, 1.7));
  S.tupler = []; for (let i = 0; i < P.tup; i++) { const s = ((i + 0.6) / P.tup) * yol.uz, w = yol.ornek(s).w; for (const j of [0, 1]) S.tupler.push({ id: 't' + i + '_' + j, yol: 0, s: yol.sar(s + j * 5), d: (j ? 0.55 : -0.55) * w * (i % 2 ? 1 : 0.6) }); }
  // zaman kapıları: 0 ve 1 numaralı oyuncunun rengi sırayla, her üçüncüsü ortak (2)
  S.zamanKapilari = []; if (mod === 'zaman') { const n = 12; for (let i = 0; i < n; i++) { const s = ((i + 1) / n) * yol.uz - 20, w = yol.ornek(s).w, kim = i % 3; S.zamanKapilari.push({ no: i, yol: 0, s, kim, d: kim === 2 ? 0 : (kim ? 1 : -1) * w * 0.45, en: kim === 2 ? w * 2 : w * 1.05 }); } }
  return S;
}

// Yolun kendi üstüne binip binmediğini ve viraj yarıçaplarını denetler (test).
export function seviyeDenetle(S) {
  const h = [], orn = []; S.ag.yollar.forEach((y, no) => { for (let s = 0; s < y.uz; s += 8) { const o = y.ornek(s); orn.push([no, s, o.x, o.z, o.y, o.w, S.ag.anaS(no, s)]); if (Math.abs(o.k) > 1 / 40) h.push(`${no}@${s.toFixed(0)} dar viraj R=${(1 / Math.abs(o.k)).toFixed(0)}`); if (Math.abs(o.egim) > 0.16) h.push(`${no}@${s.toFixed(0)} dik ${o.egim.toFixed(2)}`); } });
  for (let i = 0; i < orn.length; i++) for (let j = i + 1; j < orn.length; j++) {
    const a = orn[i], b = orn[j]; if (a[0] !== b[0]) { const k = S.ag.kol(a[0] || b[0]), q = a[0] ? b : a; if (a[0] && b[0]) { if (Math.abs(a[6] - b[6]) < 150) continue; } else if (q[1] > k.s0 - 60 && q[1] < k.s1 + 60) continue; }
    else { let f = Math.abs(a[1] - b[1]); if (S.kapali) f = Math.min(f, S.uz - f); if (f < 130) continue; }
    const m = Math.hypot(a[2] - b[2], a[3] - b[3]); if (m < a[5] + b[5] + 14 && Math.abs(a[4] - b[4]) < 8) h.push(`çakışma ${a[0]}@${a[1]} ~ ${b[0]}@${b[1]} (${m.toFixed(0)} m)`);
  }
  return h;
}
