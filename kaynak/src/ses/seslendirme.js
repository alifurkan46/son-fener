// Karakter seslendirmesi. Replikler önceden üretilip varlik/soz_<oyun>.bin içine konur.
// Dosya: [uint32 başlık boyu][JSON {anahtar:[konum,boy,sn]}][Ogg Opus parçaları]
// Kullanım: soz.yukle('fener'); const sn = soz.soyle('kerem', 'Merhaba.')  -> konuşma süresi (kayıt yoksa 0)
import { sozAnahtar } from './anahtar.js';
export { sozAnahtar };
export class Seslendirme {
  constructor(ses) { this.ses = ses; this.guc = 1; this.oyun = null; this.dizin = {}; this.adsiz = {}; this._bellek = new Map(); this._calan = null; this._no = 0; }
  duzey(v) { this.guc = v; const x = this._calan; if (x) try { x.g.gain.setTargetAtTime(v * 1.15, this.ses.ctx.currentTime, 0.05); } catch { /* */ } } // ayar: konuşan replik de hemen değişir
  yukle(oyun) {
    if (this.oyun === oyun) return; this.dur(0.05); this.oyun = oyun; this.dizin = {}; this._veri = null; this._bellek.clear();
    const el = globalThis.document?.getElementById(`v:soz_${oyun}.bin`); if (!el) return;
    try {
      const s = atob(el.textContent.trim()), v = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) v[i] = s.charCodeAt(i);
      const n = new DataView(v.buffer).getUint32(0, true); this.dizin = JSON.parse(new TextDecoder().decode(v.subarray(4, 4 + n))); this._veri = v.subarray(4 + n);
    } catch (e) { console.warn('seslendirme açılamadı', oyun, e); this.dizin = {}; }
  }
  _bul(kim, metin) { return this.dizin[sozAnahtar(kim, metin)] || this.dizin[sozAnahtar('', metin)] || null; }
  sure(kim, metin) { return this._bul(kim, metin)?.[2] || 0; }
  async _coz(k) {
    let b = this._bellek.get(k[0]); if (b) return b;
    const oyun = this.oyun; b = await this.ses.ctx.decodeAudioData(this._veri.slice(k[0], k[0] + k[1]).buffer); if (oyun !== this.oyun) return b; // bu arada oyun değişti: yeni oyunun belleğine karışmasın
    this._bellek.set(k[0], b); if (this._bellek.size > 24) this._bellek.delete(this._bellek.keys().next().value);
    return b;
  }
  soyle(kim, metin) {
    const k = this._bul(kim, metin), c = this.ses.ctx; if (!k || !c || this.guc <= 0) return 0;
    const no = ++this._no, once = this._calan, an = c.currentTime;
    // Önceki replik bitmek üzereyse bekle, yoksa yumuşakça kes: iki ses üst üste binmesin.
    const kalan = once ? once.bitis - an : 0, bekle = kalan > 0 && kalan < 0.7 ? kalan + 0.08 : 0; if (once && kalan >= 0.7) this.dur(0.12);
    this._coz(k).then((b) => {
      if (no !== this._no || c.state === 'closed') return;
      const s = c.createBufferSource(), g = c.createGain(), t = Math.max(c.currentTime, an + bekle); s.buffer = b; g.gain.value = this.guc * 1.15; s.connect(g); g.connect(this.ses._ana || c.destination);
      s.start(t); this._calan = { s, g, bitis: t + b.duration }; this.ses.bastir?.(0.5, bekle + b.duration); s.onended = () => { g.disconnect(); if (this._calan?.s === s) this._calan = null; };
    }).catch((e) => console.warn('replik çalınamadı', e));
    return bekle + k[2];
  }
  dur(sn = 0.15) { this._no++; const x = this._calan; this._calan = null; if (!x) return; const t = this.ses.ctx.currentTime; try { x.g.gain.setTargetAtTime(0, t, sn / 3); x.s.stop(t + sn + 0.05); } catch { /* zaten durmuş */ } }
}
