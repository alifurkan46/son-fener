// Ödül sistemi: ışık (ortak para), madalya, başarım, günlük hediye/görev, dükkân, fener katları, kayıt.
// Saf mantık: DOM yok; depo (localStorage benzeri) ve saat dışarıdan verilir -> Node'da test edilir.
import { URUN, URUNLER, VARSAYILAN, COKLU, kozmetikPaketi } from './dukkan.js';
import { GOREVLER, FENER_BASARIMLARI } from './gorevler.js';
export * from './dukkan.js';
export { GOREVLER, FENER_BASARIMLARI };

export const KATLAR = ['fener', 'miras', 'zindan', 'istasyon', 'bogaz']; // fenerin pencereleri, aşağıdan yukarıya
export const KAYIT_SURUM = 1;
const ANAHTAR = 'sonfener-profil', YEDEK = 'sonfener-profil-yedek', KAYIT = 'sonfener-kayit-';
export const MADALYA_SIRA = { bronz: 1, gumus: 2, altin: 3 };
export const MADALYA_ISIK = { bronz: 30, gumus: 45, altin: 70 };
const OTURUM_TAVANI = 2500; // bir oyun oturumunda oyunun dağıtabileceği en çok ışık (bozuk/kötü niyetli eşe karşı)
const KIMLIK = /^[a-z0-9_-]{1,40}$/i;

