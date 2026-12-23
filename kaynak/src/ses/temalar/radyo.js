// Hurdalık radyosu: dönüşümlü dört neşeli parça.
import { kaydir } from '../nota.js';

// 1) "Tenekeci Romanı": 9/8 (2+2+2+3), klarnet
const R1 = `a4':4 bb4:2 a4:2 g4:4 f#4:4 g4:2 | a4:4 d5/:4 c5:2 bb4:2 a4:6 | bb4':4 c5:2 bb4:2 a4:4 g4:4 f#4:2 | g4:2 f#4:2 eb4':4 d4:4 d4:6`;
const R1b = `a4':4 bb4:2 a4:2 g4:4 f#4:4 g4:2 | a4:4 d5/:4 eb5:2 d5:2 c5:6 | c5':4 d5:2 c5:2 bb4:4 a4:4 g4:2 | a4:2 g4:2 f#4':4 g4:4 g4:6`;
const R1n = `d5':4 d5:2 eb5:2 d5:4 c5:2 bb4:2 c5:2 | d5:4 g5/:4 f#5:4 d5~:6 | c5':4 d5:2 c5:2 bb4:4 a4:4 bb4:2 | a4:2 bb4:2 a4:2 g4:2 f#4:4 d4:6`;
const R1m = `g5':4 g5:2 a5:2 g5:4 f5:2 eb5:2 d5:2 | eb5':4 eb5:2 f5:2 eb5:4 d5:2 c5:2 bb4:2 | c5:4 d5:2 eb5:2 d5:4 c5:4 bb4:2 | a4:2 bb4:2 c5:2 a4:2 g4:4 g4:6`;
const tenekeci = {
  ad: 'radyo_roman', bpm: 126, vurus: [4, 4, 4, 6], seviye: -0.8, dizi: 'g a bb c d eb f#', eko: [4, 0.2, 0.3],
  bolumler: {
    giris: { akor: 'Gm | Gm | D7 | D7' },
    A: { akor: 'Gm | Gm | Cm | D7 | Gm | Gm | Cm | Gm', nota: { kl: `${R1} | ${R1b}`, ak: `${R1} | ${R1b}` } },
    B: { akor: 'Gm | D7 | Cm | D7 | Gm | D7 | Cm | D7', nota: { kl: `${R1n} | ${R1n}` } },
    C: { akor: 'Gm | Eb | Cm | D7,Gm | Gm | Eb | Cm | D7,Gm', nota: { ak: `${R1m} | ${R1m}`, kl: `r:18 | r:12 g5~:6 | r:18 | r:12 d5':6 | r:18 | r:12 bb5~:6 | r:18 | r:12 g5':6` } },
    solo: { akor: 'Gm | Gm | Gm | D7', nota: { kl: `d5~:8 r:4 g5':2 f#5:2 d5:2 | eb5':4 d5:2 c5:2 bb4:4 a4:2 bb4:2 c5:2 | d5/:18 | r:4 a4:2 bb4:2 c5:2 d5:2 eb5:2 f#5:2 a5':2` } },
  },
  sira: ['giris', 'A', 'B', 'A', 'C', 'solo', 'B', 'A'], donus: 1,
  katmanlar: [
    { id: 'kl', c: 'klarnet', ses: -4, yon: 0.1, yanki: 0.3, eko: 0.15, sus: 0.2 }, { id: 'ak', c: 'akordeon', ses: -8.5, yon: -0.25, yanki: 0.25 },
    { id: 'akor', c: 'akordeon', tarz: 'akor', alan: [55, 74], ses: -13, yon: -0.3, yanki: 0.2, desen: '..x-..x-..x-..x-x-' }, { id: 'saz', c: 'saz', tarz: 'arp', alan: [50, 74], ses: -11, yon: 0.35, yanki: 0.2, desen: '0.231.232.231.2.3.', bolum: ['A', 'B', 'C', 'giris'] },
    { id: 'bas', c: 'bas', tarz: 'bas', lo: 31, ses: -4, desen: '1---5---1---5-1-y-' },
    { id: 'darb', kit: { '*': { dum: 'X.......x...X.....', tek: '....X.....o...X.x.', ka: '..oo..oo..o..o..oo' }, solo: { dum: 'X...........X.....', tek: '....x...x.....x...', ka: '..................' }, dolgu: { dum: 'X.......X...X.....', tek: '..x.X.xxx.X...XxXx', ka: '..................' } }, ses: -4, yon: -0.1, yanki: 0.2 },
    { id: 'zil', kit: { '*': { tef: '..o.o.o.o.o.o.o.o.', zil: '....o.......o.....' } }, ses: -10, yon: 0.4, yanki: 0.3 },
  ],
};

