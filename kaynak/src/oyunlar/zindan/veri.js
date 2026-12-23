// KARA ZİNDAN: sayılar ve listeler (sınıflar, yetenekler, düşmanlar, eşyalar, güçlendirmeler). DOM/THREE yok.
const RAD = Math.PI / 180;

// ---- Kaçınma ----
export const KACINMA = { sure: 0.38, mesafe: 4.8, dokunulmaz: 0.36, bekleme: 0.75 };
export const TAMPON = 0.28;             // tuş belleği (sn): erken basılan tuş boşa gitmez
export const OYUNCU_R = 0.42;
export const IKSIR = { adet: 3, oran: 0.45, sure: 0.5 };

// ---- Sınıflar ----
// kombo/ag/y1..y3: sure = toplam, vur = isabet anı, m = hasar çarpanı, poise = sersemletme gücü
// tip: koni | cember | mermi | alan | tut (basılı) | ozel
export const SINIFLAR = {
  sovalye: {
    ad: 'Şövalye', ozet: 'Önde durur, eşini korur.', renk: '#6fa8ff', model: 'k_Knight', esya: ['1H_Sword', 'Badge_Shield'],
    can: 150, hiz: 5.6, hasar: 18, zirh: 0.12, enerjiAd: 'Dayanç',
    kombo: [
      { sure: 0.46, vur: 0.18, tip: 'koni', menzil: 2.7, aci: 125 * RAD, m: 1, itme: 2, poise: 9, ileri: 0.9, klip: '1H_Melee_Attack_Slice_Diagonal' },
      { sure: 0.46, vur: 0.18, tip: 'koni', menzil: 2.7, aci: 125 * RAD, m: 1, itme: 2, poise: 9, ileri: 0.9, klip: '1H_Melee_Attack_Slice_Horizontal' },
      { sure: 0.62, vur: 0.28, tip: 'koni', menzil: 3.1, aci: 160 * RAD, m: 1.7, itme: 7, poise: 22, ileri: 1.3, klip: '1H_Melee_Attack_Chop' },
    ],
    ag: { ad: 'Kalkan', aciklama: 'Basılı tut: önden gelen darbeyi keser. Tam anında kaldırırsan geri iter.', tip: 'tut', tur: 'blok', yavas: 0.45, klip: 'Blocking' },
    y1: { ad: 'Kalkan Darbesi', aciklama: 'İleri atılır, çarptığını sersemletir.', sure: 0.42, vur: 0.16, tip: 'koni', menzil: 3.4, aci: 110 * RAD, m: 1.6, itme: 9, poise: 60, sersem: 1.6, ileri: 3.6, bekleme: 6, klip: 'Block_Hit' },
    y2: { ad: 'Meydan Okuma', aciklama: 'Düşmanları üstüne çeker, ikinize de kalkan verir.', sure: 0.5, vur: 0.2, tip: 'cember', menzil: 8, m: 0, bekleme: 12, klip: 'Taunt' },
    y3: { ad: 'Sancak', aciklama: 'Diktiği sancağın çevresinde ikiniz de iyileşir ve sert vurur.', sure: 0.55, vur: 0.25, tip: 'alan', alan: 'sancak', r: 5, omur: 8, uzak: 0, bekleme: 20, klip: '1H_Melee_Attack_Stab' },
  },
  barbar: {
    ad: 'Barbar', ozet: 'Yakına girer, toplu biçer.', renk: '#ff8a4c', model: 'k_Barbarian', esya: ['2H_Axe'],
    can: 135, hiz: 5.8, hasar: 25, zirh: 0.05, enerjiAd: '',
    kombo: [
      { sure: 0.58, vur: 0.27, tip: 'koni', menzil: 3.1, aci: 145 * RAD, m: 1, itme: 3.5, poise: 14, ileri: 1, klip: '2H_Melee_Attack_Slice' },
      { sure: 0.58, vur: 0.27, tip: 'koni', menzil: 3.1, aci: 145 * RAD, m: 1.05, itme: 3.5, poise: 14, ileri: 1, klip: '2H_Melee_Attack_Slice' },
      { sure: 0.82, vur: 0.4, tip: 'koni', menzil: 3.4, aci: 120 * RAD, m: 1.9, itme: 9, poise: 40, agir: true, ileri: 1.4, klip: '2H_Melee_Attack_Chop' },
    ],
    ag: { ad: 'Gerilmiş Balta', aciklama: 'Basılı tut, bırakınca vurur. Ne kadar gerilirse o kadar sert.', tip: 'gerilim', dolum: 0.85, sure: 0.5, vur: 0.12, menzil: 3.7, aci: 170 * RAD, m0: 1.2, m: 3.2, itme: 12, poise: 70, agir: true, ileri: 1.6, yavas: 0.5, klip: '2H_Melee_Attack_Chop' },
    y1: { ad: 'Kasırga', aciklama: 'Döne döne biçer. Alevin içinden geçersen balta tutuşur.', sure: 2.2, tik: 0.28, tip: 'don', menzil: 3, m: 0.55, itme: 1.5, poise: 6, bekleme: 9, yavas: 0.9, klip: '2H_Melee_Attack_Spinning' },
    y2: { ad: 'Yer Yaran', aciklama: 'İşaretlediğin yere atlar, yeri sarsar.', sure: 0.85, vur: 0.55, tip: 'atla', uzak: 8, menzil: 3.7, m: 2.3, itme: 8, poise: 60, agir: true, sersem: 0.8, bekleme: 10, klip: '1H_Melee_Attack_Jump_Chop' },
    y3: { ad: 'Öfke', aciklama: 'Sekiz saniye daha sert vurur, vurdukça iyileşir.', sure: 0.45, vur: 0.2, tip: 'ozel', omur: 8, bekleme: 22, klip: 'Cheer' },
  },
  buyucu: {
    ad: 'Büyücü', ozet: 'Ateş yakar, buzla durdurur.', renk: '#c08bff', model: 'k_Mage', esya: ['2H_Staff', 'Spellbook'],
    can: 100, hiz: 5.6, hasar: 20, zirh: 0, enerjiAd: 'Ayaz',
    kombo: [{ sure: 0.42, vur: 0.15, tip: 'mermi', mermi: 'ates', menzil: 14, m: 1, itme: 1.5, poise: 7, klip: '1H_Ranged_Shoot' }],
    ag: { ad: 'Ayaz', aciklama: 'Basılı tut: soğuk üfler. Yeterince üşüyen donar.', tip: 'tut', tur: 'ayaz', tik: 0.2, menzil: 5.6, aci: 55 * RAD, m: 0.22, yavas: 0.55, klip: 'Spellcasting' },
    y1: { ad: 'Alev Topu', aciklama: 'Patlar ve yakar. Yağı tutuşturur.', sure: 0.55, vur: 0.25, tip: 'mermi', mermi: 'alevtopu', menzil: 15, m: 2.6, itme: 6, poise: 35, bekleme: 6, klip: 'Spellcast_Shoot' },
    y2: { ad: 'Buz Halkası', aciklama: 'Çevrendeki herkesi dondurur.', sure: 0.55, vur: 0.22, tip: 'cember', menzil: 5.6, m: 0.7, buz: 9, itme: 1, poise: 10, bekleme: 11, klip: 'Spellcast_Raise' },
    y3: { ad: 'Girdap', aciklama: 'Düşmanları bir noktaya toplar. Eşin gerisini halleder.', sure: 0.6, vur: 0.3, tip: 'alan', alan: 'girdap', r: 5.2, omur: 3.6, uzak: 10, m: 0.25, bekleme: 17, klip: 'Spellcast_Summon' },
  },
  avci: {
    ad: 'Avcı', ozet: 'Uzaktan vurur, yeri hazırlar.', renk: '#7fd38a', model: 'k_Rogue_Hooded', esya: ['2H_Crossbow'],
    can: 110, hiz: 6.1, hasar: 19, zirh: 0, enerjiAd: '',
    kombo: [{ sure: 0.44, vur: 0.1, tip: 'mermi', mermi: 'ok', menzil: 17, m: 1, itme: 2, poise: 8, klip: '2H_Ranged_Shoot' }],
    ag: { ad: 'Gergin Yay', aciklama: 'Basılı tut, bırakınca delip geçen ok atar.', tip: 'gerilim', dolum: 0.75, sure: 0.4, vur: 0.08, mermi: 'agirok', menzil: 20, m0: 1.1, m: 3, itme: 8, poise: 45, agir: true, yavas: 0.5, klip: '2H_Ranged_Shoot' },
    y1: { ad: 'Yağ Şişesi', aciklama: 'Yere yağ döker: yavaşlatır, ateş değince tutuşur.', sure: 0.45, vur: 0.2, tip: 'alan', alan: 'yag', r: 3.2, omur: 9, uzak: 9, bekleme: 8, klip: 'Throw' },
    y2: { ad: 'Ok Yağmuru', aciklama: 'Seçtiğin yere üç saniye ok yağar.', sure: 0.55, vur: 0.25, tip: 'alan', alan: 'yagmur', r: 3.7, omur: 3, uzak: 14, m: 0.45, bekleme: 12, klip: '1H_Ranged_Shoot' },
    y3: { ad: 'Av İşareti', aciklama: 'İşaretli düşman ikinizden de fazla hasar yer.', sure: 0.35, vur: 0.12, tip: 'isaret', uzak: 18, omur: 9, bekleme: 14, klip: '1H_Ranged_Aiming' },
  },
};
export const SINIF_SIRA = ['sovalye', 'barbar', 'buyucu', 'avci'];

