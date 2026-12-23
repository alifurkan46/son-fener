// Fırtına görevi: yalnız gerçek tuşlarla radar + direk, mikrofonsuz (sohbet), rol ters (host Aras).
import { hazirla } from './gorsel-istasyon-ortak.mjs'; import { kur, onune, E, yaz, soz, dur } from './gorsel-istasyon-av-ortak.mjs';
const kay = console.log;
export default async ({ a, b, cek, bekle, git }) => {
  await hazirla({ a, b, git }, 'firtina', { roller: ['aras', 'deniz'] }); await kur([a, b]); await bekle(3.5); await cek(a, 'av2-01a'); await cek(b, 'av2-01b');
  const ad = await a.evaluate(() => { const S = window.__sf.sim, x = S.harita.adimlar[0]; return [x.konsol, x.kule]; }); await onune(a, 1, ad[0]); await cek(b, 'av2-02b'); await E(b); kay('b', JSON.stringify(await dur(b))); await bekle(0.4); await cek(b, 'av2-03b');
  await b.evaluate(() => window.__sf.girdi.fareEkle(-90, -130)); await bekle(0.2); await b.mouse.move(640, 360); await b.mouse.down(); await bekle(0.1); await b.mouse.up(); await bekle(0.6); kay('işaret', await a.evaluate(() => [...window.__sf.sim.v.values()].filter((v) => v.t === 'isaret').length)); await cek(b, 'av2-04b'); await cek(a, 'av2-04a');
  await onune(a, 0, ad[1], 2); await bekle(0.5); await cek(a, 'av2-05a'); await E(a); await bekle(0.5); await cek(a, 'av2-06a'); kay('a', JSON.stringify(await dur(a)));
  const kod = await a.evaluate((k) => window.__sf.sim.etAl(k).kod, ad[1]); await yaz(a, 'simgeler: üçgen, dalga, yıldız 1 2 3'); kay('sohbet sonrası bağlı mı', JSON.stringify(await dur(a))); await yaz(b, 'tamam 4 5'); await bekle(0.4); await cek(b, 'av2-07b'); kay('sohbet rakamı girdi mi?', JSON.stringify(await a.evaluate((k) => window.__sf.sim.etAl(k).gir, ad[1])));
  for (const n of [1, 1, kod[0] === 1 && kod[1] === 1 ? 2 : 1]) { await b.keyboard.press('Digit' + n, { delay: 90 }); await bekle(0.25); } await bekle(0.4); await cek(b, 'av2-08b'); for (const n of kod) { await b.keyboard.press('Digit' + n, { delay: 90 }); await bekle(0.3); } await bekle(0.3); await cek(b, 'av2-09b'); await cek(a, 'av2-09a');
  for (let i = 0; i < 9; i++) { const v = await a.evaluate((k) => { const v = window.__sf.sim.etAl(k); return [v.aci, v.hedef, v.bitti]; }, ad[1]); if (v[2]) break; await E(a); } await bekle(0.8); await cek(a, 'av2-10a'); await cek(b, 'av2-10b'); kay('a', JSON.stringify(await dur(a)), 'b', JSON.stringify(await dur(b)));
  await a.evaluate(() => { const t = window.__t; t.dogur('surunen', [2, 0, 20]); t.dogur('ucan', [-2, 0, 18]); t.yer(0, [0, 0, 30], 0); }); await bekle(2); await cek(a, 'av2-11a'); await soz(b);
};