// 2) "Paslı Kamyonet": yetmişler Anadolu pop, elektro bağlama ve org
const P1 = `e4:2 g4:2 a4:4 g4:2 a4:2 b4':4 | d5:2 b4:2 a4:4 g4:2 e4:2 g4:4 | e4:2 g4:2 a4:4 b4:2 d5:2 e5/:4 | d5:2 b4:2 a4:2 g4:2 e4:8`;
const P2 = `b4:6 a4:2 b4:4 d5:4 | e5:12 d5:2 b4:2 | a4:6 g4:2 a4:4 b4:4 | g4:4 a4:2 g4:2 e4:8 | b4:6 a4:2 b4:4 d5:4 | e5:6 f#5:2 g5:4 e5:4 | d5:6 b4:2 a4:4 b4:4 | e4:16`;
const P3 = `g5:4 f#5:2 e5:2 d5:4 b4:4 | c5:6 d5:2 e5:8 | d5:4 c5:2 b4:2 a4:4 b4:4 | g4:12 b4:2 d5:2 | g5:4 f#5:2 e5:2 d5:4 g5:4 | a5:6 g5:2 e5:8 | d5:4 e5:2 d5:2 b4:4 a4:4 | b4:16`;
const kamyonet = {
  ad: 'radyo_anadolu', bpm: 114, vurus: [4, 4, 4, 4], seviye: 0.6, dizi: 'e f# g a b c d', eko: [3, 0.25, 0.35], salla: 0.12,
  bolumler: {
    R: { akor: 'Em | G | Em | D,Em | Em | G | Em | D,Em', nota: { el: `${P1} | ${P1}` } }, A: { akor: 'Em | Em | D | Em | Em | C | D | Em', nota: { org: P2 } },
    N: { akor: 'G | C | D | G | G | C | D | Em', nota: { org: P3, el: kaydir(P3, -12) } }, solo: { akor: 'Em | Em | D | D | C | C | D | Em', nota: { el: `e5':6 d5:2 b4:4 d5:4 | e5/:8 g5:4 e5:4 | f#5':6 e5:2 d5:4 a4:4 | b4~:12 r:4 | g5':4 f#5:2 e5:2 g5:4 e5:4 | c5:4 d5:4 e5~:8 | d5:2 e5:2 d5:2 b4:2 a4:4 g4:2 a4:2 | e4:14 r:2` } },
  },
  sira: ['R', 'A', 'N', 'R', 'solo', 'A', 'N', 'N'], donus: 0,
  katmanlar: [
    { id: 'el', c: 'elsaz', ses: -6, yon: 0.2, yanki: 0.25, eko: 0.25, sus: 0.15, sustur: true }, { id: 'org', c: 'org', ses: -10, yon: -0.2, yanki: 0.25, eko: 0.1 },
    { id: 'orgakor', c: 'org', tarz: 'akor', alan: [55, 74], ses: -17, yon: -0.35, yanki: 0.2, desen: { '*': '....x-......x-..', R: '..x-....x-..x-..' } }, { id: 'git', c: 'gitar', tarz: 'akor', alan: [52, 71], tara: 0.014, ses: -14, yon: 0.4, yanki: 0.2, desen: 'x..ox.o.x..ox.oo', sustur: true },
    { id: 'bas', c: 'bas', tarz: 'bas', lo: 28, ses: -3.5, desen: { '*': '1..1..5.8..5..y.', N: '1...5.1.1...5.y.' }, boy: 0.8 },
    { id: 'rit', kit: { '*': { yumkick: 'X......xX.x.....', trampet: '....X......oX...', hat: 'x.o.x.o.x.o.x.oo' }, N: { yumkick: 'X.....x.X.x...x.', trampet: '....X.......X...', acikhat: '..o...o...o...o.', hat: 'x...x...x...x...' }, dolgu: { yumkick: 'X.....x.X.......', trampet: '....X..x..x.xxXX', hat: 'x.o.x.o.........' } }, ses: -6, yanki: 0.15 },
    { id: 'darb', kit: { '*': { dum: 'x.....x.........', tek: '...o..o...o..oo.', ka: '.o.....o.o...o.o' } }, ses: -9, yon: -0.4, yanki: 0.2 },
  ],
};

