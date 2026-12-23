// node araclar/derle.mjs [--cikti <dosya>] [--oyun fener,miras]  -> tek dosyalık HTML
// --oyun verilirse yalnız o oyun(lar) derlenir (geliştirirken hızlı ve başkasının yarım kodundan etkilenmez).
import esbuild from 'esbuild'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (a, v) => { const i = process.argv.indexOf(a); return i > 0 ? process.argv[i + 1] : v; };
const cikti = path.resolve(arg('--cikti', path.join(kok, '..', 'OYNA.html')));
const TUM = ['fener', 'miras', 'zindan', 'istasyon', 'bogaz'];
const secili = arg('--oyun', TUM.join(',')).split(',').filter((o) => fs.existsSync(path.join(kok, 'src/oyunlar', o, 'index.js')));
const oyunlar = { name: 'oyunlar', setup(b) {
  b.onResolve({ filter: /^oyunlar$/ }, () => ({ path: 'oyunlar', namespace: 'sanal' }));
  b.onLoad({ filter: /.*/, namespace: 'sanal' }, () => ({ resolveDir: kok, contents: secili.map((o, i) => `import o${i} from './src/oyunlar/${o}/index.js';`).join('\n') + `\nexport default [${secili.map((_, i) => 'o' + i).join(',')}];` }));
} };
const s = await esbuild.build({ entryPoints: [path.join(kok, 'src/main.js')], bundle: true, write: false, outdir: 'x', format: 'iife', target: 'chrome120', minify: !process.argv.includes('--ham'), legalComments: 'none', charset: 'utf8',
  loader: { '.woff2': 'dataurl', '.woff': 'empty', '.svg': 'text', '.json': 'json' }, plugins: [oyunlar], logLevel: 'warning' });
const js = s.outputFiles.find((f) => f.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script');
const css = s.outputFiles.find((f) => f.path.endsWith('.css'))?.text || '';
const paketler = fs.readdirSync(path.join(kok, 'varlik')).filter((f) => /\.(glb|exr|webp)$/.test(f) || secili.some((o) => f === `soz_${o}.bin`));
const gomulu = paketler.map((f) => `<script type="text/plain" id="v:${f}">${fs.readFileSync(path.join(kok, 'varlik', f)).toString('base64')}</script>`).join('\n');
// Yerleşim: önce açılış ekranı, sonra varlıklar, en sonda kod. Varlık okuma: atob(document.getElementById('v:'+dosya).textContent)
const html = `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Son Fener: Beş Hikâye</title>
<style>html,body{margin:0;height:100%;background:#050a12;color:#e9dfc8;overflow:hidden}#acilis{position:fixed;inset:0;display:grid;place-items:center;font:18px Georgia,serif}</style><style>${css}</style></head>
<body><canvas id="sahne" style="position:fixed;inset:0;width:100%;height:100%;display:block"></canvas><div id="arayuz"></div><div id="acilis">Fener yakılıyor…</div>
${gomulu}
<script>${js}</script></body></html>`;
fs.mkdirSync(path.dirname(cikti), { recursive: true }); fs.writeFileSync(cikti, html);
console.log(cikti, (Buffer.byteLength(html) / 1048576).toFixed(1) + ' MB', 'oyunlar:', secili.join(', '));
