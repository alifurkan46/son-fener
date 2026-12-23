// miras birim testleri: geliştirmeler, fabrika, arazi, kayıt gidiş-dönüşü, bozuk istekler, metinler, erişilebilirlik, adım süresi.
import assert from 'node:assert/strict'; import fs from 'fs';
import { DUGUM, DNO, BAZ, hesapla, dugumDurum } from '../../src/oyunlar/miras/gelistirme.js'; import * as V from '../../src/oyunlar/miras/veri.js'; import * as H from '../../src/oyunlar/miras/hikaye.js';
import { Arazi, NV } from '../../src/oyunlar/miras/arazi.js'; import { Fabrika, hucre } from '../../src/oyunlar/miras/fabrika.js'; import { MirasSim, HEDEFLER, bolumler } from '../../src/oyunlar/miras/sim.js'; import { oyna, cift, Bot, karsilastir } from './miras-bot.mjs';
const kok = new URL('../../src/oyunlar/miras/', import.meta.url), simM = fs.readFileSync(new URL('sim.js', kok), 'utf8') + fs.readFileSync(new URL('gorev.js', kok), 'utf8'); const test = (ad, fn) => { const t = performance.now(); fn(); console.log(`tamam ${ad} (${(performance.now() - t).toFixed(0)} ms)`); };

