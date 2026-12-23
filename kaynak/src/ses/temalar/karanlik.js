// Kara Zindan ve Kızıl İstasyon.
import { kaydir } from '../nota.js';

// Zindan: mi hicaz (mi fa sol♯ la si do re), ağır ud, uzak ney, koro
const Z1 = `b3:4 c4:2 b3:2 a3:4 g#3':2 a3:2 | b3/:12 r:4 | a3:4 b3:2 a3:2 g#3':4 f3:2 g#3:2 | e3:14 r:2 | e4/:4 f4:2 e4:2 d4:4 c4:2 b3:2 | c4':6 b3:2 a3:8 | g#3:4 a3:2 b3:2 a3:2 g#3:2 f3':4 | e3:16`;
const Z1A = 'E | E | F | E | Am | F | E | E';
const Z2 = `e5/:8 d5:4 c5:4 | b4':16 | c5:6 b4:2 a4:4 g#4:4 | b4:16 | f5':6 e5:2 d5:4 e5:4 | c5:12 b4:2 a4:2 | a4:4 b4:2 a4:2 g#4':4 f4:4 | e4/:16`;
const Z2A = 'Am | E | F | E | Dm | Am | F | E';
export const zindan = {
  ad: 'zindan', bpm: 82, vurus: [4, 4, 4, 4], seviye: 1.0, dizi: 'e f g# a b c d', eko: [6, 0.4, 0.5], yuksel: [['taiko', 0.9], ['gurle', 0.35]],
  bolumler: {
    giris: { akor: 'E | E | F | E' }, A: { akor: Z1A, nota: { ud: Z1 } }, B: { akor: Z2A, nota: { ney: Z2, koromel: kaydir(Z2, -12) } }, A2: { akor: Z1A, nota: { ud: Z1, ud2: kaydir(Z1, 12) } },
    C: { akor: 'Am | Am | Dm | Dm | F | F | E | E', nota: { koromel: `a3:16 | c4:16 | d4:16 | f4:8 d4:8 | c4:16 | a3:16 | g#3:16 | b3:16`, ud: `r:8 e4:2 d4:2 c4:2 b3:2 | c4':8 r:8 | r:8 a4:2 g4:2 f4:2 e4:2 | f4':8 r:8 | r:8 f4:2 e4:2 d4:2 c4:2 | a3:8 r:8 | b3:2 c4:2 d4:2 c4:2 b3:2 a3:2 g#3:2 f3:2 | e3:16` } },
  },
  sira: ['giris', 'A', 'B', 'C', 'A2', 'giris', 'B', 'A', 'C'], donus: 1,
  katmanlar: [
    { id: 'ud', c: 'ud', ses: -1, yon: 0.15, yanki: 0.6, eko: 0.3, sus: 0.15 }, { id: 'ud2', c: 'saz', ses: -10, yon: -0.3, yanki: 0.6, eko: 0.3 }, { id: 'ney', c: 'ney', ses: -4, yon: -0.15, yanki: 0.95, eko: 0.3 },
    { id: 'koromel', c: 'koro', ses: -8, yanki: 0.7, g: [[0, 0.5], [0.6, 1]] }, { id: 'pad', c: 'koro', tarz: 'akor', alan: [47, 64], ses: -14, yanki: 0.7 }, { id: 'yay', c: 'yayli', tarz: 'akor', alan: [52, 71], ses: -15, yanki: 0.5, g: [[0.1, 0.3], [0.5, 1]] },
    { id: 'dem', c: 'derin', tarz: 'dem', notalar: [28, 40], ses: -10, yanki: 0.2 }, { id: 'cam', c: 'cam', tarz: 'rastgele', alan: [76, 95], olasilik: 0.16, aralik: 4, ses: -18, yanki: 1, eko: 0.6 },
    { id: 'osti', c: 'staka', tarz: 'bas', lo: 40, ses: -7, yanki: 0.3, desen: '1.1.81.11.5.1.8.', g: [[0.3, 0], [0.55, 1]] }, { id: 'osti2', c: 'staka', tarz: 'arp', alan: [52, 76], ses: -11, yon: 0.3, yanki: 0.3, desen: '0.2.1.2.3.2.1.2.', g: [[0.6, 0], [0.85, 1]] },
    { id: 'def', kit: { '*': { bendir: 'X.....o...x.....', bendirtek: '....o.......o.o.' }, giris: { bendir: 'x...............' }, dolgu: { bendir: 'X.....x...x...x.', bendirtek: '....o..o....oooo' } }, ses: -7, yanki: 0.6, g: [[0, 0.4], [0.35, 1]] },
    { id: 'buyuk', kit: { '*': { taiko: 'X..x..x.X..x..x.', cubuk: '..o.o..o..o.o.oo' }, dolgu: { taiko: 'X..x..x.X.x.X.x.', cubuk: 'o.o.o.o.oooooooo' } }, ses: -4, yanki: 0.4, g: [[0.45, 0], [0.75, 1]] },
    { id: 'demir', kit: { '*': { demir: '............o...................................................' } }, ses: -14, yon: -0.5, yanki: 0.9 }, { id: 'boru', c: 'boru', tarz: 'bas', lo: 40, ses: -8, yanki: 0.4, desen: '1-------------..', g: [[0.65, 0], [0.9, 1]], filtre: { f: [[0.6, 900], [1, 3200]] } },
  ],
};

