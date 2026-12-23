// Dükkân: yalnız oyunda kazanılan "ışık" ile alınır. Gerçek para yoktur, rastgele kutu yoktur.
// fiyat 0 = baştan sende. kosul: { biten:'fener' } | { biten:'hepsi' } | { basarim: 12 }
export const TURLER = [
  { id: 'fener', ad: 'Fener ışığı', ozet: 'Elindeki fenerin ve adının yanındaki alevin rengi.' },
  { id: 'kaban', ad: 'Kaban', ozet: 'Kıyıda ve oyunlarda giydiğin kabanın rengi.' },
  { id: 'atki', ad: 'Atkı', ozet: 'Rüzgârda sallanan atkının rengi.' },
  { id: 'sapka', ad: 'Şapka', ozet: 'Fırtınada bile uçmaz.' },
  { id: 'iz', ad: 'İz', ozet: 'Yürürken arkanda bıraktığın küçük izler.' },
  { id: 'araba', ad: 'Araba boyası', ozet: 'Boğaz Gecesi’ndeki arabanın rengi.' },
  { id: 'silah', ad: 'Silah parıltısı', ozet: 'Kılıçta, yayda ve Kızıl İstasyon’daki silahlarda görünen ışıltı.' },
  { id: 'ifade', ad: 'İfadeler', ozet: 'İfade çarkına eklenen yeni hareketler.' },
  { id: 'unvan', ad: 'Unvan', ozet: 'Adının altında görünür.' },
];
const r = (tur, id, ad, fiyat, renk, ek) => ({ id: `${tur}.${id}`, tur, ad, fiyat, renk, ...ek });
const m = (tur, id, ad, fiyat, ek) => ({ id: `${tur}.${id}`, tur, ad, fiyat, ...ek });
export const URUNLER = [
  r('fener', 'amber', 'Gaz Lambası', 0, '#ffc866'),
  r('fener', 'kor', 'Kor Ateşi', 80, '#ff8a4a'),
  r('fener', 'deniz', 'Deniz Camı', 80, '#7fe3d0'),
  r('fener', 'ay', 'Ay Işığı', 120, '#cfe4ff'),
  r('fener', 'lavanta', 'Lavanta', 120, '#c3a6ff'),
  r('fener', 'erguvan', 'Erguvan', 160, '#ff8fc0'),
  r('fener', 'yakamoz', 'Yakamoz', 260, '#4fd2ff'),
  r('fener', 'safak', 'Şafak', 400, '#ffe3a8', { kosul: { biten: 'fener' } }),

  r('kaban', 'lacivert', 'Gemici Laciverti', 0, '#2f4a6d'),
  r('kaban', 'hardal', 'Hardal Yağmurluk', 90, '#e0a92e'),
  r('kaban', 'cam', 'Çam Yeşili', 90, '#3d6b4f'),
  r('kaban', 'kiremit', 'Kiremit', 90, '#b2523a'),
  r('kaban', 'krem', 'Yelken Bezi', 130, '#e6d8b8'),
  r('kaban', 'murdum', 'Mürdüm', 130, '#6b3f64'),
  r('kaban', 'gece', 'Gece Nöbeti', 180, '#1c2230'),
  r('kaban', 'turkuaz', 'Turkuaz', 180, '#2aa5a0'),

  r('atki', 'kizil', 'Kızıl Yün', 0, '#c8452f'),
  r('atki', 'mavi', 'Boğaz Mavisi', 60, '#4b8fd0'),
  r('atki', 'yesil', 'Yosun', 60, '#7c9c4a'),
  r('atki', 'beyaz', 'Köpük Beyazı', 60, '#f3efe2'),
  r('atki', 'mor', 'Menekşe', 90, '#8d63c4'),
  r('atki', 'altin', 'Sırma', 220, '#e7b94c'),

  m('sapka', 'yok', 'Şapkasız', 0),
  m('sapka', 'bere', 'Yün Bere', 100, { renk: '#b8432f' }),
  m('sapka', 'kasket', 'Balıkçı Kasketi', 120, { renk: '#5a5f66' }),
  m('sapka', 'muslu', 'Yağmur Şapkası', 150, { renk: '#e0a92e' }),
  m('sapka', 'kaptan', 'Kaptan Şapkası', 320, { renk: '#f1ead8' }),
  m('sapka', 'tuy', 'Martı Tüyü', 240, { renk: '#f7f4ea' }),
  m('sapka', 'tac', 'Unutulan Taç', 600, { renk: '#e9b949', kosul: { biten: 'zindan' } }),

  m('iz', 'yok', 'İz yok', 0),
  m('iz', 'kivilcim', 'Kıvılcım', 120, { renk: '#ffb14a' }),
  m('iz', 'kopuk', 'Deniz Köpüğü', 120, { renk: '#d8f3f2' }),
  m('iz', 'atesbocegi', 'Ateşböceği', 200, { renk: '#d6ff7a' }),
  m('iz', 'kar', 'Kar Tanesi', 200, { renk: '#e8f5ff' }),
  m('iz', 'yildiz', 'Yıldız Tozu', 420, { renk: '#ffe6a1', kosul: { basarim: 15 } }),

  r('araba', 'inci', 'İnci Beyazı', 0, '#e9e6dc'),
  r('araba', 'nar', 'Nar Kırmızısı', 100, '#b3202c'),
  r('araba', 'petrol', 'Petrol Mavisi', 100, '#14566b'),
  r('araba', 'taksi', 'İskele Sarısı', 140, '#f2b81c'),
  r('araba', 'nane', 'Nane', 140, '#8fd6b4'),
  r('araba', 'gece', 'Gece Siyahı', 180, '#14161c'),
  r('araba', 'neon', 'Neon Pembe', 260, '#ff3f9a'),
  r('araba', 'altin', 'Usta Neco Altını', 500, '#d6a23a', { kosul: { biten: 'bogaz' } }),

  r('silah', 'celik', 'Çıplak Çelik', 0, '#c9d3da'),
  r('silah', 'alev', 'Alev', 140, '#ff7a2f'),
  r('silah', 'buz', 'Buz', 140, '#8fe0ff'),
  r('silah', 'zehir', 'Yosun Zehri', 180, '#9cf05a'),
  r('silah', 'mor', 'Gece Moru', 180, '#b071ff'),
  r('silah', 'mars', 'Mars Tozu', 420, '#ff4d3a', { kosul: { biten: 'istasyon' } }),

  m('ifade', 'selam', 'Selam', 0, { soz: 'Selam!' }),
  m('ifade', 'gel', 'Buraya gel', 0, { soz: 'Buraya gel!' }),
  m('ifade', 'bekle', 'Bekle', 0, { soz: 'Bekle biraz.' }),
  m('ifade', 'tamam', 'Tamam', 0, { soz: 'Tamam!' }),
  m('ifade', 'yardim', 'Yardım', 0, { soz: 'Yardım et!' }),
  m('ifade', 'sagol', 'Sağ ol', 0, { soz: 'Sağ ol!' }),
  m('ifade', 'alkis', 'Alkış', 70, { soz: 'Bravo sana!' }),
  m('ifade', 'kahkaha', 'Kahkaha', 70, { soz: 'Ha ha ha!' }),
  m('ifade', 'kalp', 'Kalpten', 90, { soz: 'İyi ki varsın.' }),
  m('ifade', 'cay', 'Çay molası', 120, { soz: 'Bir çay içsek mi?' }),
  m('ifade', 'marti', 'Martı', 160, { soz: 'Gaak! Gaak!' }),
  m('ifade', 'halay', 'Halay', 240, { soz: 'Haydi halaya!' }),

  m('unvan', 'yolcu', 'Yolcu', 0),
  m('unvan', 'mico', 'Miço', 40),
  m('unvan', 'balikci', 'Gece Balıkçısı', 80),
  m('unvan', 'pusula', 'Pusulası Şaşmış', 80),
  m('unvan', 'cayci', 'Baş Çaycı', 120),
  m('unvan', 'dumenci', 'Dümenci', 160),
  m('unvan', 'firtina', 'Fırtına Gören', 220),
  m('unvan', 'hurdaci', 'Hurdacı Torunu', 260, { kosul: { biten: 'miras' } }),
  m('unvan', 'kaptan', 'Kaptan', 350),
  m('unvan', 'bekci', 'Fener Bekçisi', 700, { kosul: { biten: 'hepsi' } }),
];
export const URUN = new Map(URUNLER.map((u) => [u.id, u]));
export const VARSAYILAN = { fener: 'fener.amber', kaban: 'kaban.lacivert', atki: 'atki.kizil', sapka: 'sapka.yok', iz: 'iz.yok', araba: 'araba.inci', silah: 'silah.celik', unvan: 'unvan.yolcu' };
export const COKLU = 'ifade'; // sahip olunanların hepsi çarkta görünür

