// Host, bozuk ya da hileli isteklerden etkilenmemeli.
import assert from 'node:assert/strict'; import { IstasyonSim } from '../../src/oyunlar/istasyon/sim.js'; import { Cift } from './istasyon-cift.mjs';
const c = new Cift(IstasyonSim, { secenek: { bolum: 'inis' } }), g = { rol: 'deniz', yaw: 0, pitch: 0 }, h = { rol: 'aras', yaw: 0, pitch: 0 }; for (let i = 0; i < 120; i++) c.adim(g, h); assert.equal(c.a.ortak.asama, 'oyun');
const adlar = ['rol', 'hazir', 'vur', 'carp', 'firlat', 'patla', 'yetenek', 'hasar', 'statik', 'bosluk', 'gelistir', 'tik', 'cevir', 'sifre', 'isaret', 'simsek', 'secim', 'hackVur', 'birak', 'atla', 'yok', '__proto__'];
const degerler = [null, 0, -1, NaN, 1e308, '', 'x', [], [1, 2, 3], [NaN, 0, 0], {}, { a: 1 }, true, 'o0', 'd1_inis', 'v1_inis', '__proto__', [['o0', 'govde', 9]], [[{}, {}, {}]]], anahtar = ['r', 's', 'v', 'id', 'tur', 'p', 'n', 'h', 'a'];
const sus = console.warn; let uyari = 0; console.warn = () => uyari++; let n = 0; const rs = (l) => l[Math.floor(Math.random() * l.length)];
const once = JSON.stringify([c.a.ortak.rol, c.a.ortak.silahlar, c.a.ortak.gel, c.a.ortak.gunluk, [...c.a.v.values()].filter((v) => v.t === 'kapi').map((v) => v.acik)]);
for (let i = 0; i < 40000; i++) { const d = {}; for (const k of anahtar) if (Math.random() < 0.6) d[k] = rs(degerler); c.a.al({ k: 'i', ad: rs(adlar), v: Math.random() < 0.05 ? rs(degerler) : d }); n++; if (i % 50 === 0) c.adim(g, h); }
assert.equal(JSON.stringify([c.a.ortak.rol, c.a.ortak.silahlar, c.a.ortak.gel, c.a.ortak.gunluk, [...c.a.v.values()].filter((v) => v.t === 'kapi').map((v) => v.acik)]), once, 'dünya değişmedi');
for (const v of c.a.v.values()) { const s = JSON.stringify(v); assert(!s.includes('null,null') || v.t !== 'dusman', s); } for (const o of c.a.oy) assert(o.p.every(Number.isFinite));
c.a.al({ k: 'p', t: c.a.t, o: [NaN, 'x', 3] }); c.a.al({ k: 'p', t: c.a.t, o: 'bozuk' }); assert(c.a.oy[1].p.every(Number.isFinite));
// ateş hızı hilesi: 1 saniyede 600 atış isteği, en çok ~14'ü sayılır
const w = new Cift(IstasyonSim, { secenek: { bolum: 'inis' } }); let e; for (let i = 0; i < 60 * 60 && !e; i++) { w.adim({ ...g, ileri: 1, kos: true, zipla: i % 90 < 5 }, { ...h, ileri: 1, kos: true, zipla: i % 90 < 5 }); e = [...w.a.v.values()].find((v) => v.t === 'dusman'); }
assert(e); const b = w.a.beyin.get(e.id); w.a.degis(e, { can: 1e6 }); w.a.oy[1].p = [b.p[0], b.p[1], b.p[2] + 6]; for (let i = 0; i < 600; i++) w.a.al({ k: 'i', ad: 'vur', v: { s: 'tufek', v: [[e.id, 'govde', 1]] } }); const dus = 1e6 - e.can; assert(dus > 0 && dus < 13 * 1.2 * 12, 'hız sınırı: ' + dus);
const k0 = e.can; w.a.al({ k: 'i', ad: 'vur', v: { s: 'keskin', v: [[e.id, 'govde', 1]] } }); assert.equal(e.can, k0, 'olmayan silah');
console.warn = sus; console.log(`istasyon-guvenlik: ${n} bozuk istek, yakalanan istisna ${uyari}, tamam`); process.exit(0);
