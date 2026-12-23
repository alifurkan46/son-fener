// Nota yazımı: "a4:4 bk4^:2 r:2 | ..." süreler adım cinsinden.
// Değiştirici: # b | k = koma bemol (makam perdesi, 38 sent pes). Süs: ' çarpma  / kaydırma  ~ tril  * tezene titretmesi  ^ vurgu  . kısa
const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export const perde = (s) => { const m = /^([a-g])(#|b|k)?(-?\d)$/.exec(s); if (!m) throw new Error('nota: ' + s); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : m[2] === 'k' ? -0.38 : 0); };
export const hz = (m) => 440 * 2 ** ((m - 69) / 12);
// -> [{ a: başlangıç adımı (bölüm başından), s: süre, n: midi, m: süsler }]
export function cozumle(metin, olcu, ad = '') {
  const cikis = []; let a = 0;
  metin.trim().split('|').forEach((bar, i, l) => {
    const t = bar.trim(); if (!t) { if (i === l.length - 1) return; throw new Error(`${ad}: boş ölçü ${i + 1}`); }
    let top = 0;
    for (const p of t.split(/\s+/)) {
      const m = /^(r|_|[a-g](?:#|b|k)?-?\d)([~^*/'.]*):(\d+)$/.exec(p); if (!m) throw new Error(`${ad}: anlaşılmadı "${p}"`);
      const s = +m[3];
      if (m[1] === '_') { if (cikis.length) cikis[cikis.length - 1].s += s; } else if (m[1] !== 'r') cikis.push({ a: a + top, s, n: perde(m[1]), m: m[2] });
      top += s;
    }
    if (top !== olcu) throw new Error(`${ad}: ölçü ${i + 1} ${top} adım, ${olcu} olmalı: ${t}`);
    a += olcu;
  });
  cikis.boy = a; return cikis;
}
// Metni yarım ses kaydırır (süslere dokunmaz)
export const kaydir = (metin, d) => metin.replace(/([a-g])(#|b|k)?(-?\d)/g, (_, h, x, o) => { const k = x === 'k', m = Math.round(12 * (+o + 1) + PC[h] + (x === '#' ? 1 : x === 'b' || k ? -1 : 0)) + d + (k ? 1 : 0); const ad = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'][((m % 12) + 12) % 12]; if (k && ad.length === 1) return ad + 'k' + (Math.floor(m / 12) - 1); return ad + (Math.floor(m / 12) - 1); });
const TUR = { '': [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], sus4: [0, 5, 7], sus2: [0, 2, 7], '7sus': [0, 5, 7, 10], '7sus4': [0, 5, 7, 10], m6: [0, 3, 7, 9], 6: [0, 4, 7, 9], 9: [0, 4, 7, 10, 14], 13: [0, 4, 10, 14, 21], dim: [0, 3, 6], m7b5: [0, 3, 6, 10], '7b9': [0, 4, 7, 10, 13] };
export function akor(s) {
  const m = /^([A-G])(#|b)?([^/]*)(?:\/([A-G])(#|b)?)?$/.exec(s), t = m && TUR[m[3]]; if (!t) throw new Error('akor: ' + s);
  const pc = (h, x) => (PC[h.toLowerCase()] + (x === '#' ? 1 : x === 'b' ? 11 : 0)) % 12, k = pc(m[1], m[2]);
  return { ad: s, kok: k, bas: m[4] ? pc(m[4], m[5]) : k, sesler: [...new Set(t.map((x) => (k + x) % 12))], uc: (k + (t.includes(3) ? 3 : t.includes(4) ? 4 : 7)) % 12, bes: (k + (t.includes(6) ? 6 : 7)) % 12 };
}
// "Dm | Bb,C | F" -> ölçü başına akor listesi
export const akorlar = (s) => s.trim().split('|').map((b) => b.trim().split(',').map((x) => akor(x.trim())));
