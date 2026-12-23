// AgSim: beş oyunun ortak ağ + simülasyon tabanı. DOM ve THREE kullanmaz (Node'da test edilir).
// - Her oyuncu KENDİ karakterinin sahibidir (this.oy[ben]); diğerininki ağdan gelir.
// - Dünya (varlıklar, düşmanlar, bulmacalar) yalnız host'ta ilerler; misafire değişenler gider.
export const DT = 1 / 60;
const YAYIN = 1 / 20;
// Kaçarsa oyuncunun madalyası/kaydı eksik kalacak olaylar: bağlantı kopup gelince misafire yeniden yollanır (bir kez).
const KALICI = new Set(['kaydet', 'basarim', 'odul', 'bolumSonu', 'oyunSonu']);
const kopya = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));

export class AgSim {
  constructor({ host, ben, tohum = 1, secenek = {}, gonder = () => {} }) {
    this.host = host; this.ben = ben; this.tohum = tohum; this.secenek = secenek;
    this.gonder = gonder;
    this.t = 0;               // ortak oyun saati (misafir host'a yaklaşır)
    this.oy = [null, null];   // oyuncular
    this.v = new Map();       // varlıklar: id -> { id, t: tip, ...düz JSON }
    this.ortak = {};          // takım durumu (para, görev, can...). degisOrtak ile değiştir.
    this.dinleyen = [];
    this.sira = 0; this.rasgeleDurum = tohum >>> 0 || 1;
    this._kirli = new Map(); this._silinen = []; this._ortakKirli = {};
    this._sayac = 0; this._zaman = []; this.bagli = true; this._kurulum = [];
    this._kalici = []; this.olayNo = 0; this.sonOlay = null; // host: gönderilen kalıcı olaylar; misafir: aldığı son olay no
  }
  // ---- alt sınıfın dolduracakları ----
  kur() {}                              // iki tarafta da bir kez: oyuncular, sabit dünya; varlıkları yalnız host ekler
  adimYerel(dt, girdi) {}               // kendi oyuncun (iki tarafta)
  adimHost(dt) {}                       // dünya (yalnız host)
  adimHer(dt) {}                        // iki tarafta: yalnız gösterim için ilerleyen şeyler
  istekGeldi(ad, veri, kim) {}          // host: oyuncu isteği. veri GÜVENİLMEZ, aralık/tip denetle
  oyuncuPaket(o) { return o; }          // küçük, düz dizi döndür
  oyuncuAc(o, paket) { Object.assign(o, paket); }

  // ---- hizmetler ----
  rasgele() { // tohumlu; dünya üretimi iki tarafta aynı çıksın diye yalnız kur() içinde ya da yalnız host'ta kullan
    let x = (this.rasgeleDurum += 0x6d2b79f5);
    x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  }
  dinle(fn) { this.dinleyen.push(fn); return () => { this.dinleyen = this.dinleyen.filter((f) => f !== fn); }; }
  _duyur(ad, veri) { for (const f of this.dinleyen) f(ad, veri); }
  yay(ad, veri = {}) {                  // host -> iki taraf (güvenilir, sıralı)
    if (!this.host) return;
    if (this._kurulum) { this._kurulum.push([ad, veri]); return; } // ilk adıma kadar dinleyen yok
    // Olay, anlattığı durumdan önce varmasın.
    if (this.bagli && (this._kirli.size || this._silinen.length || Object.keys(this._ortakKirli).length)) this._yayinla();
    let n; if (KALICI.has(ad)) { n = ++this.olayNo; if (ad === 'kaydet') this._kalici = this._kalici.filter((x) => x[1] !== 'kaydet'); this._kalici.push([n, ad, ad === 'kaydet' ? veri : kopya(veri)]); if (this._kalici.length > 200) this._kalici.shift(); }
    this.gonder({ k: 'o', ad, v: veri, n });
    this._duyur(ad, veri);
  }
  yerelOlay(ad, veri = {}) { this._duyur(ad, veri); } // yalnız bu ekranda (ses, parçacık)
  istek(ad, veri = {}) {                // oyuncu -> host
    if (this.host) this.istekGeldi(ad, veri, this.ben);
    else this.gonder({ k: 'i', ad, v: veri });
  }
  ekle(varlik) {
    if (varlik.id === undefined) varlik.id = 'v' + ++this.sira;
    this.v.set(varlik.id, varlik);
    if (this.host) this._kirli.set(varlik.id, null); // null = tamamı
    return varlik;
  }
  degis(varlik, yama) {
    let k = this._kirli.get(varlik.id);
    for (const a in yama) {
      const y = yama[a];
      if (varlik[a] === y && typeof y !== 'object') continue;
      varlik[a] = y;
      if (k === null) continue;
      if (!k) this._kirli.set(varlik.id, (k = {}));
      k[a] = y;
    }
  }
  sil(id) { if (this.v.delete(id)) { this._kirli.delete(id); this._silinen.push(id); } }
  degisOrtak(yama) { Object.assign(this.ortak, yama); Object.assign(this._ortakKirli, yama); }
  sonra(sn, fn) { this._zaman.push([this.t + sn, fn]); } // yalnız host

