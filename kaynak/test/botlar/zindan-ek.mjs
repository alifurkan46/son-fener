// KARA ZİNDAN ek denetimler: boşta duran oyuncuya ipucu, toplu yenilgi ve toparlanma, kayıt zinciri, kötü niyetli misafir.
// node test/botlar/zindan-ek.mjs
import { isDeepStrictEqual } from 'node:util';
import Sim, { DT } from '../../src/oyunlar/zindan/sim.js'; import { Bot } from './zindan-bot.mjs';
let kotu = 0; const bak = (ad, ok, ek = '') => { if (!ok) kotu++; console.log((ok ? 'tamam ' : 'HATA  ') + ad + (ek !== '' ? '  -> ' + ek : '')); };
function cift(secenek, tohum = 1, siniflar = ['sovalye', 'buyucu'], ek = {}) {
  let an = 0; const hat = [[], []], olay = [[], []], yolla = (k) => (m) => hat[k].push([an + 0.08, JSON.stringify(m)]);
  const S = [0, 1].map((i) => { const s = new Sim({ host: i === 0, ben: i, tohum, secenek, gonder: yolla(1 - i) }); s.kur(); s.dinle((ad, v) => olay[i].push([s.t, ad, v])); return s; }); S[0].tamGonder();
  const B = [0, 1].map((i) => new Bot(S[i], { sinif: siniflar[i], rol: i, tohum: tohum + i, son: 'kapi', ...ek }));
  const adim = (g0, g1) => { an += DT; for (const i of [0, 1]) while (hat[i].length && hat[i][0][0] <= an) S[i].al(JSON.parse(hat[i].shift()[1])); S[0].adim(DT, g0 || B[0].girdi()); S[1].adim(DT, g1 || B[1].girdi()); };
  return { S, B, olay, adim, hat, yolla, get an() { return an; }, varMi: (i, ad) => olay[i].filter((x) => x[1] === ad), kos(sn, f, g) { const b = an + sn; while (an < b) { if (f && f()) return true; adim(...(g ? g() : [])); } return false; } };
}
const BOS = () => [{}, {}];

// 1) hiç kımıldamayan iki oyuncu: 40 sn dolayında iki tarafa da Türkçe ipucu
{ const c = cift({ bolum: 'kat1' }); c.kos(100, () => c.varMi(1, 'ipucu').length, BOS); const l = c.varMi(1, 'ipucu'); bak('boşta duranlara ipucu (35-60 sn)', l.length && c.an > 35 && c.an < 60, l.length ? c.an.toFixed(0) + ' sn: ' + l[0][2].metin : 'gelmedi'); }

// 2) savaş odasında kımıldamadan durmak: yenilgi, kayıt noktası, sonra oyun bitirilebilir
{
  const c = cift({ bolum: 'kat2', zorluk: 'kabus' }, 5); const savasta = () => c.S[0].v.size && [...c.S[0].v.values()].filter((v) => v.t === 'dusman').length > 2;
  c.kos(120, savasta); const oda0 = c.S[0].ortak.oda, t0 = c.an; c.kos(150, () => c.varMi(1, 'yenilgi').length, BOS); const y = c.varMi(1, 'yenilgi').length; bak('kımıldamayınca yenilgi', y > 0, (c.an - t0).toFixed(0) + ' sn');
  c.kos(6, null, BOS); const k = [0, 1].map((i) => c.S[1].kah(i)); bak('yenilgi sonrası iki oyuncu da ayakta', k.every((x) => !x.dusmus && x.can > 0), k.map((x) => x.can)); bak('aynı odanın başından', c.S[0].ortak.oda >= oda0 - 1, 'oda ' + oda0 + ' -> ' + c.S[0].ortak.oda); const y0 = c.varMi(1, 'yenilgi').length; c.kos(90, savasta); c.kos(150, () => c.varMi(1, 'yenilgi').length > y0, BOS); c.kos(6, null, BOS); bak('aynı odada ikinci yenilgide dua desteği', c.S[1].ortak.dua > 0, 'dua ' + c.S[1].ortak.dua);
  c.kos(600, () => c.S[1].ortak.kat > 1); bak('yenilgiden sonra kat bitiyor', c.S[1].ortak.kat > 1, (c.an / 60).toFixed(1) + ' dk');
}