const Q1 = `e4:8 f4:4 e4:4 | g#4:8 a4:8 | b4:12 c5:4 | b4:16 | c5:8 b4:4 a4:4 | b4:8 a4:4 g#4:4 | a4:6 g#4:6 f4:4 | e4:16`;
const Q2 = `a4:16 | c5:16 | d5:8 f5:8 | e5:16 | e5:16 | f5:8 e5:8 | d5:8 b4:8 | g#4:8 b4:8`;
export const zindan_patron = {
  ad: 'zindan_patron', bpm: 148, vurus: [6, 6, 4], seviye: -1.5, dizi: 'e f g# a b c d', eko: [6, 0.25, 0.3], yuksel: [['gurle', 0.5], ['zilvur', 1]],
  bolumler: {
    giris: { akor: 'E | E | F | E' }, A: { akor: 'E | E | E | E | F | E | E | E', nota: { boru: Q1, boru8: kaydir(Q1, -12) } }, B: { akor: 'Am | F | Dm | E | Am | F | G | E', nota: { koromel: Q2, yaymel: kaydir(Q2, 12) } },
    H: { akor: 'E | F | E | F | E | F | Dm | E', nota: { elsaz: `e4:2 f4:2 g#4:2 a4:2 b4':4 a4:2 g#4:2 | a4:2 g#4:2 f4:4 a4':6 f4:2 | g#4:2 a4:2 b4:2 c5:2 d5':4 c5:2 b4:2 | c5:2 b4:2 a4:4 c5':6 a4:2 | b4:2 c5:2 d5:2 e5:2 f5':4 e5:2 d5:2 | c5:2 d5:2 c5:2 b4:2 a4:4 c5:4 | d5:2 c5:2 a4:2 f4:2 a4:4 d5:4 | b4:2 a4:2 g#4:2 f4:2 e4:8` } },
    dus: { akor: 'Am | Am | F | F | Dm | Dm | E | E', nota: { ney: `e5/:16 | r:4 d5:4 c5:8 | c5:16 | r:4 b4:4 a4:8 | f5/:16 | r:4 e5:4 d5:8 | e5~:16 | _:12 r:4` } },
  },
  sira: ['giris', 'A', 'B', 'H', 'A', 'dus', 'B', 'H'], donus: 1,
  katmanlar: [
    { id: 'boru', c: 'boru', ses: -5, yon: 0.1, yanki: 0.4, filtre: { f: [[0, 1600], [1, 5500]] } }, { id: 'boru8', c: 'boru', ses: -8, yon: -0.15, yanki: 0.35, g: [[0.3, 0.3], [0.7, 1]] }, { id: 'koromel', c: 'koro', ses: -3.5, yanki: 0.6 }, { id: 'yaymel', c: 'yayli', ses: -8, yanki: 0.4, g: [[0.2, 0.3], [0.7, 1]] },
    { id: 'elsaz', c: 'elsaz', ses: -4, yon: 0.15, yanki: 0.3, eko: 0.2, sustur: true }, { id: 'ney', c: 'ney', ses: -4, yanki: 0.8, eko: 0.3 },
    { id: 'osti', c: 'staka', tarz: 'bas', lo: 40, ses: -5, yon: -0.2, yanki: 0.25, desen: { '*': '1.18.11.8.1151.8', dus: '1.....1.....1...' } }, { id: 'osti2', c: 'staka', tarz: 'arp', alan: [52, 76], ses: -9, yon: 0.25, yanki: 0.25, desen: { '*': '0.120.120.1.2.3.', dus: '................' }, g: [[0.35, 0], [0.65, 1]] },
    { id: 'pad', c: 'koro', tarz: 'akor', alan: [50, 69], ses: -14, yanki: 0.5 }, { id: 'bas', c: 'synbas', tarz: 'bas', lo: 33, ses: -9, desen: { '*': '1-----1-----1---', dus: '1---------------' }, filtre: { f: [[0, 400], [1, 1400]] } },
    { id: 'dem', c: 'derin', tarz: 'dem', notalar: [28], ses: -14 },
    { id: 'buyuk', kit: { '*': { taiko: 'X..o..X..o..X.x.', cubuk: '..o..o..o..o..oo', trampet: '................' }, dus: { taiko: 'X...............' }, dolgu: { taiko: 'X..x..X.x.X.X.X.', cubuk: 'oooooooooooooooo', zilkabar: 'o...............' } }, ses: -2.5, yanki: 0.35, g: [[0, 0.6], [0.4, 1]] },
    { id: 'rock', kit: { '*': { kick: 'X.....X...x.X...', trampet: '......X.......X.', zilvur: '................' }, dus: { kick: 'X...............' }, dolgu: { kick: 'X.....X.....X...', trampet: '......X...xxXXXX' } }, ses: -5, yanki: 0.2, g: [[0.5, 0], [0.8, 1]] },
  ],
};

