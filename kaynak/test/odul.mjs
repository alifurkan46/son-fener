// node test/odul.mjs  -> ödül mantığı birim testleri
import assert from 'node:assert/strict';
import { Odul, duzelt, bosDurum, URUNLER, TURLER, GOREVLER, FENER_BASARIMLARI, KATLAR, gununGorevleri, hediyeMiktari, kozmetikDogrula, kozmetikPaketi, gunFarki, VARSAYILAN, URUN } from '../src/odul/index.js';
class Depo { m = new Map(); dolu = false; getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } setItem(k, v) { if (this.dolu) throw new Error('QuotaExceeded'); this.m.set(k, String(v)); } removeItem(k) { this.m.delete(k); } }
const GUN = 864e5; let an = new Date(2026, 11, 23, 21, 0).getTime();
const oyunlar = KATLAR.map((id) => ({ id, ad: 'Oyun ' + id, basarimlar: Array.from({ length: 9 }, (_, i) => ({ id: 'b' + i, ad: `B${i}`, aciklama: '-', gizli: i === 8 })) }));
const kur = (depo = new Depo()) => new Odul({ depo, oyunlar, simdi: () => an });
let n = 0; const dene = async (ad, f) => { await f(); n++; console.log('  tamam', ad); };

await dene('katalog', () => {
  assert(URUNLER.length >= 40); assert.equal(new Set(URUNLER.map((u) => u.id)).size, URUNLER.length);
  assert(URUNLER.filter((u) => u.fiyat > 0).length >= 40);
  for (const u of URUNLER) { assert(TURLER.some((t) => t.id === u.tur), u.id); assert(u.ad && Number.isInteger(u.fiyat)); assert.match(u.id, /^[a-z]+\.[a-z0-9]+$/); if (u.kosul?.biten && u.kosul.biten !== 'hepsi') assert(KATLAR.includes(u.kosul.biten)); }
  for (const t in VARSAYILAN) assert.equal(URUN.get(VARSAYILAN[t]).fiyat, 0);
  const l = kur().basarimListesi(); assert(l.toplam >= 50); assert.equal(l.toplam, FENER_BASARIMLARI.length + 45);
});
await dene('ışık ve satın alma', () => {
  const o = kur(); assert.equal(o.satinAl('fener.kor').neden, 'isik'); assert.equal(o.satinAl('fener.kor').eksik, 80);
  o.isikEkle(100); const once = o.d.isik; assert(o.satinAl('fener.kor').tamam); assert.equal(o.kozmetik().fener, '#ff8a4a');
  assert(o.d.isik >= once - 80); assert.equal(o.satinAl('fener.kor').neden, 'sahip'); assert(o.d.basarim['kule.alisveris_1']);
  assert.equal(o.satinAl('fener.safak').neden, 'kilit'); o.isikEkle(5000); o.oyunBitti('fener', { son: 'safak' }); assert(o.satinAl('fener.safak').tamam);
  assert.equal(o.satinAl('yok.boyle').neden, 'yok'); assert.equal(o.tak('kaban.gece'), false); assert.equal(o.isikEkle(-50), 0); assert.equal(o.isikEkle(NaN), 0);
});
await dene('oyun ışığı tavanı', () => { const o = kur(); o.oturumBasla(); let t = 0; for (let i = 0; i < 100; i++) t += o.oyunIsigi(99999, 'x'); assert.equal(t, 2500); o.oturumBasla(); assert.equal(o.oyunIsigi(10), 10); });
await dene('madalya', () => {
  const o = kur(); assert.equal(o.bolumBitti('fener', { bolum: 'b1', madalya: 'bronz' }).isik, 30);
  assert.equal(o.bolumBitti('fener', { bolum: 'b1', madalya: 'altin' }).yeniRekor, true); assert.equal(o.d.madalya.fener.b1, 'altin');
  o.bolumBitti('fener', { bolum: 'b1', madalya: 'bronz' }); assert.equal(o.d.madalya.fener.b1, 'altin');
  o.bolumBitti('fener', { bolum: '__proto__', madalya: 'yakut' }); assert.equal(o.d.madalya.fener.bolum, 'bronz'); assert.equal(({}).bolum, undefined);
  assert.equal(o.bolumBitti('baska', {}).isik, 0);
});
await dene('başarım bir kez', () => { const o = kur(); const h = []; o.dinle((x) => h.push(x)); assert(o.basarimVer('zindan', 'b8')); assert(!o.basarimVer('zindan', 'b8')); assert(!o.basarimVer('zindan', 'yok')); assert(!o.basarimVer('olmayan', 'b1')); assert.equal(h.filter((x) => x.tur === 'basarim').length, 1); assert(o.d.isik >= 40); });
await dene('günlük hediye ve seri', () => {
  const o = kur(); const bas = an; assert(o.hediyeDurumu().var); assert.equal(o.hediyeAl(), hediyeMiktari(1)); assert.equal(o.hediyeAl(), 0);
  for (let i = 2; i <= 7; i++) { an += GUN; assert.equal(o.hediyeAl(), hediyeMiktari(i)); } assert.equal(o.d.gunluk.seri, 7); assert(o.d.basarim['kule.seri_7']);
  an += 2 * GUN; assert(o.hediyeDurumu().kirildi); assert.equal(o.hediyeAl(), hediyeMiktari(1)); assert.equal(o.d.gunluk.enUzun, 7);
  an -= 5 * GUN; assert.equal(o.hediyeAl(), 0, 'saat geri alınınca hediye yok'); an = bas;
});
await dene('günlük görevler', () => {
  const o = kur(); const g = o.gorevler(); assert.equal(g.length, 3); assert.equal(new Set(g.map((x) => x.id)).size, 3); assert.deepEqual(gununGorevleri('2026-12-23'), gununGorevleri('2026-12-23'));
  const gorulen = new Set(); for (let i = 0; i < 60; i++) { const l = gununGorevleri(`2026-0${1 + (i % 9)}-${10 + (i % 18)}`); l.forEach((x) => gorulen.add(x)); assert.equal(new Set(l).size, 3); } assert(gorulen.size >= GOREVLER.length - 2);
  for (const x of g) o.olay(x.olay, x.hedef); assert(o.gorevler().every((x) => x.bitti)); assert.equal(o.d.sayac.gorev, 3);
  const eski = an; an += GUN; assert(o.gorevler().every((x) => !x.bitti && x.n === 0)); an = eski;
});
await dene('fener katları ve gizli mesaj', () => {
  const o = kur(); const h = []; o.dinle((x) => h.push(x.tur)); for (const k of KATLAR) { assert(!o.sonMesajHazir); o.oyunBitti(k, { son: 's' }); }
  assert(o.sonMesajHazir); assert.equal(h.filter((x) => x === 'kat').length, 5); assert.equal(h.filter((x) => x === 'tamFener').length, 1); assert(o.d.basarim['kule.fener_tam']); o.oyunBitti('fener', { son: 's' }); assert.equal(h.filter((x) => x === 'tamFener').length, 1);
});
await dene('kaydet, yeniden aç, bozuk kayıt, yedek', () => {
  const dp = new Depo(); let o = kur(dp); o.adVer('  Ali   Rıza  '); o.isikEkle(500); o.isikEkle(1); o = kur(dp); assert.equal(o.d.ad, 'Ali Rıza'); assert(o.d.isik >= 501);
  dp.m.set('sonfener-profil', '{bozuk'); o = kur(dp); assert.equal(o.d.ad, 'Ali Rıza', 'yedekten döner'); dp.m.set('sonfener-profil', '[]'); dp.m.set('sonfener-profil-yedek', 'null'); assert.equal(kur(dp).d.isik, 0);
  for (const kotu of [null, 5, 'x', [], { isik: '9', sahip: 7, takili: [], basarim: { a: {} }, madalya: { fener: 3 }, gunluk: { gorev: [null, { id: 'yok' }] }, sayac: { __proto__: 1 }, biten: { fener: null } }]) { const d = duzelt(kotu); assert.equal(typeof d.isik, 'number'); assert(d.sahip.includes('fener.amber')); }
});
await dene('depo dolu/kapalı', () => { const dp = new Depo(); const o = kur(dp); let u = 0; o.dinle((h) => { if (h.tur === 'depo') u++; }); dp.dolu = true; o.isikEkle(10); o.isikEkle(10); assert.equal(u, 1); assert(o.d.isik >= 20); const k = new Odul({ depo: { getItem() { throw 1; }, setItem() { throw 1; } }, oyunlar }); k.isikEkle(5); assert.equal(k.d.isik >= 5, true); });
await dene('yalnız yedek sığmıyorsa uyarı bir kez', () => { const dp = new Depo(), y = dp.setItem.bind(dp); dp.setItem = (k, v) => { if (k.endsWith('yedek')) throw new Error('QuotaExceeded'); y(k, v); }; const o = kur(dp); let u = 0; o.dinle((h) => { if (h.tur === 'depo') u++; }); for (let i = 0; i < 5; i++) o.isikEkle(5); assert.equal(u, 1); assert.equal(kur(dp).d.isik, o.d.isik); });
await dene('oyun kaydı', () => { const o = kur(); assert(o.kayitYaz('miras', { gun: 3 })); assert.deepEqual(o.kayitOku('miras'), { gun: 3 }); assert(!o.kayitYaz('miras', 'x')); assert(!o.kayitYaz('diger', {})); assert(!o.kayitYaz('miras', { s: 'x'.repeat(2e6) })); assert.equal(o.kayitOku('fener'), null); });
await dene('dışa/içe aktarma', async () => {
  const o = kur(); o.adVer('Çağrı Şükrü'); o.isikEkle(1234); o.kayitYaz('miras', { ad: 'ğüşıöç', l: Array(5000).fill(1) }); const kod = await o.kodVer(); assert(kod.startsWith('SF1.')); assert(kod.length < 4000, 'kod kısa: ' + kod.length);
  const y = kur(); y.kayitYaz('zindan', { a: 1 }); const r = await y.kodOku(' ' + kod.slice(0, 50) + '\n' + kod.slice(50)); assert(r.tamam); assert.equal(r.ozet.ad, 'Çağrı Şükrü'); assert.equal(y.d.isik, 0); r.uygula(); assert.equal(y.d.isik, o.d.isik); assert.equal(y.kayitOku('miras').ad, 'ğüşıöç'); assert.equal(y.kayitOku('zindan'), null);
  assert.equal((await y.kodOku(kod.slice(0, -4))).neden, 'eksik'); assert.equal((await y.kodOku('selam')).neden, 'bicim'); assert.equal((await y.kodOku('')).tamam, false);
});
await dene('kozmetik doğrulama', () => {
  const v = kozmetikDogrula({ fener: 'red;}</style>', kaban: '#ABCDEF', sapka: 'bere', iz: '<b>', unvan: '<img>', ifade: ['selam', 'yok', 5, 'halay', 'halay'], ek: 1 });
  assert.equal(v.fener, '#ffc866'); assert.equal(v.kaban, '#ABCDEF'); assert.equal(v.sapka, 'bere'); assert.equal(v.iz, null); assert.equal(v.unvan, 'Yolcu'); assert.deepEqual(v.ifade, ['selam', 'halay']); assert.equal(v.ek, undefined);
  assert.deepEqual(kozmetikDogrula(null), kozmetikPaketi({}, [])); const o = kur(); assert.deepEqual(kozmetikDogrula(JSON.parse(JSON.stringify(o.kozmetik()))), o.kozmetik());
});
assert.equal(gunFarki('2026-03-28', '2026-03-30'), 2); assert.equal(bosDurum().surum, 1);
console.log(`odul: ${n} test tamam`);
