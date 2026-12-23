// Menü, Son Fener, zafer ve veda. Hepsi aynı "Ninni" ezgisinin (iki kardeşin çocukluk ninnisi) değişik halleri.
import { kaydir } from '../nota.js';

// Ninni: re minör, 6/8, sallanan deniz
const N1 = `a4:6 d5:4 e5:2 | f5:8 e5:2 d5:2 | c5:6 a4:4 c5:2 | bb4:8 a4:2 g4:2 | a4:6 f4:4 a4:2 | g4:6 bb4:4 a4:2 | e4:6 a4:4 bb4:2 | a4:12`;
const N2 = `a4:6 d5:4 e5:2 | f5:8 g5:2 a5:2 | g5:6 e5:4 c5:2 | f5:8 e5:2 d5:2 | d5:4 c5:2 bb4:4 a4:2 | g4:6 bb4:4 a4:2 | a4:4 g4:2 f4:4 e4:2 | d4:12`;
const N1A = 'Dm | Bb | F | Gm | Dm | Gm | A7sus | A', N2A = 'Dm | Bb | C | F | Gm | Gm6 | A7 | Dm';
// Orta bölüm: hicaz rengi (la-si♭-do♯-re)
const HB = `a5:8 bb5:2 a5:2 | g5:4 f5:2 e5:6 | f5:8 g5:2 f5:2 | e5:4 d5:2 c#5:6 | d5:6 e5:4 f5:2 | e5:4 d5:2 c5:6 | bb4:4 a4:2 bb4:4 c#5:2 | a4:12`;
const HBA = 'Dm | A7 | Bb | A | Dm | C | A7 | A';
// Ninninin majör, şafak hâli
const NM = `a4:6 d5:4 e5:2 | f#5:8 e5:2 d5:2 | e5:6 c#5:4 a4:2 | b4:8 a4:2 g4:2 | b4:6 d5:4 g5:2 | f#5:6 e5:4 d5:2 | e5:6 f#5:4 e5:2 | d5:12`;
const NMA = 'D | Bm | A | G | G | D/F# | A7sus,A | D';
const suslu = (s) => s.replace(/^(\S+?):/, "$1':").replace(/f5:8/, 'f5/:8').replace(/a5:8/, "a5':8");

export const menu = {
  ad: 'menu', bpm: 66, vurus: [6, 6], seviye: 1.1, dizi: 'd e f g a bb c', eko: [6, 0.32, 0.5],
  bolumler: {
    giris: { akor: 'Dm | Bb | F | A7sus' },
    N1: { akor: N1A, nota: { kutu: N1 } }, N2: { akor: N2A, nota: { ney: suslu(N2) } }, B: { akor: HBA, nota: { ney: suslu(HB), yaylimel: kaydir(HB, -12) } },
    N1b: { akor: N1A, nota: { saz: suslu(N1), kutu: kaydir(N1, 12) } }, N2b: { akor: N2A, nota: { yaylimel: N2, kutu: kaydir(N2, 12) } },
    ara: { akor: 'Dm | Dm | Bb | Bb | Gm | Gm | A7sus | A', nota: { saz: `d5:6 r:6 | a4:2 d5:2 e5:2 f5:6 | r:12 | d5:2 c5:2 bb4:2 a4:6 | r:12 | bb4:2 a4:2 g4:2 d5:6 | r:12 | e4:2 a4:2 bb4:2 c#5:6` } },
  },
  sira: ['giris', 'N1', 'N2', 'B', 'N2b', 'ara', 'N1b', 'N2', 'B', 'N2b', 'ara'], donus: 1,
  katmanlar: [
    { id: 'kutu', c: 'kutu', ses: -7, yon: 0.2, yanki: 0.7, eko: 0.35 },
    { id: 'ney', c: 'ney', ses: -4.5, yon: -0.12, yanki: 0.75, eko: 0.15, sus: 0.12 },
    { id: 'saz', c: 'saz', ses: -6.5, yon: 0.25, yanki: 0.45, eko: 0.2, sus: 0.15 },
    { id: 'yaylimel', c: 'yayli', ses: -8, yanki: 0.6 },
    { id: 'piyano', c: 'piyano', tarz: 'arp', alan: [50, 74], ses: -8, yon: -0.2, yanki: 0.5, desen: { giris: '0-1-2-3-2-1-', '*': '0-2-3-4-3-2-', ara: '0-2-4-5-4-2-' } },
    { id: 'pad', c: 'yayli', tarz: 'akor', alan: [53, 72], ses: -15, yanki: 0.6, g: [[0, 0.7], [1, 1]] },
    { id: 'sicak', c: 'pad', tarz: 'akor', alan: [48, 65], ses: -15, yanki: 0.4 },
    { id: 'bas', c: 'bas', tarz: 'bas', lo: 33, ses: -9, desen: '1-----5-----', yanki: 0.1 },
    { id: 'def', kit: { '*': { bendir: 'x...........', bendirtek: '......o...?.' }, giris: { bendir: '............' }, N1: { bendir: 'o...........' } }, ses: -15, yanki: 0.5, g: [[0, 0.5], [0.5, 1]] },
  ],
};

