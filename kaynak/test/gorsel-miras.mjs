// Kayıp Miras görsel turu. Ortam: BOLUM (yeni, gun2..gun7), CEK="ad:yaw,pitch,x,z;..." görüntü noktaları, ONEK dosya öneki, BEKLE sn
//   BOLUM=gun3 node araclar/iki-oyuncu.mjs <miras.html> test/gorsel-miras.mjs --cikti <klasör> [--genislik 1920]
// Oyuncuyu noktalara taşımak yalnız görüntü içindir (sim konumu elle konur); oynanış testi gorsel-miras-oyna.mjs'dedir.
export default async ({ a, b, cek, bekle, git }) => {
  const bolum = process.env.BOLUM || 'yeni', on = process.env.ONEK || bolum; await git('miras', bolum); await bekle(+process.env.BEKLE || 6);
  const kart = await a.evaluate(() => window.__sf.motor.istatistik()); console.log('kart', kart.kart, JSON.stringify(kart));
  if (process.env.KOD) await a.evaluate(process.env.KOD);
  for (const p of (process.env.CEK || '').split(';').filter(Boolean)) {
    const [ad, v] = p.split(':'), [yaw, pitch, x, zz, y] = v.split(',').map(Number); const s = ad.startsWith('b_') ? b : a;
    await s.evaluate(([yaw, pitch, x, zz, y]) => { const g = window.__sf.u.g, K = g._ic.K, o = window.__sf.sim.oy[window.__sf.sim.ben]; K.kam.yaw = yaw; K.kam.pitch = pitch; if (Number.isFinite(x)) { o.p = [x, Number.isFinite(y) ? y : window.__sf.sim.zemin(x, zz, 50), zz]; o.v = [0, 0, 0]; } }, [yaw, pitch, x, zz, y]); await bekle(+process.env.ARA || 1.6); await cek(s, `${on}-${ad}`); const st = await s.evaluate(() => { const i = window.__sf.motor.istatistik(); return `${i.fps} fps ${i.ms} ms gpu ${i.gpu} çağrı ${i.cagri} üçgen ${(i.ucgen / 1e6).toFixed(2)}M ölçek ${i.olcek} program ${i.program}`; }); console.log(ad, st);
  }
};
