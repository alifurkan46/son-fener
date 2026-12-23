// Takılan sayfa: iki taraf ayrı kare hızında toplu adımlar, biri ilk 240 sn boyunca ara sıra 3 sn'ye dek donar; donma bitince bölüm bitirilebilir olmalı (çıkmaz yok).
// Donma sürerken b5 patronu bitmeyebilir: arabalar 500+ m ayrılır ve botlar insan gibi birbirini beklemez; bu yüzden donma sınırlıdır.
// (Host donunca eşin kırdığı barikat reddediliyor, paketi taşıyan sonsuza dek bekliyordu.)   node test/gorsel-bogaz-donma.mjs [b3]
import { Bot } from './botlar/bogaz-bot.mjs'; const { BogazSim } = await import(process.env.SIM || '../src/oyunlar/bogaz/sim.js');
const DT = 1 / 60, SINIR = 900; let hata = 0, n = 0;
function dene(bolum, tohum, ara, hiz, donma) {
  let r = tohum * 7919, t = 0; const rs = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), hat = [[], []], son = [0, 0];
  const S = [true, false].map((h) => { const s = new BogazSim({ host: h, ben: h ? 0 : 1, tohum, secenek: { bolum, kayit: { acik: 5 } }, gonder: (m) => hat[h ? 1 : 0].push(JSON.stringify(m)) }); s.kur(); return s; }); S[0].tamGonder();
  const bot = [new Bot(S[0], { secim: 'adliye' }), new Bot(S[1], { kol: true, secim: 'adliye' })], R = () => S[0].ortak;
  while (t < SINIR) { t += DT; for (const i of [0, 1]) if (t >= son[i]) { son[i] = t + ara[i] * (0.7 + 0.6 * rs()) + (t < 240 && rs() < 0.04 ? donma[i] * rs() : 0); while (hat[i].length) S[i].al(JSON.parse(hat[i].shift())); for (let q = Math.max(1, Math.round(ara[i] * 60 * hiz)); q--; ) S[i].adim(DT, bot[i].girdi()); }
    if (['sonuc', 'final', 'bitti'].includes(R().durum)) return Math.round(t); }
  return { durum: R().durum, asama: R().asama, s: S[0].oy.map((o) => Math.round(S[0].anaS(o))), hiz: S[0].oy.map((o) => Math.round(o.hiz * 3.6)) };
}
for (const b of process.argv[2] ? [process.argv[2]] : ['b1', 'b2', 'b3', 'b4', 'b5']) { const L = []; for (const donma of [[3, 0], [0, 3], [3, 3]]) for (const [a, c, h] of [[0.05, 0.05, 1], [0.1, 0.3, 4]]) for (const to of [1, 4]) { const q = dene(b, to, [a, c], h, donma); n++; if (typeof q === 'number') L.push(q); else { hata++; console.log('ÇIKMAZ', b, 'donma', donma.join('/'), 'kare', a, c, 'hız×' + h, 'tohum', to, JSON.stringify(q)); } } console.log(b, 'biten', L.length, 'süreler', L.join(' ')); }
console.log(hata ? `HATALI ${hata}/${n}` : `donma: tamam (${n} koşu)`); process.exit(hata ? 1 : 0);
