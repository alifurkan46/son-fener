// Fener ekranları: ad -> oda kur / katıl -> lobi (oyun ve bölüm seçimi). Akışı main.js'teki `u` (uygulama) sürer.
import './menu.css';
import { el, simge, dugme, ayir, panoyaKopyala } from './dom.js';
import { pencereResmi, OYUN_BILGI } from './resim.js';
import { madalyaResmi } from './ikon.js';
import { KATLAR } from '../odul/index.js';
import { kodDuzelt } from './baglanti.js';
import { ayarPaneli, tusTablosu } from './ayarlar.js';
import { dukkanPaneli, basarimPaneli, gunlukPaneli, kayitPaneli, pencereDurumu, sonMektup } from './paneller.js';

const NOKTALAR = () => el('span.nokta3', el('i'), el('i'), el('i'));
export class Hub {
  constructor(u) { this.u = u; this.kok = u.ui.kokler.menu; this.ad = null; this.secili = 'fener'; this.bolum = null; this.esSecim = null; this.oneri = null; this.esListe = null; }
  // ---- iskelet ----
  goster(ad, veri) {
    document.body.classList.toggle('lobide', ad === 'lobi');
    const { u } = this; this.ad = ad; this.veri = veri; this.kok.replaceChildren(); document.body.classList.toggle('menude', !!ad); if (!ad) return;
    const lobide = ad === 'lobi'; this.kok.append(el('div.golgelik' + (lobide ? '.alt' : '')), el('div.golgelik.ust'));
    const e = this['_' + ad](veri); this.ekran = e; this.kok.append(e); if (ad !== 'isim') { this.bar = this._bar(); this.kok.append(this.bar); }
    u.sahne?.cekim({ isim: 'isim', ana: 'ana', oda: 'oda', katil: 'oda', lobi: 'lobi' }[ad], lobide ? this.secili : null);
    setTimeout(() => { if (this.ekran === e && !u.ui.pencereAcik && !this.kok.contains(document.activeElement)) (e.querySelector('[autofocus]') || e.querySelector('.ana'))?.focus({ preventScroll: true }); }, 60);
  }
  yenile() { if (this.ad) { const o = document.activeElement?.dataset?.k; this.goster(this.ad, this.veri); if (o) this.kok.querySelector(`[data-k="${CSS.escape(o)}"]`)?.focus({ preventScroll: true }); } }
  _bar() {
    const { u } = this, h = u.odul.hediyeDurumu().var;
    return el('div.ustbar', dugme(h ? 'Hediyen var' : 'Seyir defteri', () => this.panel('gunluk'), { sinif: 'dugme yalin' + (h ? ' hediye' : ''), ikonu: h ? 'hediye' : 'defter', 'data-k': 'gunluk' }), dugme('Dükkân', () => this.panel('dukkan'), { sinif: 'dugme yalin', ikonu: 'sandik', 'data-k': 'dukkan' }), dugme('Başarımlar', () => this.panel('basarim'), { sinif: 'dugme yalin', ikonu: 'kupa', 'data-k': 'basarim' }),
      dugme('', () => this.panel('kayit'), { sinif: 'dugme yalin kare', ikonu: 'yenile', baslik: 'İlerlemeni başka bilgisayara taşı' }), dugme('', () => u.tamEkran(), { sinif: 'dugme yalin kare', ikonu: 'tamekran', baslik: 'Tam ekran' }), dugme('', () => this.panel('ayar'), { sinif: 'dugme yalin kare', ikonu: 'ayar', baslik: 'Ayarlar', 'data-k': 'ayar' }), el('div.isik-kese', { title: 'Işık: oyunların ortak parası' }, simge('isik'), el('span.sayi', ayir(u.odul.d.isik))));
  }
  panel(ad) {
    const { u } = this, { ui, odul } = u; const degisti = () => { u.kozmetikDegisti(); this.barYenile(); }; let p; const o = { odul, bildir: (m, t, e) => ui.bildirim(m, t, e), degisti, kapat: () => p?.kapat(), onizle: (x) => u.sahne?.onizle?.(x) };
    if (ad === 'mektup') { const m = el('div'); const w = ui._ac(m, { esc: () => w.kapa() }); m.append(sonMektup({ ad: odul.d.ad, es: u.oturum.esProfil?.ad, kapat: () => w.kapa() })); odul.sonMesajOkundu(); u.sahne?.cekim('tam'); return; }
    const icerik = { dukkan: dukkanPaneli, basarim: basarimPaneli, gunluk: gunlukPaneli, kayit: kayitPaneli, ayar: ayarPaneli }[ad](o); if (ad === 'dukkan') { u.sahne?.vitrin(true); document.body.classList.add('vitrinde'); } p = ui.pencere(icerik, { sinif: ad === 'dukkan' ? 'sagda' : '', kapat: () => { { u.sahne?.vitrin(false); document.body.classList.remove('vitrinde'); } this.barYenile(); u.sahne?.onizle?.(null); if (ad === 'kayit' && this.ad) this.yenile(); } }); return p;
  }
  barYenile() { if (this.bar?.isConnected) { const y = this._bar(); this.bar.replaceWith(y); this.bar = y; } }

