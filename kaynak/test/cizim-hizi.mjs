// Ekran kartı/çizim yolu karşılaştırması: node test/cizim-hizi.mjs <cizim.html> <gorunur|gizli> "<bayraklar>"
import { chromium } from 'playwright-core'; import { pathToFileURL } from 'url';
const [, , h, g, b = ''] = process.argv; const z = setTimeout(() => { console.log('ZAMAN', b); process.exit(4); }, 40000);
try { const t = await chromium.launch({ channel: 'chrome', headless: g === 'gizli', args: ['--mute-audio', '--window-size=700,500', ...b.split(' ').filter(Boolean)] }); const p = await t.newPage(); await p.goto(pathToFileURL(h).href); console.log((b || '(düz)').padEnd(75), JSON.stringify(await p.evaluate(async () => [await olc(20, 2), await olc(500, 4)]))); await t.close(); } catch (e) { console.log('HATA', b, String(e).slice(0, 160)); } clearTimeout(z); process.exit(0);
