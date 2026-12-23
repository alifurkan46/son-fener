// src/ses/isci.js -> src/ses/isci-metni.js (işçinin gömülü kaynağı). --denetle: yalnız güncel mi diye bakar.
import esbuild from 'esbuild'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), hedef = path.join(kok, 'src/ses/isci-metni.js');
const s = await esbuild.build({ entryPoints: [path.join(kok, 'src/ses/isci.js')], bundle: true, write: false, format: 'iife', target: 'chrome120', minify: true, charset: 'ascii', legalComments: 'none' });
const metin = '// OTOMATİK ÜRETİLDİ: node test/ses-isci-uret.mjs (elle değiştirme)\nexport default ' + JSON.stringify(s.outputFiles[0].text.trim()) + ';\n';
if (process.argv.includes('--denetle')) { const ayni = fs.existsSync(hedef) && fs.readFileSync(hedef, 'utf8') === metin; console.log(ayni ? 'işçi metni güncel' : 'işçi metni ESKİ: node test/ses-isci-uret.mjs çalıştır'); process.exit(ayni ? 0 : 1); }
fs.writeFileSync(hedef, metin); console.log('yazıldı', (metin.length / 1024).toFixed(1) + ' KB');