// ---- Oyuncu mermileri ----
export const MERMILER = {
  ates: { hiz: 17, r: 0.45, alan: 1.3 }, alevtopu: { hiz: 13, r: 0.6, alan: 3.3 },
  ok: { hiz: 27, r: 0.38 }, agirok: { hiz: 32, r: 0.5, delici: 99 }, seken: { hiz: 24, r: 0.42 },
  // düşman
  kemik: { hiz: 11, r: 0.35 }, kor: { hiz: 8, r: 0.42 }, yazi: { hiz: 6.5, r: 0.42 },
};

// ---- Seviye atlama güçlendirmeleri ----
export const GUCLER = {
  guc: { ad: 'Keskin Bilek', aciklama: 'Hasar +%10', en: 5 },
  can: { ad: 'Kalın Deri', aciklama: 'En yüksek can +%15', en: 5 },
  hiz: { ad: 'Hafif Adım', aciklama: 'Hareket hızı +%6', en: 3 },
  seri: { ad: 'Çevik Kollar', aciklama: 'Saldırı hızı +%8', en: 4 },
  kritik: { ad: 'Av Gözü', aciklama: 'Kritik şansı +%6', en: 4 },
  calma: { ad: 'Diri Kal', aciklama: 'Verdiğin hasarın %2\'si can olur', en: 3 },
  bekleme: { ad: 'Berrak Zihin', aciklama: 'Yetenekler %8 daha çabuk dolar', en: 4 },
  zirh: { ad: 'Demir İrade', aciklama: 'Aldığın hasar -%7', en: 4 },
  kacinma: { ad: 'Rüzgâr Gibi', aciklama: 'Yuvarlanma %20 çabuk dolar; ardından gelen vuruş %25 sert', en: 2 },
  iksir: { ad: 'Şifacı Eli', aciklama: 'Bir iksir fazla taşırsın, iksirler %25 güçlü', en: 2 },
  yoldas: { ad: 'Omuz Omuza', aciklama: 'Eşin yakınındayken hasarın +%10', en: 3 },
  kaldir: { ad: 'Kardeş Eli', aciklama: 'Eşini iki kat çabuk kaldırırsın, kalkanla ayağa kalkar', en: 1 },
  // sınıfa özel
  s_yansit: { sinif: 'sovalye', ad: 'Ayna Kalkan', aciklama: 'Kestiğin mermiler geri döner', en: 1 },
  s_darbe: { sinif: 'sovalye', ad: 'Koçbaşı', aciklama: 'Kalkan Darbesi %40 geniş, sersemletme +0,6 sn', en: 2 },
  s_meydan: { sinif: 'sovalye', ad: 'Gür Ses', aciklama: 'Meydan Okuma\'nın kalkanı iki katına çıkar', en: 1 },
  s_sancak: { sinif: 'sovalye', ad: 'Ulu Sancak', aciklama: 'Sancak %30 geniş, 3 sn uzun', en: 2 },
  s_dayan: { sinif: 'sovalye', ad: 'Kaya Bilek', aciklama: 'Kalkan %50 uzun dayanır', en: 2 },
  b_kasirga: { sinif: 'barbar', ad: 'Bitmeyen Rüzgâr', aciklama: 'Kasırga 0,8 sn uzun sürer', en: 2 },
  b_yer: { sinif: 'barbar', ad: 'Deprem', aciklama: 'Yer Yaran %25 geniş vurur ve yavaşlatır', en: 2 },
  b_ofke: { sinif: 'barbar', ad: 'Kor Öfke', aciklama: 'Öfke 4 sn uzun sürer', en: 2 },
  b_parca: { sinif: 'barbar', ad: 'Un Ufak', aciklama: 'Birleşim hasarın +%50', en: 2 },
  b_gerilim: { sinif: 'barbar', ad: 'Çelik Omuz', aciklama: 'Balta %30 çabuk gerilir', en: 2 },
  m_catal: { sinif: 'buyucu', ad: 'Çatal Alev', aciklama: 'Ateş atışına iki küçük kıvılcım eklenir', en: 1 },
  m_alev: { sinif: 'buyucu', ad: 'Harlı Ateş', aciklama: 'Yanma hasarı +%60', en: 3 },
  m_buz: { sinif: 'buyucu', ad: 'Zemheri', aciklama: 'Donma 0,8 sn uzun sürer', en: 2 },
  m_girdap: { sinif: 'buyucu', ad: 'Kara Girdap', aciklama: 'Girdap %25 geniş ve iki kat sert', en: 2 },
  m_kor: { sinif: 'buyucu', ad: 'Bitmeyen Kor', aciklama: 'Alev Topu %25 çabuk dolar', en: 2 },
  a_delici: { sinif: 'avci', ad: 'Delici Uç', aciklama: 'Oklar bir düşman fazla deler', en: 2 },
  a_yag: { sinif: 'avci', ad: 'Koca Şişe', aciklama: 'Yağ %25 geniş, alevi %40 sert', en: 2 },
  a_yagmur: { sinif: 'avci', ad: 'Sağanak', aciklama: 'Ok Yağmuru 1,5 sn uzun sürer', en: 2 },
  a_isaret: { sinif: 'avci', ad: 'Usta Nişancı', aciklama: 'Av İşareti +%15 daha etkili', en: 2 },
  a_uclu: { sinif: 'avci', ad: 'Üçlü Ok', aciklama: 'Her dördüncü atış üç ok birden', en: 1 },
};

