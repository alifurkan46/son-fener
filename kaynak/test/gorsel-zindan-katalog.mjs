// Model kataloğu ve klip vuruş anı ölçümü (geliştirme aracı): node test/gorsel-zindan-katalog.mjs
import { ac } from './motor-tarayici.mjs'; import path from 'path';
const { p, hatalar, kapat, cikti } = await ac('test/gorsel-zindan-katalog.js', { en: 1920, boy: 1080 });
await p.waitForFunction(() => window.__hazir, null, { timeout: 60000 }); const n = await p.evaluate(() => window.__sayfa.length);
for (let i = 0; i < n; i++) { await p.evaluate((k) => window.__goster(k), i); await new Promise((r) => setTimeout(r, 700)); await p.screenshot({ path: path.join(cikti, `zkat-${i}.jpg`), type: 'jpeg', quality: 80 }); }
console.log(JSON.stringify(await p.evaluate(() => window.__klip))); console.log(hatalar.slice(0, 5)); await kapat();
