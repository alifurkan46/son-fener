// node araclar/iki-oyuncu.mjs test/cikti/arayuz.html test/arayuz-ekranlar.mjs   -> hub ekranlarının görüntüleri (tek sayfa, gerçek tıklamalar)
export default async ({ a, cek, bekle, hatalar }) => {
  await a.emulateMedia({ reducedMotion: 'reduce' }); const url = a.__url.split('#')[0]; const sec = (process.env.EKRAN || '').split(',').filter(Boolean); const g = async (ad) => { if (!sec.length || sec.includes(ad)) await cek(a, 'ui-' + ad); };
  await a.goto(url, { waitUntil: 'commit' }); await a.waitForSelector('.ad-form', { timeout: 90000 }); await a.waitForFunction(() => !document.getElementById('acilis')); await bekle(2); await g('isim');
  await a.keyboard.type('Çağrı'); await a.keyboard.press('Enter'); await a.waitForSelector('.buyuk-secim'); await bekle(2.5); await g('ana');
  await a.evaluate(() => { const o = window.__sf.odul; o.isikEkle(900); o.basarimVer('fener', 'b1'); o.oyunBitti('zindan', { son: 'x' }); o.bolumBitti('fener', { bolum: 'b1', madalya: 'altin' }); window.__sf.u.sahne.pencereYenile(); window.__sf.u.torenler = []; });
  for (const [p, k] of [['Dükkân', 'dukkan'], ['Başarımlar', 'basarim'], ['Hediyen var', 'gunluk']]) { await a.click(`.ustbar >> text=${p}`); await bekle(k === 'dukkan' ? 7 : 2); await g(k); await a.keyboard.press('Escape'); await bekle(0.4); }
  await a.click('[data-k=ayar]'); await bekle(2); await g('ayar'); await a.click('text=Kontroller'); await bekle(2); await g('ayar2'); await a.keyboard.press('Escape'); await bekle(0.4);
  await a.evaluate(() => window.__sf.u.hub.panel('mektup')); await bekle(3); await g('mektup'); await a.keyboard.press('Escape'); await bekle(0.4);
  await a.click('text=Odaya katıl'); await bekle(1.5); await a.keyboard.type('kq7'); await bekle(0.3); await g('katil');
  console.log('istatistik', JSON.stringify(await a.evaluate(() => window.__sf.motor.istatistik())));
};
