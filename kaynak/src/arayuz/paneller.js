// Fenerdeki paneller: dükkân, başarımlar, seyir defteri (günlük), kayıt kodu, son mektup.
import { el, simge, dugme, ayir, panoyaKopyala } from './dom.js';
import { TURLER, URUNLER, COKLU, KATLAR } from '../odul/index.js';
import { OYUN_BILGI } from './resim.js';

export const isikYaz = (n) => el('span.odulu', simge('isik'), el('span.sayi', ayir(n)));
export function dukkanPaneli({ odul, bildir, degisti, onizle }) {
  const kese = el('div.isik-kese'), izgara = el('div.urunler.kaydir'), ozet = el('p.soluk'), sekme = el('div.sekmeler', { role: 'tablist' }); let tur = 'fener';
  const ciz = () => {
    kese.replaceChildren(simge('isik'), el('span.sayi', ayir(odul.d.isik))); const t = TURLER.find((x) => x.id === tur); ozet.textContent = t.ozet; for (const b of sekme.children) b.setAttribute('aria-selected', String(b.dataset.t === tur));
    izgara.replaceChildren(...URUNLER.filter((u) => u.tur === tur).map((u) => {
      const sahip = odul.sahipMi(u.id), takili = odul.d.takili[u.tur] === u.id, kilit = sahip ? null : odul.kilit(u), kisa = u.id.split('.')[1];
      const sec = () => { if (sahip) { odul.tak(u.id); degisti(); ciz(); return; } const s = odul.satinAl(u.id); if (s.tamam) { bildir(`${u.ad} artık senin.`, 'basari', { baslik: 'Dükkân' }); degisti(); } else if (s.neden === 'isik') bildir(`${ayir(s.eksik)} ışık daha lazım. Bölüm bitirince ve günlük görevlerle kazanırsın.`, 'uyari'); ciz(); };
      const d = tur === COKLU && sahip ? el('small', 'Çarkında') : takili ? el('small', 'Üzerinde') : kilit ? el('small', kilit) : dugme(sahip ? 'Kuşan' : ayir(u.fiyat), sec, { sinif: 'dugme' + (sahip ? ' yalin' : odul.d.isik >= u.fiyat ? ' ana' : ''), ikonu: sahip ? undefined : 'isik', 'data-u': u.id });
      return el('div.urun' + (takili ? '.takili' : '') + (kilit ? '.kilitli' : ''), { style: u.renk ? { '--r': u.renk } : {}, onmouseenter: () => onizle?.(u), onfocusin: () => onizle?.(u) }, el('div.ornek', simge(tur === 'ifade' ? 'i_' + kisa : kilit ? 'kilit' : tur)), el('b', u.ad), u.soz ? el('small', `“${u.soz}”`) : null, d);
    }));
  };
  for (const t of TURLER) sekme.append(el('button.sekme', { type: 'button', role: 'tab', 'data-t': t.id, onclick: () => { tur = t.id; izgara.scrollTop = 0; ciz(); } }, simge(t.id), t.ad)); ciz();
  return el('div.panel.dukkan', el('div.bas', el('h2', 'İskele Dükkânı'), kese), el('div.soluk', 'Burada yalnız oyunda kazandığın ışık geçer; gerçek para yoktur.'), sekme, ozet, izgara);
}
export function basarimPaneli({ odul }) {
  const l = odul.basarimListesi();
  return el('div.panel', el('div.bas', el('h2', 'Başarımlar'), el('span.ust-yazi', `${l.acik} / ${l.toplam}`)), el('div.basarimlar.kaydir', { tabindex: '0' }, l.gruplar.filter((g) => g.liste.length).map((g) => el('section', { style: { '--r': OYUN_BILGI[g.id]?.renk || '#ffc866' } },
    el('h3', g.ad, el('small', `${g.liste.filter((b) => b.acik).length} / ${g.liste.length}`)), el('div.basarim-izgara', g.liste.map((b) => el('div.basarim-kart' + (b.acik ? '.acik' : ''), simge(b.acik ? 'kupa' : 'kilit'), el('div', el('b', b.gizli && !b.acik ? 'Gizli başarım' : b.ad), el('small', b.gizli && !b.acik ? 'Oynadıkça ortaya çıkar.' : b.aciklama)))))))));
}
export function gunlukPaneli({ odul, degisti }) {
  const sol = el('div.kagit.hediye-kutu'), sag = el('div');
  const ciz = () => {
    const h = odul.hediyeDurumu(), s = h.var ? h.seri - 1 : h.seri, dolu = s % 7 || (s && !h.var ? 7 : 0);
    sol.replaceChildren(el('h3', h.var ? 'Bugünün hediyesi' : 'Hediyeni aldın'), el('div.buyuk-sayi', h.var ? `+${h.miktar}` : simge('tik')), el('div', h.var ? 'ışık' : 'Yarın yine uğra; fener seni bekler.'), el('div.seri', Array.from({ length: 7 }, (_, i) => el('i' + (i < dolu ? '.dolu' : '')))),
      el('div.soluk', h.kirildi ? 'Uzun zaman oldu. Seri yeniden başlıyor, dert değil.' : s > 0 ? `${s} günlük seri. En uzun: ${h.enUzun} gün.` : 'Her gün uğradıkça hediye büyür; 7. gün sürprizli.'), h.var ? el('div.alt-sira', { style: { 'justify-content': 'center' } }, dugme('Hediyeyi al', () => { odul.hediyeAl(); degisti(); ciz(); }, { sinif: 'dugme ana', ikonu: 'hediye' })) : '');
    sag.replaceChildren(el('h3', { style: { 'font-size': '1.8rem', 'margin-bottom': '.3rem', color: '#fff1d2' } }, 'Bugünün görevleri'), el('p.soluk', { style: { margin: '0 0 .9rem' } }, 'Görevler herkeste aynıdır; arkadaşınla birlikte tamamla. Gece yarısı yenilenir.'), ...odul.gorevler().map((g) => el('div.gorev-kart' + (g.bitti ? '.bitti' : ''), el('b', g.ad), g.bitti ? simge('tik') : isikYaz(g.odul), el('div.oluk', el('i', { style: { width: (g.n / g.hedef) * 100 + '%' } })), el('small.soluk', g.bitti ? 'Tamamlandı' : `${g.n} / ${g.hedef}`))));
  };
  ciz(); return el('div.panel', el('div.bas', el('h2', 'Seyir Defteri')), el('div.gunluk', sol, sag));
}
export function kayitPaneli({ odul, bildir, kapat }) {
  const cikis = el('textarea.kod-alan', { readonly: true, 'aria-label': 'Kayıt kodun', onfocus: () => cikis.select() }), giris = el('textarea.kod-alan', { placeholder: 'SF1. ile başlayan kodu buraya yapıştır', 'aria-label': 'Kayıt kodunu yapıştır' }), sonuc = el('div');
  cikis.value = 'Hazırlanıyor…'; odul.kodVer().then((k) => { cikis.value = k; }).catch(() => { cikis.value = 'Kod üretilemedi. Sayfayı yenileyip yeniden dene.'; });
  const N = { bicim: 'Bu bir Son Fener kayıt koduna benzemiyor. Kod “SF1.” ile başlar.', eksik: 'Kodun bir kısmı eksik ya da değişmiş. Tamamını kopyaladığından emin ol.', bozuk: 'Kod okunamadı. Öteki bilgisayarda yeniden üret.', surum: 'Kod daha yeni bir sürümden. Önce OYNA.html dosyanı güncelle.' };
  const oku = async () => { const r = await odul.kodOku(giris.value); if (!r.tamam) { sonuc.replaceChildren(el('div.hata-kutu', el('b', 'Kod yüklenemedi'), N[r.neden] || N.bozuk)); return; } const o = r.ozet; sonuc.replaceChildren(el('div.geri-don', { style: { margin: '1rem 0 0' } }, el('div', el('b', o.ad || 'Adsız yolcu'), `${ayir(o.isik)} ışık, ${o.basarim} başarım, ${o.kat} yanan pencere. Bu bilgisayardaki ilerlemenin yerine geçecek.`), dugme('Yükle', () => { r.uygula(); bildir('Kayıt yüklendi.', 'basari'); kapat(); }, { sinif: 'dugme ana' }))); };
  return el('div.panel', { style: { width: 'min(52rem, 86vw)' } }, el('div.bas', el('h2', 'İlerlemeni taşı')), el('p', 'Başka bilgisayarda kaldığın yerden sürmek için kodunu kopyala, orada aynı pencereye yapıştır.'), cikis, el('div.alt-sira', { style: { margin: '.7rem 0 1.4rem' } }, dugme('Kodu kopyala', async () => bildir((await panoyaKopyala(cikis.value)) ? 'Kod kopyalandı.' : 'Kopyalanamadı; kodu seçip Ctrl+C’ye bas.', 'basari'), { sinif: 'dugme', ikonu: 'kopya' })), giris, el('div.alt-sira', { style: { margin: '.7rem 0 0' } }, dugme('Kodu denetle', oku, { sinif: 'dugme' })), sonuc);
}
export function sonMektup({ ad, es, kapat }) {
  return el('div.kagit.mektup.kaydir', el('div.ust-yazi', { style: { color: '#a0591c' } }, 'Fener odasında, lambanın altında bulundu'), el('h2', 'Son bekçiye'),
    el('p', 'Bir feneri yakan şey gaz değildir, fitil de değildir. Birinin karanlıkta geleceğine inanmaktır.'),
    el('p', 'Beş pencereden baktınız. Birinde denizden dönmeyen birini uğurladınız. Birinde gönderilmemiş mektupları okudunuz. Birinde silinmiş adları yüksek sesle söylediniz. Birinde yer ikiye yetmezken üçüncüyü düşündünüz. Birinde de sabaha kadar yan yana sürdünüz.'),
    el('p', 'Hepsinde aynı şeyi yaptınız: biriniz karanlığa yürüdü, ötekiniz ışık tuttu. Sonra yer değiştirdiniz.'),
    el('p', 'Bu fenerin defterine son satırı ben yazacaktım. Vazgeçtim. Sayfayı size bırakıyorum.'),
    el('p.imza', 'Işığı açık bırakın.'), el('hr.cizgi'), el('p', { style: { 'text-align': 'center' } }, 'Nöbet defteri: ', el('b', ad || 'Adsız yolcu'), es ? ' ve ' : '', es ? el('b', es) : ''), el('div.alt-sira', { style: { 'justify-content': 'center' } }, dugme('Defteri kapat', kapat, { sinif: 'dugme ana' })));
}
export const pencereDurumu = (odul) => el('div.fener-durum', el('div.pencereler', { 'aria-hidden': 'true' }, KATLAR.map((k) => el('i' + (odul.d.biten[k] ? '.yanik' : ''), { style: { '--r': OYUN_BILGI[k].renk } }))), el('span', odul.katSayisi() === 5 ? 'Fener tamamen yanıyor.' : odul.katSayisi() ? `Fenerin ${odul.katSayisi()} penceresi yanıyor. Kalan: ${5 - odul.katSayisi()}.` : 'Fenerin beş penceresi de karanlık. Her hikâye birini yakar.'));