const nesne = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const tam = (x, en = 1e9) => (Number.isFinite(x) ? Math.max(0, Math.min(en, Math.floor(x))) : 0);
const guvenli = (k) => KIMLIK.test(k) && !['__proto__', 'constructor', 'prototype'].includes(k);
export const gunAnahtari = (ms) => { const t = new Date(ms); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
export const gunFarki = (a, b) => { const g = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((g(b) - g(a)) / 864e5); };

export function bosDurum() {
  return {
    surum: KAYIT_SURUM, ad: '', isik: 0, toplamIsik: 0, sahip: [], takili: {}, basarim: {}, madalya: {}, biten: {},
    gunluk: { gun: '', hediyeGun: '', seri: 0, enUzun: 0, gorev: [], oyunlar: [] }, sayac: {}, sonMesaj: false,
  };
}
// Bozuk, eski ya da elle değiştirilmiş kaydı güvenli hâle getirir; asla hata fırlatmaz.
export function duzelt(h) {
  const d = bosDurum(); h = nesne(h);
  d.ad = String(h.ad ?? '').replace(/[\u0000-\u001f]/g, '').slice(0, 18);
  d.isik = tam(h.isik, 1e7); d.toplamIsik = Math.max(d.isik, tam(h.toplamIsik, 1e8));
  d.sahip = [...new Set(Array.isArray(h.sahip) ? h.sahip : [])].filter((x) => URUN.has(x));
  for (const u of URUNLER) if (u.fiyat === 0 && !d.sahip.includes(u.id)) d.sahip.push(u.id);
  for (const tur in VARSAYILAN) { const t = nesne(h.takili)[tur]; d.takili[tur] = d.sahip.includes(t) && URUN.get(t).tur === tur ? t : VARSAYILAN[tur]; }
  for (const [k, v] of Object.entries(nesne(h.basarim))) if (k.split('.').every(guvenli)) d.basarim[k] = tam(v, 1e14) || 1;
  for (const [o, b] of Object.entries(nesne(h.madalya))) if (guvenli(o)) { d.madalya[o] = {}; for (const [k, v] of Object.entries(nesne(b))) if (guvenli(k) && MADALYA_SIRA[v]) d.madalya[o][k] = v; }
  for (const [o, b] of Object.entries(nesne(h.biten))) if (KATLAR.includes(o)) d.biten[o] = { sayi: Math.max(1, tam(nesne(b).sayi, 1e6)), sonlar: (Array.isArray(nesne(b).sonlar) ? b.sonlar : []).map((x) => String(x).slice(0, 60)).slice(0, 12) };
  const g = nesne(h.gunluk), tarih = (x) => (/^\d{4}-\d\d-\d\d$/.test(x) ? x : '');
  d.gunluk = { gun: tarih(g.gun), hediyeGun: tarih(g.hediyeGun), seri: tam(g.seri, 1e5), enUzun: tam(g.enUzun, 1e5), oyunlar: (Array.isArray(g.oyunlar) ? g.oyunlar : []).filter((x) => KATLAR.includes(x)),
    gorev: (Array.isArray(g.gorev) ? g.gorev : []).filter((x) => GOREVLER.some((q) => q.id === x?.id)).slice(0, 3).map((x) => ({ id: x.id, n: tam(x.n, 1e6), bitti: !!x.bitti })) };
  for (const [k, v] of Object.entries(nesne(h.sayac))) if (k.split(':').every(guvenli)) d.sayac[k] = tam(v);
  d.sonMesaj = !!h.sonMesaj;
  return d;
}
// Tarihe göre üç görev: herkes için aynı gün aynı üçlü, böylece iki arkadaş birlikte yapabilir.
export function gununGorevleri(gun) {
  let t = 2166136261; for (const c of gun) t = Math.imul(t ^ c.charCodeAt(0), 16777619) >>> 0;
  const rs = () => { t = (t + 0x6d2b79f5) >>> 0; let x = Math.imul(t ^ (t >>> 15), t | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const genel = GOREVLER.filter((g) => !g.oyun), ozel = GOREVLER.filter((g) => g.oyun);
  const al = (l) => l.splice(Math.floor(rs() * l.length), 1)[0];
  const a = al(genel); const b = al(genel.filter((g) => g !== a && g.olay !== a.olay));
  return [a, b, al(ozel)].map((g) => g.id);
}
export const hediyeMiktari = (seri) => 20 + 5 * Math.min(seri, 10) + (seri > 0 && seri % 7 === 0 ? 60 : 0);

const ozetle = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h.toString(36).padStart(7, '0'); };
async function sikistir(bayt, ac) {
  const d = new (ac ? DecompressionStream : CompressionStream)('deflate-raw');
  const okur = new Blob([bayt]).stream().pipeThrough(d).getReader(); const parca = []; let n = 0;
  for (;;) { const { done, value } = await okur.read(); if (done) break; n += value.length; if (n > 8e6) { okur.cancel().catch(() => {}); throw new Error('büyük'); } parca.push(value); }
  const c = new Uint8Array(n); let i = 0; for (const p of parca) { c.set(p, i); i += p.length; } return c;
}
const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const b64ac = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export class Odul {
  // oyunlar: [{ id, ad, basarimlar:[{id,ad,aciklama,gizli?}] }]
  constructor({ depo = null, oyunlar = [], simdi = () => Date.now() } = {}) {
    this.depo = depo; this.simdi = simdi; this.dinleyen = []; this.oyunlar = oyunlar; this.depoHatasi = false; this._oturum = 0;
    this.d = this._oku();
    this.yeniGun();
  }
  // ---- depo ----
  _al(k) { try { return this.depo?.getItem(k) ?? null; } catch { return null; } }
  _yaz(k, v) { try { this.depo?.setItem(k, v); return true; } catch { if (!this.depoHatasi) { this.depoHatasi = true; this._ol({ tur: 'depo' }); } return false; } }
  _oku() {
    for (const k of [ANAHTAR, YEDEK]) {
      const s = this._al(k); if (!s) continue;
      try { const h = JSON.parse(s); if (h && typeof h === 'object' && !Array.isArray(h)) { if (h.surum > KAYIT_SURUM) this.yeniSurum = true; return duzelt(h); } } catch { /* yedeğe bak */ }
    }
    return duzelt({});
  }
  sakla() {
    const s = JSON.stringify(this.d); const eski = this._al(ANAHTAR);
    if (eski && eski !== s) { try { JSON.parse(eski); this._yaz(YEDEK, eski); } catch { /* bozuk kaydı yedekleme */ } }
    return this._yaz(ANAHTAR, s);
  }
  dinle(fn) { this.dinleyen.push(fn); return () => { this.dinleyen = this.dinleyen.filter((f) => f !== fn); }; }
  _ol(h) { for (const f of this.dinleyen) f(h); }

  adVer(ad) { this.d.ad = String(ad).replace(/\s+/g, ' ').trim().slice(0, 18); this.sakla(); return this.d.ad; }
  // ---- ışık ----
  isikEkle(tane, neden = '') {
    tane = tam(tane, 5000); if (!tane) return 0;
    this.d.isik += tane; this.d.toplamIsik += tane;
    this._ol({ tur: 'isik', tane, neden, toplam: this.d.isik });
    this.olay('isik', tane); return tane;
  }
  oturumBasla() { this._oturum = 0; }
  // Oyunun `odul` olayı: oturum tavanıyla sınırlı.
  oyunIsigi(tane, neden) { tane = Math.min(tam(tane, 300), OTURUM_TAVANI - this._oturum); if (tane <= 0) return 0; this._oturum += tane; return this.isikEkle(tane, String(neden ?? '').slice(0, 60)); }

  // ---- sayaçlar, görevler, fener başarımları ----
  olay(ad, n = 1) {
    n = tam(n, 1e6); if (!n) return;
    this.d.sayac[ad] = (this.d.sayac[ad] || 0) + n;
    this.yeniGun(true);
    for (const g of this.d.gunluk.gorev) {
      const t = GOREVLER.find((q) => q.id === g.id);
      if (g.bitti || t.olay !== ad) continue;
      g.n = Math.min(t.hedef, g.n + n);
      if (g.n >= t.hedef) { g.bitti = true; this._ol({ tur: 'gorev', gorev: t }); this.olay('gorev'); this.isikEkle(t.odul, 'Günlük görev'); }
    }
    this._fenerBak(); this.sakla();
  }
  _fenerBak() { for (const b of FENER_BASARIMLARI) if (!this.d.basarim['kule.' + b.id] && b.kosul(this.d)) this._basarimAc('kule', b); }
  basarimTanimi(oyun, id) { return (oyun === 'kule' ? FENER_BASARIMLARI : this.oyunlar.find((o) => o.id === oyun)?.basarimlar || []).find((b) => b.id === id); }
  basarimVer(oyun, id) { const b = this.basarimTanimi(oyun, id); if (!b || this.d.basarim[`${oyun}.${id}`]) return false; this._basarimAc(oyun, b); return true; }
  _basarimAc(oyun, b) {
    this.d.basarim[`${oyun}.${b.id}`] = this.simdi();
    this._ol({ tur: 'basarim', oyun, basarim: b });
    this.isikEkle(b.gizli ? 40 : 25, b.ad); this.olay('basarim');
  }
  basarimListesi() {
    const l = [{ id: 'kule', ad: 'Fener', basarimlar: FENER_BASARIMLARI }, ...this.oyunlar].map((o) => ({ id: o.id, ad: o.ad, liste: (o.basarimlar || []).map((b) => ({ ...b, kosul: undefined, acik: !!this.d.basarim[`${o.id}.${b.id}`] })) }));
    return { gruplar: l, acik: l.reduce((n, g) => n + g.liste.filter((b) => b.acik).length, 0), toplam: l.reduce((n, g) => n + g.liste.length, 0) };
  }
  // ---- bölüm ve oyun sonu ----
  bolumBitti(oyun, { bolum = 'bolum', madalya = 'bronz', toplanan = 0 } = {}) {
    if (!KATLAR.includes(oyun)) return { isik: 0 };
    bolum = guvenli(String(bolum)) ? String(bolum) : 'bolum'; if (!MADALYA_SIRA[madalya]) madalya = 'bronz';
    const l = (this.d.madalya[oyun] ||= {}); const eski = l[bolum] || null; const yeni = !eski || MADALYA_SIRA[madalya] > MADALYA_SIRA[eski];
    if (yeni) l[bolum] = madalya;
    // İlk kez tam ödül; daha iyi madalyada fark; tekrar oynayışta yarısı.
    const isik = !eski ? MADALYA_ISIK[madalya] : yeni ? MADALYA_ISIK[madalya] - MADALYA_ISIK[eski] + 15 : Math.round(MADALYA_ISIK[madalya] / 2);
    this.isikEkle(isik, 'Bölüm ödülü');
    this.olay('bolum'); this.olay('bolum:' + oyun); if (madalya === 'altin') this.olay('altin'); if (toplanan > 0) this.olay('toplanan', Math.min(toplanan, 200));
    if (!this.d.gunluk.oyunlar.includes(oyun)) { this.d.gunluk.oyunlar.push(oyun); this.olay('farkliOyun'); }
    return { isik, yeniRekor: yeni && !!eski, ilk: !eski };
  }
  oyunBitti(oyun, { son = '' } = {}) {
    if (!KATLAR.includes(oyun)) return { isik: 0 };
    const once = this.katSayisi(); const ilk = !this.d.biten[oyun]; const b = (this.d.biten[oyun] ||= { sayi: 0, sonlar: [] });
    b.sayi++; son = String(son).slice(0, 60); const yeniSon = !!son && !b.sonlar.includes(son); if (yeniSon) b.sonlar.push(son);
    const isik = ilk ? 200 : yeniSon ? 100 : 50; this.isikEkle(isik, ilk ? 'Fenerde yeni bir pencere yandı' : 'Hikâye bitti');
    if (ilk) this._ol({ tur: 'kat', oyun, kat: this.katSayisi() });
    if (once < 5 && this.katSayisi() === 5) this._ol({ tur: 'tamFener' });
    this.olay('oyunSonu'); return { isik, ilk, yeniSon };
  }
  katSayisi() { return KATLAR.filter((o) => this.d.biten[o]).length; }
  get sonMesajHazir() { return this.katSayisi() === 5; }
  sonMesajOkundu() { this.d.sonMesaj = true; this.sakla(); }

  // ---- günlük ----
  bugun() { return gunAnahtari(this.simdi()); }
  yeniGun(sessiz) {
    const g = this.d.gunluk, b = this.bugun(); if (g.gun === b && g.gorev.length === 3) return false;
    if (g.gun && gunFarki(g.gun, b) < 0 && g.gorev.length === 3) return false; // saat geri alınmış: yeni görev yok
    g.gun = b; g.oyunlar = []; g.gorev = gununGorevleri(b).map((id) => ({ id, n: 0, bitti: false }));
    if (!sessiz) this.sakla(); return true;
  }
  gorevler() { this.yeniGun(); return this.d.gunluk.gorev.map((g) => ({ ...GOREVLER.find((t) => t.id === g.id), n: g.n, bitti: g.bitti })); }
  hediyeDurumu() {
    const g = this.d.gunluk, f = g.hediyeGun ? gunFarki(g.hediyeGun, this.bugun()) : 99;
    const seri = f === 1 ? g.seri + 1 : f <= 0 ? g.seri : 1;
    return { var: f > 0, seri, miktar: hediyeMiktari(seri), kirildi: f > 1 && f < 99 && g.seri > 1, enUzun: g.enUzun };
  }
  hediyeAl() {
    const h = this.hediyeDurumu(); if (!h.var) return 0; const g = this.d.gunluk;
    g.hediyeGun = this.bugun(); g.seri = h.seri; g.enUzun = Math.max(g.enUzun, h.seri); this.isikEkle(h.miktar, 'Günlük hediye'); return h.miktar;
  }
  // ---- dükkân ----
  kilit(u) {
    const k = u.kosul; if (!k) return null;
    if (k.biten === 'hepsi') return this.katSayisi() === 5 ? null : 'Beş hikâye de bitince açılır';
    if (k.biten) return this.d.biten[k.biten] ? null : `${this.oyunlar.find((o) => o.id === k.biten)?.ad || 'İlgili oyun'} bitince açılır`;
    if (k.basarim) return Object.keys(this.d.basarim).length >= k.basarim ? null : `${k.basarim} başarımla açılır`;
    return null;
  }
  sahipMi(id) { return this.d.sahip.includes(id); }
  satinAl(id) {
    const u = URUN.get(id); if (!u) return { tamam: false, neden: 'yok' };
    if (this.sahipMi(id)) return { tamam: false, neden: 'sahip' };
    if (this.kilit(u)) return { tamam: false, neden: 'kilit' };
    if (this.d.isik < u.fiyat) return { tamam: false, neden: 'isik', eksik: u.fiyat - this.d.isik };
    this.d.isik -= u.fiyat; this.d.sahip.push(id); this.tak(id); this.olay('alisveris'); this._ol({ tur: 'alindi', urun: u }); return { tamam: true };
  }
  tak(id) { const u = URUN.get(id); if (!u || !this.sahipMi(id)) return false; if (u.tur !== COKLU) this.d.takili[u.tur] = id; this.sakla(); this._ol({ tur: 'takildi', urun: u }); return true; }
  kozmetik() { return kozmetikPaketi(this.d.takili, this.d.sahip); }

  // ---- oyun kayıtları (host'un ilerlemesi iki tarafta da saklanır) ----
  kayitOku(oyun) { try { const v = JSON.parse(this._al(KAYIT + oyun) || 'null'); return v && typeof v === 'object' ? v : null; } catch { return null; } }
  kayitYaz(oyun, veri) {
    if (!KATLAR.includes(oyun) || !veri || typeof veri !== 'object') return false;
    let s; try { s = JSON.stringify(veri); } catch { return false; } if (s.length > 1.5e6) return false; return this._yaz(KAYIT + oyun, s);
  }
  kayitSil(oyun) { try { this.depo?.removeItem(KAYIT + oyun); } catch { /* depo kapalı */ } }

  // ---- taşınabilir kod ----
  async kodVer() {
    const kayit = {}; for (const o of KATLAR) { const k = this.kayitOku(o); if (k) kayit[o] = k; }
    const v = b64(await sikistir(new TextEncoder().encode(JSON.stringify({ p: this.d, kayit })))); return `SF1.${ozetle(v)}.${v}`;
  }
  async kodOku(kod) { // -> { tamam, neden?, ozet? , uygula() }
    const [on, oz, v] = String(kod).replace(/\s+/g, '').split('.');
    if (on !== 'SF1' || !v) return { tamam: false, neden: 'bicim' };
    if (ozetle(v) !== oz) return { tamam: false, neden: 'eksik' };
    let h; try { h = JSON.parse(new TextDecoder().decode(await sikistir(b64ac(v), true))); } catch { return { tamam: false, neden: 'bozuk' }; }
    if (!h || typeof h.p !== 'object' || !h.p) return { tamam: false, neden: 'bozuk' };
    if (h.p.surum > KAYIT_SURUM) return { tamam: false, neden: 'surum' };
    const d = duzelt(h.p);
    return { tamam: true, ozet: { ad: d.ad, isik: d.isik, basarim: Object.keys(d.basarim).length, kat: Object.keys(d.biten).length },
      uygula: () => { this.d = d; for (const o of KATLAR) { const k = nesne(h.kayit)[o]; if (k && typeof k === 'object') this.kayitYaz(o, k); else this.kayitSil(o); } this.yeniGun(); this.sakla(); this._ol({ tur: 'yuklendi' }); } };
  }
}