// Hüzün: la hüseyni; si perdesi komalı. Ney, ud, uzak piyano.
const H1 = `e5':6 d5:2 e5:4 g5:2 f#5:2 | e5:12 d5:2 c5:2 | d5:6 c5:2 bk4:4 c5:2 d5:2 | e5/:12 r:4 | a5/:6 g5:2 f#5:4 g5:2 f#5:2 | e5':6 d5:2 c5:4 d5:2 e5:2 | d5:4 c5:4 bk4':4 a4:2 bk4:2 | a4/:14 r:2`;
const H2 = `a4:4 bk4:2 c5:2 d5:6 c5:2 | bk4':4 c5:2 bk4:2 a4:8 | g4:4 a4:4 bk4:4 d5:2 c5:2 | bk4:8 a4:4 g4:4 | a4:4 c5:4 e5/:6 d5:2 | c5:4 d5:2 c5:2 bk4:4 a4:4 | g4:4 bk4':4 a4:4 g4:4 | a4:14 r:2`;
const H1A = 'Am | Am | G | C | D | C | G | Am', H2A = 'Am | Am | G | G | Am | C | G | Am';
export const fener_huzun = {
  ad: 'fener_huzun', bpm: 58, vurus: [4, 4, 4, 4], seviye: 1.0, dizi: 'a bk c d e f# g', yasak: ['b'], eko: [6, 0.35, 0.5], yuksel: [['davul', 0.5]],
  bolumler: {
    giris: { akor: 'Am | Am | G | Am' },
    H1: { akor: H1A, nota: { ney: H1 } }, H2: { akor: H2A, nota: { ud: H2 } },
    H1b: { akor: H1A, nota: { ud: kaydir(H1, -12), kemence: kaydir(H1, 0), ney: `r:16 | r:8 a5/:6 g5:2 | r:16 | r:4 g5:4 e5/:8 | r:16 | r:8 e5:4 g5:4 | r:16 | r:4 e5:4 a5/:8` } },
    H2b: { akor: H2A, nota: { ney: kaydir(H2, 12), piyanomel: H2 } },
    // Ninni, uzaktan, laya aktarılmış
    ninni: { akor: 'Am | F | C | Dm | Am | Dm | G | Am', nota: { piyanomel: `e4:6 a4:4 r:4 c5:2 | c5:8 r:2 a4:2 g4:4 | g4:6 e4:4 r:2 g4:4 | f4:8 e4:4 d4:4 | e4:6 c4:4 r:2 e4:4 | d4:6 f4:4 r:2 e4:4 | d4:4 g4:4 e4:4 d4:4 | a3:16` } },
  },
  sira: ['giris', 'H1', 'H2', 'ninni', 'H1b', 'H2b', 'giris', 'H2', 'H1', 'ninni', 'H2b'], donus: 1,
  katmanlar: [
    { id: 'ney', c: 'ney', ses: -4.5, yon: -0.1, yanki: 0.85, eko: 0.22, sus: 0.1 },
    { id: 'ud', c: 'ud', ses: -1.5, yon: 0.22, yanki: 0.5, eko: 0.15, sus: 0.18 },
    { id: 'kemence', c: 'kemence', ses: -12, yon: 0.3, yanki: 0.7, g: [[0.25, 0], [0.5, 1]] },
    { id: 'piyanomel', c: 'piyano', ses: -5, yon: -0.15, yanki: 0.6, eko: 0.2 },
    { id: 'arp', c: 'ud', tarz: 'arp', alan: [45, 69], ses: -13, yon: 0.35, yanki: 0.4, desen: { '*': '0---1---2---1---', H1: '0---2---3---2---', H1b: '0-1-2-3-4-3-2-1-', H2: '................', H2b: '0---2---3---2---', ninni: '0-------2-------' } },
    { id: 'pad', c: 'yayli', tarz: 'akor', alan: [52, 72], ses: -13, yanki: 0.6 },
    { id: 'dem', c: 'derin', tarz: 'dem', notalar: [33, 45], ses: -15, yanki: 0.2 },
    { id: 'hava', c: 'hava', tarz: 'akor', alan: [69, 88], ses_: 2, ses: -21, yanki: 0.9 },
    { id: 'cello', c: 'staka', tarz: 'bas', lo: 45, ses: -12, yanki: 0.4, desen: '1.1.5.1.8.1.5.1.', g: [[0.4, 0], [0.7, 1]] },
    { id: 'vurus', kit: { '*': { bendir: 'x.......o.....o.', bendirtek: '....?.......o...' }, giris: { bendir: 'o...............' } }, ses: -12, yanki: 0.6, g: [[0.15, 0], [0.45, 0.8], [1, 1]] },
    { id: 'davul', kit: { '*': { davul: 'X.....x.X.......' } }, ses: -9, yanki: 0.4, g: [[0.6, 0], [0.85, 1]] },
  ],
};

