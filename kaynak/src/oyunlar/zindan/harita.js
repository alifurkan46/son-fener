// KARA ZİNDAN: el yapımı oda şablonları + tohumlu kat üretimi + 2B çarpışma. DOM/THREE yok.
// Izgara: 1 hücre = 4 birim (KayKit). Şablonda 1 harf = 2 birim (hücre başına 2x2 harf).
// x sağa, z aşağıya (kameraya doğru) artar; y yukarı. yaw = atan2(dx, dz): 0 iken +z'ye bakar.
export const HUCRE = 4;
export const YON = { K: [0, -1], D: [1, 0], G: [0, 1], B: [-1, 0] }; // kuzey, doğu, güney, batı
const TERS = { K: 'G', G: 'K', D: 'B', B: 'D' };

// Harfler: ' ' boşluk  . zemin  P sütun  V fıçı  K sandık(kasa)  O büyük eşya  d düşman  r uzak düşman  c süs
// 1-4 levha/kol/fener/küre  5-8 rün taşı  R rün tahtası  A ocak  C hazine  N künye  Y yazıt  ^ zamanlı diken
// a/b diken kapı bandı  H kamp ateşi  W silah kaidesi  Z zorluk taşı  m muhtar notu  B bohçacı  S tezgâh
// M oda ortası (patron/merdiven)  X mühür  Q kapı sunağı  e giriş yeri
const S = (t) => t.split('\n').filter((x) => x.length).map((x) => x.replace(/\|$/, ''));
export const SABLONLAR = {
  // --- savaş (her yandan girilebilir) ---
  salon: { tip: 'savas', g: S(`
V............V|
..d........d..|
...P......P...|
..............|
......dr......|
......rd......|
..............|
...P......P...|
..d........d..|
K............V|`) },
  hucre: { tip: 'savas', kucuk: true, g: S(`
V........K|
.d......d.|
..P....P..|
..........|
....rd....|
....dr....|
..........|
..P....P..|
.d......d.|
K........V|`) },
  hac: { tip: 'savas', g: S(`
    ......    |
    .r..r.    |
    P....P    |
    ......    |
...P......P...|
.d..........d.|
......dd......|
......dd......|
.d..........d.|
...P......P...|
    ......    |
    P....P    |
    .d..d.    |
    V....K    |`) },
  mahzen: { tip: 'savas', g: S(`
VV..........KK|
V.....rr.....K|
..d..PP.PP.d..|
..............|
..O...dd...O..|
......dd......|
..............|
..d..PP.PP.d..|
......rr......|
KK..........VV|`) },
  avlu: { tip: 'savas', g: S(`
..............|
.r..........r.|
..PP......PP..|
..P...dd...P..|
..............|
....d....d....|
......^^......|
......^^......|
....d....d....|
..............|
..P...dd...P..|
..PP......PP..|
.V..........K.|
..............|`) },
  tuzakli: { tip: 'savas', g: S(`
..............|
.d....rr....d.|
....^^..^^....|
....^^..^^....|
..d........d..|
P............P|
.....d..d.....|
.....d..d.....|
P............P|
..d........d..|
....^^..^^....|
....^^..^^....|
.K..........V.|
..............|`) },
  geosede: { tip: 'savas', g: S(`
  ..........  |
  .r..dd..r.  |
..d........d..|
...P..O.O..P..|
..............|
...d......d...|
..............|
...P..O.O..P..|
..d........d..|
..V........K..|`) },
  ambar: { tip: 'savas', g: S(`
KKV........VKK|
K...r....r...K|
....PP..PP....|
..............|
..d...dd...d..|
..d...dd...d..|
..............|
....O....O....|
K............V|
KV..........VV|`) },
  // --- bulmaca (giriş güney, çıkış kuzey) ---
  levha: { tip: 'levha', duz: true, g: S(`
..............|
.V....cc....V.|
...P..NY..P...|
..............|
.1..........2.|
..............|
...P......P...|
..............|
.K...d..d...K.|
..............|`) },
  nobet: { tip: 'nobet', duz: true, g: S(`
..........|
..c....c..|
.4......N.|
..........|
bbbbbbbbbb|
bbbbbbbbbb|
..d....d..|
.2......3.|
aaaaaaaaaa|
aaaaaaaaaa|
..........|
.1......Y.|
..........|
..........|`) },
  kollar: { tip: 'kollar', duz: true, g: S(`
..............|
...r..cc..r...|
.....P..P.....|
..d........d..|
1.....dd.....2|
......dd......|
..d........d..|
.....P..P.....|
.V....N.....K.|
..............|`) },
  run: { tip: 'run', duz: true, g: S(`
..............|
..5........8..|
.....P..P.....|
....6....7....|
..............|
..............|
...P......P...|
..............|
.R1.......N...|
..............|`) },
  ayin: { tip: 'ayin', duz: true, g: S(`
..............|
.d..........d.|
...P......P...|
.r..........r.|
..............|
..............|
......A.......|
..............|
..............|
.d..........d.|
...P......P...|
.V..........K.|
......dd......|
..............|`) },
  kacis: { tip: 'kacis', duz: true, g: S(`
..........|
..dd..dd..|
..dd..dd..|
P........P|
..........|
..........|
..........|
..........|
..........|
..........|
..........|
P........P|
..........|
..........|`) },
  // --- yan odalar (tek kapı, güneyden) ---
  hazine: { tip: 'hazine', tek: true, g: S(`
VO..CN|
......|
.d..d.|
......|
......|
K....V|`) },
  gizli: { tip: 'gizli', tek: true, g: S(`
cO.CNc|
......|
......|
......|
c....c|
......|`) },
  // --- güvenli odalar ---
  ocak: { tip: 'ocak', duz: true, g: S(`
..........|
.W......W.|
..........|
..c....c..|
W...H....W|
.........m|
..........|
Z..e..e..V|
..........|
.V......K.|`) },
  kuyu: { tip: 'kuyu', duz: true, g: S(`
..........|
.K......V.|
..S.S.S.S.|
.....B....|
..........|
....H...Y.|
..........|
...e..e...|
..........|
V........K|`) },
  // --- patronlar ---
  mezarlik: { tip: 'patron', duz: true, g: S(`
    ..........    |
    ..d....d..    |
  ..............  |
  .P..........P.  |
..................|
..................|
.1..............2.|
...P..........P...|
........M.........|
..................|
...P..........P...|
..................|
.d..............d.|
..................|
  .P..........P.  |
  ..............  |
    ...e..e...    |
    ..........    |`) },
  muhafizlar: { tip: 'patron', duz: true, g: S(`
..................|
.V..............V.|
....P........P....|
..................|
......1....2......|
.P..............P.|
..................|
.....P......P.....|
........M.........|
..................|
.....P......P.....|
..................|
.P..............P.|
..................|
....P........P....|
.K..............K.|
.......e..e.......|
..................|`) },
  kitaplik: { tip: 'patron', duz: true, g: S(`
  ..............  |
  .O..........O.  |
.....d......d.....|
..................|
....P........P....|
..................|
.1..............2.|
..................|
........M.........|
..................|
..................|
..................|
....P........P....|
..................|
.....d......d.....|
..................|
  .O...e..e...O.  |
  ..............  |`) },
  taht: { tip: 'patron', duz: true, g: S(`
  ..............  |
  ..X........Q..  |
..................|
.1..............2.|
....P........P....|
..................|
..d............d..|
..................|
........M.........|
.5..............6.|
..................|
..d............d..|
..................|
....P........P....|
.3..............4.|
..................|
  .....e..e.....  |
  ..............  |`) },
};
export const KAT_YOL = [
  ['ocak', 'savas', 'levha', 'savas', 'ayin', 'savas', 'savas', 'kuyu', 'mezarlik'],
  ['ocak', 'savas', 'nobet', 'savas', 'kacis', 'savas', 'kollar', 'savas', 'kuyu', 'muhafizlar'],
  ['ocak', 'savas', 'run', 'savas', 'ayin', 'savas', 'savas', 'kuyu', 'kitaplik'],
  ['ocak', 'savas', 'nobet', 'savas', 'kollar', 'savas', 'savas', 'kuyu', 'taht'],
];
const SAVAS_ODA = [['hucre', 'salon', 'hac', 'mahzen'], ['salon', 'geosede', 'tuzakli', 'hac'], ['mahzen', 'avlu', 'geosede', 'salon'], ['ambar', 'tuzakli', 'avlu', 'hac']];

