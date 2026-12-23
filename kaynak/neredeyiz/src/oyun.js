// Kural motoru: yalnız odayı kuranda çalışır. DOM, ağ ve saat bilmez (Node'da sınanır).
// Dışarıdan: simdi() ms saati, yay(durum) her değişiklikte çağrılır, konumSec(ayar, kullanilan) sıradaki yeri verir.
export const SURUM = 1;
export const EN_COK = 8;
export const CAN = 6000;
export const KALP = 3;
export const MODLAR = {
  duello: { ad: 'Düello', enAz: 2, ozet: 'Herkes aynı canla başlar. Uzak kalan can kaybeder, son ayakta kalan kazanır.' },
  takim: { ad: 'Takım düellosu', enAz: 3, ozet: 'İki takım, ortak can. Turda takımın en iyi tahmini sayılır, takım arkadaşının işaretini görürsün.' },
  klasik: { ad: 'Puan yarışı', enAz: 1, ozet: 'Belirlediğin tur sayısı boyunca puan topla. En çok puan kazanır.' },
  sonkalan: { ad: 'Son kalan', enAz: 3, ozet: 'Her turda en uzak tahmini yapan elenir. Sona kalan kazanır.' },
  ulke: { ad: 'Hangi ülke?', enAz: 1, ozet: 'Yalnız ülkeyi bil. Üç yanlış yapan elenir.' },
  birlikte: { ad: 'Birlikte bul', enAz: 1, ozet: 'Rakip yok. Tek işareti birlikte taşıyın, hepiniz onaylayınca tahmin gider.' },
};
export const HARITALAR = {
  dunya: { ad: 'Dünya', olcek: 1492 }, turkiye: { ad: 'Türkiye', olcek: 180 }, avrupa: { ad: 'Avrupa', olcek: 480 },
  amerika: { ad: 'Amerika', olcek: 1300 }, unlu: { ad: 'Ünlü yerler', olcek: 1492 },
};
export const HAREKET = { hareketli: { ad: 'Hareketli', ac: 'Yürü, dön, yakınlaş', v: [true, true, true] }, hareketsiz: { ad: 'Hareketsiz', ac: 'Yürümek yok, dönüp yakınlaşabilirsin', v: [false, true, true] }, donuk: { ad: 'Tamamen donuk', ac: 'Yürümek, dönmek, yakınlaşmak yok', v: [false, false, false] } };
export const hareketAdi = (a) => Object.values(HAREKET).find((h) => h.v[0] === a.yuru && h.v[1] === a.don && h.v[2] === a.yakin)?.ad || 'Özel';
export const SURELER = [10, 20, 30, 60, 90, 120, 180, 300, 0]; // 0: süresiz
export const TURLAR = [3, 5, 7, 10, 15];
export const CANLAR = [3000, 6000, 10000];
export const ARTISLAR = [0, 0.5, 1]; // düelloda hasar çarpanının tur başına artışı
export const ILKLER = [0, 10, 15, 30]; // ilk tahminden sonra ötekilere kalan süre; 0: kapalı
export const VARSAYILAN = { mod: 'duello', harita: 'dunya', yuru: true, don: true, yakin: true, sure: 120, tur: 5, ilk: 15, can: 6000, artis: 0.5 };
const YUKLEME = 20000, SONUC = 14000, PAY = 1500, EN_COK_TUR = 25, KOPMA = 100000, SABIR = 12000, LOBI_SABIR = 30000; // kısa kopan oyuncu bu kadar beklenir

