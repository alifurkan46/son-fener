// Fener <-> oyun gidiş gelişinde bellek: her turda sahnede yaşayan geometri ile ekran kartındaki toplam karşılaştırılır.
//   node test/gorsel-bogaz-bellek.mjs
import { fileURLToPath } from 'url'; import path from 'path'; import { kos, kalite } from './gorsel-bogaz.mjs';
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(kos(fileURLToPath(import.meta.url), {}, 1280, !process.argv.includes('--derleme')));
export default async ({ a, b, bekle, git, hatalar }) => {
  await kalite(a, b, 'dusuk'); const L = [];
  const olc = () => a.evaluate(() => { const m = window.__sf.motor, i = m.renderer.info, S = new Set(), T = {}; m.sahne.traverse((o) => { if (o.geometry && !S.has(o.geometry)) { S.add(o.geometry); let z = o, y = o.name || o.type; while (z.parent && z.parent !== m.sahne) z = z.parent; T[z.name || z.type] = (T[z.name || z.type] || 0) + 1; } }); return { gpu: i.memory.geometries, sahnede: S.size, doku: i.memory.textures, prg: i.programs.length, mb: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576), T }; });
  const cik = async () => { await a.evaluate(() => window.__sf.u.fenereDon()); await a.waitForFunction(() => !window.__sf.sim && window.__sf.u.durum === 'hub', null, { timeout: 20000 }); await bekle(6); };
  await git('bogaz', 'b1'); await bekle(3);
  // yüklenen her geometri izlenir; atılmadan sahneden düşenler sızıntıdır
  await a.evaluate(() => { let P = window.__sf.motor.sahne; while (!Object.prototype.hasOwnProperty.call(P, 'addEventListener')) P = Object.getPrototypeOf(P); const e = P.addEventListener; window._gz = new Map(); P.addEventListener = function (t, f) { if (t === 'dispose' && this.isBufferGeometry && !window._gz.has(this)) { window._gz.set(this, window.__sf.u.durum); const g = this; e.call(this, 'dispose', () => window._gz.delete(g)); } return e.call(this, t, f); }; });
  await cik(); L.push(await olc());
  for (const bl of ['yaris_tepe', 'b1', 'yaris_tepe', 'b1']) { await a.evaluate((k) => window.__sf.baslat('bogaz', k), bl); await Promise.all([a, b].map((s) => s.waitForFunction(() => window.__sf.sim?.bagli === true, null, { timeout: 60000 }))); await bekle(3); await cik(); L.push(await olc()); }
  const sz = await a.evaluate(() => { const S = new Set(); window.__sf.motor.sahne.traverse((o) => o.geometry && S.add(o.geometry)); return [...window._gz].filter(([g]) => !S.has(g)).map(([g, d]) => [d, g.type, Object.keys(g.attributes).join('+'), g.attributes.position?.count].join(' | ')); });
  const say = {}; for (const q of sz) say[q] = (say[q] || 0) + 1; console.log('SIZAN (yüklendiği andaki durum | tür)', JSON.stringify(say, null, 1)); const bizim = sz.filter((q) => !q.startsWith('hub'));
  L.forEach((q, i) => console.log(i, JSON.stringify(q))); console.log('sayfa hatası', hatalar.length, 'oyundan sızan', bizim.length, 'fenerden (hub) sızan', sz.length - bizim.length); if (bizim.length || hatalar.length) throw new Error('bogaz sızdırıyor');
};
