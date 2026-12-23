// Üretim havuzu: örnekleri işçilerde üretir, AudioBuffer olarak saklar. İşçi açılamazsa ana iş parçacığında, kare aralarında üretir.
import METIN from './isci-metni.js';
import { uret } from './isci.js';

const SINIR = 130e6; // bayt
export class Uretim {
  constructor(sr, adet = 2) {
    this.sr = sr; this.kutu = new Map(); this.kuyruk = []; this.bos = []; this.bekleyen = new Map(); this.no = 0; this.bayt = 0; this.isciler = []; this.anaIs = false; this.kapali = false;
    try {
      const url = URL.createObjectURL(new Blob([METIN], { type: 'text/javascript' }));
      for (let i = 0; i < adet; i++) { const w = new Worker(url); w.onmessage = (e) => this._geldi(w, e.data); w.onerror = (e) => { e.preventDefault?.(); this._bozuldu(w); }; this.isciler.push(w); this.bos.push(w); }
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch { this.isciler = []; this.bos = []; }
  }
  // oncelik büyükse önce üretilir. Dönen kayıt: { buf, dongu, soz } ; buf hazır değilse null
  iste(anahtar, is, oncelik = 0) {
    let k = this.kutu.get(anahtar);
    if (k) { k.son = performance.now(); if (!k.buf && oncelik > k.onc) k.onc = oncelik; return k; }
    k = { buf: null, dongu: null, onc: oncelik, son: performance.now(), is, anahtar };
    k.soz = new Promise((c) => { k.coz = c; });
    this.kutu.set(anahtar, k); this.kuyruk.push(k); this._dagit(); return k;
  }
  _dagit() {
    if (this.kapali || !this.kuyruk.length) return;
    if (!this.isciler.length) { if (!this.anaIs) { this.anaIs = true; const sonra = globalThis.requestIdleCallback || ((f) => setTimeout(f, 8)); sonra(() => { this.anaIs = false; const k = this._sec(); if (k) { try { this._bitti(k, uret({ ...k.is, sr: this.sr })); } catch (h) { this._hata(k, h); } } this._dagit(); }, { timeout: 60 }); } return; }
    while (this.bos.length && this.kuyruk.length) { const k = this._sec(), w = this.bos.pop(), no = ++this.no; w.isi = no; this.bekleyen.set(no, k); w.postMessage({ ...k.is, sr: this.sr, no_: no }); }
  }
  _sec() { let e = 0; for (let i = 1; i < this.kuyruk.length; i++) if (this.kuyruk[i].onc > this.kuyruk[e].onc) e = i; return this.kuyruk.splice(e, 1)[0]; }
  _geldi(w, m) { const k = this.bekleyen.get(m.no); this.bekleyen.delete(m.no); this.bos.push(w); if (k) { if (m.hata) this._hata(k, m.hata); else this._bitti(k, m); } this._dagit(); }
  _bozuldu(w) { // işçi hiç çalışamadı: elindeki işi geri al
    this.isciler = this.isciler.filter((x) => x !== w); this.bos = this.bos.filter((x) => x !== w); const k = this.bekleyen.get(w.isi); if (k) { this.bekleyen.delete(w.isi); this.kuyruk.push(k); } try { w.terminate(); } catch {} this._dagit();
  }
  _hata(k, h) { console.warn('ses üretilemedi', k.anahtar, h); k.coz(null); }
  _bitti(k, s) {
    const b = new AudioBuffer({ numberOfChannels: s.k.length, length: s.k[0].length, sampleRate: this.sr });
    s.k.forEach((x, i) => b.copyToChannel(x, i));
    k.buf = b; k.dongu = s.dongu ? [s.dongu[0] / this.sr, s.dongu[1] / this.sr] : null; k.bayt = b.length * b.numberOfChannels * 4; this.bayt += k.bayt; k.coz(k); if (this.bayt > SINIR) this._temizle();
  }
  _temizle() { // en uzun süredir kullanılmayanları at (çalan kaynaklar kendi tamponunu tutar)
    const an = performance.now(), l = [...this.kutu.values()].filter((k) => k.buf && an - k.son > 45000).sort((a, b) => a.son - b.son);
    for (const k of l) { if (this.bayt < SINIR * 0.75) break; this.bayt -= k.bayt; this.kutu.delete(k.anahtar); }
  }
  kapat() { this.kapali = true; for (const w of this.isciler) w.terminate(); this.isciler = []; this.bos = []; this.kuyruk = []; this.kutu.clear(); this.bayt = 0; }
}
