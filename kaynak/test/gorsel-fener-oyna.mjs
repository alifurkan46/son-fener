// Gerçek derlemede iki sayfa, iki bot: baştan sona oynar, belirli anlarda kare alır.
//   node araclar/iki-oyuncu.mjs test/cikti/fener.html test/gorsel-fener-oyna.mjs   ortam: BOLUM=b1 HIZ=3 ELA=0 SON=birak,birak KARE="ad|koşul|bekle;..." EN=100
import esbuild from 'esbuild';
export const bot = async (s) => { const r = (bot.js ||= (await esbuild.build({ entryPoints: ['test/gorsel-fener-bot-sayfa.js'], bundle: true, write: false, format: 'iife', logLevel: 'error' })).outputFiles[0].text); await s.evaluate(r); };
export const hazirla = async ({ a, b, git }, bolum, ela = 0, son = ['birak', 'birak'], hiz = 1) => {
  await git('fener', bolum); const S = [a, b]; for (const s of S) await s.waitForSelector('.fn-kart[data-r="ela"]', { timeout: 90000 }); await S[ela].click('.fn-kart[data-r="ela"]'); await S[1 - ela].click('.fn-kart[data-r="kerem"]');
  for (const s of S) { await s.waitForFunction(() => window.__sf.sim.ortak.asama === 'oyun'); await bot(s); await s.evaluate(([q, h]) => { FB.hiz = h; FB.tak(q); }, [son, hiz]); }
};
export default async (D) => {
  const { a, b, cek, bekle, hatalar } = D, E = process.env, t0 = Date.now(), sn = () => ((Date.now() - t0) / 1000).toFixed(1); const ela = +(E.ELA || 0), bol = E.BOLUM || 'b1', hiz = +(E.HIZ || 3);
  await hazirla(D, bol, ela, (E.SON || 'birak,birak').split(','), hiz); console.log(sn(), 'başladı'); const K = (E.KARE || '').split(';').filter(Boolean).map((q) => q.split('|')); const bin = new Set();
  const izle = async () => { for (const [ad, s] of [['A', a], ['B', b]]) for (const x of await s.evaluate(() => FB.binen())) if (!bin.has(ad + x)) { bin.add(ad + x); console.log(sn(), ad, 'BİNEN', x); } };
  const ne = E.BITIS || "o.asama!=='oyun'"; let son = ''; const bit = Date.now() + (+(E.EN || 100)) * 1000;
  while (Date.now() < bit) {
    if (K.length && await a.evaluate((k) => { const s = __sf.sim, o = s.ortak; return !!eval(k); }, K[0][1])) { const [ad, , w] = K.shift(); await a.evaluate(() => { FB.hiz0 = FB.hiz; FB.hiz = 1; }); await b.evaluate(() => { FB.hiz0 = FB.hiz; FB.hiz = 1; }); await bekle(+(w || 0.3)); await cek(a, `fk-${bol}${ela}-${ad}-a`); await cek(b, `fk-${bol}${ela}-${ad}-b`); for (const s of [a, b]) await s.evaluate(() => { FB.hiz = FB.hiz0; }); }
    const d = await a.evaluate(() => FB.D()); const x = d.bolum + ' ' + d.asama + ' ' + d.hedef + ' ' + d.adim; if (x !== son) { son = x; console.log(sn(), JSON.stringify(d)); } await izle(); if (!K.length && await a.evaluate((k) => { const s = __sf.sim, o = s.ortak; return !!eval(k); }, ne)) break; await bekle(0.25);
  }
  for (const s of [a, b]) console.log(sn(), 'SON', JSON.stringify(await s.evaluate(() => ({ ...FB.D(), tum: FB.ayrinti, fps: Math.round(__sf.motor.istatistik().fps) })))); console.log('kalan kare', K.map((q) => q[0]).join()); if (hatalar.length) console.log('HATA', hatalar.length);
};