  adim(dt, girdi) {
    if (!this.bagli) return;            // eş kopukken dünya bekler (zamanlayıcılar dahil)
    if (this._kurulum) { const k = this._kurulum; this._kurulum = null; for (const [a, v] of k) this.yay(a, v); }
    this.t += dt;
    this.adimYerel(dt, girdi);
    if (this.host) {
      if (this._zaman.length) {
        const olan = this._zaman.filter((z) => z[0] <= this.t);
        if (olan.length) { this._zaman = this._zaman.filter((z) => z[0] > this.t); for (const z of olan) z[1](); }
      }
      this.adimHost(dt);
    }
    this.adimHer(dt);
    this._sayac += dt;
    if (this._sayac >= YAYIN) { this._sayac %= YAYIN; this._yayinla(); }
  }
  _yayinla() {
    if (!this.bagli) { return; }
    const m = { k: 'p', t: +this.t.toFixed(3), o: this.oyuncuPaket(this.oy[this.ben]) };
    if (this.host) {
      if (this._kirli.size) {
        m.v = [];
        for (const [id, y] of this._kirli) { const v = this.v.get(id); if (v) m.v.push(y === null ? [id, v, 1] : [id, y]); }
        this._kirli.clear();
      }
      if (this._silinen.length) { m.x = this._silinen; this._silinen = []; }
      if (Object.keys(this._ortakKirli).length) { m.r = this._ortakKirli; this._ortakKirli = {}; }
    }
    this.gonder(m);
  }
  al(m) {
    if (!m || typeof m !== 'object') return;
    const diger = 1 - this.ben;
    if (m.k === 'p') {
      if (m.o && this.oy[diger]) this.oyuncuAc(this.oy[diger], m.o);
      if (this.host) return;
      const fark = m.t - this.t;
      this.t += Math.abs(fark) > 0.5 ? fark : fark * 0.1;
      if (m.x) for (const id of m.x) this.v.delete(id); // önce sil: aynı kimlik yeniden eklenmiş olabilir
      if (m.v) for (const [id, y, tam] of m.v) {
        const v = this.v.get(id);
        if (tam || !v) { if (tam) { this.v.set(id, y); } } else Object.assign(v, y);
      }
      if (m.r) Object.assign(this.ortak, m.r);
    } else if (m.k === 'o' && !this.host) { if (m.n) { if (this.sonOlay !== null && m.n <= this.sonOlay) return; this.sonOlay = m.n; } this._duyur(m.ad, m.v); }
    else if (m.k === 'i' && this.host) {
      try { this.istekGeldi(String(m.ad), m.v || {}, diger); } catch (e) { console.warn('geçersiz istek', m.ad, e); }
    } else if (m.k === 'tam' && !this.host) this.tamYukle(m.d);
  }
  // Yeniden bağlanan misafir için tüm durum
  tamDurum() {
    return kopya({ t: this.t, v: [...this.v.values()], ortak: this.ortak, o: this.oyuncuPaket(this.oy[this.ben]), ek: this.ekDurum(), olayNo: this.olayNo });
  }
  kacanGonder(son) { if (!Number.isFinite(son)) return; for (const [n, ad, v] of this._kalici) if (n > son) this.gonder({ k: 'o', ad, v, n }); } // son: misafirin aldığı son kalıcı olay
  ekDurum() { return null; }
  ekYukle(ek) {}
  tamGonder() { this._kirli.clear(); this._silinen = []; this._ortakKirli = {}; this.gonder({ k: 'tam', d: this.tamDurum() }); }
  tamYukle(d) {
    this.t = d.t; this.v.clear(); this.sonOlay ??= d.olayNo ?? 0; // yeni açılan sayfa eski ödülleri ikinci kez almaz
    for (const v of d.v) this.v.set(v.id, v);
    for (const a in this.ortak) delete this.ortak[a];
    Object.assign(this.ortak, d.ortak);
    this.oyuncuAc(this.oy[1 - this.ben], d.o); this.ekYukle(d.ek);
    this._duyur('tamYuklendi', {});
  }
}

// Test ve bot oyunları için: iki sim'i gecikmeli sahte bir hatla bağlar.
export function sahteCift(Sim, { tohum = 1, secenek = {}, gecikme = 0.08, titreme = 0.03 } = {}) {
  let an = 0; const hat = [[], []]; let r = 12345;
  const rs = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const yolla = (kime) => (m) => {
    const q = hat[kime]; const son = q.length ? q[q.length - 1][0] : 0;
    q.push([Math.max(son, an + gecikme + rs() * titreme), JSON.stringify(m)]); // sıralı kanal
  };
  const a = new Sim({ host: true, ben: 0, tohum, secenek, gonder: yolla(1) });
  const b = new Sim({ host: false, ben: 1, tohum, secenek, gonder: yolla(0) });
  a.kur(); b.kur(); a.tamGonder();
  const sim = [a, b];
  return {
    a, b, bayt: 0,
    adim(ga, gb) {
      an += DT;
      for (const i of [0, 1]) while (hat[i].length && hat[i][0][0] <= an) { const m = hat[i].shift()[1]; this.bayt += m.length; sim[i].al(JSON.parse(m)); }
      a.adim(DT, ga); b.adim(DT, gb);
    },
  };
}
