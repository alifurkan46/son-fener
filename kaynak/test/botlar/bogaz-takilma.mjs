// Yarışta internet 2-3 sn takılınca (paketler toplu gelir) eşin aldığı yol sayımdan düşmesin: tur sayısı ve sıralama doğru kalmalı.
import assert from 'node:assert/strict'; import { Bot, cift } from './bogaz-bot.mjs';
for (const b of ['yaris_tepe', 'yaris_sahil', 'zaman_tunel']) {
  const C = cift({ secenek: { bolum: b, kayit: { acik: 5 } } }), bt = [new Bot(C.sim[0], { tohum: 3 }), new Bot(C.sim[1], { tohum: 8 })], [A, B] = C.sim; let n = 0;
  while (C.t < 110 && A.ortak.durum !== 'sonuc') { C.adim(bt[0].girdi(), bt[1].girdi()); if (C.t > 15 + n * 17) { n++; const k = [], g = B.gonder; B.gonder = (m) => k.push(JSON.stringify(m)); for (let i = 0; i < 150; i++) B.adim(1 / 60, bt[1].girdi()); B.gonder = g; for (const m of k) A.al(JSON.parse(m)); } }
  const yol = A.h.top[1], uz = A.seviye.uz, ger = ((A.oy[1].s - ((yol % uz) + uz) % uz) % uz + uz) % uz, e = Math.min(ger, uz - ger); console.log(b, 'takılma', n, 'sayımdan kayan metre', e.toFixed(0)); assert(e < 25, b + ' yarış sayımı kaydı: ' + e.toFixed(0) + ' m');
}
console.log('bogaz-takilma: tamam'); process.exit(0);
