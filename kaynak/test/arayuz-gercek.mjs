// Gerçek paket (derle.mjs çıktısı): #oyun=ID seçimi, gerçek oyun açılışı, konuşma sırasında çıkış, ikinci oyuna geçiş.
//   node araclar/derle.mjs --cikti test/cikti/av-oyna.html && node araclar/iki-oyuncu.mjs test/cikti/av-oyna.html test/arayuz-gercek.mjs
import assert from 'node:assert/strict';
export default async ({ a, b, baglam, bekle, cek }) => {
  await baglam.addInitScript(() => { try { localStorage.getItem('sonfener-ayar') || localStorage.setItem('sonfener-ayar', JSON.stringify({ kalite: 'dusuk', olcek: 0.5 })); } catch { /* */ } });
  const olsun = (s, ad, f, arg = null) => s.waitForFunction(f, arg, { timeout: 60000, polling: 100 }).then(() => console.log('  tamam', ad), () => { throw new Error('OLMADI: ' + ad); });
  await a.goto(a.__url + '&oyun=zindan', { waitUntil: 'commit' }); await olsun(a, 'kuran açıldı', () => window.__sf?.oturum?.durum === 'bekliyor'); await b.goto(b.__url, { waitUntil: 'commit' }); for (const s of [a, b]) await olsun(s, 'lobi', () => window.__sf?.oturum?.durum === 'bagli' && window.__sf.u.hub.ad === 'lobi');
  assert.equal(await a.evaluate(() => window.__sf.u.hub.secili), 'zindan'); assert.equal(await a.evaluate(() => window.__sf.u.oyunlar.length), 5); await bekle(1); await cek(a, 'gercek-lobi');
  const basla = async (id) => { await a.evaluate((id) => { const { u } = window.__sf; u.hub.oyunSec(id); document.querySelector('[data-k=basla]').click(); }, id); for (const s of [a, b]) await olsun(s, id + ' açıldı', (id) => window.__sf.u.modul?.id === id && window.__sf.sim?.bagli === true, id); };
  await basla('fener'); await bekle(1); await b.evaluate(() => { const { soz, ses } = window.__sf.u; ses.baslat(); const k = Object.values(soz.dizin).sort((x, y) => y[2] - x[2])[0]; soz._bul = () => k; soz.soyle('x', 'uzun söz'); }); await olsun(b, 'karakter konuşuyor', () => !!window.__sf.u.soz._calan); await cek(b, 'gercek-fener');
  await a.evaluate(() => window.__sf.u.fenereDon()); for (const s of [a, b]) await olsun(s, 'fenere dönüldü', () => window.__sf.u.hub.ad === 'lobi' && !window.__sf.sim); assert.equal(await b.evaluate(() => !!window.__sf.u.soz._calan || document.querySelectorAll('.altyazi p').length > 0), false, 'oyundan çıkınca ses ve yazı kalmaz'); await b.evaluate(() => { delete window.__sf.u.soz._bul; });
  await basla('zindan'); await bekle(1.5); await cek(b, 'gercek-zindan'); console.log('gerçek paket: tamam');
};