// Fırtına: 7/8 Karadeniz horonu. Kemençe dörtlü paralellerle çalar, davul gemi gövdesine vurur.
const K1 = `e5':2 e5:2 d5:2 e5:2 g5:2 f#5:2 e5:2 | d5:2 e5:2 c5:2 d5:2 e5':4 e5:2 | e5:2 e5:2 d5:2 c5:2 d5:2 c5:2 bk4:2 | c5:2 bk4:2 a4:2 g4:2 a4':4 a4:2`;
const K2 = `a5':2 a5:2 g5:2 a5:2 g5:2 f#5:2 e5:2 | g5:2 f#5:2 e5:2 d5:2 e5':4 e5:2 | c5:2 d5:2 e5:2 d5:2 c5:2 bk4:2 a4:2 | bk4:2 c5:2 bk4:2 a4:2 a4':4 a4:2`;
const K1A = 'Am | Am | C | G', K2A = 'Am | C | Am | G';
const FT = `e4:8 a4:6 | c5:14 | b4:8 a4:6 | g4:8 e4:6 | f4:8 a4:6 | c5:8 d5:6 | b4:8 g#4:6 | a4:14`, FT2 = `a4:8 c5:6 | e5:14 | f5:8 e5:6 | d5:8 c5:6 | d5:8 f5:6 | e5:8 c5:6 | b4:8 d5:6 | c5:4 b4:4 g#4:6`;
export const fener_firtina = {
  ad: 'fener_firtina', bpm: 142, vurus: [4, 4, 6], seviye: -0.7, dizi: 'a bk c d e f# g', eko: [4, 0.25, 0.4], yuksel: [['taiko', 1], ['zilvur', 0.9]],
  bolumler: {
    A: { akor: 'Am | F | G | Em | F | Dm | E | Am', nota: { boru: FT, celmel: kaydir(FT, -12) } },
    A2: { akor: 'Am | Am | F | F | Dm | Am | G | E', nota: { boru: FT2, koromel: FT2 } },
    K: { akor: `${K1A} | ${K1A.replace('G', 'Am')}`, nota: { kem: `${K1} | ${K1}` } }, K2: { akor: `${K2A} | ${K1A}`, nota: { kem: `${K2} | ${K1}` } },
    kopus: { akor: 'Am | Am | F | F | Dm | Dm | E | E', nota: { ney: `e5/:14 | r:4 d5:4 c5:6 | c5:14 | r:4 b4:4 a4:6 | f5/:14 | r:4 e5:4 d5:6 | e5:14 | _:8 r:6` } },
  },
  sira: ['A', 'K', 'K2', 'A2', 'K', 'kopus', 'A', 'K2', 'K', 'A2'], donus: 0,
  katmanlar: [
    { id: 'kem', c: 'kemence', ses: -4, yon: 0.12, yanki: 0.35, boy: 0.9, g: [[0, 0.35], [0.35, 1]] },
    { id: 'kem4', c: 'kemence', ayni: 'kem', kay: -5, ses: -9, yon: 0.22, yanki: 0.3, boy: 0.9, g: [[0.2, 0], [0.45, 1]] },
    { id: 'ney', c: 'ney', ses: -4, yanki: 0.8, eko: 0.2 },
    { id: 'boru', c: 'boru', ses: -7, yon: -0.15, yanki: 0.5, g: [[0.4, 0], [0.7, 1]], filtre: { f: [[0.4, 1100], [1, 5200]] } },
    { id: 'celmel', c: 'yayli', ses: -7, yanki: 0.45 },
    { id: 'koromel', c: 'koro', ses: -8, yanki: 0.6, g: [[0.1, 0.4], [0.6, 1]] },
    { id: 'osti', c: 'staka', tarz: 'arp', alan: [45, 69], ses: -7, yon: -0.25, yanki: 0.3, desen: { '*': '0.2.1.2.0.1.2.', K: '0...2...0...2.', kopus: '0...........2.' }, g: [[0, 0.55], [0.5, 1]] },
    { id: 'pad', c: 'yayli', tarz: 'akor', alan: [52, 71], ses: -14, yanki: 0.5 },
    { id: 'bas', c: 'bas', tarz: 'bas', lo: 33, ses: -5, desen: { '*': '1---1---1---5-', kopus: '1-------------' } },
    { id: 'dem', c: 'derin', tarz: 'dem', notalar: [33], ses: -14 },
    { id: 'davul', kit: { '*': { davul: 'X.....o.x.....', cubuk: '..o.x...o.x.o.' }, K: { davul: 'X...x...X...o.', cubuk: '..o.o.o...x.o.' }, kopus: { davul: 'x.............', cubuk: '..............' }, dolgu: { davul: 'X...x...X.x.X.', cubuk: '..x.x.x.x.x.xx' } }, ses: -3, yanki: 0.25, g: [[0, 0.45], [0.5, 1]] },
    { id: 'buyuk', kit: { '*': { taiko: 'X.......x.x...', zilvur: 'o.............' }, kopus: { taiko: 'X.............' }, dolgu: { taiko: 'X...X...X.X.X.', zilkabar: 'o.............' } }, ses: -4, yanki: 0.4, g: [[0.55, 0], [0.8, 1]] },
    { id: 'tef', kit: { '*': { tef: '..x...x...x.x.' }, kopus: { tef: '..............' } }, ses: -10, yon: 0.4, g: [[0.3, 0], [0.6, 1]] },
  ],
};

