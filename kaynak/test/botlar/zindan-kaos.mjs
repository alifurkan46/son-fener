// KARA ZİNDAN kaos sınaması: botlar arada durur, eşinden kopar, bilerek ölür; misafir her yerde sayfa yeniler. Oyun yine de bitmeli.
// node test/botlar/zindan-kaos.mjs [koşu sayısı=8] [ilk tohum=1]   tek: --tek kat tohum
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import Sim, { DT } from '../../src/oyunlar/zindan/sim.js'; import { Bot } from './zindan-bot.mjs';
const A = process.argv.slice(2); if (A[0] !== '--tek') {
  const n = +(A[0] || 8), t0 = +(A[1] || 1); let i = 0, kotu = 0, ac = 0; await new Promise((bitti) => { const at = () => { while (ac < 5 && i < n) { ac++; const c = spawn(process.execPath, [fileURLToPath(import.meta.url), '--tek', String((i % 4) + 1), String(t0 + i++)]); let s = ''; c.stdout.on('data', (d) => (s += d)); c.stderr.on('data', (d) => (s += d)); c.on('exit', (k) => { ac--; if (k) kotu++; console.log((k ? 'HATA  ' : 'tamam ') + s.trim()); if (i >= n && !ac) bitti(); else at(); }); } }; at(); });
  console.log(kotu ? kotu + ' koşu BAŞARISIZ' : `zindan-kaos: ${n} koşunun hepsi tamam`); process.exit(kotu ? 1 : 0);
}
const kat = +A[1], tohum = +A[2]; let r = tohum * 48271; const rs = () => ((r = (r * 48271) % 2147483647) / 2147483647), SI = ['sovalye', 'barbar', 'buyucu', 'avci'], sinif = [SI[Math.floor(rs() * 4)], SI[Math.floor(rs() * 4)]], son = rs() < 0.5 ? 'kapi' : 'muhur';
let an = 0; const hat = [[], []], yolla = (k) => (m) => { const q = hat[k]; q.push([Math.max(q.at(-1)?.[0] || 0, an + 0.08 + rs() * 0.07), JSON.stringify(m)]); }, yap = (i) => { const s = new Sim({ host: i === 0, ben: i, tohum, secenek: { bolum: 'kat' + kat }, gonder: yolla(1 - i) }); s.kur(); s.dinle((ad, v) => { say[i][ad] = (say[i][ad] || 0) + 1; if (ad === 'yenilgi' && i === 0) yer.push(S[0].yol[S[0].ortak.oda].tip); if (ad === 'oyunSonu') bitti = v.id; }); return s; };
const say = [{}, {}], yer = [], hatalar = []; let bitti = null; const S = []; S.push(yap(0)); S.push(yap(1)); S[0].tamGonder(); const bot = (i) => new Bot(S[i], { sinif: sinif[i], rol: i, son, tohum: tohum + i, tepki: 0.45, dikkat: 0.5, tempo: 0.5 }); const B = [bot(0), bot(1)]; const dur = [0, 0]; let olayT = 8, kop = 0, kopSay = 0, im = '', imT = 0, ikiz = 0;
const kisa = () => { const s = S[0]; return `t=${an.toFixed(0)} kat=${s.ortak.kat + 1} oda=${s.ortak.oda}:${s.yol[s.ortak.oda].tip} od=${s.ortak.od} faz=${s.ortak.faz} görev=${JSON.stringify(s.ortak.gorev)} p=${S.map((q, i) => q.oy[i].p.map((x) => x.toFixed(1)).join(',')).join(' / ')} düşman=${[...s.v.values()].filter((v) => v.t === 'dusman').map((v) => v.tur + ':' + v.s + ':' + v.can).join(' ')} patron=${JSON.stringify(s.ortak.patron)}`; };
while (an < 3600 && !bitti && (kat === 4 || S[0].ortak.kat < kat)) {
  an += DT; for (const i of [0, 1]) while (hat[i].length && hat[i][0][0] <= an) S[i].al(JSON.parse(hat[i].shift()[1]));
  if (!kop && an > olayT) { olayT = an + 12 + rs() * 25; const z = rs(); if (z < 0.22 && kopSay < 14) { kop = an + 2; kopSay++; S[0].bagli = false; hat[0].length = hat[1].length = 0; S[1] = yap(1); S[1].bagli = false; const secT = B[1].secT; B[1] = bot(1); B[1].secT = secT; } else if (z < 0.55) dur[rs() < 0.5 ? 0 : 1] = an + 6 + rs() * 16; else if (z < 0.75 && ikiz < 7) { ikiz++; dur[0] = dur[1] = an + 14 + rs() * 14; } }
  if (kop && an > kop) { kop = 0; S[0].tamGonder(); S[0].bagli = S[1].bagli = true; }
  for (const i of [0, 1]) { const g = B[i].girdi(); S[i].adim(DT, an < dur[i] ? { x: 0, z: 0, atla: rs() < 0.02 } : g); }
  const x = S[0].ortak, y = [x.kat, x.oda, x.od, x.gorev?.id, x.faz, x.oku?.i, x.patron?.faz].join(); if (y !== im) { im = y; imT = an; } else if (an - imT > 330) { hatalar.push('TAKILDI ' + kisa()); break; }
  for (const i of [0, 1]) if (!S[i].oy[i].p.every(Number.isFinite)) { hatalar.push('NaN konum ' + kisa()); an = 1e9; }
}
if (!bitti && S[0].ortak.kat < kat && !hatalar.length) hatalar.push('BİTMEDİ ' + kisa()); console.log(`kat${kat} tohum ${tohum} ${sinif} ${son} -> ${bitti || 'sonraki kat'} ${(an / 60).toFixed(1)} dk, yenilgi ${yer.length} [${yer.join(' ')}], yenileme ${kopSay}` + hatalar.map((h) => '\n   !! ' + h).join('')); process.exit(hatalar.length ? 1 : 0);
