// gorsel-istasyon*.mjs senaryolarının ortak yardımcıları
import esbuild from 'esbuild'; import path from 'path'; import { fileURLToPath } from 'url';
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); let kod = null;
export async function hazirla({ a, b, git }, bolum, { roller = ['deniz', 'aras'], olcek = null } = {}) {
  kod ||= (await esbuild.build({ entryPoints: [path.join(kok, 'test/gorsel-istasyon-sayfa.js')], bundle: true, write: false, format: 'iife', target: 'chrome120' })).outputFiles[0].text;
  await git('istasyon', bolum); await Promise.all([a, b].map((s) => s.waitForFunction(() => window.__ist, null, { timeout: 60000 }))); for (const s of [a, b]) { await s.evaluate(kod); if (olcek) await s.evaluate((o) => window.__sf.motor.ayarla?.(o), olcek); }
  if (roller) { await a.evaluate((r) => window.__t.rol(r), roller[0]); await b.evaluate((r) => window.__t.rol(r), roller[1]); for (const s of [a, b]) await s.waitForFunction(() => window.__sf.sim.ortak.asama === 'oyun', null, { timeout: 15000 }); }
}
export const bilgi = async (s) => console.log(JSON.stringify(await s.evaluate(() => window.__t.bilgi())));