// ---- Görünüm temaları (model adları varlik/liste.json'da; hepsi zindan ya da mezarlik paketinden) ----
export const TEMALAR = [
  { zemin: [['floor_tile_large', 5], ['floor_dirt_large', 3], ['floor_tile_large_rocks', 0.4]], koridor: 'floor_dirt_large', duvar: [['wall', 7], ['wall_broken', 1], ['wall_arched', 1], ['wall_pillar', 1.4]], bayrak: null, buyuk: ['mezarlik:coffin', 'mezarlik:coffin_decorated', 'mezarlik:grave_A', 'mezarlik:grave_B'], sus: ['mezarlik:skull', 'mezarlik:bone_A', 'mezarlik:bone_C', 'mezarlik:ribcage', 'candle_lit', 'candle_melted'], sutun: 'pillar' },
  { zemin: [['floor_tile_large', 9], ['floor_tile_big_grate', 0.7]], koridor: 'floor_tile_large', duvar: [['wall', 5], ['wall_pillar', 2], ['wall_arched', 1.5], ['wall_archedwindow_gated', 1]], bayrak: ['banner_red', 'banner_blue', 'banner_shield_red', 'banner_shield_blue'], buyuk: ['table_long_broken', 'crates_stacked', 'keg'], sus: ['candle_triple', 'mezarlik:bone_B', 'coin_stack_small', 'stool'], sutun: 'pillar_decorated' },
  { zemin: [['floor_wood_large_dark', 8], ['floor_wood_large', 3]], koridor: 'floor_wood_large_dark', duvar: [['wall_shelves', 4], ['wall', 4], ['wall_pillar', 1.5], ['wall_window_closed', 1]], bayrak: ['banner_green', 'banner_shield_green'], buyuk: ['table_long_decorated_A', 'table_long_tablecloth_decorated_A', 'box_stacked'], sus: ['candle_thin_lit', 'candle_triple', 'bottle_A_green', 'mezarlik:skull_candle'], sutun: 'pillar' },
  { zemin: [['floor_dirt_large', 6], ['floor_dirt_large_rocky', 4]], koridor: 'floor_dirt_large_rocky', duvar: [['wall_scaffold', 4], ['wall', 3], ['wall_broken', 1.5], ['wall_open_scaffold', 0.0]], bayrak: null, buyuk: ['crates_stacked', 'barrel_large', 'barrel_small_stack'], sus: ['mezarlik:bone_A', 'mezarlik:lantern_standing', 'mezarlik:skull', 'barrel_small'], sutun: 'pillar' },
];
// Katı eşyaların yerdeki yarı ölçüleri [x, z] (liste.json sınır kutularından)
const YARI = {
  pillar: [0.75, 0.75], pillar_decorated: [0.85, 0.8], 'mezarlik:coffin': [1, 1.5], 'mezarlik:coffin_decorated': [1, 1.5], 'mezarlik:grave_A': [1, 0.5], 'mezarlik:grave_B': [1, 0.5],
  table_long_broken: [1.2, 2.1], crates_stacked: [1.05, 1.12], keg: [0.9, 1], table_long_decorated_A: [1, 2], table_long_tablecloth_decorated_A: [1, 2], box_stacked: [1.7, 1.8], barrel_large: [0.9, 0.9], barrel_small_stack: [0.93, 0.5],
};

