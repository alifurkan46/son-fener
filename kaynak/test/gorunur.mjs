// Görünür pencerede açılış süresi ve kare hızı: node test/gorunur.mjs <html> <oyun> [bolum] [--gizli] [--sn 20]
import { chromium } from 'playwright-core'; import { pathToFileURL } from 'url'; import path from 'path';
const [, , html, oyun, bolum] = process.argv; const gizli = process.argv.includes('--gizli'); const i = process.argv.indexOf('--sn'), sn = i > 0 ? +process.argv[i + 1] : 15;
const t0 = Date.now(), sure = () => ((Date.now() - t0) / 1000).toFixed(1) + ' sn'; const zaman = setTimeout(() => { console.log('ZAMAN AŞIMI', sure()); process.exit(4); }, 150000);
const ac = (x) => chromium.launch({ channel: 'chrome', headless: gizli, args: ['--force_high_performance_gpu', '--disable-direct-composition', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', `--window-position=${x},0`, '--window-size=960,620'] });
const t = await ac(0); const bag = await t.newContext({ viewport: null }); const hata = []; const oda = 'G' + Math.random().toString(36).slice(2, 7).toUpperCase().replace(/[^A-Z]/g, 'B');
const s = []; for (const rol of ['kur', 'katil']) { const p = await bag.newPage(); p.on('pageerror', (e) => hata.push(rol + ' ' + e.message)); p.on('console', (m) => m.type() === 'error' && hata.push(rol + ' ' + m.text().slice(0, 200))); s.push(p); }
const adr = (rol) => pathToFileURL(path.resolve(html)).href + `#yol=yerel&oda=${oda}&rol=${rol}`;
try {
  await s[0].goto(adr('kur')); await s[0].waitForFunction(() => window.__sf?.oturum?.durum === 'bekliyor', null, { timeout: 60000 }); console.log('açılış A', sure(), await s[0].evaluate(() => __sf.motor.ekranKarti || ''));
  await s[1].goto(adr('katil')); await s[0].waitForFunction(() => window.__sf.oturum.durum === 'bagli', null, { timeout: 60000 }); console.log('bağlandı', sure());
  await s[0].evaluate(([o, b]) => window.__sf.baslat(o, b), [oyun, bolum === '--sn' || bolum === '--gizli' ? null : bolum || null]); const t1 = Date.now();
  await Promise.all(s.map((p, k) => p.waitForFunction(() => window.__sf.sim?.bagli === true, null, { timeout: 100000, polling: 250 }).then(() => console.log('AB'[k], 'yüklendi', ((Date.now() - t1) / 1000).toFixed(1), 'sn'))));
  await s[0].bringToFront(); const l = []; for (let k = 0; k < sn; k += 3) { await new Promise((r) => setTimeout(r, 3000)); l.push(await s[0].evaluate(() => { const i = __sf.motor.istatistik(); return [Math.round(i.fps), +i.ms.toFixed(1), i.cagri, i.olcek, +__sf.sim.t.toFixed(0)]; })); } console.log('fps/ms/çağrı/ölçek/t', JSON.stringify(l));
} catch (e) { console.log('HATA', sure(), String(e).slice(0, 300)); }
console.log('sayfa hataları', hata.length, [...new Set(hata)].slice(0, 6)); await t.close(); clearTimeout(zaman); process.exit(0);