// 3) "Sahil Dolmuşu": ıslık, akordeon, hafif ça-ça
const S1 = `g4:4 c5:4 e5:4 g5/:4 | a5:6 g5:2 e5:8 | f5':4 e5:2 d5:2 a4:4 d5:4 | g4:4 b4:4 d5:8 | g4:4 c5:4 e5:4 g5/:4 | a5:6 g5:2 f5:8 | e5:4 d5:2 c5:2 b4:4 d5:4 | c5:12 r:4`;
const S2 = `f5:6 e5:2 f5:4 a5:4 | g5:6 e5:2 c5:8 | d5:6 c5:2 d5:4 f5:4 | e5~:12 r:4 | f5:6 e5:2 f5:4 a5:4 | g5:4 a5:4 g5:4 e5:4 | d5:4 e5:2 f5:2 e5:4 d5:4 | c5:12 r:4`;
const S1A = 'C | Am | Dm | G7 | C | F | G7 | C', S2A = 'F | C | G7 | C | F | Am | G7 | C';
const dolmus = {
  ad: 'radyo_sahil', bpm: 122, vurus: [4, 4, 4, 4], seviye: 1.7, dizi: 'c d e f g a b', eko: [6, 0.2, 0.3],
  bolumler: {
    giris: { akor: 'C | Am | Dm | G7' }, A: { akor: S1A, nota: { isl: kaydir(S1, 12) } }, A2: { akor: S1A, nota: { ak: S1, isl: `r:16 | r:8 c6:4 e6:4 | r:16 | r:8 g5:4 b5:4 | r:16 | r:8 a5:4 c6:4 | r:16 | r:4 e6:4 c6:4 r:4` } }, B: { akor: S2A, nota: { ak: S2, kutu: kaydir(S2, 12) } }, B2: { akor: S2A, nota: { isl: kaydir(S2, 12), ak: kaydir(S2, 0) } },
  },
  sira: ['giris', 'A', 'B', 'A2', 'B2', 'giris', 'A2', 'B', 'A'], donus: 1,
  katmanlar: [
    { id: 'isl', c: 'islik', ses: -8, yon: 0.1, yanki: 0.45, eko: 0.15 }, { id: 'ak', c: 'akordeon', ses: -8, yon: -0.2, yanki: 0.25, sus: 0.12 }, { id: 'kutu', c: 'kutu', ses: -15, yon: 0.35, yanki: 0.4 },
    { id: 'git', c: 'gitar', tarz: 'akor', alan: [52, 72], tara: 0.012, ses: -11, yon: 0.35, yanki: 0.2, desen: '..x...x...x.o.x.', sustur: true }, { id: 'akor', c: 'akordeon', tarz: 'akor', alan: [55, 72], ses: -17, yon: -0.4, yanki: 0.2, desen: '....x-......x-..' },
    { id: 'pizz', c: 'pizz', tarz: 'arp', alan: [60, 81], ses: -11, yon: -0.35, yanki: 0.3, desen: '0...1...2...1.2.' }, { id: 'bas', c: 'bas', tarz: 'bas', lo: 33, ses: -4, desen: '1-----5-5---1-y-' },
    { id: 'rit', kit: { '*': { yumkick: 'X.......x.......', firca: '....x.......x...', mars: 'x.o.x.o.x.o.x.o.', ka: '......o.....o.o.' }, dolgu: { yumkick: 'X.......x...x...', firca: '....x...x.x.xxx.', mars: 'x.o.x.o.x.o.x.o.' } }, ses: -7, yanki: 0.2 }, { id: 'zil', kit: { '*': { tef: '....o.......o...' } }, ses: -11, yon: 0.4 },
  ],
};

