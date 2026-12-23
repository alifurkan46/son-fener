// Boğaz Gecesi: neon synthwave, ama ezgi buralı (nihavent, hicaz dönüşlü).
import { kaydir } from '../nota.js';
const B1 = `e5:6 d5:2 c5:4 b4:2 c5:2 | a4/:10 r:2 c5:2 d5:2 | e5:6 g5/:2 e5:4 d5:2 c5:2 | d5:12 r:4 | e5:6 d5:2 c5:4 b4:2 c5:2 | a4:6 c5:2 f5/:6 e5:2 | d5':4 c5:2 d5:2 b4:4 g4:4 | a4/:14 r:2`;
const B1A = 'Am | F | C | G | Am | F | G | Am';
const B2 = `a5/:6 g5:2 f5:4 e5:2 f5:2 | e5':12 d5:2 c5:2 | d5:6 f5/:2 e5:4 d5:2 c5:2 | b4:6 c5:2 b4:8 | a5/:6 b5:2 c6:4 b5:2 a5:2 | g#5':6 a5:2 b5:8 | a5:4 g#5:2 f5:2 e5:4 d5:2 c5:2 | b4':4 g#4:4 a4:8`;
const B2A = 'Dm | Am | Dm | E | Am | E | F | E,Am';
export const bogaz = {
  ad: 'bogaz', bpm: 98, vurus: [4, 4, 4, 4], seviye: 0, dizi: 'a b c d e f g#', eko: [6, 0.38, 0.5], yuksel: [['zilvur', 0.9]],
  bolumler: {
    giris: { akor: 'Am | F | C | G' }, A: { akor: B1A, nota: { lead: B1 } }, N: { akor: B2A, nota: { lead: B2, yaymel: B2 } }, A2: { akor: B1A, nota: { kl: B1, cammel: kaydir(B1, 12) } },
    ara: { akor: 'F | G | Am | Am | F | G | E | E', nota: { kl: `r:8 c5:4 a4:4 | b4':8 r:4 d5:4 | c5:6 b4:2 a4:8 | r:16 | r:8 a4:4 c5:4 | d5':8 b4:4 d5:4 | e5~:16 | g#5':4 f5:4 e5:8` } },
  },
  sira: ['giris', 'A', 'N', 'A2', 'ara', 'N', 'A', 'giris', 'ara', 'N'], donus: 1,
  katmanlar: [
    { id: 'lead', c: 'uclu', ses: -6, yon: 0.05, yanki: 0.45, eko: 0.4, filtre: { f: [[0, 2200], [1, 6500]] } }, { id: 'kl', c: 'klarnet', ses: -6, yon: 0.12, yanki: 0.55, eko: 0.35, sus: 0.12 }, { id: 'cammel', c: 'cam', ses: -15, yon: -0.3, yanki: 0.6, eko: 0.4 }, { id: 'yaymel', c: 'yayli', ses: -13, yanki: 0.5 },
    { id: 'pad', c: 'pad', tarz: 'akor', alan: [52, 72], ses_: 4, ses: -9, yanki: 0.5, filtre: { f: [[0, 1200], [1, 3800]] } }, { id: 'arp', c: 'tus', tarz: 'arp', alan: [57, 81], ses: -11, yon: -0.35, yanki: 0.3, eko: 0.4, desen: { '*': '0.1.2.1.3.1.2.1.', N: '0123212301232123', ara: '0.2.4.2.3.2.4.2.' }, filtre: { f: [[0, 1100], [1, 5200]] } },
    { id: 'sbas', c: 'synbas', tarz: 'bas', lo: 33, ses: -4.5, boy: 0.85, desen: { '*': '1.1.1.1.1.1.1.8.', giris: '1---------------', N: '1.1.8.1.1.1.8.5.' }, filtre: { f: [[0, 420], [1, 1300]], q: 1.4 } },
    { id: 'rit', kit: { '*': { kick: 'X.......X.x.....', kapali: '....X.......X...', hat: 'x.o.x.o.x.o.x.o.' }, giris: { kick: 'X.......X.......', hat: '....o.......o...' }, N: { kick: 'X.....x.X.......', kapali: '....X.......X...', acikhat: '..o...o...o...o.', hat: 'x...x...x...x...' }, dolgu: { kick: 'X.......X.......', kapali: '....X.......X.xx', tom: '........x.xx..xx' } }, ses: -5.5, yanki: 0.18 },
    { id: 'darb', kit: { '*': { dum: 'x.....x...x.....', tek: '..o.x..o..o.x..o', ka: '.o...o...o...oo.' } }, ses: -10, yon: 0.35, yanki: 0.3, g: [[0.15, 0], [0.45, 1]] },
  ],
};
const C1 = `e5':2 e5:2 f5:2 e5:2 d5:2 c5:2 b4:2 c5:2 | a4:4 e5:4 a5/:6 g#5:2 | f5':2 f5:2 g#5:2 f5:2 e5:2 d5:2 c5:2 d5:2 | b4:4 e5:4 g#5/:6 b5:2 | a5':2 a5:2 b5:2 a5:2 g#5:2 f5:2 e5:2 f5:2 | e5:4 c5:4 a4:8 | f5:3 e5:3 d5:2 c5:4 d5:4 | e5~:8 g#5:8`;
export const bogaz_kovalama = {
  ad: 'bogaz_kovalama', bpm: 140, vurus: [4, 4, 4, 4], seviye: 0.8, dizi: 'a b c d e f g#', eko: [3, 0.3, 0.35], yuksel: [['zilvur', 1], ['taiko', 0.8]],
  bolumler: {
    giris: { akor: 'Am | Am | F | E' }, A: { akor: 'Am | Am | Dm | E | Am | Am | Dm | E', nota: { lead: C1, saz: kaydir(C1, -12) } }, B: { akor: 'F | F | G | G | Am | Am | E | E', nota: { boru: `a4:12 c5:4 | f5:16 | g5:12 f5:4 | d5:16 | e5:12 d5:4 | c5:8 a4:8 | b4:12 c5:4 | b4:8 g#4:8`, yaymel: `c5:12 f5:4 | a5:16 | b5:12 a5:4 | g5:16 | a5:12 b5:4 | c6:8 a5:8 | g#5:12 a5:4 | g#5:8 e5:8` } },
    H: { akor: 'Am | E | Am | E | Dm | Am | E | E', nota: { saz: `a4:2 b4:2 c5:2 d5:2 e5':4 d5:2 c5:2 | b4:2 c5:2 b4:2 g#4:2 e4':8 | a4:2 b4:2 c5:2 e5:2 a5':4 g#5:2 a5:2 | b5:2 a5:2 g#5:2 f5:2 e5':8 | f5:2 e5:2 d5:2 f5:2 a5':4 f5:2 d5:2 | e5:2 d5:2 c5:2 e5:2 a5':4 e5:2 c5:2 | b4:2 c5:2 d5:2 e5:2 f5:2 e5:2 d5:2 c5:2 | b4':4 g#4:4 e4:8` } },
  },
  sira: ['giris', 'A', 'B', 'H', 'A', 'B', 'giris', 'H'], donus: 1,
  katmanlar: [
    { id: 'lead', c: 'uclu', ses: -8, yanki: 0.3, eko: 0.3, filtre: { f: [[0, 1500], [1, 7000]] } }, { id: 'saz', c: 'elsaz', ses: -6, yon: 0.2, yanki: 0.25, eko: 0.2, sustur: true }, { id: 'boru', c: 'boru', ses: -7, yanki: 0.35, g: [[0, 0.5], [0.6, 1]] }, { id: 'yaymel', c: 'yayli', ses: -7, yanki: 0.35 },
    { id: 'pad', c: 'pad', tarz: 'akor', alan: [52, 71], ses: -14, yanki: 0.4 }, { id: 'arp', c: 'tus', tarz: 'arp', alan: [57, 81], ses: -13, yon: -0.35, yanki: 0.25, eko: 0.3, desen: '0123012301230123', filtre: { f: [[0, 800], [1, 6000]] } },
    { id: 'sbas', c: 'synbas', tarz: 'bas', lo: 33, ses: -4, boy: 0.75, desen: { '*': '1.111.111.118.5.', giris: '1.1.1.1.1.1.1.1.' }, filtre: { f: [[0, 380], [1, 2200]], q: 2 } }, { id: 'osti', c: 'staka', tarz: 'arp', alan: [52, 76], ses: -9, yon: 0.3, yanki: 0.25, desen: '0.0.2.0.1.0.2.3.', g: [[0.4, 0], [0.65, 1]] },
    { id: 'rit', kit: { '*': { kick: 'X...X...X...X.x.', kapali: '....X.......X...', hat: '..x...x...x...xo' }, giris: { kick: 'X...X...X...X...' }, dolgu: { kick: 'X...X...X.......', kapali: '....X...x.xxXXXX', zilkabar: 'o...............' } }, ses: -4.5, yanki: 0.13 },
    { id: 'darb', kit: { '*': { dum: 'X..x..x...x.....', tek: '..o.x..xx...x.xo', ka: '.o...o...o.o.o.o' } }, ses: -8, yon: 0.35, yanki: 0.25, g: [[0.1, 0.3], [0.5, 1]] }, { id: 'buyuk', kit: { '*': { taiko: 'X.....X.....x...' } }, ses: -6, yanki: 0.3, g: [[0.6, 0], [0.85, 1]] },
  ],
};
