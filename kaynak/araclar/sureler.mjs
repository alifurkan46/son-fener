// Üretilmiş repliklerin gerçek süreleri -> src/ses/sureler.js (sim ve görsel, sıradaki repliği buna göre bekletir)
import fs from 'fs'; import path from 'path';
const kok = path.resolve(import.meta.dirname, '..'), t = {};
for (const o of ['fener', 'miras', 'zindan', 'istasyon', 'bogaz']) { const f = path.join(kok, 'varlik', `soz_${o}.bin`); if (!fs.existsSync(f)) { console.log('yok', o); continue; } const b = fs.readFileSync(f), n = b.readUInt32LE(0), d = JSON.parse(b.subarray(4, 4 + n)); for (const k in d) t[k] = Math.max(t[k] || 0, Math.ceil(d[k][2] * 10)); }
fs.writeFileSync(path.join(kok, 'src/ses/sureler.js'), `// Otomatik: node araclar/sureler.mjs  (onda bir saniye)\nimport { sozAnahtar } from './anahtar.js';\nconst T = ${JSON.stringify(t)};\n// Repliğin ekranda/sırada kalacağı süre: yazılan süre ile gerçek sesin uzunu\nexport const sozSuresi = (kim, metin, sn = 0) => { const x = T[sozAnahtar(kim, metin)] || T[sozAnahtar('', metin)]; return x ? Math.max(sn, x / 10 + 0.3) : sn; };\n`);
console.log(Object.keys(t).length, 'süre');
