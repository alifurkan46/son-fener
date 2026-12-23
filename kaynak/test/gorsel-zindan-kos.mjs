// araclar/iki-oyuncu.mjs kopyası: karma ekran kartlı dizüstünde başsız Chrome 3 kare/sn'ye düşmesin diye iki bayrak eklendi.
// İki gerçek tarayıcı sayfasıyla (iki oyuncu) test düzeneği.
//   node araclar/iki-oyuncu.mjs <html> <senaryo.mjs> [--cikti klasör] [--genislik 1280] [--internet]
// senaryo.mjs: export default async ({ a, b, cek, bekle, hatalar, git }) => {...}
//   a, b: Playwright sayfaları (a = odayı kuran). git(id, bolum): iki sayfayı bağlar ve oyunu açar.
//   cek(sayfa, ad): ekran görüntüsü. Sayfadaki hata ayıklama nesnesi: window.__sf = { motor, sim, oturum, ui, ses, odul }
// Adres: #yol=yerel&oda=TEST&rol=kur|katil  (yerel = BroadcastChannel; --internet = gerçek PeerJS)
import { chromium } from 'playwright-core'; import path from 'path'; import fs from 'fs'; import os from 'os'; import { pathToFileURL } from 'url';
const [, , html, senaryo] = process.argv; const arg = (a, v) => { const i = process.argv.indexOf(a); return i > 0 ? process.argv[i + 1] : v; };
const cikti = path.resolve(arg('--cikti', 'test/cikti')); fs.mkdirSync(cikti, { recursive: true });
const en = +arg('--genislik', 1280), boy = Math.round((en * 9) / 16); const internet = process.argv.includes('--internet');
// Ekran kartını boğmamak için aynı anda en çok 2 tarayıcı oturumu.
const kilitler = [0, 1].map((i) => path.join(os.tmpdir(), `sonfener-tarayici-${i}.kilit`)); let kilit;
for (const son = Date.now() + 540000; !kilit; ) {
  for (const k of kilitler) { try { fs.writeFileSync(k, String(process.pid), { flag: 'wx' }); kilit = k; break; } catch { try { process.kill(+fs.readFileSync(k, 'utf8'), 0); } catch (e) { if (e.code === 'ESRCH') try { fs.unlinkSync(k); } catch {} } } }
  if (!kilit) { if (Date.now() > son) { console.error('kilit beklenirken süre doldu'); process.exit(3); } await new Promise((r) => setTimeout(r, 700)); }
}
const birak = () => { try { fs.unlinkSync(kilit); } catch {} }; process.on('exit', birak); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130));
const zaman = setTimeout(() => { console.error('ZAMAN AŞIMI (170 sn)'); process.exit(4); }, 170000);
const t = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu', '--disable-direct-composition', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-gpu-vsync', '--disable-frame-rate-limit', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--allow-file-access-from-files', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const hatalar = []; let kod = 0;
try {
  const bag = await t.newContext({ viewport: { width: en, height: boy }, locale: 'tr-TR' });
  const ac = async (ad, rol) => { const s = await bag.newPage(); s.on('pageerror', (e) => hatalar.push(`${ad}: ${e.stack || e.message}`)); s.on('console', (m) => { if (m.type() === 'error') hatalar.push(`${ad} konsol: ${m.text()}`); });
    s.__url = pathToFileURL(path.resolve(html)).href + `#yol=${internet ? 'internet' : 'yerel'}&oda=${global.__oda}&rol=${rol}`; return s; };
  global.__oda = 'T' + Math.random().toString(36).slice(2, 7).toUpperCase().replace(/[^A-Z0-9]/g, 'A');
  const a = await ac('A', 'kur'), b = await ac('B', 'katil');
  const bekle = (sn) => new Promise((r) => setTimeout(r, sn * 1000));
  const cek = async (s, ad) => { const f = path.join(cikti, ad + '.jpg'); for (let i = 0; i < 3; i++) try { await s.screenshot({ path: f, type: 'jpeg', quality: 85, timeout: 9000 }); return; } catch { console.log('görüntü gecikti', ad); } };
  const git = async (id, bolum) => {
    await a.goto(a.__url); await a.waitForFunction(() => window.__sf?.oturum?.durum === 'bekliyor', null, { timeout: 40000 }); if (internet) await bekle(2);
    await b.goto(b.__url); await a.waitForFunction(() => window.__sf.oturum.durum === 'bagli', null, { timeout: 40000 });
    if (id) { await a.evaluate(([i, bl]) => window.__sf.baslat(i, bl), [id, bolum]); await Promise.all([a, b].map((s) => s.waitForFunction(() => window.__sf.sim?.bagli === true, null, { timeout: 60000 }))); }
  };
  const is = (await import(pathToFileURL(path.resolve(senaryo)).href)).default;
  await is({ a, b, cek, bekle, hatalar, git, tarayici: t, baglam: bag });
} catch (e) { console.error(e); kod = 1; }
await t.close().catch(() => {}); clearTimeout(zaman);
if (hatalar.length) { console.error('SAYFA HATALARI:\n' + [...new Set(hatalar)].slice(0, 20).join('\n')); kod ||= 2; }
console.log(kod ? 'BAŞARISIZ' : 'TAMAM'); process.exit(kod);
