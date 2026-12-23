// Bütün ses denetimleri sırayla: node test/ses-hepsi.mjs
import { spawnSync } from 'child_process'; import path from 'path'; import { fileURLToPath } from 'url';
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); let kod = 0;
for (const [a, ...x] of [['ses-isci-uret.mjs', '--denetle'], ['ses-nota.mjs'], ['ses-tarayici.mjs', 'test/ses-olcum-tema.mjs'], ['ses-tarayici.mjs', 'test/ses-olcum-efekt.mjs', 'test/ses-tik.mjs'], ['ses-tarayici.mjs', 'test/ses-canli.mjs', '--kilitli-ses']]) { const r = spawnSync(process.execPath, ['test/' + a, ...x], { cwd: kok, encoding: 'utf8', maxBuffer: 1e8 }); const c = r.stdout + r.stderr, kal = c.split('\n').filter((l) => /^KALDI|HATA|AŞIMI/.test(l)); console.log(r.status === 0 ? 'TAMAM    ' : 'BAŞARISIZ', a, x.join(' '), `(${(c.match(/^GEÇTİ/gm) || []).length} denetim)`); if (r.status) { kod = 1; console.log(kal.join('\n') || c.slice(-600)); } }
process.exit(kod);
