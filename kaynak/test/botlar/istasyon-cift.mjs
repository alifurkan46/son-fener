// İki sim'i gecikmeli hatla bağlar; hattı koparıp (aynı sim ya da sayfası yenilenmiş yeni sim ile) geri bağlayabilir.
import { DT } from '../../src/cekirdek/agsim.js';
export class Cift {
  constructor(Sim, { tohum = 1, secenek = {}, gecikme = 0.08, titreme = 0.03 } = {}) {
    Object.assign(this, { Sim, tohum, secenek, gecikme, titreme, an: 0, hat: [[], []], bayt: 0, enBayt: 0, pen: 0, penT: 0, r: 12345, acik: true });
    this.a = this._yeni(true); this.b = this._yeni(false); this.a.kur(); this.b.kur(); this.a.tamGonder();
  }
  _rs() { return (this.r = (this.r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; }
  _yeni(host) { const s = new this.Sim({ host, ben: host ? 0 : 1, tohum: this.tohum, secenek: JSON.parse(JSON.stringify(this.secenek)), gonder: () => {} }); s.gonder = (m) => this._yolla(host ? 1 : 0, m); return s; }
  _yolla(kime, m) { if (!this.acik) return; const q = this.hat[kime], son = q.length ? q[q.length - 1][0] : 0; q.push([Math.max(son, this.an + this.gecikme + this._rs() * this.titreme), JSON.stringify(m)]); }
  kop() { this.acik = false; this.hat = [[], []]; this.a.bagli = this.b.bagli = false; }
  don(yeniSayfa) { this.acik = true; if (yeniSayfa) { this.b = this._yeni(false); this.b.kur(); } this.a.bagli = this.b.bagli = true; this.a.tamGonder(); }
  adim(ga, gb) {
    this.an += DT; const s = [this.a, this.b];
    for (const i of [0, 1]) while (this.hat[i].length && this.hat[i][0][0] <= this.an) { const m = this.hat[i].shift()[1], n = Buffer.byteLength(m); this.bayt += n; this.pen += n; s[i].al(JSON.parse(m)); }
    this.penT += DT; if (this.penT >= 5) { this.enBayt = Math.max(this.enBayt, this.pen / 5); this.pen = this.penT = 0; }
    this.a.adim(DT, ga); this.b.adim(DT, gb);
  }
}