// İstasyon: geniş boşluk, cam sesleri, evden kalma uzak bir ney
const I1 = `d5:6 e5:2 a4:8 | f5:6 e5:2 c5:8 | bb4:6 d5:2 a5:8 | g5:4 e5:4 a4:8 | d5:6 e5:2 a4:8 | f5:6 g5:2 a5:8 | bb5:4 a5:4 f5:4 d5:4 | e5:16`;
const I1A = 'Dm9 | Fmaj7 | Bbmaj7 | A7sus | Dm9 | Fmaj7 | Bbmaj7 | A7sus';
export const istasyon = {
  ad: 'istasyon', bpm: 64, vurus: [4, 4, 4, 4], seviye: 1.5, dizi: 'd e f g a bb c', eko: [6, 0.5, 0.6], yuksel: [['gurle', 0.32]],
  bolumler: {
    giris: { akor: 'Dm9 | Dm9 | Bbmaj7 | Bbmaj7' }, A: { akor: I1A, nota: { piy: I1 } }, B: { akor: 'Gm9 | Gm9 | Dm9 | Dm9 | Bbmaj7 | C | A7sus | A7sus', nota: { ney: `r:4 d5:4 bb4:4 a4:4 | bb4/:12 a4:2 g4:2 | a4':16 | r:8 f4:4 g4:4 | a4:6 bb4:2 d5:8 | e5/:12 d5:2 c5:2 | d5:4 c5:2 bb4:2 a4:8 | _:12 r:4` } },
    C: { akor: 'Dm | C | Bb | A7sus | Dm | C | Gm9 | A7sus', nota: { cammel: `a5:4 r:4 d6:4 r:4 | g5:4 r:4 e6:4 r:4 | f5:4 r:4 d6:4 c6:4 | r:4 a5:4 r:4 e5:4 | a5:4 r:4 f6:4 r:4 | e6:4 r:4 g5:4 r:4 | bb5:4 a5:4 r:4 d5:4 | e5:8 r:8` } },
  },
  sira: ['giris', 'A', 'C', 'B', 'giris', 'A', 'B', 'C'], donus: 1,
  katmanlar: [
    { id: 'piy', c: 'piyano', ses: -4, yon: -0.1, yanki: 0.9, eko: 0.45 }, { id: 'ney', c: 'ney', ses: -8, yon: 0.2, yanki: 1.1, eko: 0.4 }, { id: 'cammel', c: 'cam', ses: -9, yon: 0.15, yanki: 0.9, eko: 0.5 },
    { id: 'hava', c: 'hava', tarz: 'akor', alan: [57, 81], ses_: 3, ses: -10, yanki: 0.7 }, { id: 'pad', c: 'pad', tarz: 'akor', alan: [50, 69], ses_: 4, ses: -12, yanki: 0.5, filtre: { f: [[0, 900], [1, 3000]] } }, { id: 'dem', c: 'derin', tarz: 'bas', lo: 31, ses: -11, desen: '1---------------' },
    { id: 'isilti', c: 'cam', tarz: 'rastgele', alan: [79, 98], olasilik: 0.22, aralik: 2, ses: -19, yon: -0.4, yanki: 1, eko: 0.8 }, { id: 'nabiz', kit: { '*': { nabiz: 'x..o............' } }, ses: -7, yanki: 0.2, g: [[0, 0.5], [0.4, 1]] },
    { id: 'darbe', c: 'tus', tarz: 'arp', alan: [50, 74], ses: -14, yon: 0.3, yanki: 0.4, eko: 0.5, desen: '0.2.3.2.4.2.3.2.', g: [[0.25, 0], [0.5, 1]], filtre: { f: [[0.2, 500], [1, 3500]] } }, { id: 'sbas', c: 'synbas', tarz: 'bas', lo: 33, ses: -10, desen: '1.1...1.1...1.5.', g: [[0.45, 0], [0.7, 1]], filtre: { f: [[0.4, 220], [1, 900]] } },
    { id: 'tik', kit: { '*': { hat: 'o.?.o.?.o.?.o.oo', demir: '................................o...............................' } }, ses: -13, yon: 0.3, yanki: 0.6, g: [[0.5, 0], [0.75, 1]] },
  ],
};

