// Boğaz Gecesi testi. Kullanım:
//   node test/botlar/bogaz.mjs                 -> hepsi, paralel süreçlerde
//   node test/botlar/bogaz.mjs b3 [acemi] [ters] [kopma] [tohum=4] [secim=adliye,mahalle] [ayrinti] [zincir]
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Bot, cift } from './bogaz-bot.mjs';

const ark = process.argv.slice(2), var_ = (a) => ark.includes(a), deg = (a, y) => ark.find((x) => x.startsWith(a + '='))?.split('=')[1] ?? y;
if (!ark.length || ark[0] === 'hepsi') {
  const L = ['b1 kopma', 'b2', 'b3 kopma', 'b4', 'b5 secim=adliye,adliye kopma', 'b1 ters', 'b2 ters kopma', 'b3 ters', 'b4 ters kopma', 'b5 ters secim=mahalle,mahalle', 'b5 secim=adliye,mahalle tohum=3', 'b1 acemi', 'b2 acemi ters', 'b3 acemi', 'b4 acemi', 'b5 acemi ters secim=mahalle,adliye', 'yaris_sahil', 'yaris_tunel kopma', 'yaris_tepe ters', 'zaman_sahil', 'zaman_tunel ters', 'zaman_tepe acemi', 'yaris_sahil acemi', 'zaman_sahil acemi', 'b1 zincir kaset', 'b1 zincir acemi ters tohum=7 secim=mahalle,adliye'];
  let i = 0, kotu = 0; const kos = () => new Promise((ok) => { const is = L[i++]; if (!is) return ok(); const p = spawn(process.execPath, [fileURLToPath(import.meta.url), ...is.split(' ')]); let c = ''; p.stdout.on('data', (d) => (c += d)); p.stderr.on('data', (d) => (c += d)); p.on('close', (k) => { if (k) kotu++; console.log((k ? 'HATA  ' : 'tamam ') + is + '\n' + c.trim().split('\n').slice(k ? -14 : -3).map((x) => '   ' + x).join('\n')); ok(kos()); }); });
  await Promise.all(Array.from({ length: 6 }, kos)); console.log(kotu ? kotu + ' test başarısız' : 'bogaz: hepsi tamam'); process.exit(kotu ? 1 : 0);
}
const bolum = ark[0], acemi = var_('acemi'), ters = var_('ters'), ayr = var_('ayrinti'), secim = deg('secim', 'adliye,adliye').split(','), zincir = var_('zincir');
const kayit = { acik: 5 }, C = cift({ secenek: { bolum, kayit }, tohum: +deg('tohum', 1) });
// ters: ayrımda yollar ve karakterler değişir
let bot = [new Bot(C.sim[0], { acemi, kol: !ters, secim: secim[0], tohum: 3, kaset: var_('kaset') }), new Bot(C.sim[1], { acemi, kol: ters, secim: secim[1], tohum: 8, kaset: var_('kaset') })];
if (ters) C.sim[1].karakterSec(0);
const say = {}, st = { hizT: 0, n: 0, dur: [0, 0], enDur: [0, 0], enFark: 0, sagla: 0 }; let sonuc = null, bitti = null, hata = 0, kaydedilen = null, asamaT = 0; const sonuclar = [];
const dinle = (s, i) => s.dinle((ad, v) => {
  if (i === 0 || ['nitroGeldi'].includes(ad)) say[ad] = (say[ad] || 0) + (i === 0 ? 1 : 0); if (i === 1) say['m_' + ad] = (say['m_' + ad] || 0) + 1;
  if (i === 0 && ayr && ['hedef', 'hedefTamam', 'hedefTam', 'basarisiz', 'kaza', 'ipucu', 'aktarildi', 'kovaDustu', 'ciftDarbe', 'ayniAnda', 'barikat', 'kasetAlindi', 'konusma', 'tur', 'yolDegisti', 'bitirdi', 'sifirlandi', 'inis', 'kovaDuvar', 'polisAtlatildi', 'basarim', 'kovaGeldi'].includes(ad)) console.log(C.t.toFixed(1).padStart(6), ad, JSON.stringify(ad === 'konusma' ? v.id : v).slice(0, 130), '| s', C.sim[0].oy.map((o) => C.sim[0].anaS(o).toFixed(0)).join('/'), 'can', C.sim[0].ortak.paket?.can);
  if (ad === 'bolumSonu' && i === 0) { sonuc = v; sonuclar.push(v); } if (ad === 'oyunSonu' && i === 1) bitti = v; if (ad === 'kaydet' && i === 1) kaydedilen = v.veri;
}); dinle(C.sim[0], 0); dinle(C.sim[1], 1);
const t0 = Date.now(), kopT = var_('kopma') ? 75 : 1e9; let koptu = 0; const uyus = () => { const [a, b] = C.sim; const f = Math.hypot(a.oy[1].x - b.oy[1].x, a.oy[1].z - b.oy[1].z); return f; };
while (!bitti && C.t < 900 * (zincir ? 6 : 1)) {
  if (C.t > kopT && !koptu) { koptu = 1; const o = C.sim[1].oy[1]; st.kop = [C.sim[1].anaS(o), JSON.stringify(C.sim[0].ortak.paket), C.sim[0].ortak.asama]; C.kop(); for (let i = 0; i < 150; i++) C.adim({}, {}); st.gecen0 = C.sim[0].ortak.gecen; const taze = !ters; C.don(taze); if (taze) { dinle(C.sim[1], 1); const e = bot[1]; bot[1] = new Bot(C.sim[1], { acemi, kol: e.kol, secim: e.secim, tohum: 8 }); } for (let i = 0; i < 12; i++) C.adim({}, {}); const y = C.sim[1]; assert.equal(y.ortak.asama, C.sim[0].ortak.asama, 'aşama uyuşmuyor'); assert(y.seviye, 'seviye kurulmadı'); if (C.sim[0].ortak.durum === 'surus' && taze) { const f = Math.abs(y.anaS(y.oy[1]) - st.kop[0]); assert(f < 260, 'geri dönen misafirin yeri kaydı: ' + f); } console.log('   kopma/dönüş', taze ? '(sayfa yenilendi)' : '(aynı sayfa)', 't=' + C.t.toFixed(0)); }
  C.adim(bot[0].girdi(), bot[1].girdi());
  const [a, b] = C.sim; if (a.ortak.durum === 'surus') for (const i of [0, 1]) { const o = C.sim[i].oy[i]; st.hizT += Math.abs(o.hiz); st.n++; st.dur[i] = Math.abs(o.hiz) < 2 ? st.dur[i] + 1 / 60 : 0; st.enDur[i] = Math.max(st.enDur[i], st.dur[i]); assert(Number.isFinite(o.x + o.y + o.z + o.yaw), 'NaN'); const w = a.ag.yollar[o.yol].ornek(o.s).w; if (Math.abs(o.d) > w + 0.5) st.disari = (st.disari || 0) + 1; }
  if (a.ortak.durum === 'surus') { const f = uyus(); st.farkT = (st.farkT || 0) + f; st.farkN = (st.farkN || 0) + 1; if (f > 15) st.buyuk = (st.buyuk || 0) + 1; }
  if (!zincir && sonuc && !sonuc.son) { for (let i = 0; i < 60; i++) C.adim({}, {}); break; }
}
for (let i = 0; i < 60; i++) C.adim({}, {}); // olay, ortak durum paketinden en çok 50 ms önce gelir
const cpu = (Date.now() - t0) / 1000, [a, b] = C.sim, i = sonuc?.istatistik || {};
console.log(`${ark.join(' ')} | sonuç ${sonuc ? sonuc.madalya : 'YOK'} not ${i.not ?? '-'} süre ${i.sure}s ort.hız ${(st.hizT / st.n).toFixed(1)} m/s kaza ${i.kaza} tekrar ${i.tekrar ?? 0} paket ${i.paket ?? '-'} kılpayı ${i.kilPayi} puan ${i.puan} tur ${JSON.stringify(i.turlar ?? '')}`);
console.log(`   duvar ${say.duvar || 0} trafik ${say.trafikCarp || 0} kovaDüştü ${say.kovaDustu || 0} aktar ${say.aktarildi || 0} çift ${say.ciftDarbe || 0} ipucu ${say.ipucu || 0} yolDeğ ${say.yolDegisti || 0} sıfır ${say.sifirlandi || 0} kaset ${say.kasetAlindi || 0} drift ${say.driftBitti || 0} nitro ${say.nitroBasla || 0} başarısız ${say.basarisiz || 0}`);
console.log(`   işlemci ${cpu.toFixed(1)}s oyun ${C.t.toFixed(0)}s KB/sn ${C.bayt.map((x) => (x / 1024 / C.t).toFixed(1)).join('/')} en uzun duruş ${st.enDur.map((x) => x.toFixed(0))} s eş farkı ort ${(st.farkT / st.farkN).toFixed(1)} m, >15 m: ${(100 * (st.buyuk || 0) / st.farkN).toFixed(1)}% dışarı ${st.disari || 0} son:${bitti?.son ?? '-'}`);
if (ayr) console.log(JSON.stringify(sonuclar)); if (ayr) console.log(JSON.stringify(say));
assert(sonuc, `bitmedi: durum ${a.ortak.durum} aşama ${a.ortak.asama} s ${a.oy.map((o) => a.anaS(o).toFixed(0))}`); if (sonuc.son) assert(bitti, 'oyunSonu gelmedi');
assert.equal(a.ortak.asama, b.ortak.asama); assert.equal(a.ortak.durum, b.ortak.durum); assert.equal(a.ortak.bolum, b.ortak.bolum); assert.deepEqual(a.ortak.puan, b.ortak.puan); assert(kaydedilen, 'kaydet gelmedi'); if (zincir) { assert.equal(sonuclar.length, 5); assert.equal(kaydedilen.acik, 5); } if (var_('kaset')) assert.equal(kaydedilen.kasetler.length, 15); assert(!st.disari, 'yol dışına çıktı'); assert(Math.max(...st.enDur) < 45, 'takılma'); assert(cpu < 60 * (zincir ? 5 : 1), 'yavaş'); assert(Math.max(...C.bayt) / 1024 / C.t < 25, 'bant genişliği');
if (sonuclar.length > 1) console.log('   bölümler ' + sonuclar.map((q) => `${q.bolum}:${q.madalya}/${q.istatistik.sure}s/kaset${q.toplanan}`).join(' '));
if (bolum === 'b5') { const bek = secim[0] === secim[1] ? (secim[0] === 'adliye' ? 'Gün Işığı' : 'Kapalı Zarf') : 'Yarım İmza'; assert.equal(bitti.son, bek); }
