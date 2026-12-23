// SON FENER bot sınaması.  node test/botlar/fener.mjs            -> hepsi, paralel süreçlerde
//                          node test/botlar/fener.mjs b1 0 [kop|yeni]  -> tek koşu (0: host Ela, 1: host Kerem)
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { oynat, esitMi } from './fener-ortak.mjs';
import { B1, B2, B3, kayikBetik, b5Betik } from './fener-betik.mjs';
const [, , ad, kim = '0', ek = ''] = process.argv;

export function kos(bolum, elaKim, ek) {
  const son = { b5: ['birak', 'birak'], b5t: ['tut', 'tut'], b5e: ['birak', 'tut'], b5k: ['tut', 'birak'] }[bolum]; const b = bolum.slice(0, 2);
  const adimlar = b === 'b1' ? B1 : b === 'b2' ? B2 : b === 'b3' ? B3 : b === 'b4' ? kayikBetik(bolum === 'b4y' ? 0.13 : 0.05) : b5Betik(son);
  const kopAn = { b1: (c) => c.sim[0].ortak.bayrak.b1_mendirek && c.sim[0].oy[0].p[2] < -68, b2: (c) => c.sim[0].ortak.bayrak.b2_ust, b3: (c) => c.sim[0].ortak.bayrak.b3_bahce, b4: (c) => c.sim[0].v.get('b4.kayik')?.p[2] < -160, b5: (c) => c.sim[0].v.get('b5.dalga')?.faz === 2 }[b];
  const kopus = ek ? { ne: kopAn, yeniSayfa: ek === 'yeni' } : undefined;
  const r = oynat({ bolum: b, adimlar, elaKim, kopus, tohum: 7 + elaKim * 100 + bolum.length, bitti: (c) => c.sim[0].ortak.asama === (b === 'b5' ? 'bitti' : 'gecis') });
  const o = r.c.sim[0].ortak, ol = r.c.olaylar; const f = esitMi(r.c); assert.deepEqual(f, [], 'host/misafir farkı');
  for (const i of [0, 1]) { assert(ol[i].some((q) => q[0] === 'bolumSonu'), 'bolumSonu ' + i); }
  if (ek) assert.equal(r.koptu, 'tamam', 'kopuş denenmedi');
  assert(!ol[0].some((q) => q[0] === 'yakin_hata'));
  if (b === 'b5') { const s = { b5: 'Şafak', b5t: 'Fırtına', b5e: 'Açıktaki Işık', b5k: 'Açıktaki Işık' }[bolum]; for (const i of [0, 1]) assert.equal(ol[i].filter((q) => q[0] === 'oyunSonu')[0]?.[1].son, s); assert.equal(o.son.hal, { b5: 'safak', b5t: 'dongu', b5e: 'isik_ela', b5k: 'isik_kerem' }[bolum]); assert(o.kayit.bitti); }
  else { assert.equal(o.gecis.sonraki, 'b' + (+b[1] + 1)); }
  const s = ol[0].find((q) => q[0] === 'bolumSonu')[1]; const beklenenCam = b === 'b4' ? 4 : 6; assert(s.toplanan >= beklenenCam, 'cam ' + s.toplanan); assert(r.rapor.ortKBsn < 25, 'bant ' + r.rapor.ortKBsn);
  if (!ek) assert.equal(o.kayit.hatiralar.length, 2, 'hatıra');
  return `${bolum} ela=${elaKim ? 'misafir' : 'host'} ${ek || '-'}: tamam ${JSON.stringify({ ...r.rapor, madalya: s.madalya })}`;
}
if (ad) { console.log(kos(ad, +kim, ek)); }
else {
  const isler = []; for (const b of ['b1', 'b2', 'b3', 'b4', 'b5']) isler.push([b, '0'], [b, '1'], [b, '0', 'yeni'], [b, '1', 'kop']);
  isler.push(['b4y', '0'], ['b5t', '0'], ['b5e', '1'], ['b5k', '0']); let kotu = 0; const N = 6; const dosya = fileURLToPath(import.meta.url);
  await Promise.all(Array.from({ length: N }, async () => { while (isler.length) { const a = isler.shift(); await new Promise((c) => { const p = spawn(process.execPath, [dosya, ...a]); let m = ''; p.stdout.on('data', (d) => (m += d)); p.stderr.on('data', (d) => (m += d)); p.on('close', (k) => { if (k) kotu++; console.log((k ? 'HATA ' + a.join(' ') + '\n' : '') + m.trim()); c(); }); }); } }));
  console.log(kotu ? kotu + ' koşu başarısız' : 'fener botları: hepsi tamam'); process.exit(kotu ? 1 : 0);
}
