// Sonlar: node test/gorsel-fener.mjs test/gorsel-fener-son.mjs --son birak,birak [--bak 0] [--tum 1]  -> her satırdan bir kare
import { sonSahnesi } from '../src/oyunlar/fener/hikaye.js';
export default async ({ cek, F, bekle, arg, hatalar }) => {
  const son = arg('--son', 'birak,birak').split(','), bak = arg('--bak', '0'), tum = arg('--tum', '0') === '1'; const kayit = tum ? { hatiralar: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8', 'h9', 'h10'], enIleri: 5 } : undefined;
  await F(`F.basla('b5', { bak: ${bak}, son: ${JSON.stringify(son)}, kayit: ${JSON.stringify(kayit)} })`); if (arg('--once')) { for (const [ad, k, sn] of (await import('./gorsel-fener-tur.mjs')).SON2) { const r = await F(`F.ileri(${JSON.stringify(k)}, 420)`); await bekle(sn); await cek(`once-${bak}-${ad}`); console.log(ad, JSON.stringify(r)); } }
  const r = await F(`F.ileri("o.asama==='son'", 460)`); console.log(JSON.stringify(r)); const hal = son[0] !== son[1] ? (son[0] === 'birak' ? 'isik_ela' : 'isik_kerem') : son[0] === 'birak' ? 'safak' : 'dongu'; const L = sonSahnesi(hal, tum || false); let t = 0; const n = arg('--kare', '')?.split(',').filter(Boolean);
  for (let i = 0; i < L.length; i++) { const q = L[i]; if (!n.length || n.includes(String(i))) { await F(`F.ileri("o.sinema && s.t - o.sinema.t0 > ${(t + q.sn * 0.45).toFixed(2)}", 90, 6)`); await bekle(Math.min(1.1, q.sn * 0.3)); await cek(`son-${hal}-${i}`); console.log(i, q.gorsel, q.metin.slice(0, 40), hatalar.length ? 'HATA ' + hatalar.length : ''); } t += q.sn; }
  console.log(JSON.stringify(await F('F.olc(1.5)'))); console.log(JSON.stringify(await F(`F.ileri("o.asama==='bitti'", 90)`)), JSON.stringify(await F('F.olay || null')));
};