export const fener_final = {
  ad: 'fener_final', bpm: 74, vurus: [6, 6], seviye: 0.2, dizi: 'd e f g a bb c', eko: [6, 0.3, 0.4], yuksel: [['taiko', 0.9], ['zilvur', 0.7]],
  bolumler: {
    N1: { akor: N1A, nota: { pmel: N1, borumel: kaydir(N1, -12), kem: N1 } }, N2: { akor: N2A, nota: { pmel: N2, ney: suslu(N2), yaymel: N2, koromel: N2 } },
    B: { akor: HBA, nota: { ney: suslu(HB), yaymel: HB, borumel: kaydir(HB, -12) } },
    M: { akor: NMA, nota: { pmel: NM, yaymel: kaydir(NM, 12), koromel: NM, borumel: kaydir(NM, -12) } },
    kopru: { akor: 'Bb | Bb | C | C | Dm | Dm | A7sus | A', nota: { yaymel: `d5:12 | _:6 f5:6 | e5:12 | _:6 g5:6 | f5:12 | _:6 a5:6 | a5:12 | _:12`, koromel: `bb4:12 | _:12 | c5:12 | _:12 | d5:12 | _:12 | e5:12 | c#5:12` } },
  },
  sira: ['N1', 'N2', 'B', 'N2', 'kopru', 'N1', 'M', 'B', 'N2', 'kopru', 'M'], donus: 0,
  katmanlar: [
    { id: 'pmel', c: 'piyano', ses: -2, yon: -0.1, yanki: 0.55, eko: 0.15 },
    { id: 'ney', c: 'ney', ses: -4.5, yanki: 0.8, eko: 0.2 },
    { id: 'kem', c: 'kemence', ses: -11, yon: 0.25, yanki: 0.6, g: [[0.3, 0], [0.55, 1]] },
    { id: 'yaymel', c: 'yayli', ses: -4.5, yanki: 0.5, g: [[0.1, 0.25], [0.5, 1]] },
    { id: 'borumel', c: 'boru', ses: -7, yanki: 0.5, g: [[0.55, 0], [0.8, 1]], filtre: { f: [[0.5, 1200], [1, 5000]] } },
    { id: 'koromel', c: 'koro', ses: -6, yanki: 0.7, g: [[0.35, 0], [0.7, 1]] },
    { id: 'arp', c: 'piyano', tarz: 'arp', alan: [45, 72], ses: -10, yon: -0.15, yanki: 0.4, desen: { '*': '0-2-3-5-3-2-', B: '0-3-5-6-5-3-', kopru: '0-2-4-5-6-5-' } },
    { id: 'pad', c: 'yayli', tarz: 'akor', alan: [50, 70], ses: -12, yanki: 0.5 },
    { id: 'osti', c: 'staka', tarz: 'arp', alan: [50, 74], ses: -9, yon: 0.2, yanki: 0.3, desen: '0.1.2.3.2.1.', g: [[0.4, 0], [0.65, 1]] },
    { id: 'bas', c: 'bas', tarz: 'bas', lo: 33, ses: -7, desen: '1-----5-----' },
    { id: 'dem', c: 'derin', tarz: 'bas', lo: 26, ses: -13, desen: '1-----------', g: [[0.2, 0.3], [0.6, 1]] },
    { id: 'davul', kit: { '*': { davul: 'X.....o...x.', cubuk: '....o...o...' }, dolgu: { davul: 'X.x.x.X.x.X.', cubuk: '..o.o.x.x.xx' } }, ses: -6, yanki: 0.35, g: [[0.45, 0], [0.75, 1]] },
    { id: 'buyuk', kit: { '*': { taiko: 'X.....x.....' }, kopru: { taiko: 'X...........', }, dolgu: { taiko: 'X.....X...X.', zilkabar: 'x...........' }, M: { taiko: 'X.....x...o.', zilvur: '............' } }, ses: -6, yanki: 0.4, g: [[0.6, 0], [0.9, 1]] },
    { id: 'parilti', c: 'cam', tarz: 'rastgele', alan: [81, 98], olasilik: 0.3, aralik: 4, ses: -20, yanki: 0.9, eko: 0.5 },
  ],
};

