// Uygulama akışı: giriş -> lobi -> tur -> sonuç -> bitiş. Durum tek yönlü akar: kural motoru (kuranda) -> durumGeldi() -> ekran.
import '@fontsource/overpass/latin-600.css'; import '@fontsource/overpass/latin-ext-600.css'; import '@fontsource/overpass/latin-900.css'; import '@fontsource/overpass/latin-ext-900.css';
import './stil.css';
import { h, ik, sayi, kmYaz, kopyala } from './dom.js';
import { Oyun, MODLAR, HARITALAR, HAREKET, hareketAdi, SURELER, TURLAR, ILKLER, CANLAR, ARTISLAR, EN_COK } from './oyun.js';
import { Kuran, Misafir, kodUret, kodDuzelt } from './ag.js';
import { Pano } from './pano.js';
import { Harita } from './harita.js';
import { ulkeAdi, ulkeBul } from './ulke.js';
import { KONUM, haritaListesi, kareler, kaynak, yerAdi, ilkBakis, yonu, sec, gununTuru, ozet } from './konum.js';
import { Profil, AVATARLAR, avSeviye, RENKLER, ROZETLER, unvan, seviyeIcin, bugun } from './profil.js';
import { cal, sesAc, sesGuc } from './ses.js';

const WEB = 'https://alifurkan46.github.io/son-fener/neredeyiz/';
const IFADELER = ['👍', '😂', '😱', '🤔', '😭', '🔥'];
const KAYIT = 'nrd-oda', $ = (s) => document.querySelector(s);
const hash = new URLSearchParams(location.hash.slice(1)); const YOL = hash.get('yol') === 'yerel' ? 'yerel' : 'internet';
const jeton = (() => { let j; try { j = sessionStorage.getItem('nrd-jeton'); } catch { /* */ } if (!j) { j = kodUret() + kodUret() + kodUret(); try { sessionStorage.setItem('nrd-jeton', j); } catch { /* */ } } return j; })();
const cihaz = (() => { try { let c = localStorage.getItem('nrd-cihaz'); if (!c) localStorage.setItem('nrd-cihaz', (c = kodUret() + kodUret() + kodUret())); return c; } catch { return ''; } })();
const A = (window.__nrd = { profil: new Profil(), rol: null, kod: '', ben: null, s: null, oyun: null, ag: null, bitis: null, pim: null });
const P = A.profil; let pano, harita, sonucHarita, ekran, anahtar = '';

// ---------- ortak arayüz ----------
const kok = $('#arayuz'), bildiriler = h('div.bildiriler', { role: 'status', 'aria-live': 'polite' });
function bildir(m, { ik: i, tur = '', sn = 3.5 } = {}) { const e = h('div.bildiri' + (tur ? '.' + tur : ''), i ? h('span.bi', i) : null, h('span', m)); bildiriler.append(e); while (bildiriler.children.length > 4) bildiriler.firstChild.remove(); setTimeout(() => { e.classList.add('git'); setTimeout(() => e.remove(), 300); }, sn * 1000); }
const dugme = (yazi, is, { sinif = '', ikon, baslik, ...o } = {}) => h('button.dugme' + (sinif ? '.' + sinif.split(' ').join('.') : ''), { type: 'button', title: baslik, 'aria-label': yazi ? undefined : baslik, ...o, onclick: (e) => { cal('tik'); is(e); } }, ikon ? ik(ikon) : null, yazi ? h('span', yazi) : null);
let pencereler = [];
function pencere(ic, { kapat, sinif = '' } = {}) {
  const once = document.activeElement; const p = { kapa() { if (!pencereler.includes(p)) return; pencereler = pencereler.filter((x) => x !== p); e.remove(); kapat?.(); once?.focus?.({ preventScroll: true }); } };
  const e = h('div.perde', { onclick: (o) => o.target === e && p.kapa() }, h('div.pencere.levha' + (sinif ? '.' + sinif : ''), { role: 'dialog', 'aria-modal': 'true', tabindex: '-1' }, dugme('', () => p.kapa(), { sinif: 'yalin kapat', ikon: 'carpi', baslik: 'Kapat' }), ic)); document.body.append(e); pencereler.push(p); e.firstChild.focus({ preventScroll: true }); return p;
}
const sor = (baslik, metin, evet, is, hayir = 'Vazgeç') => { const p = pencere([h('h2', baslik), h('p', metin), h('div.sira', dugme(evet, () => { p.kapa(); is(); }, { sinif: 'ana' }), dugme(hayir, () => p.kapa(), { sinif: 'yalin' }))], { sinif: 'dar' }); return p; };
function ekranKoy(e, ad) { if (document.body.dataset.ekran !== ad) pencereler.slice().forEach((p) => p.kapa()); ekran = e; kok.replaceChildren(e, bildiriler); document.body.dataset.ekran = ad; if (sohbetOdak) { sohbetOdak = false; if (sohbetEl?.isConnected) sohbetEl.querySelector('input').focus({ preventScroll: true }); } }
const avatar = (k, s = '') => h('span.avatar' + (s ? '.' + s : ''), { style: { '--r': RENKLER[k.renk] || RENKLER[0] }, 'aria-hidden': 'true' }, AVATARLAR[k.av] || AVATARLAR[0]);
const mesgul = (m) => h('div.bekleme', { role: 'status' }, h('i.cark'), h('span', m));
const profilim = () => ({ ad: P.d.ad, av: P.d.av, renk: P.d.renk, c: cihaz });

// ---------- ana ekran arkasında dönen manzara ----------
let vitrinNo = 0;
async function vitrin() { const no = ++vitrinNo; pano.oto = 2.2; pano.kilit = pano.yakinKilit = true; const l = haritaListesi('dunya').filter((k) => k.h.g); for (let i = 0; i < 4; i++) { const k = l[Math.floor(Math.random() * l.length)], f = kareler(k)[k.h.b || 0]; try { await pano.goster(f, { bakis: ilkBakis(k) }); return; } catch { if (no !== vitrinNo) return; } } }
const vitrinDur = () => { vitrinNo++; pano.oto = 0; };