// ---- Eşyalar ----
export const NADIRLIK = [
  { id: 'siradan', ad: 'Sıradan', renk: '#c9c4b8', ek: 1, guc: 1 },
  { id: 'nadir', ad: 'Nadir', renk: '#5fa8ff', ek: 2, guc: 1.15 },
  { id: 'destansi', ad: 'Destansı', renk: '#c07bff', ek: 3, guc: 1.32 },
  { id: 'efsane', ad: 'Efsane', renk: '#ffb23e', ek: 3, guc: 1.5 },
];
export const YUVALAR = ['silah', 'zirh', 'tilsim'];
export const YUVA_AD = { silah: 'Silah', zirh: 'Zırh', tilsim: 'Tılsım' };
const TABAN = {
  silah: { sovalye: ['Kılıç', 'Pala', 'Yatağan'], barbar: ['Balta', 'Nacak', 'Savaş Baltası'], buyucu: ['Asa', 'Değnek', 'Kemik Asa'], avci: ['Arbalet', 'Tatar Yayı', 'Av Yayı'] },
  zirh: ['Meşin Yelek', 'Örme Zırh', 'Çelik Göğüslük'], tilsim: ['Muska', 'Nazarlık', 'Yüzük'],
};
// ek: [etiket, en az, en çok, hangi yuvalar]
export const EKLER = {
  hasar: ['Hasar +%{n}', 5, 12, ['silah', 'tilsim'], 'Keskin'],
  can: ['Can +%{n}', 6, 14, ['zirh', 'tilsim'], 'Dayanıklı'],
  kritik: ['Kritik şansı +%{n}', 4, 9, ['silah', 'tilsim'], 'Kartal Gözlü'],
  seri: ['Saldırı hızı +%{n}', 4, 10, ['silah', 'tilsim'], 'Çevik'],
  bekleme: ['Yetenek dolumu +%{n}', 5, 11, ['tilsim', 'zirh'], 'Berrak'],
  zirh: ['Alınan hasar -%{n}', 4, 9, ['zirh'], 'Sağlam'],
  hiz: ['Hareket hızı +%{n}', 3, 7, ['zirh', 'tilsim'], 'Tez Ayak'],
  calma: ['Vuruş hasarından can: %{n}', 1, 3, ['silah'], 'Susuz'],
  yakici: ['Vuruşlar yakar (%{n} hasar)', 12, 28, ['silah'], 'Korlu'],
  ayaz: ['Vuruşlar %{n} üşütür', 8, 18, ['silah'], 'Ayazlı'],
  sersem: ['Sersemletme gücü +%{n}', 15, 35, ['silah', 'zirh'], 'Ağır'],
  altin: ['Altın +%{n}', 12, 30, ['tilsim'], 'Bereketli'],
};
export const ESSIZLER = {
  firtina: { yuva: 'silah', ad: 'Fırtına Dili', aciklama: 'Her altıncı isabet üç düşmana şimşek sıçratır' },
  devkiran: { yuva: 'silah', ad: 'Dev Kıran', aciklama: 'Patronlara ve seçkinlere hasar +%25' },
  golge: { yuva: 'zirh', ad: 'Gölge Pelerin', aciklama: 'Yuvarlandığın yerde patlayan bir gölge bırakırsın' },
  dikenli: { yuva: 'zirh', ad: 'Kirpi Zırhı', aciklama: 'Yakından vuran düşman canının bir kısmını kaybeder' },
  kor: { yuva: 'tilsim', ad: 'Sönmeyen Kor', aciklama: 'Her katta bir kez, düşünce kendiliğinden kalkarsın' },
  yemin: { yuva: 'tilsim', ad: 'Kardeş Yemini', aciklama: 'İçtiğin iksirin yarısı eşine de yarar' },
};
export function esyaUret(rs, { kat, kim, sinif, nadirlik, yuva }) {
  yuva ||= YUVALAR[Math.floor(rs() * 3)];
  const n = NADIRLIK[nadirlik], e = { yuva, n: nadirlik, sv: kat + 1, b: Math.floor(rs() * 3), s: sinif, ek: {} };
  const havuz = Object.keys(EKLER).filter((k) => EKLER[k][3].includes(yuva));
  for (let i = 0; i < n.ek && havuz.length; i++) {
    const k = havuz.splice(Math.floor(rs() * havuz.length), 1)[0], [, a, b] = EKLER[k];
    e.ek[k] = Math.max(1, Math.round((a + rs() * (b - a)) * (1 + kat * 0.12) * (nadirlik > 1 ? 1.12 : 1)));
  }
  if (nadirlik === 3) { const h = Object.keys(ESSIZLER).filter((k) => ESSIZLER[k].yuva === yuva); e.es = h[Math.floor(rs() * h.length)]; }
  return e;
}
// Kayıttan gelen eşyaları süzer: tanınmayan alan ve sayı oyuna giremez
export function esyaSuz(l, kat = 3) {
  const c = {}, t = (x, a, b) => Math.min(b, Math.max(a, Number.isFinite(x) ? Math.floor(x) : a)); if (!l || typeof l !== 'object') return c;
  for (const y of YUVALAR) {
    const e = Object.hasOwn(l, y) ? l[y] : null; if (!e || typeof e !== 'object' || e.yuva !== y) continue;
    const ek = {}; for (const k in e.ek && typeof e.ek === 'object' ? e.ek : {}) if (Object.hasOwn(EKLER, k) && Object.keys(ek).length < 4 && e.ek[k] > 0) ek[k] = t(e.ek[k], 1, Math.ceil(EKLER[k][2] * 1.6));
    c[y] = { yuva: y, n: t(e.n, 0, NADIRLIK.length - 1), sv: t(e.sv, 1, kat + 1), b: t(e.b, 0, 2), s: Object.hasOwn(SINIFLAR, e.s) ? e.s : 'sovalye', ek }; if (typeof e.es === 'string' && Object.hasOwn(ESSIZLER, e.es) && ESSIZLER[e.es].yuva === y) c[y].es = e.es;
  }
  return c;
}
// Eşyanın ana değeri: silah = hasar %, zırh = can %, tılsım = ikisinden biraz
export const anaDeger = (e) => Math.round((e.yuva === 'tilsim' ? 7 : 11) * (1 + (e.sv - 1) * 0.55) * NADIRLIK[e.n].guc);
export function esyaAdi(e, sinif = e.s) {
  if (e.es) return ESSIZLER[e.es].ad;
  const t = e.yuva === 'silah' ? (TABAN.silah[sinif] || TABAN.silah.sovalye) : TABAN[e.yuva];
  const ilk = Object.keys(e.ek)[0];
  return `${ilk ? EKLER[ilk][4] + ' ' : ''}${t[e.b % 3]}`;
}
export function esyaMetni(e, sinif = e.s) {
  const ana = anaDeger(e), satirlar = [e.yuva === 'silah' ? `Silah gücü +%${ana}` : e.yuva === 'zirh' ? `Can +%${ana}` : `Hasar ve can +%${ana}`];
  for (const k in e.ek) satirlar.push(EKLER[k][0].replace('{n}', e.ek[k]));
  if (e.es) satirlar.push(ESSIZLER[e.es].aciklama);
  return { ad: esyaAdi(e, sinif), nadirlik: NADIRLIK[e.n].ad, renk: NADIRLIK[e.n].renk, yuva: YUVA_AD[e.yuva], satirlar, puan: esyaPuan(e) };
}
export const esyaPuan = (e) => (e ? Math.round(anaDeger(e) * (e.yuva === 'tilsim' ? 2 : 1.4) + Object.values(e.ek).reduce((a, b) => a + b, 0) * 0.9 + (e.es ? 18 : 0)) : 0);