const rastgele = (tohum) => { let d = tohum >>> 0 || 1; return () => { let x = (d += 0x6d2b79f5); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
export { rastgele };
const cevir = (g) => { const H = g.length, W = g[0].length, y = []; for (let r = 0; r < W; r++) { let s = ''; for (let c = 0; c < H; c++) s += g[H - 1 - c][r]; y.push(s); } return y; }; // saat yönü
const ayna = (g) => g.map((s) => [...s].reverse().join(''));

export function haritaUret(kat, tohum) {
  for (let d = 0; d < 400; d++) { const h = dene(kat, (tohum * 31 + kat * 977 + d * 7919) >>> 0); if (h) return h; }
  throw new Error('harita üretilemedi');
}
function dene(kat, tohum) {
  const rs = rastgele(tohum), sec = (d) => d[Math.floor(rs() * d.length)];
  const agirlikli = (d) => { let t = 0; for (const [, a] of d) t += a; let x = rs() * t; for (const [m, a] of d) if ((x -= a) <= 0) return m; return d[0][0]; };
  const odalar = [], hucre = new Map(), anahtar = (x, z) => x * 1000 + z + 500500;
  const koridorlar = [];
  // --- yerleşim ---
  const koy = (ad, onceki, yon, uzun) => {
    const sb = SABLONLAR[ad]; let g = sb.g;
    if (rs() < 0.5 && ad !== 'taht') g = ayna(g);
    const don = { K: 0, D: 1, G: 2, B: 3 }[yon];
    for (let i = 0; i < don; i++) g = cevir(g);
    const w = g[0].length / 2, hh = g.length / 2; let gx, gz; // sol üst hücre
    const yw = w >> 1, yh = hh >> 1;
    if (!onceki) { gx = -yw; gz = -yh; } else {
      const o = onceki, [dx, dz] = YON[yon];
      const mx = o.gx + (o.w >> 1), mz = o.gz + (o.h >> 1);
      const cx = mx + dx * ((o.w >> 1) + uzun + yw + 1), cz = mz + dz * ((o.h >> 1) + uzun + yh + 1);
      gx = cx - yw; gz = cz - yh;
      for (const q of odalar) if (gx - 1 <= q.gx + q.w && gx + w + 1 > q.gx - 1 && gz - 1 <= q.gz + q.h && gz + hh + 1 > q.gz - 1 && !(q === o)) return null;
      if (gx < o.gx + o.w && gx + w > o.gx && gz < o.gz + o.h && gz + hh > o.gz) return null;
      const kor = [];
      for (let i = 1; i <= uzun; i++) kor.push([mx + dx * ((o.w >> 1) + i), mz + dz * ((o.h >> 1) + i)]);
      for (const [x, z] of kor) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const v = hucre.get(anahtar(x + a, z + b)); if (v !== undefined && v !== o.i) return null;
      }
      koridorlar.push({ a: o.i, b: odalar.length, yon, h: kor });
    }
    const oda = { i: odalar.length, ad, tip: sb.tip, gx, gz, w, h: hh, g, yon, onceki: onceki ? onceki.i : -1, sonraki: [], nokta: {}, komsu: [], x0: gx * 4 - 2, z0: gz * 4 - 2, x1: (gx + w) * 4 - 2, z1: (gz + hh) * 4 - 2 };
    oda.m = [(oda.x0 + oda.x1) / 2, (oda.z0 + oda.z1) / 2];
    for (let r = 0; r < hh; r++) for (let c = 0; c < w; c++) if (g[r * 2][c * 2] !== ' ') hucre.set(anahtar(gx + c, gz + r), oda.i);
    if (onceki) for (const [x, z] of koridorlar[koridorlar.length - 1].h) hucre.set(anahtar(x, z), 1000 + koridorlar.length - 1);
    odalar.push(oda); return oda;
  };
  let onceki = null, yon = 'K', sav = 0; const yol = KAT_YOL[kat];
  const sbs = [...SAVAS_ODA[kat]];
  const savasSirasi = [sbs.shift()]; while (sbs.length) savasSirasi.push(sbs.splice(Math.floor(rs() * sbs.length), 1)[0]);
  for (let i = 0; i < yol.length; i++) {
    const ad = yol[i] === 'savas' ? savasSirasi[sav++ % savasSirasi.length] : yol[i];
    // düz odalardan çıkış karşı yandan; diğerlerinden sağa/sola dönülebilir
    if (onceki && !SABLONLAR[onceki.ad].duz) { const s = yon === 'K' ? ['K', 'D', 'B', 'D', 'B'] : ['K', 'K', yon]; yon = sec(s); }
    const o = koy(ad, onceki, yon, onceki ? (SABLONLAR[ad].tip === 'patron' ? 2 : 1 + Math.floor(rs() * 2)) : 0);
    if (!o) return null;
    o.yol = i; o.basamak = yol[i] === 'savas' ? sav - 1 : -1; o.cikis = null;
    if (onceki) { onceki.cikis = yon; onceki.sonraki.push(o.i); }
    onceki = o;
  }
  // yan odalar: savaş odalarının boş yanlarına
  for (const [ad, kapiTur] of [['hazine', 'kapi'], ['gizli', 'catlak']]) {
    const aday = []; for (const o of odalar) if (o.tip === 'savas' && o.basamak > 0) for (const y of 'KDGB') if (y !== o.cikis && y !== TERS[o.yon] && !o.komsu.includes(y)) aday.push([o, y]);
    let konan = null;
    while (aday.length && !konan) { const [o, y] = aday.splice(Math.floor(rs() * aday.length), 1)[0]; konan = koy(ad, o, y, 1); if (konan) { o.komsu.push(y); konan.yol = -1; konan.basamak = -1; konan.kapiTur = kapiTur; } }
    if (!konan) return null;
  }

  // --- noktalar, duvarlar, eşyalar ---
  const tema = TEMALAR[kat], yer = [], katilar = [], kirilir = [], tuzaklar = [], isiklar = [], kapilar = [];
  const koyM = (m, x, z, yaw = 0, ek) => { const p = m.split(':'); yer.push({ paket: p[1] ? p[0] : 'zindan', ad: p[1] || m, p: [x, ek?.y || 0, z], yaw, olcek: ek?.olcek || 1, etiket: ek?.etiket || 'esya', oda: ek?.oda ?? -1, yon: ek?.yon }); };
  const kati = (x, z, a, b, alcak) => katilar.push([x - a, z - b, x + a, z + b, alcak ? 1 : 0]);
  const katiM = (m, x, z, yaw) => { const y = YARI[m] || [0.8, 0.8], t = Math.abs(Math.sin(yaw)) > 0.7; kati(x, z, t ? y[1] : y[0], t ? y[0] : y[1], !m.includes('pillar')); };
  for (const o of odalar) {
    const n = o.nokta, ekle = (k, x, z) => (n[k] ||= []).push([x, z]);
    for (let r = 0; r < o.g.length; r++) for (let c = 0; c < o.g[0].length; c++) {
      const ch = o.g[r][c]; if (ch === ' ' || ch === '.') continue;
      const x = o.x0 + c * 2 + 1, z = o.z0 + r * 2 + 1;
      if (ch === 'P') { koyM(tema.sutun, x, z, 0, { etiket: 'sutun', oda: o.i }); kati(x, z, 0.75, 0.75); }
      else if (ch === 'O') { let m = sec(tema.buyuk); const yanX = o.g[r][c - 2] === 'O' || o.g[r][c + 2] === 'O', yanZ = o.g[r - 2]?.[c] === 'O' || o.g[r + 2]?.[c] === 'O'; const yaw = yanX ? 0 : yanZ ? Math.PI / 2 : m.includes('grave') || m.includes('coffin') ? 0 : Math.floor(rs() * 2) * Math.PI / 2; if (m === 'box_stacked' && (c < 2 || r < 2)) m = 'crates_stacked'; koyM(m, x, z, yaw, { oda: o.i }); katiM(m, x, z, yaw); }
      else if (ch === 'V' || ch === 'K') kirilir.push({ x, z, tur: ch === 'V' ? 'fici' : 'kasa', oda: o.i });
      else if (ch === 'c') koyM(sec(tema.sus), x + rs() - 0.5, z + rs() - 0.5, rs() * 6, { etiket: 'sus', oda: o.i });
      else if (ch === '^') { if (o.g[r - 1]?.[c] !== '^' && o.g[r][c - 1] !== '^' || (c >= 2 && o.g[r][c - 1] === '^' && o.g[r][c - 2] === '^' && o.g[r - 1]?.[c] !== '^' && (c - o.g[r].indexOf('^')) % 2 === 0)) { tuzaklar.push({ i: tuzaklar.length, p: [x + 1, 0, z + 1], yari: 1.95, per: 3.2, ofs: (tuzaklar.length % 2) * 1.6, oda: o.i }); } }
      else ekle(ch, x, z);
    }
    for (const k of ['a', 'b']) if (n[k]) { const X = n[k].map((q) => q[0]), Z = n[k].map((q) => q[1]); o['bant' + k] = [Math.min(...X) - 1, Math.min(...Z) - 1, Math.max(...X) + 1, Math.max(...Z) + 1]; delete n[k]; }
  }
  // zemin
  const diken = new Set(tuzaklar.map((t) => anahtar(Math.round(t.p[0] / 4), Math.round(t.p[2] / 4))));
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (const [k, oi] of hucre) {
    const x = Math.floor((k - 500500 + 500) / 1000), z = k - 500500 - x * 1000;
    x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z);
    koyM(oi >= 1000 ? tema.koridor : diken.has(k) ? 'floor_tile_large' : agirlikli(tema.zemin), x * 4, z * 4, Math.floor(rs() * 4) * Math.PI / 2, { etiket: 'zemin', oda: oi });
    for (const y of 'KDGB') {
      const [dx, dz] = YON[y], kom = hucre.get(anahtar(x + dx, z + dz));
      const ex = x * 4 + dx * 2, ez = z * 4 + dz * 2, yaw = { K: 0, D: -Math.PI / 2, G: Math.PI, B: Math.PI / 2 }[y];
      if (kom === undefined) {
        const d = agirlikli(tema.duvar), kor = oi >= 1000;
        koyM(kor ? 'wall' : d, ex, ez, yaw, { etiket: 'duvar', oda: oi, yon: y });
        kati(ex, ez, dx ? 0.5 : 2, dx ? 2 : 0.5);
        // meşale / bayrak: kuzey ve yan duvarlarda
        const sira = Math.abs(dx ? z : x) % 2;
        if (y !== 'G' && !kor && sira === 0 && !/shelves|pillar|arched/.test(d)) { koyM('torch_mounted', ex - dx * 0.5, ez - dz * 0.5, yaw, { y: 2.3, etiket: 'mesale', oda: oi }); isiklar.push({ p: [ex - dx * 1, 2.9, ez - dz * 1], tur: 'mesale', oda: oi }); }
        else if (y === 'K' && !kor && tema.bayrak && d === 'wall' && rs() < 0.6) koyM(sec(tema.bayrak), ex, ez, yaw, { etiket: 'bayrak', oda: oi });
        else if (kor && y === 'K' && rs() < 0.5) { koyM('torch_mounted', ex, ez + 0.5, yaw, { y: 2.3, etiket: 'mesale', oda: oi }); isiklar.push({ p: [ex, 2.9, ez + 1], tur: 'mesale', oda: oi }); }
      }
    }
  }
  // duvar köşelerine sütun (iki dik duvarın birleştiği uçlar)
  const uclar = new Map();
  for (const y of yer) if (y.etiket === 'duvar') { const d = y.yon === 'D' || y.yon === 'B'; for (const s of [-2, 2]) { const k = (y.p[0] + (d ? 0 : s)) + ',' + (y.p[2] + (d ? s : 0)); uclar.set(k, (uclar.get(k) || 0) | (d ? 1 : 2)); } }
  for (const [k, m] of uclar) if (m === 3) { const [x, z] = k.split(',').map(Number); koyM('pillar', x, z, 0, { etiket: 'kose' }); kati(x, z, 0.75, 0.75); }
  // kapılar: her koridorun iki ucunda
  for (const ko of koridorlar) {
    const a = odalar[ko.a], b = odalar[ko.b], [dx, dz] = YON[ko.yon], tur = b.kapiTur === 'catlak' ? 'catlak' : 'demir';
    const uc = (o, s) => [(o.gx + (o.w >> 1)) * 4 + dx * s * (dx ? (o.w >> 1) * 4 + 2 : 0), (o.gz + (o.h >> 1)) * 4 + dz * s * (dz ? (o.h >> 1) * 4 + 2 : 0)];
    const A = uc(a, 1), B = uc(b, -1), yaw = dx ? Math.PI / 2 : 0;
    const kapi = (p, oda, rol, t) => { const q = { i: kapilar.length, p: [p[0], 0, p[1]], yaw, oda, rol, tur: t, k: [p[0] - (dx ? 0.45 : 2), p[1] - (dx ? 2 : 0.45), p[0] + (dx ? 0.45 : 2), p[1] + (dx ? 2 : 0.45)], karsi: rol === 'cikis' ? b.i : a.i }; kapilar.push(q); return q; };
    kapi(A, a.i, 'cikis', tur); // a odası bitince açılır (çatlaksa kırılınca)
    if (tur !== 'catlak') kapi(B, b.i, 'giris', 'demir'); // savaş sırasında kapanır
  }
  for (const o of odalar) for (const k of ['a', 'b']) if (o['bant' + k]) { const q = o['bant' + k]; kapilar.push({ i: kapilar.length, p: [(q[0] + q[2]) / 2, 0, (q[1] + q[3]) / 2], yaw: 0, oda: o.i, rol: 'bant' + k, tur: 'diken', k: q, karsi: -1 }); }

  const h = { kat, tohum, odalar, koridorlar, yerlesim: yer, katilar, kirilir, tuzaklar, isiklar, kapilar, sinir: [x0 * 4 - 3, z0 * 4 - 3, x1 * 4 + 3, z1 * 4 + 3], tema: kat };
  // --- arama kovaları ---
  h.kova = new Map();
  for (const k of katilar) for (let x = Math.floor((k[0] - 0.8) / 4); x <= Math.floor((k[2] + 0.8) / 4); x++) for (let z = Math.floor((k[1] - 0.8) / 4); z <= Math.floor((k[3] + 0.8) / 4); z++) { const a = anahtar(x, z); if (!h.kova.has(a)) h.kova.set(a, []); h.kova.get(a).push(k); }
  h.hucre = hucre;
  h.odaNo = (x, z) => { const v = hucre.get(anahtar(Math.round(x / 4), Math.round(z / 4))); return v === undefined ? -1 : v; };
  h.yakin = (x, z) => h.kova.get(anahtar(Math.floor(x / 4), Math.floor(z / 4))) || BOS;
  // --- yürüme ızgarası (1 birim) ---
  const nx = (h.nx = Math.ceil(h.sinir[2] - h.sinir[0])), nz = (h.nz = Math.ceil(h.sinir[3] - h.sinir[1]));
  h.acik = new Uint8Array(nx * nz);
  const kir = kirilir.map((k) => [k.x - 0.75, k.z - 0.75, k.x + 0.75, k.z + 0.75]);
  for (const o of odalar) for (const c in o.nokta) { // sabit katı düzenekler (kamp, kaide, ocak, rün taşı, fener, zincir, sunak)
    const y = { H: 0.55, W: 0.55, B: 0.55, A: 0.8, X: 0.6, Q: 0.6 }[c] || (o.ad === 'run' && c >= '5' && c <= '8' ? 0.45 : (o.ad === 'mezarlik' && c <= '2') || (o.ad === 'taht' && c <= '4') ? 0.5 : 0); if (y) for (const [x, z] of o.nokta[c]) kir.push([x - y, z - y, x + y, z + y]);
  }
  for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) {
    const x = h.sinir[0] + ix + 0.5, z = h.sinir[1] + iz + 0.5;
    if (h.odaNo(x, z) < 0) continue;
    let ok = 1; for (const k of h.yakin(x, z)) if (x + 0.6 > k[0] && x - 0.6 < k[2] && z + 0.6 > k[1] && z - 0.6 < k[3]) { ok = 0; break; }
    if (ok) for (const k of kir) if (x + 0.45 > k[0] && x - 0.45 < k[2] && z + 0.45 > k[1] && z - 0.45 < k[3]) { ok = 0; break; }
    h.acik[iz * nx + ix] = ok;
  }
  h.ix = (x, z) => { const a = Math.floor(x - h.sinir[0]), b = Math.floor(z - h.sinir[1]); return a < 0 || b < 0 || a >= nx || b >= nz ? -1 : b * nx + a; };
  { const son = new Uint8Array(nx * nz), b = h.ix(odalar[0].m[0] + 2, odalar[0].m[1] + 2), q = [b]; son[b] = 1; // ulaşılamayan cepleri kapat
    for (let i = 0; i < q.length; i++) { const c = q[i], x = c % nx; for (const k of [x + 1 < nx ? c + 1 : -1, x ? c - 1 : -1, c + nx, c - nx]) if (k >= 0 && k < nx * nz && h.acik[k] && !son[k]) { son[k] = 1; q.push(k); } } h.acik = son; h.acikSay = q.length; }
  h.orta = (i) => [h.sinir[0] + (i % nx) + 0.5, h.sinir[1] + Math.floor(i / nx) + 0.5];
  return h;
}
const BOS = [];