// ---------- giriş ----------
function anaEkran() {
  A.rol = null; anahtar = ''; A.s = null; if (!pano.oto) vitrin(); const d = P.d, sv = P.seviye, bg = bugun(), oynandi = d.gun.puan[bg] !== undefined;
  const ad = h('input.kutu', { id: 'ad', maxlength: 16, placeholder: 'Adın', autocomplete: 'off', spellcheck: 'false', value: d.ad, oninput: () => { d.ad = ad.value.trim().slice(0, 16); P.yaz(); } });
  const adVar = () => { if (d.ad) return true; ad.focus(); ad.classList.remove('salla'); void ad.offsetWidth; ad.classList.add('salla'); bildir('Önce adını yaz, arkadaşların seni bu adla görecek.'); cal('hata'); return false; };
  const kod = h('input.kutu.kod-kutu', { maxlength: 600, placeholder: 'KOD', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Parti kodu', oninput: () => { const m = /oda=([A-Za-z0-9]{5})/.exec(kod.value) || /Kod:\s*([A-Z0-9]{5})/i.exec(kod.value); kod.value = m ? m[1].toUpperCase() : kodDuzelt(kod.value); } });
  const katilF = h('form.levha.mavi.katil', { onsubmit: (e) => { e.preventDefault(); if (kod.value.length < 5) { kod.focus(); bildir('Kod beş harfli. Arkadaşının yolladığı koda bak.'); return; } if (adVar()) katil(kod.value); } }, h('h2', 'Partiye katıl'), h('p', 'Arkadaşının yolladığı kodu yaz.'), h('div.sira', kod, h('button.dugme.beyaz', { type: 'submit' }, h('span', 'Katıl'), ik('sag'))));
  const av = h('button.avatar-sec', { type: 'button', title: 'Avatarını değiştir', 'aria-label': 'Avatarını değiştir', onclick: () => { cal('tik'); avatarSec(() => anaEkran()); } }, avatar(d, 'buyuk'));
  const x0 = seviyeIcin(sv), x1 = seviyeIcin(sv + 1);
  ekranKoy(h('main.giris', h('div.giris-ic',
    h('header.levha.tabela', h('div.tabela-yazi', h('h1', 'Neredeyiz?'), h('p', 'Dünyanın bir yerine bırakıldın. Etrafına bak, haritada bul.'))),
    h('div.kimlik', av, h('div.kimlik-yazi', h('label', { for: 'ad' }, `${unvan(sv)}, ${sv}. seviye`), ad, h('div.xp', { title: `${sayi(d.xp - x0)} / ${sayi(x1 - x0)} deneyim` }, h('i', { style: { width: ((d.xp - x0) / (x1 - x0)) * 100 + '%' } })))),
    h('div.kapilar',
      h('button.levha.buyuk-kapi', { type: 'button', onclick: () => adVar() && kur() }, h('h2', 'Parti kur'), h('p', 'Kodu al, arkadaşlarına yolla. 8 kişiye kadar, kuralları sen seç.'), h('span.kapi-ok', ik('sag'))), katilF),
    h('div.yan-kapilar', h('button.levha.sari.kucuk-kapi', { type: 'button', onclick: () => gunluk() }, ik('takvim'), h('span', h('b', 'Günün turu'), h('small', oynandi ? `Bugün ${sayi(d.gun.puan[bg])} puan, seri ${d.gun.seri} gün` : 'Herkese aynı beş yer, günde bir kez'))), h('button.levha.kahve.kucuk-kapi', { type: 'button', onclick: () => tekBasina() }, ik('kisi'), h('span', h('b', 'Tek başına'), h('small', 'Alıştırma yap, rekorunu geliştir')))),
    h('nav.alt-bag', dugme('Nasıl oynanır?', nasil, { sinif: 'yalin', ikon: 'soru' }), dugme('Rozetler', rozetler, { sinif: 'yalin', ikon: 'kupa' }), sesDugme(), dugme('Kaynaklar', kaynaklar, { sinif: 'yalin' })))), 'giris');
  if (!d.ad && matchMedia('(pointer:fine)').matches) ad.focus({ preventScroll: true });
}
function sesDugme() { const b = dugme('', () => { P.d.ses = P.d.ses ? 0 : 0.7; P.yaz(); sesGuc(P.d.ses); ciz(); cal('tik'); }, { sinif: 'yalin', baslik: 'Sesi aç ya da kapat' }); const ciz = () => b.replaceChildren(ik(P.d.ses ? 'ses' : 'sessiz')); ciz(); return b; }
function avatarSec(bitti) {
  const sv = P.seviye, d = P.d; const ciz = () => { ic.replaceChildren(h('h2', 'Avatarın'), h('div.avatarlar', AVATARLAR.map((a, i) => { const g = avSeviye(i), k = g > sv; return h('button.avatar-kutu' + (d.av === i ? '.secili' : ''), { type: 'button', disabled: k, title: k ? `${g}. seviyede açılır` : undefined, 'aria-label': `Avatar ${i + 1}${k ? `, ${g}. seviyede açılır` : ''}`, 'aria-pressed': String(d.av === i), onclick: () => { d.av = i; P.yaz(); cal('tik'); ciz(); } }, a, k ? h('small', g + '. sv') : null); })), h('h3', 'Rengin'), h('div.renkler', RENKLER.map((r, i) => h('button.renk' + (d.renk === i ? '.secili' : ''), { type: 'button', style: { '--r': r }, 'aria-label': 'Renk ' + (i + 1), 'aria-pressed': String(d.renk === i), onclick: () => { d.renk = i; P.yaz(); cal('tik'); ciz(); } })))); }; const ic = h('div'); ciz(); pencere(ic, { kapat: bitti });
}
function rozetler() { const d = P.d; pencere([h('h2', `Rozetler: ${Object.keys(d.rozet).length} / ${ROZETLER.length}`), h('p.soluk', `${d.oyun} oyun, ${d.zafer} zafer, ${Object.keys(d.ulkeler).length} ülke bildin.`), h('div.rozetler', ROZETLER.map((r) => h('div.rozet' + (d.rozet[r.id] ? '.var' : ''), h('span', r.ik), h('div', h('b', r.ad), h('small', r.ac)))))], { sinif: 'genis' }); }
function nasil() {
  const s = (b, m) => h('li', h('b', b), ' ', m); pencere([h('h2', 'Nasıl oynanır?'), h('ol.nasil', s('Etrafına bak.', 'Görüntüyü sürükle, tekerlekle yakınlaş. Yoldaki oklara basarak yürü.'), s('İpucu topla.', 'Tabela dili, plaka, trafik yönü, bitki örtüsü, bina tarzı.'), s('Haritaya dokun.', 'İşaretini koy, “Tahmin et”e bas. Ne kadar yakınsan o kadar puan: en çok 5000.')), h('h3', 'Modlar'), h('dl.modlar', Object.values(MODLAR).flatMap((m) => [h('dt', m.ad), h('dd', m.ozet)])), h('h3', 'Tuşlar'), h('p', 'W S yürü, A D dön, M haritayı büyüt, Boşluk tahmin et, R başa dön, Enter yaz, 1-6 ifade yolla.')], { sinif: 'genis' });
}
const kaynaklar = () => { const b = (u, m) => h('a', { href: u, target: '_blank', rel: 'noopener' }, m); pencere([h('h2', 'Kaynaklar'), h('p', 'Sokak görüntüleri gönüllülerin çektiği açık arşivlerden gelir: ', b('https://panoramax.fr', 'Panoramax'), ' ve ', b('https://commons.wikimedia.org', 'Wikimedia Commons'), '. Her turun sonunda çekenin adı ve lisansı yazar.'), h('p', 'Harita: ', b('https://openfreemap.org', 'OpenFreeMap'), ', © ', b('https://www.openstreetmap.org/copyright', 'OpenStreetMap'), ' katkıcıları. Sınırlar: Natural Earth.'), h('p', 'Bu oyun bağımsızdır; GeoGuessr ya da Google ile bağı yoktur.')], { sinif: 'dar' }); };

// ---------- oda kurma, katılma ----------
const sakla = () => { try { if (A.rol === 'kuran') sessionStorage.setItem(KAYIT, JSON.stringify({ rol: 'kuran', kod: A.kod, yol: YOL, an: Date.now(), oyun: A.oyun.sakla(), kimlik: A.ag?.kimlik || {}, cihaz: A.ag?.cihaz || {}, atilan: [...(A.ag?.atilan || [])] })); else if (A.rol === 'misafir') sessionStorage.setItem(KAYIT, JSON.stringify({ rol: 'misafir', kod: A.kod, yol: YOL, an: Date.now() })); } catch { /* */ } };
const unut = () => { try { sessionStorage.removeItem(KAYIT); } catch { /* */ } };
const davetLinki = () => (/^https?:$/.test(location.protocol) && !/^(localhost|127\.|\[)/.test(location.hostname) ? location.origin + location.pathname : WEB) + '#oda=' + A.kod;
const davetMetni = () => `${P.d.ad} seni Neredeyiz? partisine çağırıyor!\nLinke dokun, adını yaz, gel (telefondan da olur):\n${davetLinki()}\nKod: ${A.kod}`;
function motorKur() {
  let bekle = false; A.oyun = new Oyun({ simdi: () => Date.now(), konumSec: (a, k) => ozet(sec(a.harita, k, { gorulen: P.d.gorulen })), ulkeBul, olay: (ad, v) => olayYay(ad, v), yay: () => { if (bekle) return; bekle = true; queueMicrotask(() => { bekle = false; yayinla(); }); } });
}
const gunSakla = () => { const o = A.oyun; if (o && A.rol === 'tek' && A.gun && o.d.asama !== 'final' && o.d.asama !== 'lobi') { P.d.gun.yari = { g: A.gun, o: o.sakla() }; P.yaz(); } }; // çıkılan andaki süre ve işaretle
function yayinla() { const o = A.oyun; if (!o) return; gunSakla(); if (A.ag) for (const id of A.ag.hat.keys()) A.ag.birine(id, { k: 'd', s: o.gorunur(id) }); if (A.rol === 'kuran') sakla(); durumGeldi(JSON.parse(JSON.stringify(o.gorunur(A.ben)))); }
function olayYay(ad, v) { A.ag?.herkese?.({ k: 'o', ad, v }); olayGeldi(ad, v); }
let tikSaat = null; const tikle = () => { clearInterval(tikSaat); tikSaat = setInterval(() => A.oyun?.tik(), 250); };
function kur(eski = null) {
  A.rol = 'kuran'; A.gun = null; A.ben = 'k0'; A.kod = eski?.kod || kodUret(); motorKur(); if (eski) try { A.oyun.yukle(eski.oyun); } catch { eski = null; } let son = new Map(), denenen = 0;
  const ac = () => { A.ag = new Kuran(A.kod, YOL, {
    tik: () => A.oyun?.tik(), hazir: () => { A.agHazir = true; A.agHata = null; lobiYaz(); },
    hata: ({ tur }) => { if (tur === 'unavailable-id' && !eski && denenen++ < 5) { A.ag.kapat(); A.kod = kodUret(); ac(); yayinla(); return; } A.agHazir = false; A.agHata = tur === 'browser-incompatible' ? 'Bu tarayıcı desteklenmiyor. Güncel Chrome ya da Edge ile aç.' : 'Buluşma sunucusuna ulaşılamadı. İnternetini kontrol et, sonra yeniden parti kur.'; lobiYaz(); },
    geldi: (id, p) => { const var_ = A.oyun.kisi(id), k = A.oyun.katil(id, p); if (k && !var_?.bagli) olayYay('geldi', { ad: k.ad, id }); return k; },
    gitti: (id, t) => { if (!A.oyun) return; const k = A.oyun.kisi(id); if (k) olayYay('gitti', { ad: k.ad, id, t: !!t }); A.oyun.ayril(id, t); },
    var: (id) => !!A.oyun?.kisi(id),
    taze: (id) => A.ag.birine(id, { k: 'd', s: A.oyun.gorunur(id) }),
    istek: (id, ad, v) => { if (ad === 'ifade' || ad === 'sohbet') { const an = Date.now(); if (an - (son.get(id) || 0) < 300) return; son.set(id, an); konus(id, ad, v); } else A.oyun.istek(id, ad, v); },
  }); if (eski) { A.ag.geri = true; A.ag.kimlik = eski.kimlik || {}; A.ag.cihaz = eski.cihaz || {}; A.ag.atilan = new Set(eski.atilan || []); } };
  A.agHazir = false; A.agHata = null; ac(); tikle(); A.oyun.katil('k0', profilim()); vitrinDur(); try { history.replaceState(null, '', location.pathname + location.search + (YOL === 'yerel' ? '#yol=yerel' : '')); } catch { /* */ }
}
const konus = (id, ad, v) => { if (!A.oyun?.kisi(id)) return; if (ad === 'ifade') { if (IFADELER[v]) olayYay('ifade', { id, n: v }); } else { const m = String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 120); if (m) olayYay('sohbet', { id, m }); } };
const HATALAR = { yok: ['Bu kodla açık bir parti yok', 'Kuran kişi oyunu kapatmış olabilir ya da kod yanlış yazılmıştır. Ondan yeni davet iste.'], dolu: ['Parti dolu', `Bir partiye en çok ${EN_COK} kişi girebilir.`], surum: ['Sayfalarınız farklı sürümde', 'İkiniz de sayfayı Ctrl+F5 ile yenileyip yeniden deneyin.'], atildi: ['Partiden çıkarıldın', 'Kuran kişi seni partiden çıkardı.'], baska: ['Parti başka sekmede açık', 'Aynı parti bu tarayıcıda başka bir sekmede açıldı. Oradan devam et.'], kapandi: ['Parti kapandı', 'Kuran kişi partiyi bitirdi.'], geridonmedi: ['Bağlantı geri gelmedi', 'Partiyi kuran kişiye ulaşılamıyor.'], ulasilamadi: ['İki cihaz birbirine ulaşamadı', 'Okul, iş yeri ve bazı mobil ağlar engelleyebilir. Biriniz telefonundan internet paylaşıp yeniden denesin.'], ag: ['İnternete ulaşılamadı', 'Bağlantını kontrol edip yeniden dene.'], tarayici: ['Bu tarayıcı desteklenmiyor', 'Güncel Chrome, Edge, Firefox ya da Safari ile aç.'] };
function katil(kod) {
  A.rol = 'misafir'; A.gun = null; A.kopmus = false; A.kod = kod; A.s = null; anahtar = ''; const yazi = h('p', { role: 'status' }, 'Parti aranıyor…');
  ekranKoy(h('main.orta', h('div.levha.mavi.bekle-kutu', h('h2', kod), h('i.cark'), yazi, dugme('Vazgeç', ayril, { sinif: 'yalin' }))), 'bekle');
  A.ag = new Misafir(kod, YOL, profilim, jeton, {
    buyur: (id) => { A.ben = id; sakla(); vitrinDur(); try { history.replaceState(null, '', location.pathname + location.search + (YOL === 'yerel' ? '#yol=yerel&' : '#') + 'oda=' + kod); } catch { /* */ } },
    durum: (d, n) => { if (d === 'araniyor') yazi.textContent = n === 'yok' ? 'Parti henüz görünmüyor, aramaya devam ediyoruz. Kuran kişinin oyunu açık olmalı…' : 'Bağlanıyor, biraz uzun sürebilir…'; else if (d === 'koptu') { A.kopmus = true; kopuk(true); } else kopuk(false); },
    mesaj: (m) => { if (m.k === 'd' && m.s && typeof m.s === 'object') durumGeldi(m.s); else if (m.k === 'o') olayGeldi(String(m.ad), m.v || {}); },
    hata: ({ tur }) => { const [b, m] = HATALAR[tur] || HATALAR.ag; const k = A.kod; temizle(); cal('hata'); const yine = !['atildi', 'kapandi', 'surum', 'baska'].includes(tur); ekranKoy(h('main.orta', h('div.levha.kirmizi.bekle-kutu', { role: 'alert' }, h('h2', b), h('p', m), h('div.sira', yine ? dugme('Yeniden dene', () => katil(k), { sinif: 'beyaz' }) : null, dugme('Ana ekran', ayrildi, { sinif: 'yalin' })))), 'bekle'); if (!pano.oto) vitrin(); },
  });
}
let kopukZ = null;
function kopuk(v) { clearTimeout(kopukZ); $('.kopuk')?.remove(); if (!v) return; const m = mesgul('Bağlantı koptu, geri dönülüyor…'); document.body.append(h('div.kopuk', { role: 'alert' }, h('div.kopuk-ic', m, dugme('Partiden çık', ayril, { sinif: 'yalin' })))); kopukZ = setTimeout(() => { m.lastChild.textContent = 'Kuran kişi oyunu kapatmış olabilir, dönmesini bekliyoruz…'; }, 8000); }
function temizle() { gunSakla(); A.ag?.kapat?.(); clearInterval(tikSaat); A.ag = A.oyun = A.s = null; A.rol = null; anahtar = ''; unut(); kopuk(false); miniKapat(); }
function ayrildi() { try { history.replaceState(null, '', location.pathname + location.search + (YOL === 'yerel' ? '#yol=yerel' : '')); } catch { /* */ } anaEkran(); }
function ayril() { temizle(); ayrildi(); }
const ayrilSor = () => (A.rol === 'kuran' && A.s?.kisiler.length > 1 ? sor('Partiyi bitir?', 'Partiyi sen kurdun; çıkarsan herkes için kapanır.', 'Bitir ve çık', ayril) : A.rol === 'tek' && A.gun && A.s && A.s.asama !== 'final' ? sor('Ara ver?', A.gun === bugun() ? 'Günün turu kaydedildi. Bugün geri dönersen kaldığın yerden sürer.' : 'Gün değişti. Şimdi çıkarsan dünkü tur silinir, bitirirsen dünün puanı sayılır.', 'Çık', ayril) : A.s && A.s.asama !== 'lobi' && A.s.asama !== 'final' ? sor('Oyundan çık?', 'Bu oyundaki puanın silinir.', 'Çık', ayril) : ayril());
const iste = (ad, v) => { if (A.rol === 'misafir') A.ag?.istek(ad, v); else if (ad === 'ifade' || ad === 'sohbet') konus(A.ben, ad, v); else A.oyun?.istek(A.ben, ad, v); };

// ---------- tek kişilik ----------
function tekKur(ayar, turlar) { A.rol = 'tek'; A.ben = 'k0'; A.kod = ''; A.ag = null; motorKur(); tikle(); vitrinDur(); A.oyun.katil('k0', { ...profilim(), ad: P.d.ad || 'Yolcu' }); A.oyun.ayarla(ayar); A.oyun.baslat(turlar); }
function gunluk() { const g = bugun(); if (P.d.gun.puan[g] !== undefined) { bildir(`Bugünün turunu oynadın: ${sayi(P.d.gun.puan[g])} puan. Yarın yenisi gelecek.`, { ik: '📅' }); return; } A.gun = g; const y = P.d.gun.yari; if (y?.g === g) try { A.rol = 'tek'; A.ben = 'k0'; A.kod = ''; A.ag = null; motorKur(); A.oyun.yukle(y.o); vitrinDur(); tikle(); A.oyun.katil('k0', { ...profilim(), ad: P.d.ad || 'Yolcu' }); bildir('Günün turu kaldığın yerden sürüyor.', { ik: '📅' }); return; } catch (e) { console.warn('yarım tur açılamadı', e); P.d.gun.yari = null; } tekKur({ mod: 'klasik', harita: 'dunya', yuru: true, don: true, yakin: true, sure: 120, tur: 5, ilk: 0 }, gununTuru(g).map(ozet)); }
function tekBasina() {
  const a = { mod: 'klasik', harita: 'dunya', yuru: true, don: true, yakin: true, sure: 0, tur: 5, ilk: 0 }; const ic = h('div'); const ciz = () => ic.replaceChildren(h('h2', 'Tek başına'), secenekler(a, true, (y) => { Object.assign(a, y); if (a.mod === 'ulke' && a.harita === 'turkiye') a.harita = 'dunya'; ciz(); }, ['klasik', 'ulke']), dugme('Başla', () => { p.kapa(); A.gun = null; tekKur(a); }, { sinif: 'ana genis', ikon: 'sag' })); ciz(); const p = pencere(ic, { sinif: 'genis' });
}

// ---------- lobi ----------
const sureAd = (s) => (s === 0 ? 'Süresiz' : s < 60 || s === 90 ? s + ' sn' : s / 60 + ' dk');
function secenekler(a, yetki, degis, modlar = Object.keys(MODLAR)) {
  const sat = (b, alan, l, ad, kapali = () => false) => h('fieldset.secenek', h('legend', b), h('div.secmeli', l.map((v) => h('button', { type: 'button', 'aria-pressed': String(a[alan] === v), disabled: !yetki || kapali(v), 'data-k': alan + v, onclick: () => { cal('tik'); degis({ [alan]: v }); } }, ad(v)))));
  const m = a.mod; return h('div.secenekler', h('fieldset.secenek', h('legend', 'Mod'), h('div.mod-kartlar', modlar.map((v) => h('button.mod-kart', { type: 'button', 'aria-pressed': String(m === v), disabled: !yetki, 'data-k': 'mod' + v, onclick: () => { cal('tik'); degis({ mod: v }); } }, h('b', MODLAR[v].ad), h('small', MODLAR[v].ozet))))),
    sat('Harita', 'harita', Object.keys(HARITALAR), (v) => HARITALAR[v].ad, (v) => m === 'ulke' && v === 'turkiye'), h('fieldset.secenek', h('legend', 'Hareket'), h('div.mod-kartlar.uclu', Object.values(HAREKET).map((x) => h('button.mod-kart', { type: 'button', 'aria-pressed': String(hareketAdi(a) === x.ad), disabled: !yetki, 'data-k': 'h' + x.ad, onclick: () => { cal('tik'); degis({ yuru: x.v[0], don: x.v[1], yakin: x.v[2] }); } }, h('b', x.ad), h('small', x.ac)))),
      h('div.anahtarlar', [['yuru', 'Yürümek'], ['don', 'Etrafa dönmek'], ['yakin', 'Yakınlaşmak']].map(([k, m2]) => h('button.anahtar', { type: 'button', role: 'switch', 'aria-checked': String(a[k]), disabled: !yetki, 'data-k': 'a' + k, onclick: () => { cal('tik'); degis({ [k]: !a[k] }); } }, h('i'), h('span', m2))))), sat('Tur süresi', 'sure', SURELER, sureAd), m === 'klasik' || m === 'birlikte' ? sat('Tur sayısı', 'tur', TURLAR, (v) => v) : null, modlar.length > 2 && m !== 'birlikte' ? sat('İlk tahminden sonra kalan süre', 'ilk', ILKLER, (v) => (v ? v + ' sn' : 'Kısalmasın')) : null,
    m === 'duello' || m === 'takim' ? [sat('Başlangıç canı', 'can', CANLAR, sayi), sat('Hasar çarpanı (4. turdan sonra)', 'artis', ARTISLAR, (v) => (v ? `Her tur +${v.toLocaleString('tr-TR')}` : 'Artmasın'))] : null);
}
function lobiYaz() { if (A.s?.asama === 'lobi') lobi(A.s); }
function lobi(s) {
  const kuran = A.rol === 'kuran', a = s.ayar, odak = document.activeElement?.dataset?.k, eskiL = document.body.dataset.ekran === 'lobi' ? ekran : null, kay = eskiL?.querySelector('.lobi-ayar')?.scrollTop, kaySol = eskiL?.querySelector('.lobi-sol')?.scrollTop, kaySar = eskiL?.scrollTop, takimli = a.mod === 'takim'; if (!pano.oto) vitrin();
  const kisi = (k) => h('li.kisi' + (k.id === A.ben ? '.ben' : '') + (k.bagli ? '' : '.kopmus'), avatar(k), h('span.kisi-ad', k.ad, k.id === 'k0' ? h('small', 'kurucu') : null, k.zafer ? h('small', `${k.zafer} zafer`) : null, k.bagli ? null : h('small', 'bağlantısı koptu')), kuran && k.id !== A.ben ? dugme('', () => sor(`${k.ad} çıkarılsın mı?`, 'Bu tarayıcıdan partiye yeniden giremez.', 'Çıkar', () => A.ag.at(k.id)), { sinif: 'yalin ufak', ikon: 'carpi', baslik: k.ad + ' adlı oyuncuyu çıkar' }) : null);
  const bos = (n) => Array.from({ length: Math.max(0, n) }, () => h('li.kisi.bos', h('span.avatar.bosluk', '+'), h('span.kisi-ad', 'Boş yer')));
  const l = s.kisiler; const liste = takimli ? h('div.takimlar', [0, 1].map((t) => h('div.takim.t' + t, h('h3', ['Turuncu takım', 'Mavi takım'][t]), h('ul.kisiler', l.filter((k) => k.takim === t).map(kisi)), l.find((k) => k.id === A.ben)?.takim !== t ? dugme('Bu takıma geç', () => iste('takim', t), { sinif: 'yalin ufak' }) : null)), kuran ? dugme('Karıştır', () => A.oyun.takimKaristir(), { sinif: 'yalin ufak', ikon: 'karis' }) : null) : h('ul.kisiler', l.map(kisi), bos(Math.min(2, EN_COK - l.length)));
  const engel = kuran ? A.oyun.engel() : null; const kop = async (m, y) => bildir((await kopyala(m)) ? y : 'Kopyalanamadı, elle seçip kopyala.', { ik: '📋' });
  const e = h('main.lobi', h('section.levha.lobi-sol', h('div.lobi-ust', h('div', h('small', 'Parti kodu'), h('div.kod-buyuk', A.kod)), dugme('Çık', ayrilSor, { sinif: 'yalin', ikon: 'cikis' })),
    A.agHata && kuran ? h('div.uyari', { role: 'alert' }, A.agHata) : kuran && !A.agHazir ? mesgul('Oda hazırlanıyor…') : null,
    h('div.sira.davet', h('a.dugme.beyaz', { href: 'https://wa.me/?text=' + encodeURIComponent(davetMetni()), target: '_blank', rel: 'noopener' }, ik('sohbet'), h('span', 'WhatsApp’tan çağır')), dugme('Daveti kopyala', () => kop(davetMetni(), 'Davet kopyalandı, arkadaşına yapıştır.'), { ikon: 'kopya' })),
    h('h2', `Kimler var? ${l.filter((k) => k.bagli).length}/${EN_COK}`), liste, h('div.lobi-alt', kuran ? [dugme('Başlat', () => { const g = A.oyun.engel(); if (g) { bildir(g); cal('hata'); return; } A.oyun.baslat(); }, { sinif: 'ana genis', ikon: 'sag', 'data-k': 'basla', 'aria-disabled': engel ? 'true' : undefined }), engel ? h('p.soluk', engel) : null] : mesgul('Kurucunun başlatması bekleniyor'))),
    h('section.levha.kahve.lobi-ayar', kuran ? null : h('p.soluk', 'Kuralları partiyi kuran seçer.'), secenekler(a, kuran, (y) => A.oyun.ayarla(y))));
  ekranKoy(h('div.lobi-sar', e, sohbetKutu()), 'lobi'); if (odak) e.querySelector(`[data-k="${CSS.escape(odak)}"]`)?.focus({ preventScroll: true }); if (kay) e.querySelector('.lobi-ayar').scrollTop = kay; if (kaySol) e.querySelector('.lobi-sol').scrollTop = kaySol; if (kaySar) ekran.scrollTop = kaySar;
}

// ---------- sohbet ve ifadeler ----------
const sohbetler = []; let sohbetEl = null, sohbetOdak = false; // tek kutu: ekran yenilense de yazılan mesaj ve imleç kaybolmaz
function sohbetKutu() {
  if (A.rol === 'tek') return null; if (sohbetEl && sohbetEl.dataset.kod === A.kod) { sohbetOdak = sohbetEl.contains(document.activeElement); return sohbetEl; } sohbetler.length = 0; const g = h('input.kutu', { maxlength: 120, placeholder: 'Mesaj yaz', 'aria-label': 'Mesaj yaz', autocomplete: 'off' }); const f = h('form.sohbet-form', { onsubmit: (e) => { e.preventDefault(); if (g.value.trim()) iste('sohbet', g.value); g.value = ''; g.blur(); } }, g); const l = h('div.sohbet-liste', { 'aria-live': 'polite' }, sohbetler.slice(-5).map(satirYap));
  return (sohbetEl = h('div.sohbet', { 'data-kod': A.kod }, l, h('div.ifadeler', IFADELER.map((x, i) => h('button', { type: 'button', 'aria-label': 'İfade yolla ' + x, onclick: () => iste('ifade', i) }, x))), f));
}
const satirYap = (x) => h('div.satir', h('b', { style: { color: `color-mix(in oklab, ${x.renk} 60%, white)` } }, x.ad), ' ', x.m);
function olayGeldi(ad, v) {
  const k = A.s?.kisiler.find((x) => x.id === v?.id);
  if (ad === 'sohbet' && k) { const x = { ad: k.ad, renk: RENKLER[k.renk] || '#fff', m: String(v.m).slice(0, 120) }; sohbetler.push(x); if (sohbetler.length > 30) sohbetler.shift(); const l = $('.sohbet-liste'); if (l) { const e = satirYap(x); l.append(e); while (l.children.length > 5) l.firstChild.remove(); if (document.body.dataset.ekran === 'oyun') setTimeout(() => e.classList.add('sol'), 9000); } if (v.id !== A.ben) cal('yaz'); }
  else if (ad === 'ifade' && k && IFADELER[v.n]) { const e = h('div.ucan', avatar(k), h('span', IFADELER[v.n])); e.style.setProperty('--x', 10 + Math.random() * 30 + '%'); document.body.append(e); setTimeout(() => e.remove(), 2600); cal('ifade'); }
  else if (ad === 'geldi' && v.id !== A.ben) { bildir(`${String(v.ad).slice(0, 20)} partide`, { ik: '👋' }); cal('geldi'); } else if (ad === 'gitti' && v.id !== A.ben) { bildir(v.t ? `${String(v.ad).slice(0, 20)} ayrıldı` : `${String(v.ad).slice(0, 20)} koptu, geri dönmesi bekleniyor`, { ik: '🔌' }); cal('gitti'); }
  else if (ad === 'acele') { const x = A.s?.kisiler.find((y) => y.id === v.kim); if (x && x.id !== A.ben && !benim()?.bitti && benim()?.oyunda && !benim()?.elendi) { bildir(`${x.ad} tahminini yaptı. ${v.sn} saniyen var!`, { ik: '⏱️', tur: 'acele' }); cal('acele'); } }
}

// ---------- durum -> ekran ----------
const benim = () => A.s?.kisiler.find((k) => k.id === A.ben);
function durumGeldi(s) {
  const eski = A.s; A.s = s; A.bitis = s.kalan === null ? null : performance.now() + s.kalan; const ek = s.asama === 'hazirlik' || s.asama === 'oyun' ? 'oyun' : s.asama, y = ek + ':' + (ek === 'oyun' || ek === 'sonuc' ? s.no : '');
  if (ek === 'lobi') { anahtar = y; miniKapat(); lobi(s); return; }
  if (y !== anahtar) { anahtar = y; if (ek === 'oyun') turKur(s); else if (ek === 'sonuc') sonucKur(s, eski); else if (ek === 'final') finalKur(s); }
  if (A.kopmus) { A.kopmus = false; if (s.asama === 'oyun' && s.ayar.mod !== 'birlikte' && A.pim && oynayabilir()) iste('pim', { no: s.no, p: A.pim }); } // kopukken konan işaret kaybolmasın
  if (ek === 'oyun') { oyunYaz(s, eski); } else if (ek === 'sonuc') sonucYaz(s); else if (ek === 'final') finalYaz(s);
}

// ---------- tur ----------
const T = { yer: null, kare: [], i: 0, hud: null };
function mini() {
  if (harita) return; const kutu = h('div.mini-harita'); T.tahmin = h('button.tahmin', { type: 'button', disabled: true, onclick: tahminEt }, 'Haritaya dokun'); T.boy = dugme('', () => boyDegis(), { sinif: 'yalin ufak boy', ikon: 'buyut', baslik: 'Haritayı büyüt ya da küçült (M)' });
  const m = h('div.mini', kutu, T.boy, dugme('', () => miniAc(false), { sinif: 'yalin ufak mini-kapa', ikon: 'carpi', baslik: 'Haritayı kapat' }), T.tahmin); document.body.append(m); T.mini = m; harita = new Harita(kutu, { tikla: pimKoy }); new ResizeObserver(() => harita.boyut()).observe(kutu);
  T.fab = dugme('Harita', () => miniAc(true), { sinif: 'ana mini-fab', ikon: 'harita' }); document.body.append(T.fab);
}
const miniAc = (v) => { T.mini.classList.toggle('cekili', v); setTimeout(() => harita.boyut(), 260); };
const boyDegis = () => { T.mini.classList.toggle('dev'); T.boy.replaceChildren(ik(T.mini.classList.contains('dev') ? 'kucult' : 'buyut')); };
const miniKapat = () => { T.mini?.classList.remove('acik', 'cekili'); T.fab?.classList.remove('acik'); };
function turKur(s) {
  mini(); vitrinDur(); T.yer = KONUM.get(s.konum); T.i = T.yer?.h.b || 0; T.kare = T.yer ? kareler(T.yer) : []; A.pim = s.benim || null; T.yuklu = 0; T.ses = 99; pano.kilit = !s.ayar.don; pano.yakinKilit = !s.ayar.yakin; pano.tus.clear(); pano.bos(); pano.koyu = 1;
  T.sayac = h('div.sayac', { role: 'timer' }, '–'); T.kisiler = h('div.hud-kisiler'); T.perde = h('div.tur-perde', h('div.levha.tabela', h('div', h('small', s.gunluk ? 'Günün turu' : MODLAR[s.ayar.mod].ad), h('h1', s.turSayisi ? `Tur ${s.tur} / ${s.turSayisi}` : `Tur ${s.tur}`), s.carpan > 1 ? h('p.carpan', `Hasar ×${s.carpan.toLocaleString('tr-TR')}`) : null, (T.perdeYazi = h('p', { role: 'status' }, 'Görüntü geliyor…'))))); T.durum = h('div.hud-durum'); T.oklar = h('div.oklar'); T.ok = [1, -1].map((y) => { const b = h('button.yer-ok', { type: 'button', 'aria-label': y > 0 ? 'Yolun ilerisine git' : 'Yolun gerisine git', onclick: () => yuru(y) }, ik('yukari')); T.oklar.append(b); return b; });
  T.pusula = h('button.pusula', { type: 'button', title: 'Kuzeye dön', 'aria-label': 'Kuzeye dön', onclick: () => { if (!pano.kilit) { pano.yaw = 0; pano.pitch = 0; } } }, h('i', h('b', 'K')));
  const arac = h('div.araclar', T.pusula, !s.ayar.yakin ? null : [dugme('', () => pano._yakin(0.75), { sinif: 'koyu', ikon: 'arti', baslik: 'Yakınlaş' }), dugme('', () => pano._yakin(1.33), { sinif: 'koyu', ikon: 'eksi', baslik: 'Uzaklaş' })], s.ayar.yuru && T.kare.length > 1 ? dugme('', basaDon, { sinif: 'koyu', ikon: 'bayrak', baslik: 'Başladığın yere dön (R)' }) : null);
  T.pusula.hidden = !!T.yer?.unlu; T.kimlik = h('div.gorsel-kaynak'); T.kimlik.textContent = 'Görüntü: açık arşiv, çekenin adı tur sonunda'; /* yazar adı ülkeyi ele verir */ T.bekle = h('div.gorsel-bekle', { hidden: true }, mesgul('Görüntü geliyor…'));
  ekranKoy(h('div.oyun', T.oklar, h('div.hud-ust', h('div.levha.hud-tur', h('b', s.turSayisi ? `${s.tur}/${s.turSayisi}` : `Tur ${s.tur}`), h('span', HARITALAR[s.ayar.harita].ad), h('small', hareketAdi(s.ayar))), T.sayac, dugme('', ayrilSor, { sinif: 'koyu', ikon: 'cikis', baslik: 'Oyundan çık' })), T.kisiler, arac, T.durum, T.bekle, sohbetKutu(), T.kimlik, T.perde), 'oyun');
  harita.ulkeSec(null); harita.ulkeSec(null, 'dogru'); harita.gorus(s.ayar.harita); T.mini.classList.add('acik'); T.fab.classList.add('acik'); T.mini.classList.remove('cekili'); { const l = sohbetEl ? [...sohbetEl.querySelectorAll('.satir')] : []; setTimeout(() => l.forEach((e) => e.classList.add('sol')), 9000); }
  const no = s.no; if (!T.yer) { iste('yuklenemedi', no); return; } P.gor(T.yer.no);
  pano.goster(T.kare[T.i], { bakis: ilkBakis(T.yer) }).then((o) => { if (o && A.s?.no === no) { T.yuklu = no; iste('yuklendi', no); if (T.perdeYazi) T.perdeYazi.textContent = 'Ötekiler bekleniyor…'; komsuIndir(); } }).catch(() => { if (A.s?.no === no) { iste('yuklenemedi', no); if (T.perdeYazi) T.perdeYazi.textContent = 'Görüntü açılamadı, başka yer aranıyor…'; const yine = () => { if (A.s?.no !== no || !['oyun', 'hazirlik'].includes(A.s.asama) || pano.yeni) return; pano.goster(T.kare[T.i], { bakis: ilkBakis(T.yer) }).then(() => komsuIndir()).catch(() => setTimeout(yine, 3000)); }; setTimeout(yine, 3000); } });
  const y = KONUM.get(s.sonraki); if (y) setTimeout(() => Pano.indir(kareler(y)[y.h.b || 0].sd).catch(() => {}), 5000);
}
const komsuIndir = () => { if (!A.s?.ayar.yuru) return; for (const y of [1, -1]) { const k = T.kare[T.i + y]; if (k) Pano.indir(k.sd).catch(() => {}); } };
async function yuru(y) { const s = A.s; if (s?.asama !== 'oyun' || !s.ayar.yuru || !T.kare[T.i + y] || T.yuruyor) return; const no = s.no, e = T.i; T.i += y; T.yuruyor = true; cal('adim'); try { await Promise.race([pano.goster(T.kare[T.i]), new Promise((r) => setTimeout(r, 2500))]); } catch { if (A.s?.no === no) { T.i = e; bildir('Bu kare açılamadı.'); } } T.yuruyor = false; if (A.s?.no === no) komsuIndir(); }
function basaDon() { if (A.s?.asama !== 'oyun' || T.i === (T.yer.h.b || 0)) return; T.i = T.yer.h.b || 0; pano.goster(T.kare[T.i], { bakis: ilkBakis(T.yer) }).catch(() => {}); }
const oynayabilir = () => { const b = benim(); return A.s?.asama === 'oyun' && b?.oyunda && !b.elendi && !b.bitti && (A.bitis === null || performance.now() < A.bitis); };
let pimSon = 0, pimZ = null;
function pimKoy(p) { if (!oynayabilir()) return; A.pim = p; cal('pim'); if (A.s.ayar.mod === 'ulke') { const u = ulkeBul(p); harita.ulkeSec(u); T.ulke = u; } pimCiz(); const no = A.s.no, yolla = () => { pimSon = Date.now(); if (A.s?.no === no && oynayabilir()) iste('pim', { no, p: A.pim }); }; clearTimeout(pimZ); if (Date.now() - pimSon > 180) yolla(); else pimZ = setTimeout(yolla, 190); }
function pimCiz() {
  const s = A.s, b = benim(); if (!s || !harita) return; const l = []; if (s.ayar.mod === 'birlikte') { const p = s.takim?.p; if (p) { const k = s.kisiler.find((x) => x.id === s.takim.kim); l.push({ p, renk: '#ffc629', ic: k ? AVATARLAR[k.av] : '📍', ustte: true }); } } else { for (const e of s.esler || []) { const k = s.kisiler.find((x) => x.id === e.id); if (k) l.push({ p: e.p, renk: RENKLER[k.renk], ic: AVATARLAR[k.av], ek: 'es' }); } if (A.pim && b) l.push({ p: A.pim, renk: RENKLER[b.renk], ic: AVATARLAR[b.av], ustte: true }); }
  harita.goster(l); const v = s.ayar.mod === 'birlikte' ? !!s.takim?.p : !!A.pim, t = T.tahmin, e = s.kisiler.filter((k) => k.bagli && k.oyunda && !k.elendi); let m, a = true;
  if (!b?.oyunda) { m = 'İzliyorsun'; a = false; } else if (b.elendi) { m = 'Elendin, izliyorsun'; a = false; } else if (s.asama !== 'oyun') { m = 'Hazırlan'; a = false; } else if (b.bitti && s.ayar.mod === 'birlikte') m = `Onayını geri al (${e.filter((k) => k.bitti).length}/${e.length})`; else if (b.bitti) { m = 'Tahminin gitti'; a = false; } else if (!v) { m = 'Haritaya dokun'; a = false; } else if (s.ayar.mod === 'birlikte') m = e.length > 1 ? `Burası, onayla (${e.filter((k) => k.bitti).length}/${e.length})` : 'Tahmin et'; else if (s.ayar.mod === 'ulke') { m = T.ulke ? `${ulkeAdi(T.ulke)} de` : 'Bir ülkeye dokun'; a = !!T.ulke; } else m = 'Tahmin et';
  t.textContent = m; t.disabled = !a; t.classList.toggle('hazir', a && !b?.bitti);
}
function tahminEt() { const s = A.s, b = benim(); if (!s || T.tahmin.disabled) return; if (s.ayar.mod === 'birlikte' && b?.bitti) { iste('vazgec'); return; } if (!oynayabilir()) return; clearTimeout(pimZ); iste('tahmin', { no: s.no, p: A.pim }); cal('tahmin'); T.mini.classList.remove('cekili'); }
const canCubuk = (o, r) => h('i.can', { style: { '--o': Math.max(0, o) * 100 + '%', '--r': r } });
function kisiSerit(s) {
  const m = s.ayar.mod; if (A.rol === 'tek') { const b = benim(); return [h('div.hud-kisi', avatar(b), h('div', h('b', m === 'ulke' ? `${b.dogru} doğru` : `${sayi(b.puan)} puan`), m === 'ulke' ? h('small', '❤️'.repeat(Math.max(0, b.kalp))) : null))]; }
  const kisi = (k) => h('div.hud-kisi' + (k.id === A.ben ? '.ben' : '') + (k.elendi || k.gitti ? '.elendi' : '') + (!k.bagli ? '.kopmus' : ''), avatar(k), h('div', h('b', k.ad), m === 'duello' ? [canCubuk(k.can / s.ayar.can, RENKLER[k.renk]), h('small', sayi(k.can))] : m === 'ulke' ? h('small', `${k.dogru} doğru ${'❤️'.repeat(Math.max(0, k.kalp))}`) : m === 'klasik' ? h('small', `${sayi(k.puan)} puan`) : m === 'sonkalan' ? h('small', k.elendi ? 'elendi' : 'oyunda') : null), k.bitti && s.asama === 'oyun' ? h('span.tikli', { title: 'Tahminini yaptı' }, ik('tik')) : null);
  const l = s.kisiler.filter((k) => k.oyunda); if (m === 'takim') return [0, 1].map((t) => h('div.hud-takim.t' + t, h('div.takim-can', canCubuk(s.takimCan[t] / s.ayar.can, ['#ff6a3d', '#2f8fe8'][t]), h('small', sayi(s.takimCan[t]))), l.filter((k) => k.takim === t).map(kisi)));
  return [m === 'birlikte' ? h('div.hud-kisi.takim-puan', h('b', `Takım: ${sayi(s.takim?.puan || 0)}`)) : null, ...[...l].sort((a, b) => (m === 'duello' && l.length === 2 ? (b.id === A.ben) - (a.id === A.ben) : m === 'duello' ? b.can - a.can : m === 'ulke' ? b.dogru - a.dogru : b.puan - a.puan)).map(kisi)].filter(Boolean);
}
function oyunYaz(s, eski) {
  T.kisiler.replaceChildren(...kisiSerit(s)); T.kisiler.classList.toggle('karsilikli', A.rol !== 'tek' && (s.ayar.mod === 'takim' || (s.ayar.mod === 'duello' && s.kisiler.filter((k) => k.oyunda).length === 2))); const b = benim();
  if (s.asama === 'oyun' && T.perde && !T.perde.classList.contains('git')) { T.perde.classList.add('git'); const p = T.perde; setTimeout(() => p.remove(), 500); cal('basla'); if (!yaziyor()) pano.t.focus?.({ preventScroll: true }); if (s.tur === 1 && P.d.oyun === 0) bildir([s.ayar.don ? 'Sürükleyerek etrafına bak' : 'Görüntüyü incele', s.ayar.yuru && T.kare.length > 1 ? 'oklara basarak yürü' : null, 'sonra haritaya dokun.'].filter(Boolean).join(', '), { ik: '🧭', sn: 7 }); }
  if (s.asama === 'hazirlik' && T.yuklu === s.no && b?.oyunda && !b.hazir) iste('yuklendi', s.no); // hat gidip geldiyse yeniden bildir
  if (s.asama === 'hazirlik' && T.perdeYazi && b?.hazir) { const n = s.kisiler.filter((k) => k.bagli && k.oyunda && !k.hazir).map((k) => k.ad); if (n.length) T.perdeYazi.textContent = `${n.slice(0, 3).join(', ')} bekleniyor…`; }
  if (eski?.no === s.no) for (const k of s.kisiler) if (k.id !== A.ben && k.bitti && !eski.kisiler.find((x) => x.id === k.id)?.bitti) cal('estahmin');
  if (s.ayar.mod === 'birlikte' && s.takim?.p && s.takim.kim !== A.ben && String(eski?.takim?.p) !== String(s.takim.p)) cal('pim');
  if (s.benim && !A.pim) { A.pim = s.benim; if (s.ayar.mod === 'ulke') { T.ulke = ulkeBul(A.pim); harita.ulkeSec(T.ulke); } } if (eski?.no !== s.no) T.ulke = A.pim && s.ayar.mod === 'ulke' ? ulkeBul(A.pim) : null;
  if (s.ayar.mod === 'birlikte' && s.asama === 'oyun' && eski?.no === s.no && eski.kisiler.find((k) => k.id === A.ben)?.bitti && !b?.bitti && String(eski.takim?.p) !== String(s.takim?.p)) bildir('İşaret taşındı, yeniden onayla.', { ik: '📍' });
  const bek = b?.bitti ? s.kisiler.filter((k) => k.bagli && k.oyunda && !k.elendi && !k.bitti).map((k) => k.ad) : []; T.durum.replaceChildren(...(b && (b.elendi || !b.oyunda) ? [h('div.levha.sari', b.oyunda ? 'Elendin. Kalanları izliyorsun.' : 'Bu oyun bitince sen de katılacaksın.')] : bek.length ? [h('div.levha', mesgul(`${bek.slice(0, 3).join(', ')} düşünüyor`))] : [])); pimCiz();
}
// Her karede: süre, yer okları, pusula
function herKare() {
  const s = A.s; if (!s || document.body.dataset.ekran !== 'oyun' || !T.sayac) return;
  if (s.asama === 'oyun') { if (A.bitis === null) T.sayac.textContent = '∞'; else { const k = Math.max(0, (A.bitis - performance.now()) / 1000), n = Math.ceil(k); T.sayac.textContent = n >= 60 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : n; T.sayac.classList.toggle('az', n <= 10); if (n !== T.ses) { if (n <= 5 && n > 0 && T.ses > n && !benim()?.bitti && !benim()?.elendi) cal('saniye'); if (n === 0 && T.ses > 0) { cal('son'); pimCiz(); T.tahmin.disabled = true; if (!benim()?.bitti) T.tahmin.textContent = 'Süre bitti'; } T.ses = n; } } } else T.sayac.textContent = '–';
  T.bekle.hidden = !(s.asama === 'oyun' && !pano.yeni); T.pusula.firstChild.style.transform = `rotate(${-pano.yaw}deg)`;
  const yuruyebilir = s.asama === 'oyun' && s.ayar.yuru; T.ok.forEach((b, i) => { const k = T.kare[T.i], n = T.kare[T.i + (i ? -1 : 1)]; if (!yuruyebilir || !k || !n) { b.hidden = true; return; } const y = yonu(k, n), p = pano.ekrana(y, -24); if (!p) { b.hidden = true; return; } b.hidden = false; const f = ((y - pano.yaw + 540) % 360) - 180; b.style.transform = `translate(${p[0]}px, ${p[1]}px) translate(-50%, -50%) perspective(320px) rotateX(52deg) rotateZ(${f}deg)`; });
}

// ---------- tur sonucu ----------
const S = {}; try { [S.sayilan, S.biten] = JSON.parse(sessionStorage.getItem('nrd-sayilan')) || []; } catch { /* */ }
const hatirla = () => { try { sessionStorage.setItem('nrd-sayilan', JSON.stringify([S.sayilan, S.biten])); } catch { /* */ } }; // yenilenen sayfa aynı oyunu ikinci kez saymasın
function sonucKur(s, eski) {
  miniKapat(); const y = KONUM.get(s.sonuc.konum), m = s.ayar.mod, r = s.sonuc, g = [y.x, y.y], tek = A.rol === 'tek'; pano.tus.clear();
  const kutu = $('#sonuc-harita'); kutu.classList.add('acik'); sonucHarita ||= new Harita(kutu); const pimler = [{ p: g, renk: '#00664f', ic: '🏁', ek: 'gercek', ustte: true }], cizgi = [], hepsi = [g];
  const ek = (p, k) => { if (!p || !k) return; pimler.push({ p, renk: RENKLER[k.renk], ic: AVATARLAR[k.av] }); cizgi.push([g, p, RENKLER[k.renk]]); hepsi.push(p); }; if (m === 'birlikte') ek(r.takim.p, s.kisiler.find((k) => k.id === eski?.takim?.kim) || s.kisiler[0]); else for (const t of r.tahminler) ek(t.p, s.kisiler.find((k) => k.id === t.id));
  sonucHarita.boyut(); sonucHarita.goster(pimler, cizgi); sonucHarita.ulkeSec(null); sonucHarita.ulkeSec(m === 'ulke' ? y.ulke : null, 'dogru'); sonucHarita.sigdir(hepsi, { enYakin: m === 'ulke' ? 5 : 13 });
  const benT = r.tahminler.find((t) => t.id === A.ben), kay = kaynak(y); const puanYazi = (n) => { const e = h('b.sayan', '0'); const b = performance.now(), d = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 900; const f = (an) => { const o = Math.min(1, (an - b) / d); e.textContent = sayi(n * (1 - (1 - o) ** 3)); if (o < 1 && e.isConnected !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); return e; };
  const satir = (t) => { const k = s.kisiler.find((x) => x.id === t.id); if (!k) return null; const o = eski?.kisiler.find((x) => x.id === t.id); return h('li.sonuc-satir' + (k.id === A.ben ? '.ben' : ''), avatar(k), h('div.ss-orta', h('b', k.ad), h('small', m === 'ulke' ? (t.ulke ? ulkeAdi(t.ulke) : 'tahmin yok') : kmYaz(t.km)), m === 'duello' ? (() => { const c = canCubuk((o?.can ?? k.can) / s.ayar.can, RENKLER[k.renk]); setTimeout(() => c.style.setProperty('--o', (k.can / s.ayar.can) * 100 + '%'), 900); return c; })() : null), h('div.ss-sag', m === 'ulke' ? h('b' + (t.dogru ? '.iyi' : '.kotu'), t.dogru ? 'Doğru' : 'Yanlış') : puanYazi(t.puan), m === 'ulke' ? h('small', '❤️'.repeat(Math.max(0, k.kalp)) || 'elendi') : t.hasar ? h('small.kotu', `−${sayi(t.hasar)} can`) : m === 'duello' ? h('small', `${sayi(k.can)} can`) : m === 'klasik' ? h('small', `toplam ${sayi(k.puan)}`) : null)); };
  const ust = m === 'birlikte' ? h('div.takim-sonuc', h('div.dev-puan', puanYazi(r.takim.puan)), h('p', r.takim.p ? `${kmYaz(r.takim.km)} uzaktaydınız` : 'İşaret koymadınız'), h('small', `Toplam ${sayi(s.takim.puan)}`)) : tek && m !== 'ulke' ? h('div.takim-sonuc', h('div.dev-puan', puanYazi(benT?.puan || 0)), h('p', benT?.p ? `${kmYaz(benT.km)} uzaktaydın` : 'Süre bitti, tahmin yok'), h('small', `Toplam ${sayi(benim()?.puan || 0)}`)) : null;
  const elenen = (r.elenen || []).map((i) => s.kisiler.find((k) => k.id === i)?.ad).filter(Boolean); S.devam = dugme('Devam', () => { iste('devam', A.s.no); }, { sinif: 'ana genis', ikon: 'sag' }); S.devamYazi = S.devam.querySelector('span');
  ekranKoy(h('div.sonuc', h('section.levha.sonuc-kart', h('small', `Tur ${r.tur}` + (r.carpan > 1 ? `, hasar ×${r.carpan.toLocaleString('tr-TR')}` : '')), h('h2', yerAdi(y)), ust, r.takimlar ? h('div.takim-ozet', [0, 1].map((t) => { const c = canCubuk((eski?.takimCan?.[t] ?? s.takimCan[t]) / s.ayar.can, ['#ff6a3d', '#2f8fe8'][t]); setTimeout(() => c.style.setProperty('--o', (s.takimCan[t] / s.ayar.can) * 100 + '%'), 900); return h('div', h('b', ['Turuncu', 'Mavi'][t]), c, h('small', `${sayi(s.takimCan[t])} can` + (r.takimlar.hasar[t] ? ` (−${sayi(r.takimlar.hasar[t])})` : ''))); })) : null, ust && (tek || m === 'birlikte') ? null : h('ul.sonuc-liste', r.tahminler.map(satir)), elenen.length ? h('p.elenen', `${elenen.join(', ')} elendi`) : null, h('p.gorsel-kaynak2', 'Görüntü: ', h('a', { href: kay.url, target: '_blank', rel: 'noopener' }, kay.yazar), `, ${kay.lisans}`), S.devam), sohbetKutu()), 'sonuc');
  if (m === 'birlikte') cal(r.takim.puan > 2500 ? 'iyi' : 'kotu'); else if (benT) { cal(m === 'ulke' ? (benT.dogru ? 'iyi' : 'kotu') : benT.puan > 2500 ? 'iyi' : 'kotu'); if (benT.hasar) setTimeout(() => cal('hasar'), 900); }
  const b = m === 'birlikte' ? r.takim : benT; if (b && (benT || benim()?.oyunda) && S.sayilan !== s.oyunNo + s.no) { S.sayilan = s.oyunNo + s.no; hatirla(); rozetGoster(P.tur({ km: b.km, puan: b.puan, sn: benT?.sn, ulke: y.ulke, mod: m })); }
}
const rozetGoster = (l) => l.forEach((r, i) => setTimeout(() => { bildir(`Rozet: ${r.ad}`, { ik: r.ik, tur: 'rozetli', sn: 5 }); cal('rozet'); }, 1400 + i * 900));
function sonucYaz(s) { const b = benim(), l = s.kisiler.filter((k) => k.bagli && k.oyunda), n = l.filter((k) => k.hazir).length; if (!S.devamYazi) return; S.devam.hidden = !b?.oyunda; S.devam.disabled = !!b?.hazir; S.devamYazi.textContent = b?.hazir && l.length > 1 ? `Ötekiler bekleniyor (${n}/${l.length})` : (s.son ? 'Sonuçları gör' : 'Sonraki tur') + (l.length > 1 && n ? ` (${n}/${l.length})` : '') + (A.bitis !== null ? `, ${Math.max(0, Math.ceil((A.bitis - performance.now()) / 1000))} sn` : ''); }
setInterval(() => { if (A.s?.asama === 'sonuc' && document.body.dataset.ekran === 'sonuc') sonucYaz(A.s); }, 500);

// ---------- bitiş ----------
function finalKur(s) {
  miniKapat(); $('#sonuc-harita').classList.remove('acik'); vitrin(); const f = s.final, m = f.mod, b = f.sira.find((k) => k.id === A.ben), tek = f.sira.length === 1, kazandi = b?.sira === 1, berabere = f.sira.filter((k) => k.sira === 1).length > 1; const oran = f.takim ? f.takim.puan / Math.max(1, f.takim.enCok) : 0;
  let baslik; if (m === 'birlikte') baslik = oran >= 0.8 ? 'Pusula gibisiniz' : oran >= 0.5 ? 'Fena yol almadınız' : 'Biraz kayboldunuz'; else if (tek) baslik = s.gunluk ? 'Günün turu tamam' : m === 'ulke' ? `${b?.dogru || 0} ülke bildin` : 'Yolculuk bitti'; else if (m === 'takim') baslik = f.kazananT === null ? 'Berabere' : `${['Turuncu', 'Mavi'][f.kazananT]} takım kazandı`; else baslik = berabere ? 'Berabere' : `${f.sira[0].ad} kazandı`;
  const deger = (k) => (m === 'ulke' ? `${k.dogru} ülke` : m === 'duello' ? `${sayi(k.can)} can` : `${sayi(k.puan)} puan`); let kaz = null; const dam = s.oyunNo;
  if (b && S.biten !== dam) { S.biten = dam; hatirla(); kaz = P.oyun({ mod: m, kisi: f.sira.length, kazandi: kazandi && !berabere || (m === 'takim' && f.kazananT !== null && b.takim === f.kazananT), puan: b.puan, dogru: b.dogru, can: b.can, tamCan: s.ayar.can, takimOran: oran, gunluk: s.gunluk ? A.gun : null, turlar: s.gecmis.length }); rozetGoster(kaz.rozetler); if (kaz.yeni > kaz.eski) setTimeout(() => { bildir(`${kaz.yeni}. seviyeye çıktın: ${unvan(kaz.yeni)}`, { ik: '⬆️', tur: 'rozetli', sn: 5 }); cal('rozet'); }, 900); }
  const x = P.d.xp, sv = P.seviye, x0 = seviyeIcin(sv), x1 = seviyeIcin(sv + 1), cub = h('i', { style: { width: (kaz && kaz.eski === kaz.yeni ? Math.max(0, (x - kaz.xp - x0) / (x1 - x0)) : 0) * 100 + '%' } }); setTimeout(() => { cub.style.width = ((x - x0) / (x1 - x0)) * 100 + '%'; }, 500);
  const karo = (p) => (p >= 4000 ? '🟩' : p >= 2000 ? '🟨' : p >= 500 ? '🟧' : '🟥'); const paylas = () => { const l = s.gecmis.map((g) => karo(g.tahminler[0]?.puan || 0)).join(''); return `Neredeyiz? ${A.gun}\n${l} ${sayi(b.puan)}/${sayi(s.gecmis.length * 5000)}\n${WEB}`; };
  const tablo = h('div.gecmis', s.gecmis.map((g) => { const y = KONUM.get(g.konum), t = g.takim || g.tahminler.find((q) => q.id === A.ben); return h('div.gecmis-satir', h('span', g.tur), h('b', y ? yerAdi(y) : ''), h('small', !t ? '' : m === 'ulke' ? (t.dogru ? 'doğru' : 'yanlış') : `${kmYaz(t.km)}, ${sayi(t.puan)}`)); }));
  S.altBar = h('div.sira'); ekranKoy(h('main.final', h('section.levha.final-kart', h('h1', baslik), f.takim ? h('div.dev-puan', `${sayi(f.takim.puan)} / ${sayi(f.takim.enCok)}`) : tek && m !== 'ulke' ? h('div.dev-puan', `${sayi(b?.puan || 0)} / ${sayi(s.gecmis.length * 5000)}`) : null, tek || m === 'birlikte' ? null : h('ol.siralama', f.sira.map((k) => h('li' + (k.id === A.ben ? '.ben' : '') + (k.sira === 1 ? '.birinci' : ''), h('span.sira-no', k.sira), avatar(k), h('b', k.ad), h('span', m === 'takim' ? ['Turuncu', 'Mavi'][k.takim] : deger(k))))), kaz ? h('div.kazanc', h('span', `+${kaz.xp} deneyim`), h('div.xp', cub), h('small', `${unvan(sv)}, ${sv}. seviye`)) : null, S.altBar), h('section.levha.kahve.final-yan', h('h2', 'Nerelerdeydik?'), tablo), sohbetKutu()), 'final');
  if (m === 'birlikte' ? oran >= 0.5 : tek || kazandi || (m === 'takim' && b?.takim === f.kazananT)) { cal('kazan'); if (!tek || m === 'ulke' || (b?.puan || 0) >= s.gecmis.length * 2500) konfeti(); } else cal('kotu');
  if (s.gunluk && b) S.paylas = async () => bildir((await kopyala(paylas())) ? 'Sonucun kopyalandı, arkadaşlarına yapıştır.' : 'Kopyalanamadı.', { ik: '📋' }); else S.paylas = null;
}
function finalYaz() {
  if (!S.altBar) return; const b = []; if (A.rol === 'kuran') b.push(dugme('Yeniden oyna', () => { const g = (A.oyun.lobiyeDon(), A.oyun.engel()); if (g) bildir(g); else A.oyun.baslat(); }, { sinif: 'ana', ikon: 'sag' }), dugme('Lobiye dön', () => A.oyun.lobiyeDon(), {})); else if (A.rol === 'misafir') b.push(mesgul('Kurucu yeni oyunu seçiyor')); else { if (S.paylas) b.push(dugme('Sonucu kopyala', S.paylas, { sinif: 'ana', ikon: 'kopya' })); else b.push(dugme('Yeniden oyna', () => { const a = A.s.ayar; A.oyun = null; tekKur(a); }, { sinif: 'ana', ikon: 'sag' })); }
  b.push(dugme(A.rol === 'tek' ? 'Ana ekran' : 'Çık', A.rol === 'tek' ? ayril : ayrilSor, { sinif: 'yalin', ikon: 'ev' })); S.altBar.replaceChildren(...b);
}
function konfeti() { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const k = h('div.konfeti', { 'aria-hidden': 'true' }); for (let i = 0; i < 70; i++) k.append(h('i', { style: { left: Math.random() * 100 + '%', background: RENKLER[i % 8], 'animation-delay': Math.random() * 0.9 + 's', 'animation-duration': 2.2 + Math.random() * 1.8 + 's' } })); document.body.append(k); setTimeout(() => k.remove(), 5200); }

// ---------- klavye ----------
const YON = { KeyA: 'sol', ArrowLeft: 'sol', KeyD: 'sag', ArrowRight: 'sag' };
const yaziyor = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '');
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (pencereler.length) pencereler.at(-1).kapa(); else if (yaziyor()) document.activeElement.blur(); return; } if (yaziyor() || pencereler.length || e.ctrlKey || e.metaKey || e.altKey) return; const ek = document.body.dataset.ekran;
  if (e.code === 'Enter' && document.activeElement?.tagName !== 'BUTTON' && document.activeElement?.tagName !== 'A') { const g = $('.sohbet input'); if (g) { e.preventDefault(); g.focus(); } return; } const n = /^Digit([1-6])$/.exec(e.code); if (n && A.rol && A.rol !== 'tek' && !e.repeat) { iste('ifade', n[1] - 1); return; }
  if (ek === 'sonuc' && e.code === 'Space' && !e.repeat) { e.preventDefault(); if (!S.devam.disabled && !S.devam.hidden) S.devam.click(); return; } if (ek !== 'oyun') return;
  if (YON[e.code]) { pano.tus.add(YON[e.code]); e.preventDefault(); } else if (['KeyW', 'ArrowUp', 'KeyS', 'ArrowDown'].includes(e.code)) { e.preventDefault(); if (!A.s?.ayar.yuru || T.kare.length < 2) { pano.tus.add(e.code === 'KeyW' || e.code === 'ArrowUp' ? 'yukari' : 'asagi'); return; } const k = T.kare[T.i], hedef = pano.yaw + (e.code === 'KeyW' || e.code === 'ArrowUp' ? 0 : 180); const y = [1, -1].filter((q) => T.kare[T.i + q]).map((q) => [Math.abs(((yonu(k, T.kare[T.i + q]) - hedef + 540) % 360 + 360) % 360 - 180), q]).sort((a, b) => a[0] - b[0])[0]; if (y && y[0] < 88) yuru(y[1]); }
  else if (e.code === 'KeyM' && !e.repeat) boyDegis(); else if (e.code === 'KeyR' && !e.repeat) { if (A.s?.ayar.yuru) basaDon(); } else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) tahminEt(); }
});
addEventListener('keyup', (e) => { if (YON[e.code]) pano?.tus.delete(YON[e.code]); if (['KeyW', 'ArrowUp'].includes(e.code)) pano?.tus.delete('yukari'); if (['KeyS', 'ArrowDown'].includes(e.code)) pano?.tus.delete('asagi'); });
addEventListener('blur', () => pano?.tus.clear());
for (const o of ['pointerdown', 'keydown']) addEventListener(o, sesAc, { capture: true });
addEventListener('beforeunload', (e) => { if (A.rol && A.rol !== 'tek' && YOL !== 'yerel' && !navigator.webdriver && (A.s?.kisiler.length > 1 || A.s?.asama !== 'lobi')) { e.preventDefault(); e.returnValue = ''; } });
addEventListener('pagehide', () => { gunSakla(); if (A.rol === 'kuran') sakla(); A.ag?.birak?.(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) gunSakla(); });
addEventListener('hashchange', () => { const k = kodDuzelt(new URLSearchParams(location.hash.slice(1)).get('oda')); if (k.length === 5 && k !== A.kod) location.reload(); });