// ---- Kahraman istatistikleri: durumdan saf hesap (iki tarafta aynı) ----
export const SEVIYE_EN = 14;
export const seviyeXp = (s) => Math.round(70 + s * 46 + s * s * 7);
export function hesapla(k) {
  const s = SINIFLAR[k.sinif] || SINIFLAR.sovalye, g = k.guc || {}, r = (id) => g[id] || 0;
  const ek = {}; let silah = 0, can = 0; const es = {};
  for (const y of YUVALAR) {
    const e = k.esya?.[y]; if (!e) continue;
    const a = anaDeger(e) / 100;
    if (y === 'silah') silah += a; else if (y === 'zirh') can += a; else { silah += a; can += a; }
    for (const x in e.ek) ek[x] = (ek[x] || 0) + e.ek[x] / 100;
    if (e.es) es[e.es] = true;
  }
  const v = (x) => ek[x] || 0, sv = k.seviye || 1;
  return {
    es,
    canMax: Math.round(s.can * (1 + (sv - 1) * 0.045) * (1 + can + v('can') + r('can') * 0.15)),
    hasar: s.hasar * (1 + (sv - 1) * 0.055) * (1 + silah) * (1 + v('hasar') + r('guc') * 0.1),
    hiz: s.hiz * (1 + v('hiz') + r('hiz') * 0.06),
    seri: 1 + v('seri') + r('seri') * 0.08,
    kritik: 0.05 + v('kritik') + r('kritik') * 0.06,
    calma: v('calma') + r('calma') * 0.02,
    bekleme: 1 / (1 + v('bekleme') + r('bekleme') * 0.08),
    zirh: Math.min(0.55, s.zirh + v('zirh') + r('zirh') * 0.07),
    yakici: v('yakici'), ayaz: v('ayaz'), poise: 1 + v('sersem'), altin: 1 + v('altin'),
    iksirEn: IKSIR.adet + r('iksir'), iksir: IKSIR.oran * (1 + r('iksir') * 0.25),
    kacinma: KACINMA.bekleme * (1 - r('kacinma') * 0.2), r,
  };
}
export function yetenekBekleme(k, ad, ist = hesapla(k)) {
  const y = SINIFLAR[k.sinif]?.[ad]; if (!y?.bekleme) return 0;
  return y.bekleme * ist.bekleme * (k.sinif === 'buyucu' && ad === 'y1' ? 1 - ist.r('m_kor') * 0.25 : 1);
}

