// İlk görev: rol ekranı, başlangıç, gerçek tuş/fare, ilk dövüş
import { hazirla, bilgi } from './gorsel-istasyon-ortak.mjs';
export default async ({ a, b, cek, bekle, git }) => {
  await hazirla({ a, b, git }, 'inis', { roller: null }); await bekle(1.5); await cek(a, 'ist1-rol');
  await a.locator('.rk').first().click(); await b.evaluate(() => window.__t.rol('aras')); await a.waitForFunction(() => window.__sf.sim.ortak.asama === 'oyun'); await bekle(2.4); await cek(a, 'ist1-bas-a'); await cek(b, 'ist1-bas-b'); await bilgi(a);
  await a.mouse.click(640, 360); await a.keyboard.down('KeyW'); await a.keyboard.down('ShiftLeft'); await bekle(1.2); await cek(a, 'ist1-kos'); await a.keyboard.up('ShiftLeft'); await a.keyboard.up('KeyW'); await a.mouse.down(); await bekle(0.25); await cek(a, 'ist1-ates'); await a.mouse.up(); await bilgi(a);
  await a.evaluate(() => window.__t.adim(1)); await bekle(3); await a.evaluate(() => window.__t.bot()); await b.evaluate(() => window.__t.bot()); for (let i = 0; i < 3; i++) { await bekle(2.2); await cek(a, 'ist1-savas-a' + i); await cek(b, 'ist1-savas-b' + i); } await bilgi(a); await bilgi(b);
};
