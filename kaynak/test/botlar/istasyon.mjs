// KIZIL İSTASYON bot testi. İki bot, 80 ms gecikme, gerçek girdiler.
//   node test/botlar/istasyon.mjs               -> bütün senaryolar, paralel süreçler
//   --insan: geç tepki veren, titrek nişan alan, saldırıların yarısından kaçamayan botlar (denge ölçümü)
//   --acemi: hiç geliştirme almayan, çok ıskalayan, kaçmayan ikili; yine de bitirebilmeli
//   node test/botlar/istasyon.mjs <ad>          -> tek senaryo (ayrıntılı döküm: --dok)
import assert from 'node:assert/strict'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { IstasyonSim, SIRA } from '../../src/oyunlar/istasyon/sim.js'; import { Cift } from './istasyon-cift.mjs'; import { Bot } from './istasyon-bot.mjs';
const SEN = {
  inis: { bolum: 'inis', ters: false, gunluk: true, kop: [70, 'ayni'] }, 'inis-ters': { bolum: 'inis', ters: true, hacker: 1 },
  firtina: { bolum: 'firtina', ters: false, gunluk: true }, 'firtina-ters': { bolum: 'firtina', ters: true, kop: [60, 'yeni'] },
  sera: { bolum: 'sera', ters: false, gunluk: true, kop: [80, 'yeni'] }, 'sera-ters': { bolum: 'sera', ters: true, hacker: 1 },
  kuyu: { bolum: 'kuyu', ters: false, gunluk: true, atlar: true }, 'kuyu-ters': { bolum: 'kuyu', ters: true, kop: [50, 'yeni'] },
  'turna-bes': { bolum: 'turna', ters: false, gunluk: true, secim: ['birak', 'birak'], son: 'bes', kop: [75, 'yeni'] }, 'turna-iki': { bolum: 'turna', ters: true, hacker: 1, secim: ['otur', 'otur'], son: 'iki' },
  'turna-bos': { bolum: 'turna', ters: false, secim: ['birak', 'otur'], son: 'bos' },
  // her robotlu adımda önce ikisi de bilerek yenilir, kayıt noktasından dönüp yine bitirir
  'yenilgi-inis': { bolum: 'inis', yenil: true }, 'yenilgi-firtina': { bolum: 'firtina', yenil: true, ters: true }, 'yenilgi-sera': { bolum: 'sera', yenil: true }, 'yenilgi-kuyu': { bolum: 'kuyu', yenil: true, ters: true }, 'yenilgi-turna': { bolum: 'turna', yenil: true, secim: ['otur', 'birak'], son: 'bos' },
  'umursamaz-sera': { bolum: 'sera', umursamaz: true }, // eşini hiç kaldırmayan ikili: düşen 24 sn sonra kendi kalkar
  gecis: { bolum: 'inis', gecis: true, ters: true }, // 1. görev biter, ara ekranı, 2. görev aynı sim'de başlar
};
export function oyna(ad, { dok = false, tohum = (Math.random() * 1e9) | 0, hata, tepki, insan, acemi, enSn = 1500 } = {}) {
  const S = SEN[ad], c = new Cift(IstasyonSim, { tohum, secenek: { bolum: S.bolum, kayit: S.kayit || null } }), kanal = {}; const roller = S.ters ? ['aras', 'deniz'] : ['deniz', 'aras'];
  const bot = [0, 1].map((i) => new Bot(i ? c.b : c.a, kanal, { rol: roller[i], secim: S.secim?.[i], gunluk: S.gunluk && i === 1, hacker: S.hacker || 0, ...(hata ? { hata } : null), ...(tepki ? { tepki } : null), ...(insan ? { hata: 5, tepki: 0.7, kacma: 0.4, oku: 6, kosma: 0.5 } : null), ...(acemi ? { hata: 9, tepki: 1.3, kacma: 0.12, oku: 8, kosma: 0.3, gelistir: false } : null) })); for (const b of bot) { b.atlar = S.atlar; b.umursamaz = S.umursamaz; if (S.yenil) b.pasif = () => { const a = c.a.harita.adimlar[c.a.ortak.adim], k = c.a.bolum + c.a.ortak.adim; if (!(a.dalgalar || a.sizinti || a.tur === 'patron') || yenildi.has(k) || c.a.ad?.bitti) return false; if (a.tetik && !c.a.ortak.dalga) return false; pasT[k] = (pasT[k] || 0) + 1 / 120; if (pasT[k] > 70) { rob.add(a.id); return false; } return true; }; } const yenildi = new Set(), pasT = {}, rob = new Set();
  const say = {}, sure = {}, olay = [{}, {}]; let son = null, bitti = null, adimT = 0, kopT = null, kopHal = 0, yenilgi = 0, dusus = 0, enKare = 0, kaydet = 0, ipucu = 0, uyum = []; const t0 = performance.now();
  const kur = (sim, i) => sim.dinle((a, v) => { olay[i][a] = (olay[i][a] || 0) + 1; if (i) return; if (dok && ['gorev', 'dalga', 'dustu', 'kalkti', 'yenildik', 'ipucu', 'kaleEvre', 'parcaKoptu', 'sifreYanlis', 'bolumSonu', 'basarim', 'gunluk', 'kuleTamam'].includes(a)) console.log((c.a.t | 0) + 's', a, JSON.stringify(v).slice(0, 150)); if (a === 'adimBitti') { sure[v.id] = Math.round(c.a.t - adimT); adimT = c.a.t; } if (a === 'yenildik') { yenilgi++; yenildi.add(c.a.bolum + c.a.ortak.adim); } if (a === 'dustu') dusus++; if (a === 'ipucu') ipucu++; if (a === 'kaydet') { kaydet++; JSON.stringify(v); } if (a === 'bolumSonu') { say.sonuc = v; if (!S.gecis && !v.son) bitti = 'bolum'; } if (a === 'oyunSonu') { son = v; bitti = 'oyun'; } if (a === 'bolumBasladi' && S.gecis && v.bolum !== S.bolum) say.gecti = c.a.t; }); kur(c.a, 0); kur(c.b, 1);
  let g = [{}, {}], ek = 0; const enAdim = (enSn * 60) | 0;
  for (let i = 0; i < enAdim; i++) {
    if (S.kop && kopHal === 0 && c.a.t > S.kop[0] && c.a.ortak.asama === 'oyun') { c.kop(); kopHal = 1; kopT = c.an; if (dok) console.log((c.a.t | 0) + 's KOPTU', c.a.ortak.gorev); }
    if (kopHal === 1 && c.an - kopT > 4) { const once = { v: c.a.v.size, adim: c.a.ortak.adim, p: [...c.a.oy[1].p] }; c.don(S.kop[1] === 'yeni'); if (S.kop[1] === 'yeni') { bot[1].bagla(c.b); kur(c.b, 1); } kopHal = 2; say.kop = once; }
    if (kopHal === 2 && c.an - kopT > 4.4) { kopHal = 3; assert.equal(c.b.ortak.adim, say.kop.adim, 'dönünce aynı adım'); assert(c.b.v.size > 2, 'varlıklar geldi'); if (S.kop[1] === 'yeni') assert(Math.hypot(c.b.oy[1].p[0] - say.kop.p[0], c.b.oy[1].p[2] - say.kop.p[2]) < 6, 'misafir kaldığı yerde: ' + c.b.oy[1].p + ' / ' + say.kop.p); }
    g = kopHal === 1 ? [{}, {}] : bot.map((b) => b.dusun(1 / 60)); const k0 = performance.now(); c.adim(g[0], g[1]); enKare = Math.max(enKare, performance.now() - k0);
    for (const s of [c.a, c.b]) for (const o of s.oy) if (!o.p.every(Number.isFinite) || !Number.isFinite(o.yaw)) throw new Error('bozuk konum');
    if (S.gecis && say.gecti && c.a.t > say.gecti + 12) bitti ||= 'gecis'; if (bitti && ++ek > 30) break;
  }
  const kal = c.a.harita.adimlar[c.a.ortak.adim]; assert(bitti, `${ad}: bitmedi, takılan adım: ${kal?.id} t=${c.a.t | 0} ipucu=${c.a.ortak.ipucu} p0=${c.a.oy[0].p.map((x) => x | 0)} p1=${c.b.oy[1].p.map((x) => x | 0)}`);
  // host ve misafir aynı dünyayı görüyor mu
  for (let i = 0; i < 40; i++) c.adim({}, {}); const sade = (s) => { const m = {}; for (const [id, v] of s.v) if (v.t !== 'dusman') m[id] = JSON.stringify(v, Object.keys(v).sort()); return m; }; c.a._yayinla(); for (let i = 0; i < 12; i++) c.adim({}, {}); const A = sade(c.a), B = sade(c.b); if (c.a.ortak.asama !== 'oyun') assert.deepEqual(Object.keys(B).sort(), Object.keys(A).sort(), 'varlık kümesi'); assert.deepEqual(c.b.ortak.gunluk, c.a.ortak.gunluk); assert.equal(c.b.ortak.bolum, c.a.ortak.bolum); assert.equal(c.b.bolum, c.a.bolum); assert.deepEqual(c.b.ortak.gel, c.a.ortak.gel);
  for (const a in olay[0]) if (['konus', 'bolumSonu', 'gorev', 'oyunSonu'].includes(a) && !S.kop) assert.equal(olay[1][a], olay[0][a], 'olay sayısı ' + a);
  if (S.son) { assert.equal(son?.id, S.son); assert(son.metin.length > 100); assert.equal(c.a.ortak.son.id, S.son); assert.equal(c.b.ortak.son.id, S.son); } assert(kaydet > 0); if (S.yenil) assert(yenildi.size >= 2 && yenildi.size >= rob.size, `zorla yenilgi: ${[...yenildi]} / olmayan ${[...rob]}`); if (S.kop) assert.equal(kopHal, 3, 'kopma denendi'); if (S.gecis) assert.equal(c.b.bolum, SIRA[1]);
  const bps = c.bayt / c.an; assert(bps < 25000, 'bant ' + bps); const ist = bot.map((b) => `${b.ist.atis} atış %${Math.round((100 * b.ist.isabet) / Math.max(1, b.ist.atis))} isabet, ${b.ist.hasar | 0} hasar`);
  return { ad, sn: Math.round(c.a.t), islemci: Math.round((performance.now() - t0) / 100) / 10, yenilgi, dusus, ipucu, bayt: Math.round(bps), enBayt: Math.round(c.enBayt), enKare: Math.round(enKare), madalya: say.sonuc?.madalya, toplanan: say.sonuc && say.sonuc.toplanan + '/' + say.sonuc.toplam, sure, ist, son: son?.son };
}
const dosya = fileURLToPath(import.meta.url);
if (process.argv[1] && fileURLToPath(new URL('file:///' + process.argv[1].replace(/\\/g, '/').replace(/^\//, ''))) === dosya) {
  const ad = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null, al = (k) => { const i = process.argv.indexOf(k); return i > 0 ? +process.argv[i + 1] : undefined; };
  if (ad) { try { const r = oyna(ad, { dok: process.argv.includes('--dok'), hata: al('--hata'), tepki: al('--tepki'), tohum: al('--tohum'), insan: process.argv.includes('--insan'), acemi: process.argv.includes('--acemi') }); console.log('TAMAM', JSON.stringify(r)); } catch (e) { console.error('HATA', ad, e.message, process.argv.includes('--dok') ? e.stack : ''); process.exit(1); } }
  else { const kuyruk = Object.keys(SEN); let kotu = 0; const kos = () => new Promise((r) => { const s = kuyruk.shift(); if (!s) return r(); const p = spawn(process.execPath, [dosya, s, ...process.argv.slice(2)], { stdio: ['ignore', 'pipe', 'pipe'] }); let c = ''; p.stdout.on('data', (d) => (c += d)); p.stderr.on('data', (d) => (c += d)); p.on('close', (k) => { if (k) kotu++; console.log(c.trim()); kos().then(r); }); }); await Promise.all([1, 2, 3, 4, 5].map(kos)); console.log(kotu ? kotu + ' senaryo BAŞARISIZ' : 'istasyon: bütün senaryolar tamam'); process.exit(kotu ? 1 : 0); }
}