// ---- Düşmanlar ----
// saldiri: haz = uyarı süresi, top = toparlanma (açık verir), bekle = saldırılar arası
export const DUSMANLAR = {
  iskelet: { ad: 'İskelet', model: 'k_Skeleton_Minion', esya: [], olcek: 1, can: 42, hiz: 3.5, r: 0.45, poise: 14, xp: 7, altin: 2 },
  savasci: { ad: 'Kalkanlı', model: 'k_Skeleton_Warrior', esya: ['1H_Sword', 'Round_Shield'], olcek: 1.08, can: 88, hiz: 2.9, r: 0.55, poise: 34, xp: 14, altin: 4, onKalkan: true },
  okcu: { ad: 'Okçu', model: 'k_Skeleton_Rogue', esya: ['2H_Crossbow'], olcek: 1, can: 36, hiz: 3.2, r: 0.45, poise: 10, xp: 10, altin: 3 },
  buyucu: { ad: 'Kemik Büyücüsü', model: 'k_Skeleton_Mage', esya: ['2H_Staff'], olcek: 1, can: 44, hiz: 2.7, r: 0.45, poise: 12, xp: 13, altin: 4 },
  hancerli: { ad: 'Hançerli', model: 'k_Skeleton_Rogue', esya: ['Knife', 'Knife_Offhand'], olcek: 0.95, can: 46, hiz: 4.6, r: 0.42, poise: 14, xp: 11, altin: 3 },
  cagirici: { ad: 'Çağırıcı', model: 'k_Skeleton_Mage', esya: ['1H_Wand', 'Spellbook_open'], olcek: 1.15, can: 95, hiz: 2.4, r: 0.5, poise: 24, xp: 20, altin: 8 },
  barutcu: { ad: 'Barutçu', model: 'k_Skeleton_Minion', esya: [], olcek: 1.05, can: 30, hiz: 4.3, r: 0.5, poise: 999, xp: 9, altin: 3 },
  dev: { ad: 'Kemik Dev', model: 'k_Skeleton_Warrior', esya: ['2H_Axe'], olcek: 1.6, can: 230, hiz: 2.5, r: 0.85, poise: 90, xp: 34, altin: 12 },
  madenci: { ad: 'Madenci', model: 'k_Skeleton_Minion', esya: ['1H_Axe'], olcek: 1.05, can: 64, hiz: 3.6, r: 0.45, poise: 18, xp: 13, altin: 4 },
  kacan: { ad: 'Kaçan', model: 'k_Skeleton_Minion', esya: [], olcek: 0.95, can: 22, hiz: 5, r: 0.4, poise: 4, xp: 0, altin: 0 },
  kure0: { ad: 'Altın Küre', model: null, esya: [], olcek: 1, can: 70, hiz: 0, r: 0.8, poise: 9999, xp: 0, altin: 0 },
  kure1: { ad: 'Turkuaz Küre', model: null, esya: [], olcek: 1, can: 70, hiz: 0, r: 0.8, poise: 9999, xp: 0, altin: 0 },
  // patronlar
  mezarci: { ad: 'Mezarcı', patron: true, model: 'k_Skeleton_Warrior', esya: ['2H_Axe'], olcek: 1.9, can: 3600, hiz: 2.9, r: 1.05, poise: 260, xp: 90, altin: 60 },
  kizil: { ad: 'Kızıl Muhafız', patron: true, model: 'k_Skeleton_Warrior', esya: ['1H_Sword', 'Spike_Shield'], renk: '#c9402c', olcek: 1.65, can: 3700, hiz: 3.1, r: 0.95, poise: 240, xp: 70, altin: 45, onKalkan: true },
  mavi: { ad: 'Mavi Muhafız', patron: true, model: 'k_Skeleton_Warrior', esya: ['1H_Sword', 'Spike_Shield'], renk: '#3c74c9', olcek: 1.65, can: 3700, hiz: 3.1, r: 0.95, poise: 240, xp: 70, altin: 45, onKalkan: true },
  katip: { ad: 'Kemik Büyücü', patron: true, model: 'k_Skeleton_Mage', esya: ['2H_Staff', 'Spellbook_open'], renk: '#8d5cc9', olcek: 1.7, can: 9000, hiz: 2.6, r: 0.9, poise: 300, xp: 170, altin: 90 },
  kopya: { ad: 'Kemik Büyücü', model: 'k_Skeleton_Mage', esya: ['2H_Staff', 'Spellbook_open'], renk: '#8d5cc9', olcek: 1.7, can: 40, hiz: 2.6, r: 0.9, poise: 9999, xp: 0, altin: 0 },
  kral: { ad: 'Unutulan Kral', patron: true, model: 'k_Skeleton_Warrior', esya: ['2H_Sword'], renk: '#c9a23c', olcek: 2.2, can: 12500, hiz: 3, r: 1.2, poise: 420, xp: 0, altin: 0 },
};
export const KAT_CAN = [1.3, 2.1, 3.2, 4.6];
export const KAT_HASAR = [1.45, 2.15, 2.9, 3.7];
export const SECKINLER = {
  ofkeli: { ad: 'Öfkeli', renk: '#ff5a3c', hiz: 1.3, hasar: 1.2, can: 1.9 },
  zirhli: { ad: 'Zırhlı', renk: '#b9c4d0', hiz: 0.95, hasar: 1.1, can: 2.7 },
  buzlu: { ad: 'Ayazlı', renk: '#7fd8ff', hiz: 1, hasar: 1.1, can: 2, etki: 'buz' },
  alevli: { ad: 'Alevli', renk: '#ffa03c', hiz: 1, hasar: 1.15, can: 2 },
};
export const ZORLUK = {
  oyku: { ad: 'Öykü', hasar: 0.55, can: 0.8 }, normal: { ad: 'Yiğit', hasar: 1, can: 1 }, kabus: { ad: 'Kâbus', hasar: 1.5, can: 1.35 },
};