// 4) "Yazlık Sinema": gece yarısı bossa'sı, elektrikli piyano ve yumuşak klarnet
const Y1 = `f5:6 e5:2 d5:4 a4:4 | bb4:10 r:2 a4:2 bb4:2 | e5:6 d5:2 c5:4 g4:4 | a4:10 r:2 g4:2 a4:2 | d5:6 c5:2 bb4:4 f4:4 | g4:6 bb4:2 d5:4 bb4:4 | a4:4 c#5:4 e5:4 g5:4 | f5:4 e5:4 d5:8`;
const Y2 = `d5:4 f5:4 bb5/:6 a5:2 | g5:6 f5:2 e5:4 c5:4 | a5:10 r:2 g5:2 f5:2 | d5~:12 r:4 | g5:6 f5:2 d5:4 bb4:4 | a4:4 c#5:4 e5:6 g5:2 | f5:6 e5:2 d5:8 | r:16`;
const Y1A = 'Dm9 | Gm9 | C9 | Fmaj9 | Bbmaj7 | Em7b5 | A7 | Dm9', Y2A = 'Gm9 | C9 | Fmaj9 | Dm9 | Gm9 | A7 | Dm9 | A7';
const sinema = {
  ad: 'radyo_sinema', bpm: 98, vurus: [4, 4, 4, 4], seviye: 2.1, dizi: 'd e f g a bb c', eko: [6, 0.28, 0.4],
  bolumler: { giris: { akor: 'Dm9 | Gm9 | Em7b5 | A7' }, A: { akor: Y1A, nota: { kl: Y1 } }, B: { akor: Y2A, nota: { kl: Y2 } }, A2: { akor: Y1A, nota: { epm: Y1, kutu: kaydir(Y1, 12) } }, B2: { akor: Y2A, nota: { yay: Y2, epm: `r:16 | r:8 g5:4 bb5:4 | r:16 | r:4 a5:4 f5:4 d5:4 | r:16 | r:8 c#5:4 e5:4 | r:16 | r:4 a4:4 c#5:4 e5:4` } } },
  sira: ['giris', 'A', 'B', 'A2', 'B2', 'A', 'giris', 'A2', 'B'], donus: 1,
  katmanlar: [
    { id: 'kl', c: 'klarnet', ses: -7, yon: 0.1, yanki: 0.45, eko: 0.2, sus: 0.08 }, { id: 'epm', c: 'ep', ses: -7, yon: -0.1, yanki: 0.4, eko: 0.25 }, { id: 'kutu', c: 'kutu', ses: -17, yon: 0.4, yanki: 0.6 }, { id: 'yay', c: 'yayli', ses: -8, yanki: 0.5 },
    { id: 'ep', c: 'ep', tarz: 'akor', alan: [52, 72], ses_: 4, ses: -14, yon: -0.25, yanki: 0.3, desen: 'x-----x---..x---' }, { id: 'git', c: 'gitar', tarz: 'akor', alan: [52, 70], ses: -14, yon: 0.3, tara: 0.01, yanki: 0.25, desen: '..o-..o-x-..o-o.', sustur: true },
    { id: 'pad', c: 'pad', tarz: 'akor', alan: [55, 70], ses: -20, yanki: 0.4 }, { id: 'bas', c: 'bas', tarz: 'bas', lo: 29, ses: -4.5, desen: '1-----5-5-----1-' },
    { id: 'rit', kit: { '*': { yumkick: 'x.....o.x.....o.', firca: 'o...x...o...x...', ka: 'x..x...x..x..x..', mars: 'o.o.o.o.o.o.o.o.' } }, ses: -9, yanki: 0.25 },
  ],
};
export const miras_radyo = { ad: 'miras_radyo', liste: [kamyonet, tenekeci, dolmus, sinema] };
