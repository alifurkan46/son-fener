// Fabrika: 12x8 ızgara, adım adım çalışan bant simülasyonu (yalnız host çalıştırır).
// Ağa giden durum: m (makine harfleri), y (yönler), b (bant üstündeki ürün kodları), n (adım no), hz (adım/sn)
import { FAB, YON, MAKINE, HARF, URUN } from './veri.js';
export const FN = FAB.en * FAB.boy;
export const hucre = (x, z) => z * FAB.en + x;
const SIRA = 'mpmempmpmpem'; // ayırıcının çıkardığı sıra (metal, plastik, elektronik)

export class Fabrika {
  constructor() {
    this.m = Array(FN).fill('.'); this.y = Array(FN).fill(0); this.b = Array(FN).fill('.');
    this.bek = new Uint8Array(FN); this.kuy = new Int32Array(FN); this.lv = new Uint8Array(FN); this.pl = new Uint8Array(FN); this.sy = new Uint8Array(FN);
    this.pd = 0; this.pn = 0;             // havuz: içerideki ham pay sayısı ve toplam ham değer
    this.n = 0; this.satis = { para: 0, n: 0, o: 0, c: 0 }; this.oyuncak = 0; this.satilan = 0;
  }
  say(tip) { const h = MAKINE[tip].harf; let n = 0; for (const c of this.m) if (c === h) n++; return n; }
  koy(tip, x, z, yon) { const i = hucre(x, z); this.kaldir(i); this.m[i] = MAKINE[tip].harf; this.y[i] = yon; return i; }
  kaldir(i) { // dönen: kaybolan ürünün değeri (paraya eklenir)
    const pay = (this.b[i] !== '.' ? URUN[this.b[i]].pay : 0) + this.kuy[i] + this.lv[i] + this.pl[i]; const d = this.pn > 0 ? (this.pd * pay) / this.pn : 0;
    this.pd -= d; this.pn = Math.max(0, this.pn - pay); this.m[i] = '.'; this.b[i] = '.'; this.bek[i] = this.kuy[i] = this.lv[i] = this.pl[i] = 0; return d;
  }
  yukle(i, adet, deger) { this.kuy[i] += adet; this.pn += adet; this.pd += deger; } // vinç ya da huni
  _komsu(i, yon) { const x = (i % FAB.en) + YON[yon][0], z = ((i / FAB.en) | 0) + YON[yon][1]; return x < 0 || z < 0 || x >= FAB.en || z >= FAB.boy ? -1 : hucre(x, z); }
  _alir(j, i) { // j hücresi i'den ürün kabul eder mi (tür olarak)
    if (j < 0) return false; const c = this.m[j]; if (c === '.' || c === 'v' || c === 'n') return false;
    if (c === 's') return true; return this._komsu(j, this.y[j]) !== i;
  }
  _hedef(i) {
    const c = this.m[i], u = this.b[i];
    if (c === 'a' && (u === 'p' || u === 'e')) { const j = this._komsu(i, (this.y[i] + (u === 'p' ? 3 : 1)) % 4); if (this._alir(j, i)) return j; }
    const j = this._komsu(i, this.y[i]); return this._alir(j, i) ? j : -1;
  }
  _dene(i) {
    if (this.b[i] === '.') return true; if (this._y[i]) return false; this._y[i] = 1;
    if (this.bek[i]) { this.bek[i]--; return false; }
    const j = this._hedef(i); if (j < 0 || !this._var(j, this.b[i])) return false;
    this.b[i] = '.'; return true;
  }
  _var(j, u) { // u ürünü j'ye varır
    const c = this.m[j];
    if (c === 's') { const P = URUN[u], pay = this.pn > 0 ? (this.pd / this.pn) * P.pay : 0; this.pd -= pay; this.pn = Math.max(0, this.pn - P.pay); if (!this.pn) this.pd = 0; const g = pay * P.kat * (u === 'o' ? this.oyCarp : 1); this.satis.para += g; this.satis.n++; if (u === 'o') this.satis.o++; this.satis.c = j; this.satilan++; return true; }
    if (c === 'o') { if (u === 'l' && this.lv[j] < 3) { this.lv[j]++; return true; } if (u === 'p' && this.pl[j] < 3) { this.pl[j]++; return true; } }
    if (!this._dene(j) || this.b[j] !== '.') return false;
    if (c === 'a' && u === 'h') u = SIRA[this.sy[j]++ % SIRA.length];
    if (c === 'p' && u === 'm') { u = 'l'; this.bek[j] = 1; }
    if (c === 'e' && u === 'm') { u = 'k'; this.bek[j] = 1; }
    if (c === 'e' && u === 'e') { u = 'c'; this.bek[j] = 1; }
    this.b[j] = u; this._y[j] = 1; return true;
  }
  adim(oyCarp) {
    this.n++; this.oyCarp = oyCarp; this._y = new Uint8Array(FN);
    for (let i = 0; i < FN; i++) if (this.b[i] !== '.') this._dene(i);
    for (let i = 0; i < FN; i++) {
      if (this.b[i] !== '.') continue; const c = this.m[i];
      if (c === 'o' && this.lv[i] && this.pl[i]) { this.lv[i]--; this.pl[i]--; this.b[i] = 'o'; this.bek[i] = 1; this.oyuncak++; }
      else if ((c === 'v' || c === 'n') && this.kuy[i] > 0) { this.kuy[i]--; this.b[i] = 'h'; }
    }
  }
  paket() { const d = []; for (let i = 0; i < FN; i++) if (this.m[i] !== '.') d.push([i, this.m[i], this.y[i], this.b[i], this.kuy[i], this.lv[i], this.pl[i]]); return { d, pd: Math.round(this.pd), pn: this.pn, o: this.oyuncak, s: this.satilan }; }
  ac(p) {
    for (const q of p.d || []) { const [i, m, y, b, k, l, pl] = q; if (!(i >= 0 && i < FN) || !HARF[m]) continue; this.m[i] = m; this.y[i] = y & 3; this.b[i] = URUN[b] ? b : '.'; this.kuy[i] = k | 0; this.lv[i] = l | 0; this.pl[i] = pl | 0; }
    this.pd = +p.pd || 0; this.pn = p.pn | 0; this.oyuncak = p.o | 0; this.satilan = p.s | 0;
  }
}
