import assert from 'node:assert/strict';
import { AgSim, sahteCift } from '../src/cekirdek/agsim.js';
import { Oturum } from '../src/cekirdek/oturum.js';
class S extends AgSim {
  kur() { this.oy = [{ x: 0 }, { x: 0 }]; if (this.host) { this.kutu = this.ekle({ t: 'kutu', n: 0, d: { a: 1 } }); this.degisOrtak({ para: 0 }); } }
  adimYerel(dt, g) { this.oy[this.ben].x += g * dt; }
  adimHost(dt) { if (this.t > 1 && !this.y) { this.y = 1; this.degis(this.kutu, { n: 7 }); this.ekle({ id: 'z', t: 'z' }); this.yay('bom', { q: 1 }); this.sonra(1, () => this.sil('z')); } }
  istekGeldi(ad, v, kim) { if (ad === 'para') this.degisOrtak({ para: this.ortak.para + v.n, kim }); }
}
{
  const c = sahteCift(S); const ol = []; c.b.dinle((a, v) => ol.push(a));
  for (let i = 0; i < 90; i++) c.adim(1, 2);
  assert(c.b.v.has('z')); c.b.istek('para', { n: 5 });
  for (let i = 0; i < 120; i++) c.adim(1, 2);
  assert.equal([...c.b.v.values()].find((v) => v.t === 'kutu').n, 7); assert(!c.b.v.has('z')); assert.equal(c.b.ortak.para, 5); assert.equal(c.a.ortak.kim, 1);
  assert(ol.includes('bom')); assert(Math.abs(c.a.oy[1].x - c.b.oy[1].x) < 0.6); assert(Math.abs(c.a.t - c.b.t) < 0.25);
}
{ // oturum: el sıkışma, başlat, hazır, kopma, geri dönme
  const h = new Oturum({ ad: 'A' }), g = new Oturum({ ad: 'B'.repeat(60) });
  const th = {}, tg = {}; let acik = true; const j = (m) => JSON.parse(JSON.stringify(m));
  th.gonder = (m) => acik && tg.onmesaj(j(m)); tg.gonder = (m) => acik && th.onmesaj(j(m)); th.kapat = tg.kapat = () => {};
  h.bagla(th, true, 'X'); g.bagla(tg, false, 'X'); th.onac(); tg.onac();
  assert.equal(h.durum, 'bagli'); assert.equal(g.durum, 'bagli'); assert.equal(h.esProfil.ad.length, 18);
  let devam = 0; const sim = {};
  for (const [o, i] of [[h, 0], [g, 1]]) { o.on('devam', () => devam++); o.on('basla', (oy) => { sim[i] = new S({ host: !i, ben: i, tohum: oy.tohum }); sim[i].kur(); o.simBagla(sim[i]); }); }
  h.oyunBaslat('deneme'); assert.equal(devam, 2);
  for (let i = 0; i < 200; i++) { sim[0].adim(1 / 60, 1); sim[1].adim(1 / 60, 1); }
  assert.equal([...sim[1].v.values()][0].n, 7);
  acik = false; th.onkapan(); tg.onkapan(); assert.equal(h.durum, 'koptu'); assert.equal(sim[0].bagli, false);
  sim[0].degisOrtak({ para: 99 }); for (let i = 0; i < 30; i++) sim[0].adim(1 / 60, 0);
  acik = true; th.onac(); tg.onac(); assert.equal(h.durum, 'bagli'); assert.equal(sim[1].ortak.para, 99); assert.equal(sim[0].bagli && sim[1].bagli, true);
  h.oyunBitir('son'); assert.equal(g.oyun, null); clearInterval(h._saat); clearInterval(g._saat);
}
console.log('agsim: tamam');
