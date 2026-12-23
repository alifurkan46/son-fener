// Replik anahtarı: noktalama ve büyük/küçük harf önemsiz. araclar/seslendir.py ile aynı olmalı.
const duz = (x) => String(x ?? '').toLocaleLowerCase('tr').normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export function sozAnahtar(kim, metin) {
  let a = 0x811c9dc5, b = 0x1b873593;
  for (const c of duz(kim) + '|' + duz(metin)) { const k = c.codePointAt(0); a = Math.imul(a ^ k, 0x01000193) >>> 0; b = Math.imul(b ^ k, 0x5bd1e995) >>> 0; b ^= b >>> 13; }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