test('ağaç yerleşimi: her dalda düğümler tek ve sınır içinde', () => { const g = new Set(); for (const d of DUGUM) { const a = `${d.dal},${d.x},${d.y}`; assert(!g.has(a), 'üst üste ' + a); g.add(a); assert(d.x >= 0 && d.x <= 7 && d.y >= 0 && d.y <= 2, d.id + ' yer dışı'); } });
test('82 geliştirme: her biri bir şeyi değiştirir ya da açar, her alan sim içinde kullanılır, ağaç tutarlı', () => {
  assert(DUGUM.length >= 60); const acan = new Set([...Object.values(V.MAKINE).map((m) => m.dugum), ...Object.values(V.PLAN).flatMap((p) => p.dugum)]);
  for (const d of DUGUM) { const a = JSON.stringify(hesapla([])), b = JSON.stringify(hesapla([DNO[d.id]])); assert(a !== b || acan.has(d.id), 'etkisiz ' + d.id); assert(d.acik && d.ad && d.fiyat > 0); for (const o of d.on) assert(DUGUM[DNO[o]].gun <= d.gun, d.id); }
  for (const a in BAZ) assert(new RegExp(`(st|S)\\.${a}\\b`).test(simM), 'kullanılmayan alan ' + a);
  const al = []; for (let i = 0; i < 100; i++) for (const d of DUGUM) if (dugumDurum(d, al, 1e12, 7) === 'alinir') al.push(DNO[d.id]); assert.equal(al.length, DUGUM.length);
  const s = hesapla(al), k = hesapla([...al].reverse()); for (const a in s) assert(Math.abs(s[a] - k[a]) < 1e-6, 'alış sırası ' + a);
});
test('fabrika: planlar satış yapar, tıkanmaz, ham pay korunur', () => {
  for (const ad in V.PLAN) { const f = new Fabrika(); for (const [t, x, z, y] of V.PLAN[ad].parca) f.koy(t, x, z, y); let p = 0; for (let i = 0; i < 4000; i++) { if (i % 12 === 0 && i < 3600) f.yukle(hucre(5, 0), 5, 500); f.adim(1); p += f.satis.para; f.satis.para = 0; } assert(f.pn < 14, ad + ' içeride kalan ' + f.pn); const kat = p / (300 * 500); console.log(`   ${V.PLAN[ad].ad}: ham değerin ${kat.toFixed(2)} katı, oyuncak ${f.oyuncak}`); assert(kat >= (ad === 'ilk' ? 0.95 : ad === 'pres' ? 1.4 : 2)); }
  let r = 9; const rs = (n) => ((r = (Math.imul(r, 1103515245) + 12345) & 0x7fffffff) >> 8) % n; for (let q = 0; q < 60; q++) { const f = new Fabrika(), T = Object.keys(V.MAKINE); for (let i = 0; i < 900; i++) { if (rs(3) === 0) f.koy(T[rs(T.length)], rs(12), rs(8), rs(4)); if (rs(9) === 0) f.kaldir(rs(96)); const v = f.m.findIndex((c) => c === 'v'); if (v >= 0 && f.kuy[v] < 9) f.yukle(v, 3, 30); f.adim(1); assert(f.pn >= 0 && Number.isFinite(f.pd) && f.pd > -1e-6); let s = 0; for (let j = 0; j < 96; j++) s += (f.b[j] === '.' ? 0 : f.b[j] === 'o' ? 2 : 1) + f.kuy[j] + f.lv[j] + f.pl[j]; assert.equal(s, f.pn); } }
});
test('arazi: iki kopya bit bit aynı, paketle/aç kayıpsız, gömülüler kazılabilir yerde (40 tohum)', () => {
  const a = new Arazi(3), b = new Arazi(3); for (let i = 0; i < 1500; i++) { const x = ((i * 7919) % 4000) - 2000, z = ((i * 104729) % 4000) - 2000, y = Math.round(a.yuk(x / 100, z / 100) * 100); for (const q of [a, b]) q.kaz(x, y, z, 150, 90, -2480); } assert.equal(a.ozet(), b.ozet()); a.ambarAc(); const c = new Arazi(99); c.ac(JSON.parse(JSON.stringify(a.paketle()))); assert.equal(a.ozet(), c.ozet()); assert.equal(c.ambar, true);
  c.kaz(0, -500, 1500, 300, 200, -2480); a.kaz(0, -500, 1500, 300, 200, -2480); assert.equal(a.ozet(), c.ozet());
  for (let t = 1; t <= 40; t++) { const s = new MirasSim({ host: true, ben: 0, tohum: t * 977, secenek: { bolum: 'yeni' } }); s.kur(); for (const v of s.v.values()) if (['kasa', 'hazine', 'kaset', 'buyuk'].includes(v.t) && v.id !== 'kazan') { const k = Math.round((v.p[2] + 25.6) / 0.4) * NV + Math.round((v.p[0] + 25.6) / 0.4); assert(s.arazi.taban[k] / 100 <= v.p[1] + 0.05, `${t} ${v.id} ${v.p} taban ${s.arazi.taban[k]}`); } assert.equal([...s.v.values()].filter((v) => v.t === 'kasa').length, 25); assert.equal([...s.v.values()].filter((v) => v.t === 'hazine').length, 24); }
});
test('metinler: her hedefin yazısı, her konuşmanın satırı var', () => {
  for (const h of HEDEFLER) { assert(H.HEDEF[h.id]?.baslik, h.id); assert(h.id === 'serbest' || H.HEDEF[h.id].ipucu.length, h.id); for (const a of [h.bas, h.son]) if (a) assert(H.DIYALOG[a], a); }
  for (const m of simM.matchAll(/_konus\('(\w+)'/g)) assert(H.DIYALOG[m[1]], m[1]); for (const m of simM.matchAll(/_basarim\('(\w+)'/g)) assert(H.BASARIM.some((b) => b.id === m[1]), m[1]); for (const b of H.BASARIM) assert(simM.includes(`_basarim('${b.id}')`), b.id);
  for (const l of Object.values(H.DIYALOG)) for (const [k, m, s] of l) assert(H.KISI[k] && m && s > 1); assert.equal(H.HAZINE.length, V.HAZINE_SAYI.reduce((a, b) => a + b)); assert.equal(Object.keys(H.KASET).length, 12); assert.equal(H.MEKTUP.length, 7);
  for (const m of simM.matchAll(/'bildirim', \{[^}]*id: '(\w+)'/g)) assert(H.BILDIRIM[m[1]], m[1]);
  for (const m of simM.matchAll(/bildir\([^,]+, '(\w+)'/g)) assert(H.BILDIRIM[m[1]], m[1]);
});
test('bozuk ve kötü niyetli istekler oyunu bozmaz', () => {
  const c = cift({ secenek: { bolum: 'gun4' } }), s = c.sim[0]; const cop = [null, undefined, 1, 'x', {}, [], { p: [1, 2] }, { p: [NaN, 0, 0] }, { p: ['a', 1, 1] }, { id: '__proto__' }, { id: 'constructor', tur: 'kasa' }, { tip: 'toString', x: 1, z: 1 }, { tip: 'vinc', x: 1e9, z: -4, yon: 'a' }, { ad: '__proto__' }, { c: 'x', x: 1, z: 1 }, { s: 'baska' }, { no: 99 }, { x: Infinity, z: 0, c: 5 }, { p: [0, 0, 0], rol: 7 }];
  const p0 = s.ortak.para; for (const ad of ['kaz', 'devKaz', 'e', 'al', 'kur', 'sok', 'plan', 'vincHedef', 'cak', 'halatBirlik', 'tik', 'mektup', 'sec', 'kaset', 'araziIste', 'yok']) for (const x of cop) s.al({ k: 'i', ad, v: x }); s.al({ k: 'p', o: ['a'] }); s.al({ k: 'p', o: [1, 2, 3, null, 0, 0, 0, 0] }); s.al(null); s.al({ k: 'p', t: 1, o: [1e9, 0, 0, 0, 0, 0, 0, 0] });
  for (let i = 0; i < 240; i++) c.adim({}, {}); assert(Number.isFinite(s.para) && s.ortak.para >= p0, `para ${p0} -> ${s.para} ${s.ortak.para}`); assert(!s.ortak.son); const n = s.ist.vurus; for (let i = 0; i < 100; i++) s.al({ k: 'i', ad: 'kaz', v: { p: [...s.oy[1].p] } }); assert(s.ist.vurus - n <= 4, 'kazı hız sınırı'); c.bosalt(); assert.deepEqual(karsilastir(c), []);
});
test('kayıt gidiş-dönüşü: her günün ortasında kaydet, yükle, aynı durumu bul, bölümü bitir', () => {
  for (const [g, dk] of [[1, 0.8], [2, 0.7], [3, 2], [4, 2], [5, 2], [6, 2], [7, 0.4]]) {
    const r = oyna({ secenek: { bolum: g === 1 ? 'yeni' : 'gun' + g }, dakika: dk, dur: () => false }), a = r.c.sim[0], k1 = JSON.parse(JSON.stringify(a.kayitAl()));
    const s = new MirasSim({ host: true, ben: 0, tohum: 5555, secenek: { bolum: 'devam', kayit: JSON.parse(JSON.stringify(k1)) } }); s.kur(); const k2 = JSON.parse(JSON.stringify(s.kayitAl()));
    for (const f in k1) { if (f === 'kd' || (f === 'oyuncu' && k1.dev.hazir)) continue; if (f === 'hzn') { /* yeni açılan hazine yüklenince zemine oturur: yalnız yükseklik 25 cm oynayabilir */ k1[f].forEach((h, i) => { const y = k2[f][i]; assert.deepEqual([y[0], y[1], y[3], y[4]], [h[0], h[1], h[3], h[4]], `gün ${g} hazine`); assert(Math.abs(y[2] - h[2]) <= 0.25, `gün ${g} hazine yüksekliği ${h} -> ${y}`); }); continue; } assert.deepEqual(k2[f], k1[f], `gün ${g} alan ${f}`); } assert.equal(s.arazi.ozet(), a.arazi.ozet()); assert.equal(bolumler(k1)[0].id, 'devam');
    const q = oyna({ secenek: { bolum: 'devam', kayit: k1 }, dakika: 45, dur: (c, son) => c.sim[0].ortak.gun > g || son.bitti }); assert(!q.hata, `gün ${g} yükleme sonrası: ${q.hata}`); assert.deepEqual(q.fark, []); console.log(`   gün ${g}: kayıt ${(JSON.stringify(k1).length / 1024).toFixed(1)} KB, hedef ${k1.no}, yükledikten ${q.dakika.toFixed(1)} dk sonra bitti`);
  }
});
test('en ağır an: üç vinç, dolu sahne, dev, kara delik; adım süresi', () => {
  const c = cift({ secenek: { bolum: 'gun7' } }), b = [new Bot(c, 0), new Bot(c, 1)], a = c.sim[0], l = []; const as = a.adim.bind(a); a.adim = (d, g) => { const t = performance.now(); as(d, g); l.push(performance.now() - t); };
  for (let i = 0; i < 60 * 100; i++) c.adim(b[0].adim(), b[1].adim()); l.sort((x, y) => x - y); const y = (p) => l[Math.floor(l.length * p)].toFixed(2); let es = 0; for (const v of a.v.values()) if (v.t === 'e') es++;
  console.log(`   host adımı: orta ${y(0.5)} ms, %99 ${y(0.99)} ms, %99,9 ${y(0.999)} ms, en kötü ${l.at(-1).toFixed(1)} ms; serbest parça ${es}`); assert(+y(0.99) < 4);
});
console.log('miras-birim: tamam');
