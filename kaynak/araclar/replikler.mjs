// Bütün konuşma satırlarını toplar: node araclar/replikler.mjs [--json dosya]
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const kok = path.resolve(import.meta.dirname, '..'); const out = new Map();
const gez = (oyun, x, yol, gor) => {
  if (!x || typeof x !== 'object' || gor.has(x)) return; gor.add(x);
  const kim = x.kim ?? x.k, metin = x.metin ?? x.m;
  if (typeof kim === 'string' && typeof metin === 'string' && metin.length > 1) out.set(oyun + '|' + kim + '|' + metin, { oyun, kim, metin, sn: x.sn ?? x.s, yol });
  if (Array.isArray(x) && x.length >= 2 && typeof x[0] === 'string' && typeof x[1] === 'string' && x[0].length < 16 && /[ .!?…]/.test(x[1]) && x[1].length > 3) out.set(oyun + '|' + x[0] + '|' + x[1], { oyun, kim: x[0], metin: x[1], sn: typeof x[2] === 'number' ? x[2] : undefined, yol });
  for (const a of Object.keys(x)) gez(oyun, x[a], yol + '.' + a, gor);
};
for (const o of ['fener', 'miras', 'zindan', 'istasyon', 'bogaz']) { const m = await import(pathToFileURL(path.join(kok, 'src/oyunlar', o, 'hikaye.js')).href); for (const a of Object.keys(m)) gez(o, m[a], a, new Set()); }
const l = [...out.values()]; const i = process.argv.indexOf('--json'); if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify(l, null, 1));
for (const o of new Set(l.map((x) => x.oyun))) { const q = l.filter((x) => x.oyun === o), g = {}; for (const x of q) { const k = x.kim; (g[k] ||= [0, 0]); g[k][0]++; g[k][1] += x.metin.length; } console.log(o, q.length, 'satır', q.reduce((a, x) => a + x.metin.length, 0), 'harf', JSON.stringify(g)); }