export const uzaklik = (a, b) => { // km
  const r = Math.PI / 180, f = Math.sin(((b[1] - a[1]) * r) / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(((b[0] - a[0]) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(f)));
};
export const puanla = (km, harita) => { const o = (HARITALAR[harita] || HARITALAR.dunya).olcek; return km < Math.max(0.05, o / 10000) ? 5000 : Math.round(5000 * Math.exp(-km / o)); };
export const carpan = (tur, artis = 0.5) => 1 + Math.max(0, tur - 3) * artis; // 4. turdan başlayarak artar: oyun uzayıp gitmesin
export const ayarDuzelt = (a = {}) => {
  const sec = (v, l, y) => (l.includes(v) ? v : y), V = VARSAYILAN;
  const mod = sec(a?.mod, Object.keys(MODLAR), V.mod), harita = sec(a?.harita, Object.keys(HARITALAR), V.harita), ik = (v, y) => (typeof v === 'boolean' ? v : y);
  return { mod, harita: mod === 'ulke' && harita === 'turkiye' ? 'dunya' : harita, yuru: ik(a?.yuru, V.yuru), don: ik(a?.don, V.don), yakin: ik(a?.yakin, V.yakin), can: sec(a?.can, CANLAR, V.can), artis: sec(a?.artis, ARTISLAR, V.artis), sure: sec(a?.sure, SURELER, V.sure), tur: sec(a?.tur, TURLAR, V.tur), ilk: sec(a?.ilk, ILKLER, V.ilk) };
};
const nokta = (v) => { const x = v?.[0], y = v?.[1]; return Array.isArray(v) && Number.isFinite(x) && Number.isFinite(y) && Math.abs(y) <= 90 ? [Math.round((((x + 180) % 360 + 360) % 360 - 180) * 1e5) / 1e5, Math.round(y * 1e5) / 1e5] : null; };

export class Oyun {
  // konumSec(ayar, kullanilan:Set) -> { no, x, y, ulke } ; ulkeBul([x,y]) -> ülke kodu | null
  constructor({ simdi = () => Date.now(), yay = () => {}, olay = () => {}, konumSec, ulkeBul = () => null }) {
    Object.assign(this, { simdi, yay, olay, konumSec, ulkeBul });
    this.d = { asama: 'lobi', ayar: { ...VARSAYILAN }, kisiler: [], tur: 0, no: 0, konum: null, sonraki: null, bitis: 0, basla: 0, carpan: 1, sonuc: null, gecmis: [], takim: null, final: null, sabitTurlar: null };
    this.kullanilan = new Set();
  }
  // ---- kişiler ----
  kisi(id) { return this.d.kisiler.find((k) => k.id === id); }
  get etkin() { const an = this.simdi(); return this.d.kisiler.filter((k) => k.oyunda && !k.elendi && !k.gitti && (k.bagli || an - (k.kopma || 0) < SABIR)); }
  katil(id, { ad, av, renk } = {}) {
    let k = this.kisi(id); const temiz = String(ad ?? '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'Yolcu';
    if (!k) {
      if (this.d.kisiler.length >= EN_COK) { const bos = this.d.kisiler.findIndex((x) => !x.bagli && (this.d.asama === 'lobi' || !x.oyunda)); if (bos < 0) return null; this.d.kisiler.splice(bos, 1); }
      k = { id, ad: temiz, av: 0, renk: 0, bagli: true, oyunda: false, hazir: false, elendi: false, puan: 0, can: CAN, kalp: KALP, dogru: 0, km: 0, tahmin: null, bitti: false, zafer: 0, takim: this._azTakim() }; this.d.kisiler.push(k);
    }
    const ayni = this.d.kisiler.filter((x) => x !== k).map((x) => x.ad.toLocaleLowerCase('tr')); let son = temiz, n = 2; while (ayni.includes(son.toLocaleLowerCase('tr'))) son = `${temiz.slice(0, 13)} ${n++}`; k.ad = son;
    k.av = Number.isInteger(av) && av >= 0 && av < 64 ? av : 0;
    const dolu = new Set(this.d.kisiler.filter((x) => x !== k).map((x) => x.renk)); let r = Number.isInteger(renk) && renk >= 0 && renk < EN_COK ? renk : 0; while (dolu.has(r)) r = (r + 1) % EN_COK; k.renk = r;
    k.bagli = true; k.gitti = false; this._yay(); return k;
  }
  _azTakim() { const n = [0, 0]; for (const k of this.d.kisiler) if (k.bagli) n[k.takim]++; return n[1] < n[0] ? 1 : 0; }
  ayril(id, tamamen) {
    const k = this.kisi(id); if (!k) return; k.bagli = false; k.hazir = false; k.kopma = this.simdi();
    if (tamamen) { if (this.d.asama === 'lobi' || this.d.asama === 'final' || !k.oyunda) this.d.kisiler = this.d.kisiler.filter((x) => x !== k); else k.gitti = true; } // kısa kopan yerini, takımını ve zaferlerini korur
    this._bak(); this._yay();
  }
  // ---- istekler (veri güvenilmez) ----
  istek(id, ad, v) {
    const k = this.kisi(id), d = this.d; if (!k) return;
    if (ad === 'yuklendi') { if (d.asama === 'hazirlik' && v === d.no) { k.hazir = true; this._bak(); this._yay(); } }
    else if (ad === 'yuklenemedi') { if (d.asama === 'hazirlik' && v === d.no) { k.hata = true; this._bak(); this._yay(); } }
    else if (ad === 'pim') { const p = nokta(v?.p); if (d.asama !== 'oyun' || v?.no !== d.no || !p || !k.oyunda || k.elendi || k.bitti) return; if (d.ayar.mod === 'birlikte') { d.takim.p = p; d.takim.kim = id; for (const x of d.kisiler) x.bitti = false; this._yay(); } else { k.tahmin = p; if (d.ayar.mod === 'takim') this._yay(); } }
    else if (ad === 'tahmin') this._tahmin(k, v);
    else if (ad === 'vazgec') { if (d.ayar.mod === 'birlikte' && d.asama === 'oyun' && k.bitti) { k.bitti = false; this._yay(); } }
    else if (ad === 'takim') { if (d.asama === 'lobi' && (v === 0 || v === 1)) { k.takim = v; this._yay(); } }
    else if (ad === 'devam') { if (d.asama === 'sonuc' && v === d.no) { k.hazir = true; this._bak(); this._yay(); } }
  }
  _tahmin(k, v) {
    const d = this.d; if (d.asama !== 'oyun' || v?.no !== d.no || !k.oyunda || k.elendi || k.bitti) return;
    if (d.ayar.mod === 'birlikte') { if (!d.takim.p) return; k.bitti = true; }
    else { const p = nokta(v?.p); if (!p) return; k.tahmin = p; k.bitti = true; k.sn = Math.round((this.simdi() - d.basla) / 100) / 10;
      const kalan = d.bitis ? d.bitis - this.simdi() : Infinity; if (d.ayar.ilk && this.etkin.some((x) => !x.bitti) && kalan > d.ayar.ilk * 1000) { d.bitis = this.simdi() + d.ayar.ilk * 1000; d.acele = k.id; this.olay('acele', { kim: k.id, sn: d.ayar.ilk }); } }
    this._bak(); this._yay();
  }
  // ---- kuranın işleri ----
  ayarla(a) { if (this.d.asama !== 'lobi') return; this.d.ayar = ayarDuzelt({ ...this.d.ayar, ...a }); this._yay(); }
  engel() { const m = MODLAR[this.d.ayar.mod], n = this.d.kisiler.filter((k) => k.bagli).length; if (n < m.enAz) return `${m.ad} için en az ${m.enAz} kişi gerekir.`; if (this.d.ayar.mod === 'takim' && [0, 1].some((t) => !this.d.kisiler.some((k) => k.bagli && k.takim === t))) return 'İki takımda da en az bir kişi olmalı.'; return null; }
  takimKaristir() { const l = this.d.kisiler.filter((k) => k.bagli).map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]); l.forEach(([, k], i) => { k.takim = i % 2; }); this._yay(); }
  baslat(sabitTurlar = null) {
    const d = this.d; if (d.asama !== 'lobi' || (!sabitTurlar && this.engel())) return false;
    d.sabitTurlar = sabitTurlar; d.oyunNo = this.simdi().toString(36) + Math.random().toString(36).slice(2, 7); d.kisiler = d.kisiler.filter((k) => k.bagli || (!k.gitti && this.simdi() - (k.kopma ?? 0) < LOBI_SABIR)); // başlarken kısa kopan da oyunda
    for (const k of d.kisiler) Object.assign(k, { oyunda: true, elendi: false, gitti: false, puan: 0, can: d.ayar.can, kalp: KALP, dogru: 0, km: 0, sira: 0, elendiTur: 0 });
    Object.assign(d, { tur: 0, gecmis: [], final: null, sonuc: null, sonraki: null }); d.takim = d.ayar.mod === 'birlikte' ? { puan: 0, p: null, kim: null } : null; d.takimCan = d.ayar.mod === 'takim' ? [d.ayar.can, d.ayar.can] : null;
    this._turAc(); return true;
  }
  _turAc() {
    const d = this.d; d.tur++; d.no++; d.konum = d.sonraki || (d.sabitTurlar ? d.sabitTurlar[d.tur - 1] : this._cek()); d.sonraki = d.sabitTurlar ? d.sabitTurlar[d.tur] || null : this._sonMu(d.tur) ? null : this._cek();
    this._hazirla();
  }
  _cek() { const y = this.konumSec(this.d.ayar, this.kullanilan); this.kullanilan.add(y.no); return y; }
  _sonMu(t) { const m = this.d.ayar.mod; return (m === 'klasik' || m === 'birlikte') && t >= this.d.ayar.tur; }
  _hazirla() {
    const d = this.d; d.asama = 'hazirlik'; d.carpan = d.ayar.mod === 'duello' || d.ayar.mod === 'takim' ? carpan(d.tur, d.ayar.artis) : 1; d.sonuc = null; d.acele = null; d.basla = 0; d.bitis = this.simdi() + YUKLEME; if (d.takim) { d.takim.p = null; d.takim.kim = null; }
    for (const k of d.kisiler) Object.assign(k, { hazir: false, hata: false, tahmin: null, bitti: false, sn: null }); this._yay();
  }
  _basla() { const d = this.d; d.asama = 'oyun'; d.basla = this.simdi(); d.bitis = d.ayar.sure ? d.basla + d.ayar.sure * 1000 : 0; for (const k of d.kisiler) k.hazir = false; this._yay(); }
  // Görüntü kimsede açılmadıysa aynı turu başka yerle yeniden dene.
  _degistir() { const d = this.d; d.no++; d.konum = d.sabitTurlar ? this._cek() : d.sonraki || this._cek(); if (!d.sabitTurlar) d.sonraki = this._sonMu(d.tur) ? null : this._cek(); d.degisti = (d.degisti || 0) + 1; this._hazirla(); }
  _bak() {
    const d = this.d; const bagli = d.kisiler.filter((k) => k.bagli && k.oyunda);
    if (d.asama === 'hazirlik') { if (!bagli.length) return; const h = bagli.filter((k) => k.hata).length; if (h && h * 2 >= bagli.length && (d.degisti || 0) < 6) this._degistir(); else if (bagli.every((k) => k.hazir || k.hata)) { d.degisti = 0; this._basla(); } }
    else if (d.asama === 'oyun') { const e = this.etkin, var_ = d.kisiler.some((k) => k.oyunda && !k.elendi && !k.gitti); if (!var_ || (e.length && e.every((k) => k.bitti))) this._sonucla(); }
    else if (d.asama === 'sonuc') { if (bagli.length && bagli.every((k) => k.hazir)) this._ilerle(); }
  }
  tik() {
    const d = this.d, an = this.simdi();
    { const once = d.kisiler.length; d.kisiler = d.kisiler.filter((k) => k.bagli || (k.oyunda && d.asama !== 'lobi' && d.asama !== 'final') || an - (k.kopma ?? an) < LOBI_SABIR); if (d.kisiler.length !== once) this._yay(); }
    if (d.asama !== 'lobi') { let n = 0; for (const k of d.kisiler) if (!k.bagli && !k.gitti && an - (k.kopma ?? an) > KOPMA) { k.gitti = true; n++; } if (n) { this._bak(); this._yay(); } }
    if (d.asama === 'hazirlik') { if (an >= d.bitis) { const b = d.kisiler.filter((k) => k.bagli && k.oyunda); if (b.length && !b.some((k) => k.hazir) && (d.degisti || 0) < 6) this._degistir(); else { d.degisti = 0; this._basla(); } } }
    else if (d.asama === 'oyun') { if (d.bitis && an >= d.bitis + PAY) this._sonucla(); else this._bak(); }
    else if (d.asama === 'sonuc') { if (d.bitis && an >= d.bitis && d.kisiler.some((k) => k.bagli)) this._ilerle(); }
  }
  _sonucla() {
    const d = this.d, m = d.ayar.mod, g = [d.konum.x, d.konum.y], oyn = d.kisiler.filter((k) => k.oyunda && !k.elendi); const s = { konum: d.konum, carpan: d.carpan, tur: d.tur, tahminler: [] };
    if (m === 'birlikte') { const p = d.takim.p, km = p ? uzaklik(p, g) : null, pu = p ? puanla(km, d.ayar.harita) : 0; d.takim.puan += pu; s.takim = { p, km, puan: pu }; for (const k of oyn) { k.puan += pu; k.km += km ?? 20000; } }
    else {
      for (const k of oyn) { const p = k.tahmin, km = p ? uzaklik(p, g) : null; const t = { id: k.id, p, km, puan: p ? puanla(km, d.ayar.harita) : 0, hasar: 0, sn: k.sn }; if (m === 'ulke') { t.ulke = p ? this.ulkeBul(p) : null; t.dogru = !!t.ulke && t.ulke === d.konum.ulke; } k.km += km ?? 20000; s.tahminler.push(t); }
      if (m === 'ulke') { for (const t of s.tahminler) { const k = this.kisi(t.id); if (t.dogru) { k.dogru++; k.puan++; } else { k.kalp--; t.hasar = 1; } } }
      else if (m === 'duello') { const en = Math.max(0, ...s.tahminler.map((t) => t.puan)); for (const t of s.tahminler) { const k = this.kisi(t.id); t.hasar = Math.min(k.can, Math.round((en - t.puan) * d.carpan)); k.can -= t.hasar; k.puan += t.puan; } }
      else for (const t of s.tahminler) this.kisi(t.id).puan += t.puan;
      if (m === 'takim') { const en = [0, 1].map((x) => Math.max(0, ...s.tahminler.filter((t) => this.kisi(t.id).takim === x).map((t) => t.puan))); const fark = Math.round(Math.abs(en[0] - en[1]) * d.carpan), kay = en[0] < en[1] ? 0 : 1; const h = Math.min(d.takimCan[kay], fark); d.takimCan[kay] -= h; s.takimlar = { en, hasar: [kay === 0 ? h : 0, kay === 1 ? h : 0], can: [...d.takimCan] }; }
      let dusen = []; if (m === 'sonkalan' && s.tahminler.some((t) => t.p)) { const uz = (t) => t.km ?? 1e9, en = Math.max(...s.tahminler.map(uz)); dusen = s.tahminler.filter((t) => uz(t) === en); if (dusen.length === s.tahminler.length) dusen = []; dusen = dusen.map((t) => t.id); }
      s.tahminler.sort((a, b) => b.puan - a.puan || (a.km ?? 1e9) - (b.km ?? 1e9));
      const elenen = oyn.filter((k) => (m === 'ulke' && k.kalp <= 0) || (m === 'duello' && k.can <= 0) || dusen.includes(k.id)); s.elenen = elenen.map((k) => k.id); for (const k of elenen) { k.elendi = true; k.elendiTur = d.tur; }
    }
    d.sonuc = s; d.gecmis.push({ tur: d.tur, konum: d.konum, takim: s.takim || null, tahminler: s.tahminler.map((t) => ({ id: t.id, p: t.p, km: t.km, puan: t.puan, dogru: t.dogru })) });
    d.asama = 'sonuc'; d.bitis = d.kisiler.length > 1 ? this.simdi() + SONUC : 0; /* tek başına oynayan istediği kadar bakar */ d.son = this._bittiMi(); for (const k of d.kisiler) k.hazir = false; this._yay();
  }
  _bittiMi() {
    const d = this.d, m = d.ayar.mod, oyn = d.kisiler.filter((k) => k.oyunda), kalan = oyn.filter((k) => !k.elendi && !k.gitti);
    if (d.sabitTurlar) return d.tur >= d.sabitTurlar.length; if (m === 'klasik' || m === 'birlikte') return d.tur >= d.ayar.tur;
    if (m === 'takim') return d.takimCan.some((c) => c <= 0) || [0, 1].some((t) => !kalan.some((k) => k.takim === t)) || d.tur >= EN_COK_TUR;
    return kalan.length <= (oyn.length > 1 ? 1 : 0) || d.tur >= EN_COK_TUR;
  }
  _ilerle() { if (this._bittiMi()) this._bitir(); else this._turAc(); }
  _bitir() {
    const d = this.d, m = d.ayar.mod, oyn = d.kisiler.filter((k) => k.oyunda);
    // Sıralama: ayakta kalan, sonra geç elenen, sonra puan; eşitlikte toplam uzaklığı az olan.
    const kazananT = m === 'takim' ? (() => { const var_ = [0, 1].map((t) => oyn.some((k) => k.takim === t && !k.gitti)); if (var_[0] !== var_[1]) return var_[0] ? 0 : 1; return d.takimCan[0] === d.takimCan[1] ? null : d.takimCan[0] > d.takimCan[1] ? 0 : 1; })() : null;
    const kal = (k) => (k.gitti ? 0 : 1); // oyunu bırakan kazanamaz
    const olc = (k) => (m === 'takim' ? [kazananT === null || k.takim === kazananT ? 1 : 0] : m === 'sonkalan' ? [kal(k), k.elendi ? 0 : 1, k.elendiTur || 99, -k.km] : m === 'duello' ? [kal(k), k.elendi ? 0 : 1, k.elendiTur || 99, k.can, k.puan, -k.km] : m === 'ulke' ? [kal(k), k.dogru, k.kalp, -k.km] : [m === 'birlikte' ? 1 : kal(k), k.puan, m === 'birlikte' ? 0 : -k.km]); const kars = (a, b) => { const x = olc(a), y = olc(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i] - x[i]; return 0; };
    const l = [...oyn].sort(kars); l.forEach((k, i) => { k.sira = i && !kars(l[i - 1], k) ? l[i - 1].sira : i + 1; });
    d.final = { sira: l.map((k) => ({ id: k.id, ad: k.ad, av: k.av, renk: k.renk, sira: k.sira, puan: k.puan, can: k.can, dogru: k.dogru, km: Math.round(k.km), takim: k.takim })), mod: m, kazananT, takimCan: d.takimCan ? [...d.takimCan] : null, takim: d.takim ? { puan: d.takim.puan, enCok: d.gecmis.length * 5000 } : null };
    if (oyn.length > 1 && m !== 'birlikte') for (const k of l) if (k.sira === 1) k.zafer++;
    d.asama = 'final'; d.bitis = 0; this._yay();
  }
  lobiyeDon() { const d = this.d; d.asama = 'lobi'; d.sonuc = d.final = d.konum = d.sonraki = d.takim = d.takimCan = d.sabitTurlar = null; d.gecmis = []; d.bitis = 0; d.kisiler = d.kisiler.filter((k) => k.bagli || (!k.gitti && this.simdi() - (k.kopma ?? 0) < LOBI_SABIR)); for (const k of d.kisiler) Object.assign(k, { oyunda: false, elendi: false, hazir: false, bitti: false, tahmin: null }); this._yay(); }
  // ---- görünür durum: süren turda ötekilerin tahmini ve sonraki yer dışında kimsenin gizlisi gitmez ----
  gorunur(id) {
    const d = this.d, an = this.simdi();
    return { asama: d.asama, oyunNo: d.oyunNo || '', ayar: d.ayar, tur: d.tur, no: d.no, carpan: d.carpan, konum: d.konum?.no ?? null, sonraki: d.sonraki?.no ?? null, kalan: d.bitis ? Math.max(0, d.bitis - an) : null, gecen: d.basla ? an - d.basla : 0, acele: d.acele || null, son: !!d.son, gunluk: !!d.sabitTurlar, turSayisi: d.sabitTurlar?.length || (d.ayar.mod === 'klasik' || d.ayar.mod === 'birlikte' ? d.ayar.tur : null),
      kisiler: d.kisiler.map((k) => ({ id: k.id, ad: k.ad, av: k.av, renk: k.renk, bagli: k.bagli, oyunda: k.oyunda, hazir: k.hazir, elendi: k.elendi, bitti: k.bitti, puan: k.puan, can: k.can, kalp: k.kalp, dogru: k.dogru, zafer: k.zafer, takim: k.takim, gitti: !!k.gitti })), takimCan: d.takimCan || null,
      benim: d.asama === 'oyun' && d.ayar.mod !== 'birlikte' ? this.kisi(id)?.tahmin || null : null, // yenileyen oyuncu işaretini geri görsün
      esler: d.asama === 'oyun' && d.ayar.mod === 'takim' ? d.kisiler.filter((k) => k.id !== id && k.oyunda && k.takim === this.kisi(id)?.takim && k.tahmin).map((k) => ({ id: k.id, p: k.tahmin })) : null,
      takim: d.takim ? { ...d.takim } : null, sonuc: d.sonuc ? { ...d.sonuc, konum: d.sonuc.konum.no } : null, final: d.final, gecmis: d.asama === 'final' ? d.gecmis.map((g) => ({ ...g, konum: g.konum.no })) : null };
  }
  _yay() { this.yay(); }
  // ---- kuran sayfayı yenilerse kaldığı yerden ----
  sakla() { return JSON.stringify({ d: this.d, k: [...this.kullanilan], an: this.simdi() }); }
  yukle(metin) {
    const s = JSON.parse(metin); if (!s?.d?.asama || !Array.isArray(s.d.kisiler)) throw new Error('bozuk kayıt'); this.d = s.d; this.kullanilan = new Set(s.k); const g = this.simdi() - s.an; if (this.d.bitis) this.d.bitis += g; if (this.d.basla) this.d.basla += g; for (const k of this.d.kisiler) { k.bagli = false; k.kopma = this.simdi(); }
  }
}
