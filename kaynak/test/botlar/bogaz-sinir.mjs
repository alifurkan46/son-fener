// Boğaz Gecesi sınır durumları: yol/dekor denetimi, rastgele girdi, bozuk istek, boş duran eş, aynı kola giren ikili, süre bitince geri dönüş, erken öne kaçma.
import assert from 'node:assert/strict';
import { Bot, cift } from './bogaz-bot.mjs';
import { BOLUM_IDLERI, ARABALAR } from '../../src/oyunlar/bogaz/sim.js';
import { seviyeKur, seviyeDenetle } from '../../src/oyunlar/bogaz/seviyeler.js';
import { dekorKur } from '../../src/oyunlar/bogaz/dekor.js';
import { KONUSMALAR, KISILER, konusma } from '../../src/oyunlar/bogaz/hikaye.js';
const r = ((x) => () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff))(99), yaz = (m) => console.log('  ' + m);

{ // veriler
  const kul = new Set();
  for (const id of BOLUM_IDLERI) { const S = seviyeKur(id); assert.deepEqual(seviyeDenetle(S), [], id); const D = dekorKur(S); assert(D.binalar.length > 100); for (const k of S.ag.kollar) for (let s = 0; s < k.yol.uz; s += 3) if (s < k.a0 || s > k.a1) for (const d of [-5, 0, 5]) { const p = k.yol.yer(s, d), q = S.ag.ana.izdusum(p[0], p[2], S.ag.anaS(k.no, s), {}), w = S.ag.ana.ornek(q.s).w; if (Math.abs(q.d) < w) assert(Math.abs(S.ag.ana.yer(q.s, q.d)[1] - p[1]) < 0.14, `kavşakta basamak ${id} ${k.ad} ${s} ${(S.ag.ana.yer(q.s, q.d)[1] - p[1]).toFixed(2)}`); } for (const a of S.asamalar) for (const k of [a.konus, a.sonra, ...a.yolda.map((y) => y.id)]) if (k) { assert(KONUSMALAR[k], 'konuşma yok ' + k); kul.add(k); } }
  for (const k in KONUSMALAR) { assert(kul.has(k) || k.startsWith('b5_patron'), 'kullanılmayan konuşma ' + k); for (const s of konusma(k)) assert(KISILER[s.kim] && s.sn < 12, k + ' çok uzun: ' + s.metin); }
  assert.equal(JSON.stringify(seviyeKur('b3').tupler), JSON.stringify(seviyeKur('b3').tupler)); yaz('yollar, dekor, konuşmalar tamam');
}
for (const id of ['b1', 'b4', 'yaris_tepe']) { // rastgele tuşlar + bozuk istekler
  const C = cift({ secenek: { bolum: id, kayit: { acik: 5 } } }), g = [{}, {}]; C.sim[0].hazirOl(); C.sim[1].hazirOl();
  const kotu = [null, NaN, 1e99, -5, 'x', { a: 1 }, [], undefined, '__proto__'], adlar = ['araba', 'renk', 'karakter', 'puan', 'drift', 'nitro', 'aktar', 'korna', 'darbe', 'al', 'trafikCarp', 'kovaDarbe', 'barikat', 'rekorHiz', 'laf', 'atla', 'yokboyle'];
  for (let i = 0; i < 60 * 120; i++) {
    if (i % 20 === 0) for (const k of [0, 1]) g[k] = { gaz: r() < 0.75 ? 1 : 0, fren: r() < 0.15 ? 1 : 0, direksiyon: r() * 2 - 1, elFreni: r() < 0.2, nitro: r() < 0.4, paylas: r() < 0.2, korna: r() < 0.2, etkiles: r() < 0.2, sifirla: r() < 0.04 };
    if (i % 7 === 0) { const v = {}; for (const k of ['i', 'k', 'p', 's', 'm', 'g', 'id', 'vx', 'vz', 'w', 'h', 'sag', 'on', 'v', 'a']) v[k] = kotu[(r() * kotu.length) | 0]; C.sim[1].gonder({ k: 'i', ad: adlar[(r() * adlar.length) | 0], v }); }
    C.adim(g[0], g[1]); for (const s of C.sim) for (const o of s.oy) assert(Number.isFinite(o.x + o.y + o.z + o.vx + o.vz + o.yaw + o.nitro) && o.nitro >= 0 && o.nitro <= 1, 'bozuk sayı ' + id + ' ' + i + ' ' + s.ben + JSON.stringify(o));
    for (const k of [0, 1]) { const o = C.sim[k].oy[k]; assert(Math.abs(o.d) < C.sim[k].ag.yollar[o.yol].ornek(o.s).w + 0.6, 'yoldan çıktı'); }
  }
  assert(ARABALAR[C.sim[0].ortak.araba[1]]); yaz(id + ': rastgele girdi ve bozuk istek tamam');
}
{ // boş duran eş: ipucu 40 sn civarında gelir, oyun kilitlenmez; sonra devam edilir
  const C = cift({ secenek: { bolum: 'b1' } }), b = [new Bot(C.sim[0], { tohum: 3 }), new Bot(C.sim[1], { tohum: 8 })]; let ip = 0, bit = 0; C.sim[1].dinle((a) => { if (a === 'ipucu') ip++; if (a === 'bolumSonu') bit = 1; });
  C.sim[0].hazirOl(); C.sim[1].hazirOl(); while (C.t < 75) C.adim(b[0].girdi(), {}); assert(ip >= 1, 'ipucu gelmedi'); assert.equal(C.sim[0].ortak.asama, 0); while (!bit && C.t < 420) C.adim(b[0].girdi(), b[1].girdi()); assert(bit, 'geride kalan yetişemedi'); yaz('boş duran eş: ipucu ' + ip + ', bölüm sonra bitti t=' + C.t.toFixed(0));
}
{ // ikisi de aynı kola girer -> biri öteki yola alınır; köprü yine de geçilir
  const C = cift({ secenek: { bolum: 'b4', kayit: { acik: 5 } } }), b = [new Bot(C.sim[0], { tohum: 3, kol: true }), new Bot(C.sim[1], { tohum: 8, kol: true })]; let yd = 0, bit = 0; C.sim[1].dinle((a) => { if (a === 'yolDegisti') yd++; if (a === 'bolumSonu') bit = 1; }); while (!bit && C.t < 500) C.adim(b[0].girdi(), b[1].girdi()); assert(yd >= 1 && bit, 'aynı kol ' + yd + ' ' + bit); yaz('aynı kola girme: ' + yd + ' kez ayrıldı, bölüm bitti');
}
{ // yalnız öndeki gider, arkadaki 60 sn bekler (b4 ayrımı dahil): kilit yok
  const C = cift({ secenek: { bolum: 'b4', kayit: { acik: 5 } } }), b = [new Bot(C.sim[0], { tohum: 3, kol: true }), new Bot(C.sim[1], { tohum: 8 })]; let bit = 0, enF = 0; C.sim[1].dinle((a) => { if (a === 'bolumSonu') bit = 1; }); let bek = 0;
  while (!bit && C.t < 600) { const R = C.sim[0].ortak, dur = R.asama >= 1 && bek < 60; if (dur) bek += 1 / 60; const g = b[1].girdi(); C.adim(b[0].girdi(), dur ? {} : g); enF = Math.max(enF, R.fark); } assert(bit, 'kilitlendi, aşama ' + C.sim[0].ortak.asama); yaz('öne kaçan eş: en çok ' + enF + ' m, bölüm bitti t=' + C.t.toFixed(0));
}
{ // süre dolar -> kayıt noktasına döner -> ikinci denemede süre uzar ve bölüm biter
  const C = cift({ secenek: { bolum: 'b2', kayit: { acik: 5 } } }), b = [new Bot(C.sim[0], { tohum: 3 }), new Bot(C.sim[1], { tohum: 8 })]; const ned = []; let bit = 0, t0 = null; C.sim[1].dinle((a, v) => { if (a === 'basarisiz') ned.push(v.neden); if (a === 'bolumSonu') bit = 1; });
  while (!bit && C.t < 700) { const son = C.sim[0].ortak.asama === 5 && !ned.length; C.adim(son ? { fren: 0 } : b[0].girdi(), son ? {} : b[1].girdi()); } assert(ned.includes('sure') && bit, ned.join()); yaz('süre bitti, geri dönüldü, bölüm bitti');
}
{ // taşıyan durursa siyah arabalar kıstırır; geri dönülür ve kovalamaca biter
  const C = cift({ secenek: { bolum: 'b3', kayit: { acik: 5 } } }), b = [new Bot(C.sim[0], { tohum: 3 }), new Bot(C.sim[1], { tohum: 8 })]; const ned = []; let bit = 0; C.sim[1].dinle((a, v) => { if (a === 'basarisiz') ned.push(v.neden); if (a === 'bolumSonu') bit = 1; });
  while (!bit && C.t < 600) { const s = C.sim[0], dur = s.ortak.asama === 2 && !ned.length && s.v.size && [...s.v.values()].some((k) => k.t === 'kova'); C.adim(dur ? { fren: s.oy[0].hiz > 1 ? 1 : 0 } : b[0].girdi(), dur ? { fren: C.sim[1].oy[1].hiz > 1 ? 1 : 0 } : b[1].girdi()); } assert(ned.length && bit, 'kıstırma: ' + ned.join() + ' ' + bit); yaz('kıstırılma: ' + ned.join(',') + ', bölüm bitti');
}
console.log('bogaz-sinir: tamam');
