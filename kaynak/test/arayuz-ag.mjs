// Aynı ağ yolu: gerçek sunucu.mjs + WsTasima, iki ayrı profil, elle yazılan oda kodu, iki tarafın da sayfa yenilemesi.
//   node araclar/iki-oyuncu.mjs test/cikti/arayuz-sahte.html test/arayuz-ag.mjs     (sunucu yalnız 127.0.0.1'e bağlanır)
import assert from 'node:assert/strict'; import fs from 'fs'; import { spawn } from 'child_process';
export default async ({ a, tarayici, bekle }) => {
  const KAPI = 18123, U = `http://127.0.0.1:${KAPI}/`; const yama = "import http from 'http'; const l = http.Server.prototype.listen; http.Server.prototype.listen = function (k, f) { return l.call(this, k, '127.0.0.1', f); };";
  const sunucu = spawn(process.execPath, ['--import', 'data:text/javascript,' + encodeURIComponent(yama), 'sunucu.mjs', String(KAPI)], { stdio: 'ignore' }); let say = 0;
  const olsun = (s, ad, f, arg, t = 40000) => s.waitForFunction(f, arg ?? null, { timeout: t, polling: 100 }).then(() => { say++; console.log('  tamam:', ad); }, () => { throw new Error('OLMADI: ' + ad); });
  const bas = (s, m) => s.locator(m).first().evaluate((e) => (e.closest('button') || e).click());
  try {
    const html = fs.readFileSync('test/cikti/arayuz-sahte.html', 'utf8'); const c2 = await tarayici.newContext({ viewport: { width: 1280, height: 720 }, locale: 'tr-TR' }), b = await c2.newPage(); b.on('pageerror', (e) => console.log('B HATA', e.message));
    for (const s of [a, b]) await s.route(U, (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html })); await bekle(1);
    for (const [s, ad] of [[a, 'Ayşe'], [b, 'Işıl']]) { await s.goto(U, { waitUntil: 'commit' }); await olsun(s, ad + ' ad ekranı', () => window.__sf && document.querySelector('.ad-form input'), null, 60000); await s.locator('.ad-form input').fill(ad); await s.locator('.ad-form input').press('Enter'); await olsun(s, 'ana ekran', () => window.__sf.u.hub.ad === 'ana'); }
    assert.equal(await a.evaluate(() => window.__sf.u.baglanti.yol), 'ag', 'aynı ağ yolu kendiliğinden seçildi');
    await bas(a, 'text=Oda kur'); await olsun(a, 'oda ekranı', () => document.querySelectorAll('.kod > span').length === 6); const kod = await a.evaluate(() => window.__sf.u.baglanti.kod); const davet = await a.evaluate(() => window.__sf.u.baglanti.davet('Ayşe')); assert(davet.includes(kod)); console.log('  davet:', davet.replace(/\n+/g, ' / '));
    await bas(b, 'text=Odaya katıl'); await olsun(b, 'kod kutuları', () => document.querySelector('.kod-gir input')); await b.locator('.kod-gir input').first().focus(); await b.keyboard.type(kod.toLowerCase()); await bekle(0.5); if (await b.evaluate(() => window.__sf.oturum.durum === 'bos')) await b.keyboard.press('Enter');
    for (const s of [a, b]) await olsun(s, 'lobi', () => window.__sf.oturum.durum === 'bagli' && window.__sf.u.hub.ad === 'lobi'); assert.equal(await a.evaluate(() => window.__sf.oturum.esProfil.ad), 'Işıl');
    await a.evaluate(() => window.__sf.baslat('fener', 'b1')); for (const s of [a, b]) await olsun(s, 'oyun', () => window.__sf.sim?.bagli === true);
    await b.reload({ waitUntil: 'commit' }); await olsun(b, 'yenileyen misafire dönüş yolu', () => window.__sf && (window.__sf.sim?.bagli || [...document.querySelectorAll('button')].some((x) => /dön/i.test(x.textContent))), null, 60000); if (!(await b.evaluate(() => !!window.__sf.sim?.bagli))) await b.evaluate(() => [...document.querySelectorAll('button')].find((x) => /dön/i.test(x.textContent)).click()); await olsun(b, 'misafir oyuna döndü', () => window.__sf.sim?.bagli === true, null, 60000); await olsun(a, 'perde kalktı', () => !document.querySelector('.kopus'));
    await a.reload({ waitUntil: 'commit' }); await olsun(a, 'yenileyen kurana dönüş yolu', () => window.__sf && [...document.querySelectorAll('button')].some((x) => /dön/i.test(x.textContent)), null, 60000); await a.evaluate(() => [...document.querySelectorAll('button')].find((x) => /dön/i.test(x.textContent)).click()); for (const s of [a, b]) await olsun(s, 'kuran yenileyince ikisi de lobide', () => window.__sf.oturum.durum === 'bagli' && window.__sf.u.hub.ad === 'lobi' && !window.__sf.sim, null, 60000);
    console.log(`ağ: ${say} koşul sağlandı`); await c2.close();
  } finally { sunucu.kill(); }
};
