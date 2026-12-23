// KARA ZİNDAN bot testi. Tek koşu: node test/botlar/zindan.mjs --bolum kat1 [--bitis kat2|son] [--siniflar sovalye,buyucu]
//   [--ters] [--kopma] [--son kapi|muhur] [--tohum 3] [--insan] [--ayrinti] [--gecikme 0.08]
// Argümansız: bütün matrisi paralel süreçlerde koşar.
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import os from 'node:os';
import Sim, { DT } from '../../src/oyunlar/zindan/sim.js'; import { Bot } from './zindan-bot.mjs';
const arg = (a, v) => { const i = process.argv.indexOf('--' + a); return i > 0 ? process.argv[i + 1] : v; }, var_ = (a) => process.argv.includes('--' + a);

if (!arg('bolum')) {
  const M = [
    ['--bolum', 'kat1', '--siniflar', 'sovalye,buyucu'], ['--bolum', 'kat1', '--siniflar', 'barbar,avci', '--ters', '--kopma', '--tohum', '2'],
    ['--bolum', 'kat2', '--siniflar', 'buyucu,barbar', '--tohum', '3'], ['--bolum', 'kat2', '--siniflar', 'avci,sovalye', '--ters', '--kopma', '--tohum', '4'],
    ['--bolum', 'kat3', '--siniflar', 'avci,buyucu', '--tohum', '5'], ['--bolum', 'kat3', '--siniflar', 'sovalye,barbar', '--ters', '--kopma', '--tohum', '6'],
    ['--bolum', 'kat4', '--siniflar', 'sovalye,avci', '--son', 'kapi', '--tohum', '7'], ['--bolum', 'kat4', '--siniflar', 'buyucu,barbar', '--ters', '--kopma', '--son', 'muhur', '--tohum', '8'],
    ['--bolum', 'kat4', '--siniflar', 'barbar,barbar', '--son', 'kapi', '--ters', '--tohum', '9'], ['--bolum', 'kat1', '--siniflar', 'avci,avci', '--gecikme', '0.15', '--tohum', '10'],
    ['--bolum', 'kat1', '--bitis', 'son', '--siniflar', 'sovalye,buyucu', '--insan', '--tohum', '11'], ['--bolum', 'kat1', '--bitis', 'son', '--siniflar', 'avci,barbar', '--insan', '--ters', '--son', 'muhur', '--tohum', '12'],
  ];
  let bos = Math.max(2, Math.min(8, os.cpus().length - 2)), i = 0, kotu = 0; const t0 = Date.now();
  await new Promise((bitti) => { let kalan = M.length; const at = () => { while (bos > 0 && i < M.length) { bos--; const a = M[i++], c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...a]); let s = ''; c.stdout.on('data', (d) => (s += d)); c.stderr.on('data', (d) => (s += d)); c.on('exit', (k) => { bos++; if (k) kotu++; console.log((k ? 'HATA  ' : 'tamam ') + a.join(' ') + '\n   ' + s.trim().split('\n').slice(k ? -14 : -1).join('\n   ')); if (--kalan) at(); else bitti(); }); } }; at(); });
  console.log(kotu ? `${kotu} koşu BAŞARISIZ` : `zindan: ${M.length} koşunun hepsi tamam`, `(${((Date.now() - t0) / 1000).toFixed(0)} sn)`); process.exit(kotu ? 1 : 0);
}

