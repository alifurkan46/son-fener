// miras yan mekanikler, gerçek girdilerle: ipucu, çak, sipariş, plazma kesici, huni, tek tutma, devden inme, oyun sonrası tam koleksiyon.
import assert from 'node:assert/strict'; import { oyna, cift, Bot } from './miras-bot.mjs'; import { VERI, DNO } from '../../src/oyunlar/miras/sim.js';
const uz = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), ne = process.argv[2]; const test = (ad, fn) => { if (ne && !ad.startsWith(ne)) return; const t = performance.now(); fn(); console.log(`tamam ${ad} (${((performance.now() - t) / 1000).toFixed(1)} sn)`); };
const olaylar = (c) => { const l = []; c.sim[1].dinle((a, x) => l.push([c.sim[1].t, a, x])); return l; };
test('ipucu: hiçbir şey yapmayan ikiliye 40 sn arayla ipucu gelir, ilerleyince silinir', () => {
  const c = cift({}), l = olaylar(c); for (let i = 0; i < 60 * 95; i++) c.adim({}, {}); const ip = l.filter((x) => x[1] === 'ipucu'); assert.equal(ip.length, 2); assert(ip[0][0] > 39 && ip[0][0] < 43); assert.equal(c.sim[1].ortak.ipucu, 1);
  const b = [new Bot(c, 0), new Bot(c, 1)]; for (let i = 0; i < 60 * 6; i++) c.adim(b[0].adim(), b[1].adim()); assert.equal(c.sim[1].ortak.ipucu, -1);
});
test('cak: yan yana iki F, moral bir dakika', () => {
  const c = cift({ secenek: { bolum: 'gun3' } }), l = olaylar(c); for (let i = 0; i < 90; i++) c.adim({ yetenek3: i === 60 }, { yetenek3: i === 80 }); for (let i = 0; i < 30; i++) c.adim({}, {}); assert(l.some((x) => x[1] === 'cak')); assert(c.sim[1].ortak.moral > c.sim[1].t + 50);
});
test('kesici ve tek tutma: büyük parça F ile yerinde kesilir; bir ucundan tutup uzaklaşan bırakır', () => {
  let v = null, kes = false, evre = 0, n = 0; const r = oyna({ secenek: { bolum: 'gun5' }, dakika: 8, dur: () => kes, gez: (b, g) => { const s = b.s; if (b.i) return true; v ||= [...s.v.values()].filter((x) => x.t === 'buyuk' && x.c === 'araba').sort((a, q) => uz(a.p, b.o.p) - uz(q.p, b.o.p))[0]; const w = s.v.get(v.id); if (!w) { kes = true; return true; } if (!w.a) { b.kazYer(g, w.p[0], w.p[2], w.p[1] - 0.2); return true; }
    if (evre === 0) { const u = s.uc(w, 0); if (b.git(g, u, 0.8) && s.hedef?.tur === 'kaldir') b.bas(g, 'etkiles'); if (s.tuttugum()) evre = 1; return true; } if (evre === 1) { g.ileri = 1; g.yaw = b.o.yaw; if (++n > 40 && !s.tuttugum()) evre = 2; if (n > 600) throw new Error('bırakmadı'); return true; } if (b.git(g, w.p, 2.4)) g.yetenek3 = true; return true; } });
  assert(!r.hata, r.hata); assert.equal(evre, 2); assert(r.olay.some((o) => o[1] === 'teslim' && o[2].neden === 'kesim'));
});
test('huni: fırına boşaltılan hurda banda akar ve satılır', () => {
  let kur = 0, once = 0; const r = oyna({ secenek: { bolum: 'gun4' }, dakika: 4, dur: (c) => kur === 2 && c.sim[0].fab.satilan > once + 20, gez: (b, g) => { const s = b.s; b.alT = 1e9; if (b.i) return true; if (!kur) { kur = 1; s.komut('kur', { tip: 'huni', x: 0, z: 0, yon: 1 }); } if (kur === 1 && s.t > 1) { kur = 2; s.komut('kur', { tip: 'satis', x: 0, z: 1, yon: 1 }); s.komut('sok', { x: 5, z: 0 }); once = b.c.sim[0].fab.satilan; } b.calis(g); return true; } }); assert(!r.hata, r.hata); assert(r.c.sim[0].fab.say('vinc') === 0); assert(r.c.sim[1].v.get('fab').m[0] === 'n');
});
test('koleksiyon: hikâye bittikten sonra 24 hazine, 12 kaset, bütün kasalar toplanabilir', () => {
  let hedef = [null, null], dev = 0; const kal = (s) => [...s.v.values()].filter((v) => v.t === 'hazine' || v.t === 'kaset');
  const r = oyna({ secenek: { bolum: 'gun7' }, dakika: 60, dur: (c) => c.sim[0].ortak.g.id === 'serbest' && !kal(c.sim[0]).length, gez: (b, g) => {
    const s = b.s; if (s.ortak.g.id !== 'serbest') return false; const D = s.v.get('dev'), rol = D.sur.indexOf(b.i); const ev = b.ev(); if (ev.tas) { b.kasaIs(g, ev.tas); return true; }
    const l = kal(s); let v = s.v.get(hedef[b.i]?.id); if (!v || b.s.t > hedef[b.i].t) { v = l.filter((x) => x.id !== hedef[1 - b.i]?.id && x.id !== hedef[b.i]?.id).sort((a, q) => uz(a.p, b.o.p) + (a.p[1] < -19 ? 99 : 0) - uz(q.p, b.o.p) - (q.p[1] < -19 ? 99 : 0))[0] || l[0]; if (!v) return true; hedef[b.i] = { id: v.id, t: s.t + 90 }; }
    if (!v.a && v.p[1] < -19) { if (rol === 0) { if (b.git(g, v.p, 1.5) || b.takilma > 40) g.ates = true; if (s.arazi.yuk(v.p[0], v.p[2]) < v.p[1] + 0.6) b.bas(g, 'etkiles'); return true; } if (D.sur[0] < 0) { if (s.hedef?.tur === 'bin') b.bas(g, 'etkiles'); else b.git2(g, s.devKonum().p, 0.5); return true; } hedef[b.i].t = 0; return true; }
    if (rol >= 0) { b.bas(g, 'etkiles'); return true; } if (['hazine', 'kaset'].includes(s.hedef?.tur)) { b.bas(g, 'etkiles'); return true; } b.esyaAl(g, v, v.t); return true; } });
  const s = r.c.sim[0]; assert(!r.hata, r.hata + ' kalan ' + kal(s).map((v) => v.id + ':' + v.p + ':' + v.a)); assert.equal(s.ortak.hz.length, 24); assert.equal(s.ortak.ks.length, 12); for (const id of ['raf', 'kasetler', 'miras']) assert(r.olay.some((o) => o[1] === 'basarim' && o[2].id === id), id); console.log(`   ${r.dakika.toFixed(1)} dk`);
});
console.log('miras-ekler: tamam');
