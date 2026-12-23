// Üç son, gerçek derlemede iki sayfa. Seçim ekranı host'tan açılır (bölümü baştan oynamamak için), gerisi gerçek: seçim tıklaması, sahneler, geçme, final, hub.
//   SONLAR="birak,birak;tut,tut" HIZ=2 node araclar/iki-oyuncu.mjs test/cikti/fener.html test/gorsel-fener-sonlar.mjs
import { hazirla, bot } from './gorsel-fener-oyna.mjs';
export default async (D) => {
  const { a, b, cek, bekle, hatalar } = D, S = [a, b], t0 = Date.now(), say = (x, y = '') => console.log(((Date.now() - t0) / 1000).toFixed(1), x, typeof y === 'string' ? y : JSON.stringify(y)); const hep = (f, x) => Promise.all(S.map((s) => s.evaluate(f, x)));
  const liste = (process.env.SONLAR || 'birak,birak').split(';'), hiz = +(process.env.HIZ || 1), gec = process.env.GEC, yenile = process.env.YENILE; let n = 0;
  for (const son of liste) {
    const sec = son.split(','), ad = 'fk-son-' + son.replace(',', '-'); if (!n) await hazirla(D, 'b5', 0, sec, 1); else { await a.evaluate(() => __sf.baslat('fener', 'b5')); for (const s of S) await s.waitForSelector('.fn-kart', { timeout: 60000 }); await a.click('.fn-kart[data-r="ela"]'); await b.click('.fn-kart[data-r="kerem"]'); for (const s of S) await s.waitForFunction(() => __sf.sim.ortak.asama === 'oyun'); } n++;
    await hep(() => { FB.secme = true; FB.dur = true; }); await a.waitForFunction(() => __sf.sim.ortak.diyalog, null, { timeout: 9000 }).catch(() => {}); await a.evaluate(() => { const s = __sf.sim; s.hd.sozler = []; s.konus('b5_sessiz'); s.bolumBitir(); s.secimAc(); }); await bekle(0.8); if (n === 1) { await cek(a, ad + '-secim-a'); await cek(b, ad + '-secim-b'); }
    await a.locator('.secim .kart').nth(sec[0] === 'birak' ? 0 : 1).click(); await bekle(0.4); if (n === 1) await cek(a, ad + '-bekle-a'); await b.locator('.secim .kart').nth(sec[1] === 'birak' ? 0 : 1).click(); for (const s of S) await s.waitForFunction(() => __sf.sim.ortak.asama === 'son', null, { timeout: 20000 });
    const bin = new Set(); let onc = '', yn = false, t1 = Date.now(), ge = false;
    for (;;) {
      const d = await a.evaluate(() => { const o = __sf.sim.ortak, g = __sf.u.g?.ic; return { as: o.asama, l: g?.son?.an, yazi: document.querySelector('.fn-sonad.acik')?.textContent || '', alt: document.querySelector('.altyazi').textContent, ge: +(__sf.sim.t - (o.sinema?.t0 ?? 0)).toFixed(1) }; }); if (d.l !== onc) { onc = d.l; say('sahne', d); await bekle(1.1); const no = String(n) + '-' + String(Math.round(d.ge)).padStart(2, '0'); if (d.as === 'son') await cek(a, `${ad}-${no}`); }
      if (d.alt) bin.add('ALTYAZI SONDA: ' + d.alt); for (const x of await b.evaluate(() => (window.FB ? FB.binen() : []))) bin.add(x);
      if (yenile && !yn && d.ge > 9) { yn = true; await b.reload(); await b.waitForFunction(() => window.__sf?.sim?.bagli && __sf.u.durum === 'oyun', null, { timeout: 60000 }); await bot(b); await bekle(1.5); await cek(b, ad + '-yenile-b'); say('yenilendi', await b.evaluate(() => ({ as: __sf.sim.ortak.asama, l: __sf.u.g.ic.son?.an }))); }
      if (gec && !ge && d.ge > 5) { ge = true; for (const s of S) { await s.bringToFront(); await s.keyboard.press('Space', { delay: 90 }); await bekle(0.4); if (s === a) await cek(b, ad + '-gec-b'); } await bekle(0.5); say('Boşluk ile geç', await a.evaluate(() => __sf.sim.ortak.asama)); }
      if (d.as === 'bitti') break; if (Date.now() - t1 > 90000) { say('SON BİTMEDİ'); break; } await bekle(0.2);
    }
    await bekle(1.5); await cek(a, `${ad}-ozet`); for (let i = 0; i < 20 && !(await a.$('.final')); i++) { for (const s of S) if (await s.$('.sonuc')) { await s.bringToFront(); await s.keyboard.press('Space'); } await bekle(0.5); } await bekle(0.6); await cek(a, ad + '-final'); say('final', await hep(() => ({ f: !!document.querySelector('.final'), an: __sf.u.g?.ic.son?.an, yazi: document.querySelector('.fn-sonad.acik')?.textContent || '' })));
    await a.bringToFront(); await a.getByRole('button', { name: 'Fenere dön' }).click(); await bekle(3); say('hub', await hep(() => ({ durum: __sf.u.durum, fn: document.querySelectorAll('.fn,.final,.isaretci').length, karart: getComputedStyle(document.querySelector('.karart')).opacity }))); say('binenler', [...bin]); await bekle(5);
  }
  say('hata', hatalar.length);
};
