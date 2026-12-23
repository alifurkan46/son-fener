// Gerçek internet bağlantısı (PeerJS aracısı): iki AYRI tarayıcı, file:// üzerinden.
import { chromium } from 'playwright-core'; import { pathToFileURL } from 'url';
const u = pathToFileURL(process.argv[2]).href; const ac = () => chromium.launch({ channel: 'chrome', headless: true });
const [t1, t2] = await Promise.all([ac(), ac()]); const kod = 'T' + Math.random().toString(36).slice(2, 8).toUpperCase(); let c = 0;
try {
  const a = await t1.newPage(), b = await (await t2.newContext()).newPage(); await a.goto(u); await b.goto(u);
  await a.evaluate((k) => kur(true, k), kod); await new Promise((r) => setTimeout(r, 2500));
  let t = Date.now(); await b.evaluate((k) => kur(false, k), kod);
  await a.waitForFunction(() => o.durum === 'bagli', null, { timeout: 25000 }); console.log('bağlandı', Date.now() - t, 'ms');
  await b.evaluate(() => { o.sohbet('Merhaba ğüşıöç İ'); o.gonder({ k: 'lobi', v: 'ğ'.repeat(200000) }); });
  await a.waitForFunction(() => window.son && window.lobi, null, { timeout: 10000 }); console.log(await a.evaluate(() => [son, lobi]));
  await new Promise((r) => setTimeout(r, 4000)); console.log('gecikme', await a.evaluate(() => o.gecikme), 'ms');
  await b.reload(); t = Date.now(); await b.evaluate((k) => kur(false, k), kod); await b.waitForFunction(() => o.durum === 'bagli', null, { timeout: 25000 }); console.log('sayfa yenileyip geri döndü', Date.now() - t, 'ms');
  const d = await t2.newContext().then((x) => x.newPage()); await d.goto(u); await d.evaluate((k) => kur(false, k), kod); await new Promise((r) => setTimeout(r, 5000)); console.log('üçüncü kişi:', await d.evaluate(() => [o.durum, log])); console.log('A', await a.evaluate(() => [o.durum, log]));
} catch (e) { console.error(String(e)); c = 1; }
await Promise.all([t1.close(), t2.close()]); process.exit(c);