// ---------- açılış ----------
function davetEkrani(kod) {
  const ad = h('input.kutu', { maxlength: 16, placeholder: 'Adın', autocomplete: 'off', 'aria-label': 'Adın', value: P.d.ad }); const f = h('form.levha.bekle-kutu', { onsubmit: (e) => { e.preventDefault(); const a = ad.value.trim(); if (!a) { ad.focus(); return; } P.d.ad = a.slice(0, 16); P.yaz(); katil(kod); } }, h('h1', 'Neredeyiz?'), h('p', 'Partiye çağrıldın. Adını yaz, hemen gir.'), h('button.avatar-sec', { type: 'button', 'aria-label': 'Avatarını değiştir', onclick: () => { P.d.ad = ad.value.trim().slice(0, 16); avatarSec(() => davetEkrani(kod)); } }, avatar(P.d, 'buyuk')), ad, h('button.dugme.ana.genis', { type: 'submit' }, h('span', 'Partiye gir'), ik('sag')), dugme('Ana ekran', ayril, { sinif: 'yalin' })); ekranKoy(h('main.orta', f), 'bekle'); if (!pano.oto) vitrin(); ad.focus({ preventScroll: true });
}
function ac() {
  sesGuc(P.d.ses); try { pano = A.pano = new Pano($('#pano'), { donus: () => { try { herKare(); } catch (e) { if (!A.kh) { A.kh = 1; console.error(e); } } } }); } catch (e) { console.error(e); kok.replaceChildren(h('main.orta', h('div.levha.kirmizi.bekle-kutu', h('h2', 'Görüntü açılamadı'), h('p', 'Tarayıcı ayarlarında “Donanım hızlandırma”yı aç ya da güncel Chrome kullan.')))); return; }
  Object.assign(A, { T, KONUM, iste, pimKoy }); Object.defineProperties(A, { harita: { get: () => harita }, sonucHarita: { get: () => sonucHarita } }); let e = null; try { e = JSON.parse(sessionStorage.getItem(KAYIT)); } catch { /* */ } const kod = kodDuzelt(hash.get('oda')); if (e && (e.yol !== YOL || Date.now() - e.an > 40 * 60e3)) e = null;
  if (e?.rol === 'kuran' && (!kod || kod === e.kod) && P.d.ad) kur(e); else if (kod.length === 5) { if (e?.rol === 'misafir' && e.kod === kod && P.d.ad) katil(kod); else davetEkrani(kod); } else anaEkran();
}
ac();