export const veda = {
  ad: 'veda', bpm: 62, vurus: [6, 6], seviye: 3.6, dizi: 'd e f# g a b c#', eko: [6, 0.35, 0.5],
  bolumler: {
    giris: { akor: 'D | G/B | D | A7sus' },
    M: { akor: NMA, nota: { pmel: NM } }, M2: { akor: NMA, nota: { ney: suslu(kaydir(NM, 0)), kutu: kaydir(NM, 12) } },
    N: { akor: N2A, nota: { ney: suslu(N2), pmel: kaydir(N2, -12) } },
    S: { akor: 'G | D/F# | Em7 | D | G | D/F# | A7sus | A', nota: { yaymel: `b4:6 d5:6 | a4:12 | g4:6 b4:4 d5:2 | f#5:12 | g5:6 f#5:4 e5:2 | f#5:6 d5:4 a4:2 | b4:6 d5:4 e5:2 | c#5:12`, saz: `r:12 | a4:2 d5:2 e5:2 f#5:6 | r:12 | f#5:2 e5:2 d5:2 a4:6 | r:12 | r:6 f#5:4 e5:2 | r:12 | e5:2 c#5:2 b4:2 a4:6` } },
  },
  sira: ['giris', 'M', 'S', 'M2', 'N', 'S', 'M', 'giris', 'M2', 'S'], donus: 1,
  katmanlar: [
    { id: 'pmel', c: 'piyano', ses: -4, yanki: 0.6, eko: 0.2 }, { id: 'ney', c: 'ney', ses: -6, yanki: 0.8, eko: 0.2, sus: 0.1 }, { id: 'kutu', c: 'kutu', ses: -11, yon: 0.3, yanki: 0.8, eko: 0.3 },
    { id: 'saz', c: 'saz', ses: -10, yon: 0.3, yanki: 0.5, eko: 0.3 }, { id: 'yaymel', c: 'yayli', ses: -8, yanki: 0.6 },
    { id: 'arp', c: 'piyano', tarz: 'arp', alan: [45, 72], ses: -12, yon: -0.2, yanki: 0.5, desen: '0-2-3-5-3-2-' },
    { id: 'pad', c: 'yayli', tarz: 'akor', alan: [54, 73], ses: -14, yanki: 0.6 }, { id: 'sicak', c: 'pad', tarz: 'akor', alan: [47, 64], ses: -15, yanki: 0.4 },
    { id: 'bas', c: 'bas', tarz: 'bas', lo: 33, ses: -10, desen: '1-----------' }, { id: 'parilti', c: 'cam', tarz: 'rastgele', alan: [81, 98], olasilik: 0.25, aralik: 4, ses: -21, yanki: 0.9, eko: 0.5 },
  ],
};