  // ---- 1. isim ----
  _isim() {
    const { u } = this; const g = el('input.girdi-kutu', { maxlength: '18', placeholder: 'Adını yaz', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Adın', autofocus: true, 'data-k': 'ad' }); g.value = u.odul.d.ad;
    const f = el('form.ad-form', { onsubmit: (e) => { e.preventDefault(); const ad = u.odul.adVer(g.value); if (!ad) { g.focus(); u.ui.bildirim('Önce adını yaz; arkadaşın seni bu adla görecek.', 'uyari'); return; } u.kozmetikDegisti(); u.adTamam(); } }, el('label', 'Fener bekçisi soruyor: adın ne, yolcu?'), el('div.sira', g, el('button.dugme.ana.buyuk', { type: 'submit' }, 'Kıyıya çık')));
    return el('div.ekran', el('div.sol-sutun', el('div.isim', el('h1', 'Son Fener'), el('div.ust-yazi', 'Beş hikâye. İki kişi. Tek ışık.')), f, el('p.soluk', { style: { 'margin-top': '1.4rem' } }, 'Ücretsiz. Üyelik yok. İki bilgisayar ve bir arkadaş yeter.')));
  }
  // ---- 2. ana ----
  _ana() {
    const { u } = this, b = u.baglanti, h = b.hatirlanan(); const buyuk = (ik, ad, alt, f, s) => el('button.dugme' + s, { type: 'button', onclick: f, 'data-k': ad }, simge(ik), el('span', el('b', ad), el('small', alt)));
    return el('div.ekran', el('div.sol-sutun.kucuk-isim', el('div.isim', el('h1', 'Son Fener'), el('div.ust-yazi', 'Hoş geldin, ', el('b', u.odul.d.ad), '.')),
      h ? el('div.geri-don', el('div', el('b', 'Yarım kalan bir odan var'), `Kod: ${h.kod}. Arkadaşın hâlâ oradaysa kaldığınız yerden sürer.`), dugme('Geri dön', () => u.geriDon(h), { sinif: 'dugme' })) : null,
      el('div.buyuk-secim', buyuk('fener', 'Oda kur', 'Bir kod al, arkadaşına yolla.', () => u.odaKur(), '.ana'), buyuk('capa', 'Odaya katıl', 'Arkadaşının verdiği kodu gir.', () => this.goster('katil'), '')),
      b.agVar ? this._yolSec() : null, pencereDurumu(u.odul),
      el('div.alt-sira', dugme('Adını değiştir', () => this.goster('isim'), { sinif: 'dugme yalin' }), dugme('Nasıl oynanır?', () => this.nasil(), { sinif: 'dugme yalin' }), u.odul.sonMesajHazir ? dugme('Son mektup', () => this.panel('mektup'), { sinif: 'dugme', ikonu: 'zarf' }) : null)));
  }
  _yolSec() { const b = this.u.baglanti; const k = el('div.secmeli.yol-sec', { role: 'radiogroup', 'aria-label': 'Bağlantı yolu', style: { 'pointer-events': 'auto', 'margin-top': '1.1rem' } }); const ciz = () => { for (const n of k.children) n.setAttribute('aria-checked', String(n.dataset.v === b.yol)); }; for (const [v, m] of [['ag', 'Aynı ağdayız'], ['internet', 'İnternet üzerinden']]) k.append(el('button', { type: 'button', role: 'radio', 'data-v': v, onclick: () => { b.yol = v; ciz(); } }, m)); ciz(); return k; }
  nasil() {
    this.u.ui.pencere(el('div.panel', { style: { width: 'min(54rem, 86vw)' } }, el('h2', 'Nasıl oynanır?'), el('p', 'Biriniz oda kurar ve davet mesajını ötekine yollar. Öteki, mesajdaki adresi açar ya da aynı OYNA.html dosyasını kendi bilgisayarında açıp altı harfli kodu girer. Oyunu odayı kuran seçer, öteki önerir.'), el('p', 'Mikrofon şart değil: G ile baktığın yeri gösterir, T ile ifade yollar, Enter ile yazarsın. Bağlantı koparsa oyun durur ve arkadaşın dönünce kaldığı yerden sürer.'), el('div.kaydir', { style: { 'max-height': '42vh' } }, tusTablosu())));
  }
  // ---- 3a. oda kuruldu, bekleniyor ----
  _oda() {
    const { u } = this, b = u.baglanti; const kopyala = async (m, s) => u.ui.bildirim((await panoyaKopyala(m)) ? s : 'Kopyalanamadı. Metni seçip Ctrl+C’ye basabilirsin.', 'basari');
    this.durumYazi = el('span', b.hazir ? 'Arkadaşın bekleniyor. Gelince burası kendiliğinden değişecek.' : 'Oda hazırlanıyor…'); const metin = b.davet(u.odul.d.ad);
    const yerel = b.yol === 'ag' && /^(localhost|127\.)/.test(location.hostname) ? el('p', 'Arkadaşın, sunucu penceresinde “Aynı ağdan” yazan adresi kendi tarayıcısında açıp bu kodu girmeli.') : null;
    return el('div.ekran', el('div.sol-sutun.oda-kutu', el('div.ust-yazi', 'Odan hazır'), el('h2', 'Bu kodu arkadaşına yolla'), el('div.kod', { 'aria-label': 'Oda kodu ' + b.kod }, [...b.kod].map((c) => el('span', c)), dugme('Kopyala', () => kopyala(b.kod, 'Oda kodu kopyalandı.'), { sinif: 'dugme', ikonu: 'kopya' })), yerel,
      el('div.golge', el('div.kagit.davet', el('pre', metin), dugme('Davet mesajını kopyala', () => kopyala(metin, 'Davet kopyalandı. WhatsApp’ta arkadaşına yapıştır.'), { sinif: 'dugme ana', ikonu: 'kopya' }), el('span.soluk', { style: { 'margin-left': '1rem' } }, 'WhatsApp’a yapıştırman yeter.'))),
      el('div.bekleyis', NOKTALAR(), this.durumYazi), el('div.alt-sira', dugme('Vazgeç', () => u.odadanCik(), { sinif: 'dugme yalin', ikonu: 'sol' }))));
  }
  // ---- 3b. katıl ----
  _katil(v = {}) {
    const { u } = this; const k = kodDuzelt(v.kod || ''); const kutular = Array.from({ length: 6 }, (_, i) => el('input.girdi-kutu', { maxlength: '6', autocomplete: 'off', spellcheck: 'false', 'aria-label': `Kodun ${i + 1}. harfi`, autofocus: i === (v.hata ? 0 : Math.min(5, k.length)), 'data-k': 'k' + i }));
    kutular.forEach((n, i) => { n.value = k[i] || ''; });
    const deger = () => kutular.map((n) => n.value).join(''); const dagit = (s, bas) => { s = kodDuzelt(s); [...s].forEach((c, j) => { if (kutular[bas + j]) kutular[bas + j].value = c; }); kutular[Math.min(5, bas + s.length)].focus(); if (deger().length === 6 && s.length > 1) katil(); };
    kutular.forEach((n, i) => {
      n.addEventListener('input', () => { const s = kodDuzelt(n.value); n.value = s[0] || ''; if (s.length > 1) dagit(s, i); else if (s) kutular[i + 1]?.focus(); b.disabled = deger().length < 6; });
      n.addEventListener('paste', (e) => { e.preventDefault(); const t = e.clipboardData.getData('text'); const s = /[#&]oda=([A-Z0-9]{6})/i.exec(t)?.[1] || /kod[^:]*:\s*([A-Z0-9]{6})/i.exec(t)?.[1] || t; dagit(s, kodDuzelt(s).length >= 6 ? 0 : i); b.disabled = deger().length < 6; }); n.addEventListener('focus', () => n.select());
      n.addEventListener('keydown', (e) => { if (e.key === 'Backspace' && !n.value && i) { kutular[i - 1].value = ''; kutular[i - 1].focus(); e.preventDefault(); b.disabled = true; } else if (e.key === 'ArrowLeft' && i) { kutular[i - 1].focus(); e.preventDefault(); } else if (e.key === 'ArrowRight' && i < 5) { kutular[i + 1].focus(); e.preventDefault(); } });
    });
    const katil = () => { const d = deger(); if (d.length === 6) u.odayaKatil(d); }; const b = el('button.dugme.ana.buyuk', { type: 'submit', disabled: k.length < 6 || !!v.suruyor }, 'Katıl');
    return el('div.ekran', el('form.sol-sutun.oda-kutu', { onsubmit: (e) => { e.preventDefault(); katil(); } }, el('div.ust-yazi', 'Arkadaşın seni bekliyor'), el('h2', 'Oda kodunu gir'), el('div.kod-gir', kutular), u.baglanti.agVar && !v.suruyor ? this._yolSec() : null,
      v.suruyor ? el('div.bekleyis', NOKTALAR(), (this.durumYazi = el('span', 'Arkadaşının feneri aranıyor…'))) : null, v.hata ? el('div.hata-kutu', { role: 'alert' }, el('b', v.hata.baslik), v.hata.metin) : null,
      el('div.alt-sira', v.suruyor ? null : b, dugme(v.suruyor ? 'Vazgeç' : 'Geri', () => u.odadanCik(), { sinif: 'dugme yalin', ikonu: 'sol' }))));
  }
  _hata(v) { const { u } = this; return el('div.ekran', el('div.sol-sutun.oda-kutu', el('div.ust-yazi', 'Bir terslik oldu'), el('div.hata-kutu', { role: 'alert', style: { 'font-size': '1.25rem' } }, el('b', v.baslik), v.metin), el('div.alt-sira', dugme('Yeniden dene', v.tekrar, { sinif: 'dugme ana', ikonu: 'yenile' }), dugme('Fenere dön', () => u.odadanCik(), { sinif: 'dugme yalin' })))); }

  // ---- 4. lobi ----
  _kisi(p, alt, k) { return el('div.kisi', { style: { '--r': k?.fener || '#ffc866' } }, el('div.alev'), el('div', el('b', { title: p || 'Yolcu' }, p || 'Yolcu'), el('small', alt))); }
  _lobi() {
    const { u } = this, o = u.oturum, es = o.esProfil; const ses = (this.sesDugme = dugme('', () => u.sesDegis(), { sinif: 'dugme yalin ses-dugme', 'data-k': 'ses' })); this.sesYenile(); this.gecikme = el('small');
    const ikili = el('div.ikili', this._kisi(u.odul.d.ad, u.profil.kozmetik.unvan, u.profil.kozmetik), this._kisi(es?.ad, u.esKozmetik.unvan, u.esKozmetik), ses, dugme('Yaz', () => u.oyunici.sohbetAc(), { sinif: 'dugme yalin', ikonu: 'sohbet' }), dugme('Ayrıl', () => u.odadanCik(true), { sinif: 'dugme yalin', ikonu: 'cikis', 'data-k': 'ayril' }));
    this.pencereler = el('div.pencereler5'); this.ayrinti = el('div'); const e = el('div.ekran', ikili, el('div.lobi', el('div', el('div.lobi-baslik', el('h2', o.host ? 'Hangi pencereyi yakıyoruz?' : 'Pencerelere bak, birini öner'), el('div.soluk', o.host ? 'Seçimi sen yaparsın; arkadaşının önerisi pencerenin üstünde görünür.' : `Oyunu ${es?.ad || 'arkadaşın'} başlatır. Beğendiğini önerebilirsin.`)), this.pencereler), this.ayrinti));
    this.lobiCiz(); return e;
  }
  _liste(m) { const { u } = this; let l = []; try { l = m.bolumler?.(u.oturum.host ? u.odul.kayitOku(m.id) || {} : {}) || []; } catch (e) { console.warn('bolumler', m.id, e); } if (!u.oturum.host && this.esListe?.[m.id]) l = l.map((b) => ({ ...b, acik: this.esListe[m.id].includes(b.id) })); return l; }
  // host -> misafir: açık bölümler
  acikBolumler() { const c = {}; for (const m of this.u.oyunlar) c[m.id] = this._liste(m).filter((b) => b.acik !== false).map((b) => b.id); return c; }
  lobiCiz() {
    if (this.ad !== 'lobi') return; const { u } = this, o = u.oturum, d = u.odul.d; const odak = document.activeElement?.dataset?.k;
    this.pencereler.replaceChildren(...KATLAR.map((id) => { const m = u.oyunlar.find((x) => x.id === id), b = OYUN_BILGI[id], r = m?.renk || b.renk; const f = []; if (this.oneri?.id === id) f.push(el('span', { style: { '--r': (o.host ? u.esKozmetik : u.profil.kozmetik).fener } }, o.host ? [el('i', o.esProfil?.ad || 'Arkadaşın'), ' öneriyor'] : 'Önerdin')); if (!o.host && this.esSecim?.id === id) f.push(el('span', { style: { '--r': u.esKozmetik.fener } }, [el('i', o.esProfil?.ad || 'Arkadaşın'), ' bakıyor']));
      return el('button.oyun-pencere' + (this.secili === id ? '.secili' : '') + (d.biten[id] ? '.yanik' : ''), { type: 'button', style: { '--oyun': r }, 'aria-pressed': String(this.secili === id), 'data-k': 'o-' + id, onclick: () => this.oyunSec(id), svg: pencereResmi(id) }, f.length ? el('div.flama', f) : null, d.biten[id] ? el('span.bitti', { title: 'Bitirdin' }, simge('tik')) : null, el('b', m?.ad || b.ad), el('small', m?.tur || b.tur)); }));
    const id = this.secili, m = u.oyunlar.find((x) => x.id === id), b = OYUN_BILGI[id];
    if (!m) { this.ayrinti.replaceChildren(el('div.pano.oyun-ayrinti', { style: { '--oyun': b.renk } }, el('h2', b.ad), el('p', 'Bu pencere şimdilik kapalı.'))); }
    else {
      const l = this._liste(m); if (!l.some((x) => x.id === this.bolum && x.acik !== false)) this.bolum = (l.filter((x) => x.acik !== false && !d.madalya[id]?.[x.id])[0] || l.find((x) => x.acik !== false))?.id ?? null; const bl = l.find((x) => x.id === this.bolum);
      this.ayrinti.replaceChildren(el('div.pano.oyun-ayrinti', { style: { '--oyun': m.renk || b.renk } }, el('h2', m.ad), el('div.etiketler', el('span', m.tur), m.sure ? el('span', { style: { display: 'flex', gap: '.3rem', 'align-items': 'center' } }, simge('saat'), String(m.sure)) : null), el('p', m.ozet),
        l.length ? el('div.bolumler.kaydir', l.map((x, i) => el('button.bolum', { type: 'button', disabled: x.acik === false, 'aria-pressed': String(x.id === this.bolum), 'data-k': 'b-' + x.id, onclick: () => { this.bolum = x.id; this.lobiCiz(); this._bildir(); } }, el('span.no', String(i + 1)), el('div', el('b', x.ad), x.ozet ? el('small', x.acik === false ? 'Önceki bölümü bitirince açılır.' : x.ozet) : null), x.acik === false ? simge('kilit') : d.madalya[id]?.[x.id] ? el('span', { svg: madalyaResmi(d.madalya[id][x.id]) }) : null))) : null,
        o.host ? dugme(bl ? `Başla: ${bl.ad}` : 'Başla', () => u.baslat(id, this.bolum), { sinif: 'dugme ana buyuk', ikonu: 'oyna', 'data-k': 'basla' }) : dugme(this.oneri?.id === id && this.oneri.bolum === this.bolum ? 'Önerin iletildi' : `${m.ad} oynayalım de`, () => u.oner(id, this.bolum), { sinif: 'dugme ana buyuk', ikonu: 'isaret', 'data-k': 'oner' })));
    }
    if (odak) this.kok.querySelector(`[data-k="${CSS.escape(odak)}"]`)?.focus({ preventScroll: true });
  }
  oyunSec(id) { if (this.secili !== id) { this.secili = id; this.bolum = null; } this.u.sahne?.cekim('lobi', id); this.lobiCiz(); this._bildir(); }
  _bildir() { if (this.u.oturum.host) this.u.secimYolla(this.secili, this.bolum); }
  sesYenile() {
    const d = this.sesDugme; if (!d) return; const k = this.u.baglanti.konus; const [ik, m] = { kapali: ['mikyok', 'Ses kapalı'], izin: ['mik', 'İzin bekleniyor'], reddedildi: ['mikyok', 'Mikrofon kapalı'], bekliyor: ['mik', 'Ses açık, arkadaşın kapalı'], baglaniyor: ['mik', 'Ses bağlanıyor…'], konusuluyor: [k.dinle ? 'hoparlor' : 'mik', k.dinle ? 'Dinliyorsun' : 'Konuşuyorsunuz'] }[k.durum] || ['mikyok', 'Ses kapalı'];
    d.replaceChildren(simge(ik), el('span', m), ...(k.durum === 'konusuluyor' ? [el('span.seviye', el('i'))] : [])); d.style.color = k.acik ? 'var(--yosun)' : ''; d.title = k.acik ? 'Sesli konuşmayı kapat' : 'Sesli konuşmayı aç';
  }
}