// ---- 80 ms'lik sahte hat; kopma ve sayfa yenileme destekli ----
const bolum = arg('bolum'), kat0 = +bolum[3] - 1, bitis = arg('bitis', kat0 === 3 ? 'son' : 'sonraki'), tohum = +arg('tohum', 1), gecikme = +arg('gecikme', 0.08), ters = var_('ters'), insan = var_('insan'), ayr = var_('ayrinti');
const sinif = arg('siniflar', 'sovalye,buyucu').split(','), kayitli = arg('kayit') ? JSON.parse(arg('kayit')) : undefined, secenek = { bolum, kayit: kayitli, zorluk: arg('zorluk') };
let an = 0, rr = 12345; const hat = [[], []], bayt = [0, 0], rs = () => ((rr = (rr * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const yolla = (kime) => (m) => { const q = hat[kime], s = JSON.stringify(m); bayt[kime] += s.length; q.push([Math.max(q.length ? q[q.length - 1][0] : 0, an + gecikme + rs() * 0.03), s]); };
const yap = (i) => { const s = new Sim({ host: i === 0, ben: i, tohum, secenek, gonder: yolla(1 - i) }); s.kur(); return s; };
const S = [yap(0), yap(1)]; S[0].tamGonder();
const olay = [{}, {}], gunluk = []; const hatalar = []; let bitti = null, son = null; const bolSon = []; const alinan = [], odaT = {}, sureler = []; let engel = 0, darbe = 0, iksir = 0; let kaydet = null;
const dinle = (i) => S[i].dinle((ad, v) => { olay[i][ad] = (olay[i][ad] || 0) + 1; if (i === 0) { if (ad === 'oyuncuVuruldu') { const q = (alinan[S[0].haritaKat] ||= [0, 0]); q[v.kim] += v.n / S[0].stat(v.kim).canMax; if (v.engel) engel++; else darbe++; } if (ad === 'iksirIcildi') iksir++; if (ad === 'odaBasladi') odaT[v.oda] = S[0].t; if (ad === 'odaBitti') sureler.push(v.tip + ':' + (S[0].t - (odaT[v.oda] ?? S[0].t)).toFixed(0)); if (ad === 'bolumSonu') bolSon.push(v); if (ad === 'kaydet') kaydet = v.veri; } if (i === 1) { if (ad === 'oyunSonu') son = v; } if (ayr && i === 0 && ['odaBasladi', 'odaBitti', 'yenilgi', 'dustu', 'patronFaz', 'patronBasladi', 'patronKorundu', 'ipucu', 'birlesim', 'bolumSonu', 'oyunSonu', 'secimYapildi', 'seviye', 'kunyeBulundu', 'katBasladi', 'silmeBitti', 'gercekBulundu', 'kopyalandi', 'muhafizDustu', 'muhafizKalkti', 'kusandi', 'gomuldu', 'dalga'].includes(ad)) console.log(S[0].t.toFixed(1).padStart(7), ad, JSON.stringify(v).slice(0, 170)); });
dinle(0); dinle(1);
const bs = (i) => { const rol = ters ? 1 - i : i; return new Bot(S[i], { sinif: sinif[rol], rol, son: arg('son', 'kapi'), tohum: tohum + i * 5, ...(insan ? { tepki: 0.42, dikkat: +arg('dikkat', 0.55), tempo: +arg('tempo', 0.5) } : var_('acemi') ? { tepki: 0.6, dikkat: 0.15, tempo: 0.38, iksirOran: 0.25 } : {}) }); };
const B = [bs(0), bs(1)]; const cpu0 = process.cpuUsage(); let kopmaT = var_('kopma') ? 95 : 1e9, kopuk = 0, uyumsuz = new Map(), enBayt = 0, sonBayt = 0, kopmaBilgi = '', kopmaSay = 0;
const kisa = (s) => { const h = s.hedefNoktalari?.() || []; return `t=${s.t.toFixed(0)} kat=${s.ortak.kat + 1} oda=${s.ortak.oda} od=${s.ortak.od} görev=${JSON.stringify(s.ortak.gorev)} p0=${S[0].oy[0].p.map((x) => x.toFixed(1))} p1=${S[1].oy[1].p.map((x) => x.toFixed(1))} can=${[0, 1].map((i) => S[0].kah(i).can)} düşman=${[...S[0].v.values()].filter((v) => v.t === 'dusman').map((v) => v.tur + ':' + v.s + ':' + v.can + '@' + v.p[0].toFixed(0) + ',' + v.p[2].toFixed(0)).slice(0, 8)} hedef=${JSON.stringify(h.slice(0, 2))}`; };
const EN = insan || var_('acemi') || bitis === 'son' && kat0 === 0 ? 5400 : 1500; let ilerT = 0, ilerAn = '', durum = 0;
for (; an < EN; ) {
  an += DT;
  for (const i of [0, 1]) while (hat[i].length && hat[i][0][0] <= an) { const m = hat[i].shift()[1]; S[i].al(JSON.parse(m)); }
  if (an > kopmaT && !kopuk && S[0].odaD[S[0].yol[S[0].ortak.oda].i] === 2) { // misafir sayfayı yeniler: yeni sim, sıfırdan
    kopuk = an + 3; S[0].bagli = false; hat[0].length = hat[1].length = 0; kopmaBilgi = `kopma t=${an.toFixed(0)} (${S[0].yol[S[0].ortak.oda].tip})`; S[1] = yap(1); S[1].bagli = false; dinle(1); const b = bs(1); b.secT = B[1].secT; B[1] = b; var kopCan = S[0].kah(1).can, kopP = [S[0].oy[1].ham[0], S[0].oy[1].ham[1]];
  }
  if (kopuk && kopmaSay === 0 && an > kopuk) { kopmaSay = 1; S[0].tamGonder(); S[0].bagli = S[1].bagli = true; }
  if (kopmaSay === 1 && an > kopuk + 0.4) { kopmaSay = 2; const b = S[1], q = b.oy[1].p; if (b.v.size !== S[0].v.size) { const a = [...S[0].v.keys()].filter((k) => !b.v.has(k)).length; if (a > 3) hatalar.push('kopma sonrası varlık eksik ' + a); } if (Math.hypot(q[0] - kopP[0], q[2] - kopP[1]) > 4) hatalar.push('kopma sonrası konum yanlış'); if (!b.kah(1).sinif) hatalar.push('kopma sonrası sınıf yok'); void kopCan; }
  S[0].adim(DT, B[0].girdi()); S[1].adim(DT, B[1].girdi());
  if ((durum = (durum + 1) % 60) === 0) { // saniyede bir: bant genişliği, uyum, takılma
    enBayt = Math.max(enBayt, bayt[1] - sonBayt); sonBayt = bayt[1];
    if (!kopuk || kopmaSay === 2) for (const [x, y, ad] of [[S[0], S[1], 'eksik'], [S[1], S[0], 'fazla']]) for (const [id, v] of x.v) if (!y.v.has(id)) { const k = ad + id; uyumsuz.set(k, (uyumsuz.get(k) || 0) + 1); if (uyumsuz.get(k) === 4) hatalar.push(`uyumsuz varlık (${ad}) ${id} ${v.t}`); }
    const im = S[0].ortak.kat + ':' + S[0].ortak.oda + ':' + S[0].ortak.gorev?.id + S[0].ortak.od + (S[0].ortak.oku?.i ?? ''); if (im !== ilerAn) { ilerAn = im; ilerT = an; } else if (an - ilerT > 260) { hatalar.push('TAKILDI: ' + kisa(S[0])); for (const i of [0, 1]) console.log('  bot', i, JSON.stringify(B[i].hedefNo), JSON.stringify(B[i].girdi()), JSON.stringify(S[i].yakinE), 'takili', B[i].takili, 'yolyok', B[i].yolYok, S[i].yr.e, S[i].oy[i].p.map((x) => +x.toFixed(2)), [...S[i].v.values()].filter((v) => v.p && Math.hypot(v.p[0] - S[i].oy[i].p[0], v.p[2] - S[i].oy[i].p[2]) < 5).map((v) => v.t + (v.tur || '') + v.p[0] + ',' + v.p[2]).join(' ')); if (ayr || var_('izgara')) { const s = S[0], h = s.harita; s.dinamik(); for (const i of [0, 1]) { const [px, , pz] = S[i].oy[i].p; console.log('bot', i); for (let z = Math.floor(pz) - 7; z < pz + 7; z++) { let l = ''; for (let x = Math.floor(px) - 20; x < px + 20; x++) { const j = h.ix(x + 0.5, z + 0.5); const kk = s._kapKap.some((k) => x + 0.5 > k[0] - 0.4 && x + 0.5 < k[2] + 0.4 && z + 0.5 > k[1] - 0.4 && z + 0.5 < k[3] + 0.4); l += Math.floor(px) === x && Math.floor(pz) === z ? '@' : kk ? 'K' : j < 0 || h.odaNo(x + 0.5, z + 0.5) < 0 ? ' ' : h.acik[j] ? '.' : '#'; } console.log(l); } } } break; }
  }
  if (bitis === 'sonraki' && S[1].ortak.kat > kat0 && S[1].haritaKat === S[1].ortak.kat && S[1].t > 1) { bitti = 'kat'; break; }
  if (son && !bitti) { bitti = 'son'; break; }
}
for (let i = 0; i < 40; i++) { an += DT; for (const j of [0, 1]) while (hat[j].length && hat[j][0][0] <= an) S[j].al(JSON.parse(hat[j].shift()[1])); S[0].adim(DT, {}); S[1].adim(DT, {}); }
// son durum karşılaştırması
const duz = (v) => { const { p, yon, st, dolu, kaldir, ...o } = v; for (const k in o) if (k[0] === '_') delete o[k]; return JSON.stringify(o, Object.keys(o).sort()); };
let fark = 0; for (const [id, v] of S[0].v) if (v.t !== 'dusman' && v.t !== 'alan') { const w = S[1].v.get(id); if (!w || duz(w) !== duz(v)) { fark++; if (fark < 4) hatalar.push('son durum farkı ' + id + ' ' + duz(v).slice(0, 160) + ' <> ' + (w ? duz(w).slice(0, 160) : 'yok')); } }
if (JSON.stringify(S[0].ortak, Object.keys(S[0].ortak).sort()) !== JSON.stringify(S[1].ortak, Object.keys(S[0].ortak).sort())) hatalar.push('ortak durum farklı');
if (!bitti) hatalar.push('BİTMEDİ: ' + kisa(S[0])); if (var_('kopma') && kopmaSay !== 2) hatalar.push('kopma sınanmadı');
if (bitti === 'son' && (!olay[1].oyunSonu || !olay[0].oyunSonu)) hatalar.push('oyunSonu iki tarafa gitmedi');
const cpu = process.cpuUsage(cpu0), I = S[0].ist, k = [0, 1].map((i) => S[0].kah(i));
if (arg('kayitYaz')) (await import('node:fs')).writeFileSync(arg('kayitYaz'), JSON.stringify(kaydet));
for (const h of hatalar) console.log('  !! ' + h);
console.log(`${bitti || 'YOK'} ${son ? '"' + son.son + '" ' : ''}oyun ${(an / 60).toFixed(1)} dk, işlemci ${((cpu.user + cpu.system) / 1e6).toFixed(0)} sn, düşme ${I.dusme}, yenilgi ${I.yenilgi}, künye ${S[0].tumKunye().length}, sv ${S[0].ortak.seviye}, hasar ${I.hasar.map(Math.round)}, birleşim ${JSON.stringify(I.birlesim)}, ağ ort ${(bayt[1] / an / 1024).toFixed(1)} / en çok ${(enBayt / 1024).toFixed(1)} KB/sn, misafir->host ${(bayt[0] / an / 1024).toFixed(1)}, katlar ${bolSon.map((b) => `${(b.istatistik.sure / 60).toFixed(1)}dk:${b.madalya}:${b.istatistik.dusme}d${b.istatistik.yenilgi}y`).join(' ')} alınan(can katı) ${alinan.map((x) => x.map((y) => y.toFixed(1)).join('/')).join(' ')} darbe ${darbe} engel ${engel} iksir ${iksir} odalar ${sureler.join(' ')} ${kopmaBilgi} ipucu ${olay[0].ipucu || 0}`);
process.exit(hatalar.length ? 1 : 0);