// Takılı ürünlerden, oyunlara ve eşe giden düz paket.
export function kozmetikPaketi(takili = {}, sahip = []) {
  const u = (tur) => URUN.get(takili[tur])?.tur === tur ? URUN.get(takili[tur]) : URUN.get(VARSAYILAN[tur]);
  const kisa = (x) => x.id.split('.')[1];
  const iz = u('iz'), sapka = u('sapka');
  return {
    fener: u('fener').renk, kaban: u('kaban').renk, atki: u('atki').renk,
    sapka: kisa(sapka) === 'yok' ? null : kisa(sapka), sapkaRenk: sapka.renk || null,
    iz: kisa(iz) === 'yok' ? null : kisa(iz), izRenk: iz.renk || null,
    araba: u('araba').renk, silah: u('silah').renk, unvan: u('unvan').ad,
    ifade: sahip.filter((s) => URUN.get(s)?.tur === 'ifade').map((s) => s.split('.')[1]),
  };
}
// Ağdan gelen paket güvenilmez: renkler, adlar ve listeler katalogla sınırlanır.
export function kozmetikDogrula(k) {
  const v = kozmetikPaketi({}, []);
  if (!k || typeof k !== 'object') return v;
  const renk = (x, y) => (typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x) ? x : y);
  const secenek = (tur, x) => (typeof x === 'string' && x !== 'yok' && URUN.has(`${tur}.${x}`) ? x : null);
  for (const a of ['fener', 'kaban', 'atki', 'araba', 'silah']) v[a] = renk(k[a], v[a]);
  v.sapka = secenek('sapka', k.sapka); v.sapkaRenk = v.sapka ? URUN.get('sapka.' + v.sapka).renk : null;
  v.iz = secenek('iz', k.iz); v.izRenk = v.iz ? URUN.get('iz.' + v.iz).renk : null;
  v.unvan = URUNLER.some((u) => u.tur === 'unvan' && u.ad === k.unvan) ? k.unvan : v.unvan;
  v.ifade = Array.isArray(k.ifade) ? [...new Set(k.ifade)].filter((x) => secenek('ifade', x)).slice(0, 24) : [];
  return v;
}