const V1 = `d5:3 eb5:3 f#5:2 g5:4 f#5:2 eb5:2 | d5:6 c5:2 d5:8 | g5:3 f#5:3 eb5:2 g5:4 eb5:2 d5:2 | c5:6 d5:2 eb5:8 | a5:3 g5:3 f#5:2 g5:4 a5:4 | bb5:6 a5:2 g5:4 d5:4 | f#5:3 eb5:3 d5:2 c5:4 eb5:4 | d5:16`;
export const istasyon_savas = {
  ad: 'istasyon_savas', bpm: 128, vurus: [4, 4, 4, 4], seviye: 1, dizi: 'd eb f# g a bb c', eko: [3, 0.35, 0.4], yuksel: [['gurle', 0.45], ['zilvur', 0.9]],
  bolumler: {
    giris: { akor: 'D5 | D5 | Eb | D5' }, A: { akor: 'D5 | D5 | Cm | Eb | D5 | Gm | D7 | D5', nota: { lead: V1 } }, B: { akor: 'Gm | Gm | Eb | Eb | Cm | Cm | D | D', nota: { yaymel: `d5:12 g5:4 | bb5:16 | g5:12 bb5:4 | bb5:8 g5:8 | eb5:12 g5:4 | c6:8 bb5:8 | a5:16 | f#5:16`, borumel: `g3:12 bb3:4 | d4:16 | eb4:12 g4:4 | f4:8 eb4:8 | c4:12 eb4:4 | g4:16 | f#4:16 | a4:16` } },
    kes: { akor: 'D5 | D5 | D5 | D5', nota: { lead: `r:16 | r:8 a4:2 bb4:2 a4:2 g4:2 | f#4:6 g4:2 a4:8 | r:16` } },
  },
  sira: ['giris', 'A', 'B', 'kes', 'A', 'B', 'giris'], donus: 1,
  katmanlar: [
    { id: 'lead', c: 'uclu', ses: -7, yon: 0.1, yanki: 0.35, eko: 0.35, filtre: { f: [[0, 900], [0.5, 2600], [1, 6500]] } }, { id: 'yaymel', c: 'yayli', ses: -6, yanki: 0.4 }, { id: 'borumel', c: 'boru', ses: -8, yanki: 0.35, g: [[0.3, 0.2], [0.7, 1]] },
    { id: 'pad', c: 'pad', tarz: 'akor', alan: [50, 69], ses: -14, yanki: 0.4 }, { id: 'arp', c: 'tus', tarz: 'arp', alan: [50, 74], ses: -11, yon: -0.3, yanki: 0.25, eko: 0.35, desen: '0.210.210.2.1.3.', filtre: { f: [[0, 700], [1, 6000]] } },
    { id: 'sbas', c: 'synbas', tarz: 'bas', lo: 33, ses: -4, desen: { '*': '1.111.111.111.8.', kes: '1.......1.......' }, filtre: { f: [[0, 260], [0.5, 700], [1, 2200]], q: 2.5 }, boy: 0.8 },
    { id: 'osti', c: 'staka', tarz: 'arp', alan: [50, 74], ses: -8, yon: 0.3, yanki: 0.25, desen: '0.0.1.0.2.0.1.2.', g: [[0.45, 0], [0.7, 1]] },
    { id: 'rit', kit: { '*': { kick: 'X.....x.X...x...', trampet: '....X.......X..o' }, kes: { kick: 'X...............' }, giris: { kick: 'X.......X.......' }, dolgu: { kick: 'X.....x.X.......', trampet: '....X...x.x.xXXX', zilkabar: 'o...............' } }, ses: -4, yanki: 0.15, g: [[0, 0.7], [0.35, 1]] },
    { id: 'hat', kit: { '*': { hat: 'x.o.x.oox.o.x.oo', demir: '......o.......o.' } }, ses: -9, yon: 0.25, yanki: 0.3, g: [[0.2, 0], [0.45, 1]] }, { id: 'buyuk', kit: { '*': { taiko: 'X.....X...x.....', alkis: '............x...' } }, ses: -5, yanki: 0.35, g: [[0.6, 0], [0.85, 1]] },
  ],
};
