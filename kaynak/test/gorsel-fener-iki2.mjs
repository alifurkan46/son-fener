// Kopup dönme ve bellek: node araclar/iki-oyuncu.mjs test/cikti/fener.html test/gorsel-fener-iki2.mjs --genislik 960
// Önce: node araclar/derle.mjs --oyun fener --cikti test/cikti/fener.html
export default async ({ a, b, cek, bekle, hatalar, git }) => {
  const t0 = Date.now(), sn = () => ((Date.now() - t0) / 1000).toFixed(1); const say = (ad, x) => console.log(sn(), ad, typeof x === 'string' ? x : JSON.stringify(x));
  await git('fener', 'b1'); say('bağlandı', ''); const D = (s) => s.evaluate(() => { const q = window.__sf.sim, o = q.ortak; return { ben: q.ben, rol: q.rol(q.ben), asama: o.asama, hedef: o.hedef, p: q.oy[q.ben].p.map((x) => +x.toFixed(1)), es: q.oy[1 - q.ben].p.map((x) => +x.toFixed(1)), yakit: Math.round(q.oy[q.ben].yakit), isik: q.oy[1 - q.ben].isik, yaw: +(window.__sf.u.g?.ic.kam.yaw ?? 0).toFixed(2), kilit: window.__sf.girdi.kilitli, pencere: window.__sf.ui.pencereAcik }; });
  await Promise.all([a, b].map((x) => x.waitForSelector('.fn-kart[data-r="ela"]', { timeout: 100000 }))); say('rol kartları', ''); await a.evaluate(() => window.__sf.sim.istek('rolSec', { rol: 'ela' })); await b.evaluate(() => window.__sf.sim.istek('rolSec', { rol: 'kerem' })); await bekle(3); say('roller', [await D(a), await D(b)]);
  // misafir sayfayı yeniler: durumdan yeniden kurulmalı
  await b.reload(); await b.waitForFunction(() => window.__sf?.sim?.bagli === true, null, { timeout: 60000 }).catch(() => say('dönüş', 'olmadı')); await b.waitForFunction(() => window.__sf.u.g, null, { timeout: 60000 }).catch(() => {}); await bekle(3); await cek(b, 'fener-iki-donus-b'); await cek(a, 'fener-iki-donus-a'); say('dönüş', await D(b).catch((e) => String(e).slice(0, 200)));
  // çıkış ve yeniden giriş: bellek büyümesin
  const bel = () => a.evaluate(() => { const i = window.__sf.motor.renderer.info; return [i.memory.geometries, i.memory.textures, i.programs.length, Math.round(performance.memory.usedJSHeapSize / 1e6)]; }); say('bellek oyunda', await bel());
  for (let i = 0; i < 2; i++) { await a.evaluate(() => window.__sf.oturum.oyunBitir('fener')); await bekle(3); say('bellek hub', await bel()); await a.evaluate(() => window.__sf.baslat('fener', 'b1')); await a.waitForFunction(() => window.__sf.sim?.bagli === true, null, { timeout: 60000 }); await a.waitForFunction(() => window.__sf.u.g, null, { timeout: 60000 }); await bekle(1.5); say('bellek oyunda', await bel()); }
  say('hata', hatalar.length);
};