// 3) kayıt zinciri: kat1 sonundaki kayıtla yeni oturum kat2 açılır, seviye, eşya ve künyeler durur
{
  const c = cift({ bolum: 'kat1' }, 9); c.kos(600, () => c.S[0].ortak.kat > 0 && c.varMi(1, 'kaydet').length); c.kos(1, null, BOS); const a = c.varMi(0, 'kaydet').at(-1)?.[2], b = c.varMi(1, 'kaydet').at(-1)?.[2];
  bak('kaydet iki tarafa da gidiyor', a && b && JSON.stringify(a) === JSON.stringify(b)); const veri = b?.veri ?? b; const d = cift({ bolum: 'kat2', kayit: veri }, 10); d.kos(3, null, BOS);
  bak('kayıtlı seviye yüklendi', d.S[1].ortak.seviye === c.S[0].ortak.seviye && d.S[1].ortak.seviye > 1, d.S[1].ortak.seviye); bak('sınıflar yüklendi', [0, 1].every((i) => d.S[1].kah(i).sinif === c.S[0].kah(i).sinif)); bak('eşyalar yüklendi', isDeepStrictEqual([0, 1].map((i) => d.S[1].kah(i).esya), [0, 1].map((i) => c.S[0].kah(i).esya)));
  bak('künyeler yüklendi', d.S[0].tumKunye().length === c.S[0].tumKunye().length && d.S[0].tumKunye().length > 0, d.S[0].tumKunye().length); bak('bozuk kayıt oyunu düşürmüyor', (() => { for (const k of [null, 5, 'x', {}, { seviye: 'NaN', kunye: 7, kah: [1] }, { altin: -1, sonlar: 'x', gizli: {}, zorluk: 'constructor', kahraman: [{ sinif: '__proto__', kat: 3 }, { sinif: 'avci', kat: 3, seviye: 1e9, guc: { constructor: 5, yok: 2 }, esya: { silah: { yuva: 'silah', n: 99, ek: { yok: 1e9 }, es: 'toString' }, zirh: 5 } }] }]) { const e = cift({ bolum: 'kat3', kayit: k }); e.kos(1, null, BOS); if (!Number.isFinite(e.S[0].ortak.seviye)) return false; } return true; })());
}

// 4) kötü niyetli misafir: rastgele/bozuk istek ve paketler host'u düşürmemeli, NaN sokmamalı, anında öldürmemeli
{
  const c = cift({ bolum: 'kat2' }, 6); let r = 7; const rs = () => ((r = (r * 48271) % 2147483647) / 2147483647), D = [null, NaN, -1, 1e99, '__proto__', 'constructor', [], [[]], {}, true, 'v1', 'k0', [1e9, 1e9], [NaN, 0], 3.7, 'y1', 'ag', 'k0', 'k9'], s = () => D[Math.floor(rs() * D.length)], uyar = console.warn; let atilan = 0; console.warn = () => atilan++;
  c.kos(100, () => [...c.S[0].v.values()].some((v) => v.t === 'dusman')); let hata = '';
  const ADLAR = ['oku', 'guclendir', 'atla', 'etkiles', 'isabet', 'topla', 'tuzak', 'iksir', 'birak', 'vur', 'at', 'mermiVur', 'vuruldum', 'tutustur', 'alan', 'secim', 'yok', '__proto__'];
  try { for (let i = 0; i < 6000; i++) { c.S[0].al({ k: 'i', ad: ADLAR[Math.floor(rs() * ADLAR.length)], v: { id: s(), a: s(), p: s(), yon: s(), h: rs() < 0.5 ? [...c.S[0].v.keys()] : s(), n: s(), i: s(), g: s(), j: s(), yuva: s(), no: s(), menzil: s(), pat: s() } }); if (i % 50 === 0) c.S[0].al({ k: 'p', t: s(), o: Array.from({ length: 11 }, s) }); if (i % 10 === 0) c.adim(null, {}); } } catch (e) { hata = e.stack; }
  console.warn = uyar; bak('6000 bozuk istek host\'u düşürmüyor', !hata, hata.slice(0, 300) || 'yakalanan istisna ' + atilan);
  const sayilar = JSON.stringify([...c.S[0].v.values()], (k, x) => (typeof x === 'number' && !Number.isFinite(x) ? 'BOZUK' : x)); bak('durumda NaN yok', !sayilar.includes('BOZUK') && !JSON.stringify(c.S[0].oy, (k, x) => (typeof x === 'number' && !Number.isFinite(x) ? 'BOZUK' : x)).includes('BOZUK'));
}
// 5) kapanış sahnesi ikisi de Boşluk'a basınca geçilir, tek kişi basınca geçilmez
{
  const c = cift({ bolum: 'kat4' }, 8, ['sovalye', 'barbar'], { son: 'muhur' }); c.kos(900, () => c.S[1].ortak.faz === 'son'); bak('mühür sonuna gelindi', c.S[1].ortak.faz === 'son', (c.an / 60).toFixed(1) + ' dk'); c.kos(1, null, BOS);
  c.adim({ atla: true }, {}); c.kos(3, null, BOS); bak('tek kişi basınca sahne sürüyor', !c.varMi(1, 'oyunSonu').length); c.adim({}, { atla: true }); c.kos(0.5, null, BOS); c.adim({ atla: true }, {}); c.kos(0.6, null, BOS); bak('ikisi basınca kapanış geçiliyor', c.varMi(1, 'oyunSonu').length === 1 && c.varMi(1, 'diyalogAtla').length === 1); c.kos(20, null, BOS); bak('son bir kez bildiriliyor', c.varMi(1, 'oyunSonu').length === 1 && c.varMi(0, 'oyunSonu').length === 1);
}
console.log(kotu ? kotu + ' denetim BAŞARISIZ' : 'zindan-ek: hepsi tamam'); process.exit(kotu ? 1 : 0);
