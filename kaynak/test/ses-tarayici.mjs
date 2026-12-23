// Ses ölçümü, gerçek Chrome'da:  node test/ses-tarayici.mjs <senaryo.mjs> ...  (senaryo: export default async ({ s, yaz, bekle, cikti }) => {})
// Tarayıcı kilidi ve bayraklar araclar/iki-oyuncu.mjs ile aynı.
import { chromium } from 'playwright-core'; import esbuild from 'esbuild'; import path from 'path'; import fs from 'fs'; import os from 'os'; import { pathToFileURL, fileURLToPath } from 'url';
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), cikti = path.join(kok, 'test/cikti'); fs.mkdirSync(cikti, { recursive: true });
const js = (await esbuild.build({ entryPoints: [path.join(kok, 'test/ses-sayfa.js')], bundle: true, write: false, format: 'iife', target: 'chrome120', minify: true })).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = path.join(os.tmpdir(), `sonfener-ses-${process.pid}.html`); fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><title>ses</title><body><button id="b">bas</button><script>${js}</script>`);
const kilitler = [0, 1].map((i) => path.join(os.tmpdir(), `sonfener-tarayici-${i}.kilit`)); let kilit; const tb = Date.now();
for (const son = Date.now() + 540000; !kilit; ) {
  for (const k of kilitler) { try { fs.writeFileSync(k, String(process.pid), { flag: 'wx' }); kilit = k; break; } catch { try { process.kill(+fs.readFileSync(k, 'utf8'), 0); } catch (e) { if (e.code === 'ESRCH') try { fs.unlinkSync(k); } catch {} } } }
  if (!kilit) { if (Date.now() > son) { console.error('kilit beklenirken süre doldu'); process.exit(3); } await new Promise((r) => setTimeout(r, 400)); }
}
const birak = () => { try { fs.unlinkSync(kilit); } catch {} try { fs.unlinkSync(html); } catch {} }; process.on('exit', birak); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130));
console.log(`kilit ${((Date.now() - tb) / 1000).toFixed(0)} sn beklendi`); const zaman = setTimeout(() => { console.error('ZAMAN AŞIMI (170 sn)'); process.exit(4); }, 170000);
const kati = process.argv.includes('--kilitli-ses'); // otomatik oynatma engelini sınamak için
const t = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu', '--disable-direct-composition', ...(kati ? ['--autoplay-policy=document-user-activation-required'] : ['--autoplay-policy=no-user-gesture-required', '--mute-audio']), '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--allow-file-access-from-files'] });
let kod = 0; const hatalar = [];
try {
  const s = await (await t.newContext({ locale: 'tr-TR', viewport: { width: 900, height: 600 } })).newPage(); s.on('pageerror', (e) => hatalar.push(e.stack || e.message)); s.on('console', (m) => { if (['error', 'warning'].includes(m.type())) hatalar.push(m.type() + ': ' + m.text()); }); await s.goto(pathToFileURL(html).href);
  const yaz = (r) => { if (r.resim) { fs.writeFileSync(path.join(cikti, `ses-${r.ad || 'efekt'}.jpg`.replace('#', '-')), Buffer.from(r.resim.split(',')[1], 'base64')); delete r.resim; } console.log(JSON.stringify(r)); };
  for (const f of process.argv.slice(2).filter((x) => !x.startsWith('--'))) await (await import(pathToFileURL(path.resolve(f)).href)).default({ s, yaz, bekle: (sn) => new Promise((r) => setTimeout(r, sn * 1000)), cikti, hatalar, kontrol: (ad, ok) => { console.log(ok ? 'GEÇTİ ' : 'KALDI ', ad); if (!ok) kod = 1; } });
} catch (e) { console.error(e); kod = 1; }
await t.close().catch(() => {}); clearTimeout(zaman); if (hatalar.length) console.log('SAYFA İLETİLERİ:\n' + [...new Set(hatalar)].slice(0, 12).join('\n')); console.log(kod ? 'BAŞARISIZ' : 'TAMAM'); process.exit(kod);