// ---- Karşılaşmalar: kat -> basamak -> seçenekler -> dalgalar [[tür, adet], ...] ----
export const KARSILASMA = [
  [ // Kat 1
    [[[['iskelet', 3]], [['iskelet', 2]]]],
    [[[['iskelet', 4]], [['iskelet', 3], ['okcu', 1]], [['okcu', 1], ['iskelet', 3]]], [[['iskelet', 5]], [['okcu', 2], ['iskelet', 1]], [['iskelet', 4]]]],
    [[[['savasci', 1], ['iskelet', 3]], [['okcu', 2], ['iskelet', 2]], [['savasci', 1], ['okcu', 1]]], [[['savasci', 2]], [['iskelet', 4], ['okcu', 1]], [['savasci', 1], ['iskelet', 2]]]],
    [[[['iskelet', 4], ['barutcu', 1]], [['barutcu', 2], ['okcu', 1]], [['savasci!', 1], ['okcu', 2]]]],
  ],
  [ // Kat 2
    [[[['savasci', 1], ['iskelet', 3]], [['hancerli', 2], ['okcu', 1]], [['hancerli', 2], ['iskelet', 2]]]],
    [[[['hancerli', 3]], [['barutcu', 3], ['okcu', 1]], [['savasci', 2], ['hancerli', 1]]]],
    [[[['buyucu', 2], ['iskelet', 4]], [['savasci', 2], ['buyucu', 1]], [['hancerli', 3], ['okcu', 1]]], [[['iskelet', 6]], [['buyucu', 2], ['hancerli', 2]], [['savasci', 2], ['barutcu', 2]]]],
    [[[['okcu', 2], ['barutcu', 2]], [['savasci', 2], ['buyucu', 1]], [['dev!', 1], ['iskelet', 3]]]],
  ],
  [ // Kat 3
    [[[['buyucu', 2], ['iskelet', 4]], [['cagirici', 1], ['savasci', 1]], [['hancerli', 3], ['okcu', 1]]]],
    [[[['hancerli', 3], ['okcu', 2]], [['cagirici', 1], ['barutcu', 3]], [['dev', 1], ['okcu', 1]]], [[['savasci', 2], ['buyucu', 2]], [['cagirici', 1], ['hancerli', 3]], [['dev', 1], ['buyucu', 1]]]],
    [[[['dev', 1], ['buyucu', 2]], [['cagirici', 2], ['iskelet', 3]], [['savasci', 3], ['okcu', 2]]]],
    [[[['barutcu', 4], ['hancerli', 1]], [['dev', 1], ['hancerli', 2]], [['cagirici!', 1], ['savasci', 2], ['okcu', 1]]]],
  ],
  [ // Kat 4
    [[[['madenci', 4]], [['madenci', 3], ['okcu', 2]], [['dev', 1], ['madenci', 1]]]],
    [[[['madenci', 3], ['barutcu', 3]], [['dev', 1], ['madenci', 2]], [['cagirici', 1], ['hancerli', 3]]]],
    [[[['savasci', 2], ['cagirici', 1], ['okcu', 1]], [['hancerli', 3], ['madenci', 3]], [['dev', 1], ['buyucu', 2]]]],
    [[[['madenci', 4], ['buyucu', 2]], [['dev', 1], ['barutcu', 3]], [['dev!', 1], ['cagirici', 1], ['madenci', 2]]]],
  ],
];
// Ocağı koruma odasında gelen dalgalar
export const AYIN_DALGA = [['iskelet', 'iskelet', 'okcu'], ['iskelet', 'hancerli', 'savasci'], ['iskelet', 'hancerli', 'buyucu', 'barutcu'], ['madenci', 'madenci', 'barutcu', 'okcu']];

