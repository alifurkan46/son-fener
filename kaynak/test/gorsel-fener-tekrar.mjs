// Bölüm aç/kapa: bellek ve kalıntı.  SIRA=b1,b5,b1,b5,b1 node araclar/iki-oyuncu.mjs test/cikti/fener.html test/gorsel-fener-tekrar.mjs
export default async ({ a, b, bekle, hatalar, git }) => {
  const S = [a, b], hep = (f, x) => Promise.all(S.map((s) => s.evaluate(f, x))); await git(null);
  const olc = () => { const i = __sf.motor.istatistik(), s = __sf.ses; return { geo: i.geometri, doku: i.doku, prog: i.program, dugum: document.querySelectorAll('*').length, stil: document.querySelectorAll('style').length, yigin: Math.round((performance.memory?.usedJSHeapSize || 0) / 1e6), dongu: [...(s._donguler || s.donguler || [])].length ?? null }; };
  console.log('hub', JSON.stringify(await hep(olc)));
  for (const bol of (process.env.SIRA || 'b1,b5,b1,b5,b1').split(',')) {
    await a.evaluate((q) => __sf.baslat('fener', q), bol); for (const s of S) await s.waitForSelector('.fn-kart', { timeout: 60000 }); await a.click('.fn-kart[data-r="ela"]'); await b.click('.fn-kart[data-r="kerem"]'); for (const s of S) await s.waitForFunction(() => __sf.sim.ortak.asama === 'oyun'); await bekle(3.5); const o = await hep(olc);
    await a.evaluate(() => __sf.oturum.oyunBitir('fener')); await bekle(4); console.log(bol, 'oyunda', JSON.stringify(o), 'hub', JSON.stringify(await hep(olc)));
  }
  console.log('hata', hatalar.length);
};
