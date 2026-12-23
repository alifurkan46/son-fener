// Motor testleri için tek sayfalık tarayıcı (iki-oyuncu.mjs ile aynı bayraklar ve aynı kilitler).
//   import { ac } from './motor-tarayici.mjs'
import { chromium } from 'playwright-core'; import esbuild from 'esbuild'; import http from 'http'; import path from 'path'; import fs from 'fs'; import os from 'os'; import { fileURLToPath } from 'url';
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export async function ac(giris, { en = 1920, boy = 1080, sure = 170, bayrak = null, dosya = null } = {}) {
  const kilitler = [0, 1].map((i) => path.join(os.tmpdir(), `sonfener-tarayici-${i}.kilit`)); let kilit;
  for (const son = Date.now() + 540000; !kilit; ) {
    for (const k of kilitler) { try { fs.writeFileSync(k, String(process.pid), { flag: 'wx' }); kilit = k; break; } catch { try { process.kill(+fs.readFileSync(k, 'utf8'), 0); } catch (e) { if (e.code === 'ESRCH') try { fs.unlinkSync(k); } catch {} } } }
    if (!kilit) { if (Date.now() > son) throw new Error('kilit beklenirken süre doldu'); await new Promise((r) => setTimeout(r, 700)); }
  }
  const birak = () => { try { fs.unlinkSync(kilit); } catch {} }; process.on('exit', birak);
  const s = await esbuild.build({ entryPoints: [path.join(kok, giris)], bundle: true, write: false, format: 'iife', target: 'chrome120', logLevel: 'warning', charset: 'utf8' });
  const js = s.outputFiles[0].text, html = '<!doctype html><html lang="tr"><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}canvas{position:fixed;inset:0;width:100%;height:100%;display:block}</style><canvas id="sahne"></canvas><script>window.__varlikTaban="/varlik/"</script><script src="/t.js"></script></html>';
  const sun = http.createServer((q, c) => { const y = decodeURIComponent(q.url.split('?')[0]); if (y === '/') { c.setHeader('content-type', 'text/html'); return c.end(html); } if (y === '/favicon.ico') { c.statusCode = 204; return c.end(); } if (y === '/t.js') { c.setHeader('content-type', 'text/javascript'); return c.end(js); } const f = path.join(kok, 'varlik', path.basename(y)); if (y.startsWith('/varlik/') && fs.existsSync(f)) return c.end(fs.readFileSync(f)); c.statusCode = 404; c.end(); });
  await new Promise((r) => sun.listen(0, '127.0.0.1', r));
  const t = await chromium.launch({ channel: 'chrome', headless: true, args: bayrak || ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu', '--disable-direct-composition', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--allow-file-access-from-files', '--disable-gpu-vsync', '--disable-frame-rate-limit', ...(process.env.MOTOR_GUNLUK ? ['--enable-logging=stderr', '--v=0'] : [])] }); // son ikisi: hibrit dizüstünde başsız Chrome sunumu 3 kare/sn'ye düşürüyor
 
  const kapat = async () => { clearTimeout(z); await t.close().catch(() => {}); sun.close(); birak(); }; const z = setTimeout(async () => { console.error('ZAMAN AŞIMI'); await kapat(); process.exit(4); }, sure * 1000);
  const hatalar = []; const p = await (await t.newContext({ viewport: { width: en, height: boy } })).newPage(); p.on('pageerror', (e) => hatalar.push('sayfa: ' + (e.stack || e.message))); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') hatalar.push(m.type() + ': ' + m.text().slice(0, 1800)); });
  if (dosya) { // gerçek kullanım: tek HTML, varlıklar base64 gömülü, file:// ile açılır (derle.mjs ile aynı biçim)
    const g = dosya.map((f) => `<script type="text/plain" id="v:${f}">${fs.readFileSync(path.join(kok, 'varlik', f)).toString('base64')}</script>`).join('\n'), h = path.join(os.tmpdir(), `sonfener-motor-${process.pid}.html`);
    fs.writeFileSync(h, html.replace('<script>window.__varlikTaban="/varlik/"</script>', () => g).replace('<script src="/t.js"></script>', () => `<script>${js.replace(/<\/script/gi, '<\\/script')}</script>`)); process.on('exit', () => { try { fs.unlinkSync(h); } catch {} }); await p.goto('file:///' + h.replace(/\\/g, '/'));
  } else await p.goto(`http://127.0.0.1:${sun.address().port}/`); return { p, hatalar, kapat, cikti: path.join(kok, 'test/cikti') };
}