export const BASARIMLAR = [
  { id: 'z_ilkkat', ad: 'Kuyunun Dibi', aciklama: 'Mezarcı\'yı yen.' },
  { id: 'z_muhafiz', ad: 'Nöbet Bitti', aciklama: 'İkiz Muhafızları yen.' },
  { id: 'z_katip', ad: 'Yırtık Sayfa', aciklama: 'Kemik Büyücü\'yü yen.' },
  { id: 'z_kral', ad: 'Adın Buydu', aciklama: 'Unutulan Kral\'a adını geri ver.' },
  { id: 'z_kapi', ad: 'On İki Ad', aciklama: 'Kapıyı aç ve adları oku.' },
  { id: 'z_muhur', ad: 'Sessiz Kuyu', aciklama: 'Mührü yenile.', gizli: true },
  { id: 'z_kunye', ad: 'Eksik Yok', aciklama: 'On iki künyenin hepsini bul.' },
  { id: 'z_birlesim', ad: 'İki Kişilik Büyü', aciklama: 'Dört farklı birleşim yap.' },
  { id: 'z_merhamet', ad: 'Yol Ver', aciklama: 'Kaçanların hiçbirine dokunmadan bir katı bitir.', gizli: true },
  { id: 'z_dusmeden', ad: 'Ayakta', aciklama: 'Kimse yere düşmeden bir katı bitir.' },
  { id: 'z_efsane', ad: 'Dedelerden Kalma', aciklama: 'Efsane bir eşya kuşan.' },
  { id: 'z_gizli', ad: 'Duvarın Ardı', aciklama: 'Üç gizli oda bul.' },
];
export const KAT_SURE = [[540, 780], [540, 780], [540, 780], [600, 900]]; // madalya: [altın, gümüş] sn