// Zafer: davullu kısa tören, sonra ışıklı bir dinlenme döngüsü
const Z = `a4:2 d5:2 e5:2 f#5:6 e5:2 d5:2 | e5:4 c#5:2 a4:2 b4:8 | b4:2 d5:2 g5:4 f#5:4 e5:4 | d5:12 r:4`;
export const kazandin = {
  ad: 'kazandin', bpm: 112, vurus: [4, 4, 4, 4], seviye: 3.6, dizi: 'd e f# g a b c#', eko: [6, 0.3, 0.4], hemen: true,
  bolumler: {
    Z: { akor: 'D | A,G | G,A | D', nota: { boru: Z, yaymel: kaydir(Z, 12), saz: Z } },
    D1: { akor: 'D | Bm | G | A | D | Bm | G,A | D', nota: { kutu: `a5:4 f#5:2 e5:2 d5:4 e5:4 | f#5:8 r:4 d5:2 e5:2 | d5:4 b4:2 d5:2 g5:4 f#5:4 | e5:12 r:4 | a5:4 f#5:2 e5:2 d5:4 e5:4 | f#5:6 e5:2 d5:4 b4:4 | b4:2 d5:2 g5:4 e5:2 f#5:2 e5:4 | d5:12 r:4` } },
    D2: { akor: 'G | A | F#m | Bm | G | A | D | D', nota: { ney: `b4:4 d5:4 g5:6 f#5:2 | e5:12 r:4 | c#5:4 e5:2 f#5:2 a5:6 f#5:2 | f#5:4 d5:4 b4:8 | b4:4 d5:4 g5:4 a5:4 | e5:6 f#5:2 e5:4 c#5:4 | d5:14 r:2 | r:16` } },
  },
  sira: ['Z', 'D1', 'D2', 'D1'], donus: 1,
  katmanlar: [
    { id: 'boru', c: 'boru', ses: -4, yanki: 0.4 }, { id: 'yaymel', c: 'yayli', ses: -9, yanki: 0.4 }, { id: 'saz', c: 'saz', ses: -8, yon: 0.3, titret: 4, vurma: 1, yanki: 0.3 },
    { id: 'kutu', c: 'kutu', ses: -7, yon: 0.2, yanki: 0.6, eko: 0.3 }, { id: 'ney', c: 'ney', ses: -6, yanki: 0.6, eko: 0.2, sus: 0.1 },
    { id: 'pad', c: 'yayli', tarz: 'akor', alan: [54, 74], ses: -12, yanki: 0.5 }, { id: 'pizz', c: 'pizz', tarz: 'arp', alan: [57, 81], ses: -9, yon: -0.3, yanki: 0.4, desen: { Z: '0.2.3.2.0.2.3.2.', '*': '0...2.3...2.3.2.' } },
    { id: 'bas', c: 'bas', tarz: 'bas', lo: 33, ses: -7, desen: { Z: '1---1---1---5---', '*': '1-----1-5-------' } },
    { id: 'rit', kit: { Z: { davul: 'X...x.x.X...x.x.', cubuk: '..x...x...x.x.xx', zilvur: '................' }, '*': { bendir: 'x.....o.x.......', mars: '..o...o...o...o.' } }, ses: -7, yanki: 0.3 },
    { id: 'zil', kit: { '*': { zilvur: '................' }, Z: { zilvur: 'X...............................................x...............' } }, ses: -10, yanki: 0.4 },
  ],
};