// Daireyi kutulardan iter. p = [x, z]
export function carp(h, p, r, ek = BOS) {
  let degdi = false;
  for (let t = 0; t < 3; t++) {
    let it = false;
    for (const l of [h.yakin(p[0], p[1]), ek]) for (const k of l) {
      const qx = p[0] < k[0] ? k[0] : p[0] > k[2] ? k[2] : p[0], qz = p[1] < k[1] ? k[1] : p[1] > k[3] ? k[3] : p[1];
      let dx = p[0] - qx, dz = p[1] - qz; const m2 = dx * dx + dz * dz;
      if (m2 >= r * r) continue;
      if (m2 > 1e-9) { const m = Math.sqrt(m2), c = (r - m) / m; p[0] += dx * c; p[1] += dz * c; } else { // içeride: en yakın kenar
        const s = [p[0] - k[0], k[2] - p[0], p[1] - k[1], k[3] - p[1]], e = s.indexOf(Math.min(...s));
        if (e === 0) p[0] = k[0] - r; else if (e === 1) p[0] = k[2] + r; else if (e === 2) p[1] = k[1] - r; else p[1] = k[3] + r;
      }
      it = degdi = true;
    }
    if (!it) break;
  }
  return degdi;
}
// Nokta katı bir şeyin içinde mi
export function dolu(h, x, z, ek = BOS, pay = 0.05) { if (h.odaNo(x, z) < 0) return true; for (const l of [h.yakin(x, z), ek]) for (const k of l) if (x > k[0] - pay && x < k[2] + pay && z > k[1] - pay && z < k[3] + pay) return true; return false; }
// En yakın yürünebilir yer
export function bosYer(h, x, z) {
  const i = h.ix(x, z); if (i >= 0 && h.acik[i]) return [x, z]; let en = 1e9, s = null; const bx = Math.floor(x - h.sinir[0]), bz = Math.floor(z - h.sinir[1]);
  for (let R = 1; R < 14 && !s; R++) for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) { const a = bx + dx, b = bz + dz; if (a < 0 || b < 0 || a >= h.nx || b >= h.nz) continue; const k = b * h.nx + a, m = dx * dx + dz * dz; if (h.acik[k] && m < en) { en = m; s = h.orta(k); } } return s || [x, z];
}
// İki nokta arası açık mı (yüksek engeller). gen: ışın yarıçapı
// hepsi: alçak engeller (masa, fıçı, tabut) de sayılsın mı (yürüme için)
export function goruyor(h, x0, z0, x1, z1, ek = BOS, gen = 0.15, hepsi = false) { return isin(h, x0, z0, x1, z1, ek, gen, hepsi) >= 1; }
// Işının kestiği ilk yer: 0..1 (1 = engelsiz)
export function isin(h, x0, z0, x1, z1, ek = BOS, gen = 0.15, hepsi = false) {
  const dx = x1 - x0, dz = z1 - z0, m = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(m / 0.3));
  for (let i = 1; i <= n; i++) {
    const x = x0 + (dx * i) / n, z = z0 + (dz * i) / n;
    if (h.odaNo(x, z) < 0) return (i - 1) / n;
    for (const l of [h.yakin(x, z), ek]) for (const k of l) if ((hepsi || !k[4]) && x > k[0] - gen && x < k[2] + gen && z > k[1] - gen && z < k[3] + gen) return (i - 1) / n;
  }
  return 1;
}
// Hedeften dışa BFS akış alanı. sinir = [x0,z0,x1,z1] dünya; kapali = kutular
export function akis(h, hedef, sinir = null, kapali = BOS) {
  const { nx, nz } = h, uz = new Int32Array(nx * nz).fill(-1), q = [];
  const kap = kapali.length ? new Uint8Array(nx * nz) : null;
  if (kap) for (const k of kapali) for (let z = Math.floor(k[1] - 0.4 - h.sinir[1]); z <= k[3] + 0.4 - h.sinir[1]; z++) for (let x = Math.floor(k[0] - 0.4 - h.sinir[0]); x <= k[2] + 0.4 - h.sinir[0]; x++) if (x >= 0 && z >= 0 && x < nx && z < nz) kap[z * nx + x] = 1;
  let b = h.ix(hedef[0], hedef[1]); if (b < 0) return uz;
  if (!h.acik[b]) { let en = 1e9, s = -1; const bx = b % nx, bz = (b / nx) | 0; for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) { const x = bx + dx, z = bz + dz; if (x < 0 || z < 0 || x >= nx || z >= nz) continue; const i = z * nx + x, m = dx * dx + dz * dz; if (h.acik[i] && m < en) { en = m; s = i; } } if (s < 0) return uz; b = s; }
  const lx0 = sinir ? Math.max(0, Math.floor(sinir[0] - h.sinir[0])) : 0, lz0 = sinir ? Math.max(0, Math.floor(sinir[1] - h.sinir[1])) : 0, lx1 = sinir ? Math.min(nx - 1, Math.ceil(sinir[2] - h.sinir[0])) : nx - 1, lz1 = sinir ? Math.min(nz - 1, Math.ceil(sinir[3] - h.sinir[1])) : nz - 1;
  uz[b] = 0; q.push(b);
  for (let i = 0; i < q.length; i++) {
    const c = q[i], cx = c % nx, cz = (c / nx) | 0, u = uz[c] + 1;
    for (let d = 0; d < 4; d++) {
      const x = cx + (d === 0 ? 1 : d === 1 ? -1 : 0), z = cz + (d === 2 ? 1 : d === 3 ? -1 : 0);
      if (x < lx0 || z < lz0 || x > lx1 || z > lz1) continue;
      const k = z * nx + x; if (uz[k] >= 0 || !h.acik[k] || (kap && kap[k])) continue;
      uz[k] = u; q.push(k);
    }
  }
  return uz;
}
// Akış alanında (x,z)'den hedefe doğru yön [dx,dz] | null
export function akisYon(h, uz, x, z) {
  const { nx, nz } = h; let i = h.ix(x, z); if (i < 0) return null;
  const cx = i % nx, cz = (i / nx) | 0; let en = uz[i] >= 0 ? uz[i] : 1e9, s = -1;
  if (uz[i] < 0) { // duvara yapışık: önce en yakın açık hücreye çık
    for (let R = 1; R < 4 && s < 0; R++) { let em = 1e9; for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) { const a = cx + dx, b = cz + dz; if (a < 0 || b < 0 || a >= nx || b >= nz || uz[b * nx + a] < 0) continue; const [ox, oz] = h.orta(b * nx + a), m = Math.hypot(ox - x, oz - z); if (m < em) { em = m; s = b * nx + a; } } }
    if (s < 0) return null; const [ox, oz] = h.orta(s), m = Math.hypot(ox - x, oz - z) || 1; return [(ox - x) / m, (oz - z) / m];
  }
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
    const a = cx + dx, b = cz + dz; if (a < 0 || b < 0 || a >= nx || b >= nz) continue;
    const k = b * nx + a; if (uz[k] < 0) continue;
    if (dx && dz && (uz[cz * nx + a] < 0 || uz[b * nx + cx] < 0)) continue;
    if (uz[k] < en) { en = uz[k]; s = k; }
  }
  if (s < 0) return null;
  const [ox, oz] = h.orta(s), m = Math.hypot(ox - x, oz - z) || 1; return [(ox - x) / m, (oz - z) / m];
}
