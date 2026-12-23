// Oyun içi ortak katman: duraklatma, sohbet, ifade çarkı, G işareti, eş göstergesi, kopma ekranı, sonuç ve final.
import { el, simge, dugme, ayir } from './dom.js';
import { madalyaResmi, ikonVar } from './ikon.js';
import { pencereResmi, OYUN_BILGI } from './resim.js';
import { URUN } from '../odul/index.js';
import { ayarPaneli, tusTablosu, ayar } from './ayarlar.js';
import { girdi } from './girdi.js';

const IPUCU = ['G ile baktığın yeri arkadaşına gösterebilirsin. Mikrofon olmasa da anlaşırsınız.', 'Biriniz düşerse öteki kaldırabilir. Yanına koş.', 'T ile ifade çarkını aç: bazen bir “Bekle biraz” her şeyi çözer.', 'Esc oyunu yalnız senin ekranında duraklatır; arkadaşın oynamayı sürdürür.', 'Takılma olursa Ayarlar’dan kaliteyi bir basamak düşür.', 'Bağlantı koparsa korkma. Oyun durur, arkadaşın dönünce kaldığınız yerden sürer.', 'Günlük görevler ikinizde de aynıdır. Birlikte bitirin.', 'Bitirdiğiniz her hikâye fenerin bir penceresini yakar.'];
const ISTAT = { sure: 'Süre', olum: 'Düşme', dusme: 'Düşme', kaldirma: 'Kaldırma', dusman: 'Yenilen düşman', oldurme: 'Yenilen düşman', isabet: 'İsabet', hasar: 'Verilen hasar', para: 'Kazanç', altin: 'Altın', puan: 'Puan', hiz: 'En yüksek hız', enHiz: 'En yüksek hız', drift: 'Drift', makas: 'Makas', bag: 'Bağ', kasa: 'Kasa', gelistirme: 'Geliştirme', hasarAlinan: 'Alınan hasar', kayit: 'Kayıt', tur: 'Tur', sira: 'Sıra' };
export const sureYaz = (s) => { s = Math.max(0, Math.round(s)); const d = Math.floor(s / 60); return d >= 60 ? `${Math.floor(d / 60)} sa ${d % 60} dk` : `${d}:${String(s % 60).padStart(2, '0')}`; };
const istatYaz = (k, v) => (k === 'sure' && Number.isFinite(v) ? sureYaz(v) : typeof v === 'number' ? ayir(Math.round(v * 10) / 10) : String(v).slice(0, 24));
export const nokta3 = (p) => (p?.isVector3 ? [p.x, p.y, p.z] : Array.isArray(p) ? p.slice(0, 3) : p && Number.isFinite(p.x) ? [p.x, p.y, p.z] : null);

export class Oyunici {
  constructor(u) {
    this.u = u; const { ui } = u; this.sohbet = el('div.sohbet'); ui.kokler.ust.prepend(this.sohbet); this._isaretAn = this._ifadeAn = 0;
    this.eslik = el('div.eslik.gizli', el('span.alev'), el('b'), el('span.simge'), el('span.cubuklar', el('i'), el('i'), el('i'))); ui.kokler.soz.append(this.eslik);
    this.tikla = el('div.tikla-devam.gizli', 'Devam etmek için tıkla'); ui.kokler.soz.append(this.tikla); this.fps = el('div.fps.gizli'); ui.kokler.ust.append(this.fps); this.isikN = null;
  }
  // ---- eş göstergesi ----
  esGoster(ac) { const { u } = this; this.eslik.classList.toggle('gizli', !ac); if (ac) { this.eslik.style.setProperty('--r', u.esKozmetik.fener); this.eslik.children[1].textContent = u.oturum.esProfil?.ad || 'Arkadaşın'; this.esYenile(); } }
  esYenile() { const { oturum, baglanti } = this.u, g = oturum.gecikme; const s = this.eslik; s.children[3].dataset.g = oturum.durum !== 'bagli' ? 0 : g < 90 ? 3 : g < 200 ? 2 : 1; s.title = `Gecikme: ${g} ms`; const k = baglanti.konus, m = k.durum === 'konusuluyor' ? 'hoparlor' : k.acik ? 'mik' : null; if (this._sesIk !== m) { this._sesIk = m; s.children[2].replaceChildren(...(m ? simge(m).childNodes : [])); } }
  // ---- sohbet ----
  sohbetEkle(kim, metin, renk) { const n = el('div.satir', { style: { '--r': renk || '#ffc866' } }, el('b', kim), metin); while (this.sohbet.querySelectorAll('.satir').length > 7) this.sohbet.querySelector('.satir').remove(); const g = this.sohbet.querySelector('form'); if (g) g.before(n); else this.sohbet.append(n); setTimeout(() => n.classList.add('eski'), 9000); }
  sohbetAc() {
    const { u } = this; if (this._form || u.oturum.durum !== 'bagli') return; const g = el('input.girdi-kutu', { maxlength: '160', placeholder: 'Yaz, Enter ile yolla', 'aria-label': 'Mesaj', autocomplete: 'off' });
    const kapat = () => { if (!this._form) return; const f = this._form; this._form = null; f.remove(); this.sohbet.classList.remove('yazim'); u.ui.disDur = false; u.ui._durBak(); };
    this._form = el('form', { onsubmit: (e) => { e.preventDefault(); const m = g.value.trim(); if (m) { u.oturum.sohbet(m); u.odul.olay('sohbet'); } kapat(); } }, g); g.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); kapat(); } }); g.addEventListener('blur', () => setTimeout(kapat, 80));
    this.sohbet.append(this._form); this.sohbet.classList.add('yazim'); u.ui.disDur = true; u.ui._durBak(); setTimeout(() => g.focus(), 0);
  }
  // ---- ifade çarkı ----
  carkAc() {
    const { u } = this, { ui } = u; if (this._cark) return; const l = u.odul.kozmetik().ifade.slice(0, 12), orta = el('div.orta', 'İfade seç'); const son = () => { this._cark = null; w.kapa(); };
    const d = l.map((id, i) => { const a = -Math.PI / 2 + (i / l.length) * Math.PI * 2, x = URUN.get('ifade.' + id); return el('button.ham', { type: 'button', 'aria-label': x.ad, style: { translate: `${(Math.cos(a) * 11.2).toFixed(2)}rem ${(Math.sin(a) * 11.2).toFixed(2)}rem` }, onclick: () => { son(); this.ifadeYolla(id); }, onmouseenter: () => { orta.textContent = x.ad; }, onfocus: () => { orta.textContent = x.ad; } }, simge('i_' + id), i < 9 ? el('small.tus', String(i + 1)) : null); });
    const c = el('div.cark', orta, d); const w = (this._cark = ui._ac(c, { esc: son, odak: false, tus: (e) => { if (+e.key >= 1 && +e.key <= Math.min(9, l.length)) { son(); this.ifadeYolla(l[+e.key - 1]); } else if (e.code === 'KeyT') son(); } })); w.perde.style.background = 'radial-gradient(circle, #040d1688, transparent 60%)'; w.perde.addEventListener('mousedown', (e) => { if (e.target === w.perde) son(); }); if (girdi.kolda) d[0]?.focus();
  }
  ifadeYolla(id) { const { u } = this, an = performance.now(); if (an - this._ifadeAn < 900) return; this._ifadeAn = an; u.lobi({ tur: 'ifade', id }); u.odul.olay('ifade'); this._ifade(u.oturum.ben, id); }
  _ifade(kim, id) {
    const { u } = this, x = URUN.get('ifade.' + id); if (!x || !ikonVar('i_' + id)) return; const ben = kim === u.oturum.ben; const k = ben ? u.profil.kozmetik : u.esKozmetik; this.sohbetEkle(ben ? u.odul.d.ad : u.oturum.esProfil?.ad || 'Arkadaşın', x.soz, k.fener);
    u.ui._cal(ben ? 'pop' : 'message', { guc: 0.5 }); if (!ben) u.ui.balon('i_' + id, x.soz, () => u.esKonumu()); u.oturum.sim?.yerelOlay?.('ifade', { kim, id }); u.sahne?.ifade?.(ben ? 0 : 1, id);
  }
  // ---- G işareti ----
  isaretle() {
    const { u } = this, an = performance.now(); if (an - this._isaretAn < 350) return; const p = nokta3(u.nisanNoktasi()); if (!p) return; this._isaretAn = an; const y = p.map((x) => Math.round(x * 100) / 100); u.lobi({ tur: 'isaret', p: y }); u.odul.olay('isaret'); this._isaret(0, y);
  }
  _isaret(es, p) { const { u } = this, k = es ? u.esKozmetik : u.profil.kozmetik; u.ui.isaretci('sf-isaret-' + es, null); u.ui.isaretci('sf-isaret-' + es, { p, tur: 'isaret', renk: k.fener, metin: es ? `${u.oturum.esProfil?.ad || 'Arkadaşın'}: bak!` : 'Gösterdin', kenar: true, nabiz: true, sn: es ? 7 : 4 }); u.ui._cal('radarPing', { guc: es ? 0.6 : 0.35 }); try { u.motor?.parcacik?.('isik', p, { renk: k.fener, adet: 14 }); } catch { /* */ } }
  // ağdan gelen lobi mesajlarının oyun içi bölümü
  lobiGeldi(v) {
    if (v.tur === 'ifade') { const an = performance.now(); if (an - (this._esIfadeAn || 0) < 500) return true; this._esIfadeAn = an; this._ifade(1 - this.u.oturum.ben, String(v.id)); return true; }
    if (v.tur === 'isaret') { if (this.u.durum === 'oyun' && Array.isArray(v.p) && v.p.length === 3 && v.p.every((x) => Number.isFinite(x) && Math.abs(x) < 1e5)) this._isaret(1, v.p.slice()); return true; } return false;
  }
  // ---- duraklat ----
  duraklat() {
    const { u } = this, { ui } = u; if (this._dur || ui.pencereAcik) return; const kapat = () => { this._dur = null; w.kapa(); }; const alt = (ic) => ui.pencere(ic); const b = u.baglanti;
    const ses = dugme('', () => u.sesDegis(), { sinif: 'dugme yalin' }); this._durSes = () => { const k = b.konus; ses.replaceChildren(simge(k.acik ? 'mik' : 'mikyok'), el('span', k.acik ? 'Sesi kapat' : 'Sesli konuş')); }; this._durSes();
    const kutu = el('div.pano.duraklat', el('div.ust-yazi', u.modul?.ad || 'Son Fener'), el('h2', 'Mola'), el('div.soluk', `Oyun ${u.oturum.esProfil?.ad || 'arkadaşın'} için sürüyor.`), el('div.liste', dugme('Devam et', kapat, { sinif: 'dugme ana buyuk' }), el('div.iki', dugme('Ayarlar', () => alt(ayarPaneli()), { sinif: 'dugme', ikonu: 'ayar' }), dugme('Tuşlar', () => alt(el('div', { style: { width: 'min(44rem,80vw)' } }, el('h2', 'Tuşlar'), tusTablosu())), { sinif: 'dugme', ikonu: 'klavye' })), el('div.iki', ses, dugme('Tam ekran', () => u.tamEkran(), { sinif: 'dugme yalin', ikonu: 'tamekran' })), dugme('Fenere dön', () => { kapat(); this.cikisSor(); }, { sinif: 'dugme tehlikeli', ikonu: 'yuva' })));
    const w = (this._dur = ui._ac(kutu, { esc: kapat, ust: 'menu' })); w.kapatici = kapat; ui._cal('menuOpen', { guc: 0.4 });
  }
  cikisSor() {
    const { u } = this, host = u.oturum.host, es = u.oturum.esProfil?.ad || 'Arkadaşın'; const p = u.ui.pencere(el('div', { style: { width: '30rem', 'text-align': 'center' } }, el('h2', { style: { 'font-size': '2.2rem', 'margin-bottom': '.6rem' } }, 'Fenere dönelim mi?'), el('p', host ? `Oyun ikiniz için de biter. Son kayıt noktanız saklanır.` : `Oyunu odayı kuran bitirebilir. ${es} için bir istek yollarız.`), el('div.alt-sira', { style: { 'justify-content': 'center' } }, dugme(host ? 'Evet, dön' : 'İstek yolla', () => { p.kapat(); u.fenereDon(); }, { sinif: 'dugme ana' }), dugme('Oyunda kal', () => p.kapat(), { sinif: 'dugme' })), host ? null : el('div', { style: { 'margin-top': '1rem' } }, dugme('Odadan tamamen ayrıl', () => { p.kapat(); u.odadanCik(); }, { sinif: 'dugme tehlikeli' }))));
  }
  donusIstegi() { const { u } = this; if (this._istek?.acik) return; this._istek = u.ui.pencere(el('div', { style: { width: '30rem', 'text-align': 'center' } }, el('h2', { style: { 'font-size': '2.1rem' } }, `${u.oturum.esProfil?.ad || 'Arkadaşın'} fenere dönmek istiyor`), el('p', 'Son kayıt noktanız saklanır.'), el('div.alt-sira', { style: { 'justify-content': 'center' } }, dugme('Birlikte dönelim', () => { this._istek.kapat(); u.fenereDon(); }, { sinif: 'dugme ana' }), dugme('Biraz daha', () => { this._istek.kapat(); u.oturum.sohbet('Biraz daha oynayalım.'); }, { sinif: 'dugme' }))), { kapat: () => {} }); }
  // ---- bağlantı koptu / bekleniyor ----
  kopus(metin, alt, { cikis = true } = {}) {
    const { u } = this; if (!metin) { if (this._kop) { clearInterval(this._kop.z); this._kop.w.kapa(); this._kop = null; } return; }
    if (this._kop) { this._kop.b.textContent = metin; this._kop.a.textContent = alt; return; } const b = el('h2', metin), a = el('p', alt), s = el('span.sayi'); const bas = Date.now();
    const w = u.ui._ac(el('div.pano.kopus', { role: 'alert' }, simge('kopuk', 'dev'), b, a, el('div.bekleyis', { style: { 'justify-content': 'center' } }, el('span.nokta3', el('i'), el('i'), el('i')), s), cikis ? el('div.alt-sira', dugme('Beklemeden fenere dön', () => u.odadanCik(true), { sinif: 'dugme yalin' })) : null), { ust: 'ust' }); this._kop = { w, a, b, z: setInterval(() => { s.textContent = sureYaz((Date.now() - bas) / 1000); }, 500) }; s.textContent = '0:00';
  }
  // ---- yükleme ----
  yukleme(m, bolumAd) {
    const { u } = this, b = OYUN_BILGI[m.id] || {}; const satir = (ad) => { const i = el('i'), y = el('span.sayi', '%0'); return { n: el('div.yuk', el('span', ad), el('div.oluk', i), y), ver: (o) => { o = Math.min(1, Math.max(0, +o || 0)); i.style.transform = `scaleX(${o})`; y.textContent = '%' + Math.round(o * 100); } }; };
    const ben = satir('Sen'), es = satir(u.oturum.esProfil?.ad || 'Arkadaşın'), ip = el('div.oneri'), ipuclari = IPUCU.filter((x) => m.id !== 'bogaz' || !x.startsWith('Biriniz düşerse')); let k = Math.floor(Math.random() * ipuclari.length); const cevir = () => { ip.textContent = ipuclari[k++ % ipuclari.length]; }; cevir(); const z = setInterval(cevir, 6000);
    const n = el('div.yukleme', { style: { '--oyun': m.renk || b.renk }, svg: pencereResmi(m.id) }, el('div', el('h1', m.ad), el('div.bolum-ad', bolumAd || m.tur || ''), ben.n, es.n, ip)); u.ui.kokler.menu.append(n);
    return { ben: ben.ver, es: es.ver, kapat: () => { clearInterval(z); n.style.transition = 'opacity .6s'; n.style.opacity = 0; n.style.pointerEvents = 'none'; setTimeout(() => n.remove(), 650); } };
  }
  // ---- kazanılan ışık sayacı ----
  isikArtti(tane) { const { u } = this; let s = this.isikN; if (!s) { s = this.isikN = { t: 0, n: el('div.isik-artti', simge('isik'), el('span')) }; u.ui.kokler.soz.append(s.n); } s.t += tane; s.n.lastChild.textContent = '+' + ayir(s.t); s.n.classList.remove('git', 'zipla'); void s.n.offsetWidth; s.n.classList.add('zipla'); if (performance.now() - (this._isikSes || 0) > 90) { this._isikSes = performance.now(); u.ui._cal('xpOrb', { guc: 0.35, perde: 1 + Math.min(0.5, s.t / 200) }); } clearTimeout(s.z); s.z = setTimeout(() => { s.n.classList.add('git'); s.t = 0; }, 2600); }
  // ---- bölüm sonu kartı: en çok 10 sn; Boşluk/Enter/E ya da düğme kapatır ----
  sonuc({ bolumAd, madalya, istatistik = {}, toplanan, toplam, isik, yeniRekor, ilk }) {
    const { u } = this; this._sonuc?.(); return new Promise((bitti) => {
      const l = Object.entries(istatistik && typeof istatistik === 'object' ? istatistik : {}).filter(([k, v]) => (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v)).slice(0, 5).map(([k, v]) => [ISTAT[k] || (k[0].toLocaleUpperCase('tr') + k.slice(1).replace(/_/g, ' ')).slice(0, 24), istatYaz(k, v)]); if (toplam > 0) l.push(['Bulunan', `${toplanan || 0} / ${toplam}`]);
      const AD = { altin: 'Altın madalya', gumus: 'Gümüş madalya', bronz: 'Bronz madalya' }; const son = () => { if (!this._sonuc) return; this._sonuc = null; clearTimeout(z); w.kapa(); bitti(); }; const an = performance.now(); const elle = () => { if (performance.now() - an > 700) son(); };
      const w = u.ui._ac(el('div.golge', el('div.kagit.sonuc', { svg: madalyaResmi(madalya) }, el('div.ust-yazi', yeniRekor ? `${AD[madalya]}: yeni rekorun` : AD[madalya] || 'Bölüm bitti'), el('h2', bolumAd || 'Bölüm tamam'), l.length ? el('dl', l.map(([k, v]) => el('div', el('dt', k), el('dd', v)))) : null, el('div.kazanc', simge('isik'), `+${ayir(isik)} ışık`), el('div.alt-sira', { style: { 'justify-content': 'center' } }, dugme('Devam', elle, { sinif: 'dugme ana' })), el('div.geri-say', { style: { '--sn': '10s' } }, el('i')))), { esc: elle, tus: (e) => { if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); elle(); } } });
      const z = setTimeout(son, 10000); this._sonuc = son; u.ui._cal(madalya === 'altin' ? 'victory' : 'levelComplete', { guc: 0.6 });
    });
  }
  final({ ad, metin, isik, ilk }) {
    const { u } = this; if (this._final) return; const m = u.modul, bekle = el('div.soluk', { style: { 'margin-top': '1rem' } }); const d = dugme('Fenere dön', () => { d.disabled = true; bekle.textContent = u.oturum.host ? '' : 'Arkadaşın da hazır olunca döneceğiz…'; u.finalTamam(); }, { sinif: 'dugme ana buyuk', ikonu: 'yuva' });
    const kutu = el('div.final', { style: { '--oyun': m?.renk || '#ffc866' } }, el('div.ust-yazi', m?.ad || ''), el('h1', ad || 'Son'), el('p', metin || ''), el('div.kazanc', { style: { color: 'var(--lamba)', 'margin-bottom': '1.6rem' } }, simge('isik'), `+${ayir(isik)} ışık`, ilk ? el('span', { style: { 'margin-left': '1rem' } }, 'Fenerde yeni bir pencere yandı.') : null), d, bekle);
    const w = u.ui._ac(kutu, { ust: 'menu' }); w.perde.style.padding = 0; this._final = { kapat: () => { this._final = null; w.kapa(); } };
  }
  temizle() { this._sonuc?.(); this._final?.kapat(); this._dur?.kapatici?.(); this._cark && (this._cark.kapa(), (this._cark = null)); this._istek?.acik && this._istek.kapat(); this.kopus(null); this.esGoster(false); this.tikla.classList.add('gizli'); u0(this); }
  // ---- kare başı ----
  kare(dt) {
    const { u } = this; if ((this._t = (this._t || 0) + dt) > 0.5) { this._t = 0; this.esYenile(); }
    this.tikla.classList.toggle('gizli', !(girdi.istenen && !girdi.kilitli && !girdi.kilitYok && !girdi.durdu && !girdi.kolda && u.durum === 'oyun'));
    if (girdi.basildi('duraklat')) this.duraklat(); else if (girdi.basildi('sohbet')) this.sohbetAc(); else if (girdi.basildi('ifade')) this.carkAc(); if (girdi.basildi('isaret')) this.isaretle();
    if (ayar.fpsGoster) { this._k = (this._k || 0) + 1; this._kt = (this._kt || 0) + dt; if (this._kt > 0.5) { this.fps.textContent = `${Math.round(this._k / this._kt)} kare/sn`; this._k = this._kt = 0; } } this.fps.classList.toggle('gizli', !ayar.fpsGoster);
  }
}
const u0 = (o) => { if (o.isikN) { o.isikN.n.remove(); clearTimeout(o.isikN.z); o.isikN = null; } };
