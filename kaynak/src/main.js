// Açılış, ana döngü, fener (hub) <-> oyun geçişi, ödül ve bağlantı olaylarının birleştiği yer.
import oyunlar from 'oyunlar';
import { DT } from './cekirdek/agsim.js';
import { Oturum } from './cekirdek/oturum.js';
import * as MotorM from './motor/index.js';
import * as SesM from './ses/index.js';
import { Seslendirme } from './ses/seslendirme.js';
import { ui } from './arayuz/index.js';
import { girdi } from './arayuz/girdi.js';
import { ayar, ayarOku, ayarDinle, ayarla } from './arayuz/ayarlar.js';
import { gezintiKur } from './arayuz/gezinti.js';
import { Baglanti, kodDuzelt } from './arayuz/baglanti.js';
import { Hub } from './arayuz/hub.js';
import { Oyunici, nokta3 } from './arayuz/oyunici.js';
import { FenerSahne, giydir, elFeneri } from './arayuz/fenersahne.js';
import { OYUN_BILGI } from './arayuz/resim.js';
import { ikon } from './arayuz/ikon.js';
import { Odul, KATLAR, kozmetikDogrula } from './odul/index.js';

const ses = SesM.ses || SesM.default || {};
const uyar = (yer, e) => { console.error(yer, e); };
const YAPI = (() => { try { const s = document.currentScript.textContent; let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h.toString(36) + s.length.toString(36); } catch { return ''; } })(); // iki oyuncunun dosyası birebir aynı mı?
const soz = new Seslendirme(ses); ui.sozCal = (kim, metin) => { try { return soz.soyle(kim, metin); } catch { return 0; } }; ui.sozDur = () => soz.dur();
const h = new URLSearchParams(location.hash.slice(1)); const SINAMA = { yol: h.get('yol'), oda: kodDuzelt(h.get('oda') || ''), rol: h.get('rol'), oyun: h.get('oyun') };

// ---- uygulama nesnesi: ekran modülleri yalnız bunu görür ----
const u = {
  ui, girdi, ses, soz, ayar, ayarla, oyunlar: oyunlar.filter((m) => m && KATLAR.includes(m.id)), motor: null, sahne: null, durum: 'acilis', modul: null, oyun: null, g: null,
  lobi(v) { if (u.oturum.durum === 'bagli') u.oturum.gonder({ k: 'lobi', v }); },
  // --- akış ---
  adTamam() { u.sesAc(); if (SINAMA.rol && SINAMA.oda && !u._sinandi) { u._sinandi = true; u.baglanti.yol = SINAMA.yol === 'yerel' || SINAMA.yol === 'ag' ? SINAMA.yol : 'internet'; const h = u.baglanti.hatirlanan(); if (SINAMA.rol === 'katil' && h?.kod === SINAMA.oda && !h.host && h.yol === u.baglanti.yol) u.geriDon(h); /* davetle gelen sayfayı yeniledi: kuran da yeniliyorsa sabırla bekle */ else if (SINAMA.rol === 'kur') u.odaKur(SINAMA.oda); else u.odayaKatil(SINAMA.oda); return; } u.hub.goster('ana'); },
  odaKur(kod) { u._son = () => u.odaKur(kod); u.baglanti.kur(typeof kod === 'string' ? kod : undefined); u.hub.goster('oda'); },
  odayaKatil(kod) { u._son = () => u.odayaKatil(kod); u.hub.goster('katil', { kod, suruyor: true }); u.baglanti.katil(kod); },
  geriDon(k) { u._son = () => u.geriDon(k); u.baglanti.geriDon(k); u.hub.goster(k.host ? 'oda' : 'katil', { kod: k.kod, suruyor: true }); },
  odadanCik() { u.baglanti.birak(); if (SINAMA.oda && SINAMA.yol !== 'yerel') try { history.replaceState(null, '', location.pathname + location.search); } catch { /* */ } /* yenileyince ayrıldığı odaya geri girmesin */ if (u.oyun) u.oyunKapat(); u.oyunici.kopus(null); u.oyunici.esGoster(false); u.hub.oneri = u.hub.esSecim = u.hub.esListe = null; u.hub.goster(u.odul.d.ad ? 'ana' : 'isim'); u.sahne?.kisiYenile(); },
  baslat(id, bolum) {
    const m = u.oyunlar.find((x) => x.id === id), o = u.oturum; if (!m || !o.host || o.durum !== 'bagli' || u.oyun) return false;
    o.oyunBaslat(id, { bolum: bolum ?? null, kayit: u.odul.kayitOku(id) || {}, kozmetik: [u.profil.kozmetik, u.esKozmetik] }); return true;
  },
  oner(id, bolum) { u.hub.oneri = { id, bolum }; u.lobi({ tur: 'oneri', id, bolum }); u.hub.lobiCiz(); },
  secimYolla(id, bolum) { u.lobi({ tur: 'secim', id, bolum, liste: u.hub.acikBolumler() }); },
  kozmetikDegisti() { u.profil.ad = u.odul.d.ad; u.profil.kozmetik = u.odul.kozmetik(); u.lobi({ tur: 'kozmetik', ad: u.profil.ad, kozmetik: u.profil.kozmetik }); u.sahne?.kisiYenile(); },
  fenereDon() { if (u.oturum.host) u.oturum.oyunBitir('fener'); else { u.lobi({ tur: 'don' }); ui.bildirim('İsteğin iletildi. Arkadaşın onaylayınca döneceksiniz.', 'bilgi'); } },
  finalTamam() { if (u.oturum.host) u.oturum.oyunBitir('son'); else u.lobi({ tur: 'finalTamam' }); },
  async sesDegis() { if (u.baglanti.konus.acik) { u.baglanti.konusKapat(); return; } await u.baglanti.konusAc(); },
  tamEkran() { const d = document; if (d.fullscreenElement) { d.exitFullscreen?.(); return; } d.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => navigator.keyboard?.lock?.(['Escape', 'KeyW', 'ControlLeft', 'Tab']).catch(() => {})).catch(() => ui.bildirim('Tam ekran açılamadı. F11 tuşunu dene.', 'uyari')); },
  sesAc() { try { ses.baslat?.(); } catch { /* ilk dokunuşta yeniden denenir */ } },
  nisanNoktasi() {
    try { const p = nokta3(u.g?.nisanNoktasi?.()); if (p) return p; } catch (e) { uyar('nisanNoktasi', e); }
    try { const T = u.motor.THREE, r = new T.Raycaster(), i = girdi.imlec(); r.setFromCamera(girdi.istenen ? new T.Vector2(0, 0) : new T.Vector2(i.nx, i.ny), u.motor.kamera); r.far = 150; const e = r.intersectObjects(u.motor.sahne.children, true).find((x) => x.object.visible && x.distance > 1.5 && !x.object.isPoints && !x.object.isSprite && !x.object.material?.transparent); return e ? e.point : r.ray.at(12, new T.Vector3()); } catch { return null; }
  },
  esKonumu() { try { const p = nokta3(u.g?.esKonumu?.()); if (p) return p; const o = u.sim?.oy?.[1 - u.oturum.ben]; const q = nokta3(o?.p); return q ? [q[0], q[1] + 2.1, q[2]] : null; } catch { return null; } },
};

// ---- ödül ----
let depo = null; try { depo = window.localStorage; depo.getItem('x'); } catch { depo = null; }
// Aynı bilgisayarda iki sekmeyle denemede (yol=yerel) misafir ayrı kayıt kullanır; iki sekme birbirinin ilerlemesini ezmesin.
if (depo && SINAMA.yol === 'yerel' && SINAMA.rol === 'katil') { const d = depo; depo = { getItem: (k) => d.getItem('misafir-' + k), setItem: (k, v) => d.setItem('misafir-' + k, v), removeItem: (k) => d.removeItem('misafir-' + k) }; }
u.odul = new Odul({ depo, oyunlar: u.oyunlar.map((m) => ({ id: m.id, ad: m.ad, basarimlar: m.basarimlar })) });
u.profil = { ad: u.odul.d.ad, kozmetik: u.odul.kozmetik() }; u.esKozmetik = kozmetikDogrula(null); u.oturum = new Oturum(u.profil); u.oturum.yapi = YAPI; u.ben = 0; ui.sozYok = () => !u.oyun;
const depoUyar = () => ui.bildirim('Bu tarayıcı ilerlemeni saklayamıyor (gizli pencere ya da dolu disk). Çıkmadan önce kayıt kodunu kopyala.', 'uyari', { sn: 9 });
u.odul.dinle((o) => {
  if (o.tur === 'isik') { if (u.durum === 'oyun') u.oyunici?.isikArtti(o.tane); }
  else if (o.tur === 'basarim') ui.bildirim(o.basarim.aciklama, 'basarim', { baslik: o.basarim.ad, sn: 6 });
  else if (o.tur === 'gorev') ui.bildirim(`+${o.gorev.odul} ışık`, 'basari', { baslik: `Görev tamam: ${o.gorev.ad}` });
  else if (o.tur === 'kat') u.torenler = [...(u.torenler || []), o.oyun]; else if (o.tur === 'tamFener') u.mektupBekliyor = true;
  else if (o.tur === 'depo') depoUyar();
  else if (o.tur === 'yuklendi') { u.kozmetikDegisti(); u.sahne?.pencereYenile(); }
});

// ---- bağlantı olayları ----
u.baglanti = new Baglanti(u.oturum, (ad, v) => {
  const hub = u.hub; if (!hub) return;
  if (ad === 'kod') { if (hub.ad === 'oda') hub.goster('oda'); }
  else if (ad === 'hazir') { if (hub.ad === 'oda' && hub.durumYazi) hub.durumYazi.textContent = 'Arkadaşın bekleniyor. Gelince burası kendiliğinden değişecek.'; else if (hub.ad === 'katil' && hub.durumYazi) hub.durumYazi.textContent = 'Oda bulundu mu diye bakılıyor…'; }
  else if (ad === 'yavas') { if (hub.durumYazi) hub.durumYazi.textContent = v.metin; }
  else if (ad === 'hata') {
    u.oyunici.kopus(null); if (u.oyun) u.oyunKapat(); u.sahne?.kisiYenile(); const eski = u.baglanti.host && u.baglanti.hazir && u.baglanti.kod ? { kod: u.baglanti.kod, host: true, yol: u.baglanti.yol } : null; const tekrar = () => (eski ? u.geriDon(eski) : u._son ? u._son() : hub.goster('ana')); // kuran aynı kodla dener: kod arkadaşında
    if (hub.ad === 'katil' && v.tur !== 'zaman') hub.goster('katil', { kod: hub.veri?.kod, hata: v }); else hub.goster('hata', { ...v, tekrar }); ui._cal('deny', { guc: 0.5 });
  } else if (ad === 'ses') {
    hub.sesYenile(); u.oyunici._durSes?.(); if (v.metin === 'es-acti') ui.bildirim(`${u.oturum.esProfil?.ad || 'Arkadaşın'} sesli konuşmayı açtı. Katılmak için ${u.durum === 'oyun' ? 'Esc menüsündeki “Sesli konuş”a' : 'yukarıdaki mikrofon düğmesine'} bas.`, 'baglanti', { sn: 7 }); else if (v.metin) {
      if (v.durum === 'reddedildi' && !u._sesPen?.acik) { u._sesPen = ui.pencere('<div style="width:32rem"><h2 style="font-size:2rem;margin-bottom:.6rem">Mikrofon açılamadı</h2><p class="m"></p><div class="alt-sira"><button type="button" class="ana dinle">Yalnız dinle</button><button type="button" class="yok">Sessiz devam et</button></div></div>'); const k = u._sesPen.kok; k.querySelector('.m').textContent = v.metin; k.querySelector('.dinle').onclick = () => { u._sesPen.kapat(); u.baglanti.konusAc(true); }; k.querySelector('.yok').onclick = () => u._sesPen.kapat(); } else if (v.durum !== 'reddedildi') ui.bildirim(v.metin, 'bilgi');
    }
  }
});
u.oturum.on('es', (p) => { u.esKozmetik = kozmetikDogrula(p.kozmetik); ui.adlar[1 - u.oturum.ben] = p.ad; });
u.oturum.on('durum', ({ durum, neden }) => {
  const o = u.oturum, es = o.esProfil?.ad || 'Arkadaşın'; u.ben = ui.ben = o.ben; ui.adlar = [0, 1].map((i) => (i === o.ben ? u.odul.d.ad : o.esProfil?.ad || ''));
  if (durum === 'bagli') {
    u.esKozmetik = kozmetikDogrula(o.esProfil?.kozmetik); ui.adlar[1 - o.ben] = o.esProfil?.ad || ''; u.sahne?.kisiYenile(); u._esKat = Date.now();
    if (YAPI && o.esYapi && o.esYapi !== YAPI && u.baglanti.yol !== 'yerel' && u._yapiUyari !== o.esYapi) { u._yapiUyari = o.esYapi; ui.bildirim('İkinizdeki oyun dosyası birebir aynı değil. Oynayabilirsiniz ama bir tuhaflık olursa ikiniz de en yeni dosyayı açın ya da sayfayı Ctrl+F5 ile yenileyin.', 'uyari', { sn: 14 }); }
    if (neden === 'ilk') { u.odul.olay('bulusma'); ui.bildirim(`${es} geldi. Fener ikinizi de görüyor.`, 'baglanti'); ui._cal('checkpoint', { guc: 0.6 }); }
    if (u.oyun) { // oyunun ortasında geri dönüş
      if (o.oyun) { u.oyunici.kopus('Arkadaşın geri döndü', 'Oyun onun ekranında yeniden kuruluyor. Birazdan kaldığınız yerden sürecek.'); }
    } else { u.oyunici.kopus(null); if (u.hub.ad !== 'lobi') { u.hub.goster('lobi'); } else u.hub.yenile(); }
    if (o.host) setTimeout(() => u.secimYolla(u.hub.secili, u.hub.bolum), 150);
  } else if (durum === 'koptu') u.oyunici.kopus('Bağlantı koptu', `${es} şu an ulaşılamıyor. Oyun durdu, dönünce kaldığınız yerden sürecek.`);
  else if (neden === 'ayrildi') { u.oyunici.kopus(null); if (u.oyun) u.oyunKapat(); ui.bildirim(`${u._esAd || 'Arkadaşın'} odadan ayrıldı.`, 'bilgi'); u.sahne?.kisiYenile(); u.hub.oneri = u.hub.esSecim = null; if (o.host) u.hub.goster('oda'); else { u.baglanti.birak(); u.hub.goster('ana'); } }
  if (o.esProfil) u._esAd = o.esProfil.ad;
});
u.oturum.on('sohbet', ({ kim, metin }) => { const b = kim === u.oturum.ben; u.oyunici.sohbetEkle(b ? u.odul.d.ad : u.oturum.esProfil?.ad || 'Arkadaşın', metin, (b ? u.profil.kozmetik : u.esKozmetik).fener); if (!b) ui._cal('message', { guc: 0.5 }); });
u.oturum.on('lobi', (v) => {
  if (!v || typeof v !== 'object') return; const o = u.oturum, hub = u.hub, gecerli = (x) => KATLAR.includes(x?.id); if (u.oyunici.lobiGeldi(v)) return;
  if (v.tur === 'secim' && !o.host && gecerli(v)) { hub.esSecim = { id: v.id, bolum: String(v.bolum ?? '') }; const l = v.liste; hub.esListe = l && typeof l === 'object' ? Object.fromEntries(KATLAR.filter((k) => Array.isArray(l[k])).map((k) => [k, l[k].slice(0, 40).map(String)])) : null; hub.lobiCiz(); }
  else if (v.tur === 'oneri' && o.host && gecerli(v)) { hub.oneri = { id: v.id, bolum: String(v.bolum ?? '') }; ui.bildirim(`${o.esProfil?.ad} ${u.oyunlar.find((m) => m.id === v.id)?.ad || OYUN_BILGI[v.id].ad} oynamak istiyor.`, 'baglanti'); hub.lobiCiz(); }
  else if (v.tur === 'kozmetik') { if (o.esProfil) { o.esProfil.ad = String(v.ad ?? '').slice(0, 18) || o.esProfil.ad; o.esProfil.kozmetik = v.kozmetik; } u.esKozmetik = kozmetikDogrula(v.kozmetik); u.sahne?.kisiYenile(); if (hub.ad === 'lobi' && !ui.pencereAcik) hub.yenile(); }
  else if (v.tur === 'yukleme') u.yuk?.es(v.oran); else if (v.tur === 'don' && o.host && u.oyun) u.oyunici.donusIstegi(); else if (v.tur === 'finalTamam' && o.host && u.oyun) { u._esFinal = true; clearTimeout(u._ft); u._ft = setTimeout(() => o.oyunBitir('son'), 20000); }
  else if (v.tur === 'yukhata' && u.oyun) { ui.bildirim('Oyun arkadaşının bilgisayarında açılamadı. İkiniz de sayfayı yenileyip aynı odaya dönün.', 'hata', { sn: 9 }); if (o.host) o.oyunBitir('hata'); }
});
u.oturum.on('basla', (o) => { oyunYukle(o).catch((e) => { uyar('oyun yüklenemedi', e); if (u.oyun?.no !== o.no) return; u.lobi({ tur: 'yukhata' }); ui.bildirim('Oyun açılamadı. Sayfayı yenileyip aynı odaya dönmeyi dene.', 'hata', { sn: 9 }); if (u.oturum.host) u.oturum.oyunBitir('hata'); else { u.oyunKapat(); hubaDon(); } }); });
u.oturum.on('devam', () => { u.oyunici.kopus(null); if (u.yuk) { u.yuk.es(1); u.yuk.kapat(); u.yuk = null; } if (u.oyun && u.g) { u.durum = 'oyun'; birikim = 0; u.oyunici.esGoster(true); } });
u.oturum.on('bitir', (neden) => { if (neden === 'yok') ui.bildirim('Odayı kuranın oyunu kapanmış. Son kayıttan yeniden başlayabilirsiniz.', 'uyari', { sn: 7 }); if (u.oyun) u.oyunKapat(); hubaDon(); });

// ---- oyun yaşamı ----
async function oyunYukle(o) {
  if (u.oyun) u.oyunKapat(); const m = u.oyunlar.find((x) => x.id === o.id); if (!m) throw new Error('bilinmeyen oyun ' + o.id);
  u.oyun = o; u.modul = m; u.durum = 'yukleniyor'; soz.yukle(m.id); const gecerli = () => u.oyun === o; u.hub.goster(null); ui.hepsiniKapat(); ui.temizle(); u.sahne?.kapat();
  let bolumAd = ''; try { bolumAd = m.bolumler?.(o.secenek.kayit || {})?.find((b) => b.id === o.secenek.bolum)?.ad || ''; } catch { /* */ }
  u.bolumAdi = (id) => { try { return m.bolumler(o.secenek.kayit || {}).find((b) => b.id === id)?.ad; } catch { return ''; } };
  const yuk = (u.yuk = u.oyunici.yukleme(m, bolumAd)); let son = 0; const ilerle = (x) => { yuk.ben(x); const an = performance.now(); if (x >= 1 || an - son > 200) { son = an; u.lobi({ tur: 'yukleme', oran: Math.round(x * 100) / 100 }); } }; ilerle(0.02);
  await new Promise((r) => setTimeout(r, 60)); if (!gecerli()) return; u.motor.yeniSahne();
  const oran = (a, b) => { const x = b ? a / b : a; return Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0; }; await u.motor.varlik.yukle(m.paketler || [], (a, b) => ilerle(0.05 + 0.75 * oran(a, b))); if (!gecerli()) return;
  const k = o.secenek.kozmetik || []; o.secenek.kozmetik = [kozmetikDogrula(k[0]), kozmetikDogrula(k[1])]; ui.ben = u.oturum.ben; u.odul.oturumBasla(); u._final = u._esFinal = false;
  const sim = new m.Sim({ host: u.oturum.host, ben: u.oturum.ben, tohum: o.tohum, secenek: o.secenek }); sim.kur(); u.sim = sim; sim.dinle((ad, v) => { if (u.sim === sim) try { simOlay(ad, v || {}); } catch (e) { uyar('olay ' + ad, e); } }); ilerle(0.85);
  const g = await m.gorsel({ motor: u.motor, ui, ses, girdi, sim, oturum: u.oturum, profil: u.profil, ayar, kozmetik: { giydir: (kr, kz) => giydir(u.motor.THREE, kr, kz), elFeneri: (r) => elFeneri(u.motor.THREE, r) } }); if (!gecerli()) { try { g.kapat(); } catch { /* */ } return; }
  u.g = g; try { g.girdi(DT); g.kare(DT); u.motor.isit?.(); u.motor.ciz(DT); } catch (e) { uyar('ilk kare', e); } ilerle(1); if (u.oturum.oyun) u.oturum.simBagla(sim);
}
u.oyunKapat = () => {
  const g = u.g; clearTimeout(u._ft); u.g = null; u.sim = null; u.oyun = null; u.durum = 'hub'; soz.dur(); try { g?.kapat(); } catch (e) { uyar('kapat', e); } try { ses.temizle?.(); } catch { /* */ } u.oyunici.temizle(); u.yuk?.kapat(); u.yuk = null; ui.temizle(); while (ui._pencereler.length) ui._pencereler.at(-1).kapa(); girdi.kilitle(false); girdi.dur(false); ui._durBak(); bekleyenGir = null; u.modul = null;
  try { ses.muzik?.('menu'); ses.gerilim?.(0); } catch { /* */ } u.sahne?.kur().then(() => u.sahne.kisiYenile()).catch((e) => uyar('fener sahnesi', e));
};
function hubaDon() {
  if (u.oturum.durum === 'bagli') u.hub.goster('lobi'); else u.hub.goster('ana'); if (u.oturum.host) setTimeout(() => u.secimYolla(u.hub.secili, u.hub.bolum), 200);
  const t = u.torenler || []; u.torenler = []; const sirada = () => { const id = t.shift(); if (!id) { u.hub.kok.style.opacity = 1; u.hub.kok.inert = false; u.sahne?.pencereYenile(); if (u.mektupBekliyor) { u.mektupBekliyor = false; setTimeout(() => { if (!u.oyun) u.hub.panel('mektup'); }, 900); } return; } u.hub.kok.style.transition = 'opacity .5s'; u.hub.kok.style.opacity = 0; u.hub.kok.inert = true; u.sahne?.torenBasla(id); setTimeout(() => ui.bant(`${OYUN_BILGI[id].ad} tamamlandı`, 'Bir pencere daha yandı'), 1700); setTimeout(() => (u.oyun ? null : sirada()), 6700); }; if (t.length && u.sahne) setTimeout(sirada, 500);
}
function simOlay(ad, v) {
  const { odul, oturum, modul } = u; if (!modul) return;
  if (ad === 'kaydet') { if (!odul.kayitYaz(modul.id, v.veri)) uyar('kayıt yazılamadı', modul.id); }
  else if (ad === 'basarim') { if (v.kim === undefined || v.kim === null || v.kim === oturum.ben) odul.basarimVer(modul.id, String(v.id)); }
  else if (ad === 'odul') odul.oyunIsigi(v.tane, v.neden);
  else if (ad === 'bolumSonu') {
    const s = odul.bolumBitti(modul.id, v); const isi = u.oyunici.sonuc({ bolumAd: u.bolumAdi(v.bolum), madalya: ['altin', 'gumus', 'bronz'].includes(v.madalya) ? v.madalya : 'bronz', istatistik: v.istatistik, toplanan: v.toplanan, toplam: v.toplam, ...s }); u._sonucSoz = isi; const o = u.oyun;
    if (v.son) isi.then(() => setTimeout(() => { if (u.oyun === o && !u._final && u.durum === 'oyun') u.oyunici.cikisSor(); }, 25000));
  } else if (ad === 'oyunSonu') { if (u._final) return; u._final = true; const s = odul.oyunBitti(modul.id, v), o = u.oyun; Promise.resolve(u._sonucSoz).then(() => { if (u.oyun !== o) return; u.oyunici.final({ ad: v.ad || (typeof v.son === 'string' ? v.son : ''), metin: v.metin, ...s }); if (oturum.host) u._ft = setTimeout(() => { if (u.oyun === o) oturum.oyunBitir('son'); }, 90000); }); }
}

// ---- ana döngü ----
let once = performance.now(), birikim = 0, bekleyenGir = null, sureSay = 0, hataSay = 0;
// Adımsız karelerde (144 Hz) yapılan tek seferlik basışlar kaybolmasın: bir sonraki adıma taşı.
function girBirlestir(eski, yeni) { if (!eski || !yeni || typeof yeni !== 'object') return yeni; for (const k in eski) { const e = eski[k], y = yeni[k]; if (e === true && !y) yeni[k] = true; else if (e && typeof e !== 'number' && typeof e !== 'boolean' && (y === null || y === undefined || y === false)) yeni[k] = e; } return yeni; }
function simAdimla(dt) {
  const { g, sim } = u; let gir = girBirlestir(bekleyenGir, g.girdi(dt)); if (!sim.bagli) { bekleyenGir = null; birikim = 0; return; }
  birikim = Math.min(birikim + dt, 0.34); let n = 0; while (birikim >= DT && n < 20) { if (n === 1) { girdi.kenarTemizle(); gir = g.girdi(1e-4); } sim.adim(DT, gir); birikim -= DT; n++; if (u.sim !== sim) return; } bekleyenGir = n ? null : gir;
  sureSay += dt; if (sureSay >= 60) { sureSay -= 60; u.odul.olay('dakika'); u.odul.olay('dakika:' + u.modul.id); }
}
// "Görüş açısı" ayarı: oyunların kendi kamera açıları (nişan yakınlaşması, hız) korunur, üstüne oranla genişletilir. Ara sahnelerin çekimine dokunulmaz.
function fovKur(K) {
  const asil = K.updateProjectionMatrix, D = Math.PI / 360; let son = 1; const oran = () => (u.durum === 'oyun' && !ui.sinemada ? Math.tan(ayar.fov * D) / Math.tan(70 * D) : 1);
  K.updateProjectionMatrix = function () { son = oran(); const f = this.fov; if (son !== 1) this.fov = Math.min(125, Math.atan(Math.tan(f * D) * son) / D); asil.call(this); this.fov = f; };
  return () => { if (oran() !== son) K.updateProjectionMatrix(); };
}
let fovBak = () => {};
function kare(an) {
  requestAnimationFrame(kare); let dt = (an - once) / 1000; once = an; if (!(dt > 0)) return; dt = Math.min(dt, 0.25);
  try {
    girdi.guncelle(dt); fovBak(); if (u.durum === 'oyun' && u.g) { u.oyunici.kare(dt); if (u.g && u.sim) simAdimla(dt); if (u.g) u.g.kare(dt); ui.kare(dt); if (u.motor) u.motor.ciz(dt); }
    else if (u.durum === 'hub' || u.durum === 'acilis') { if (u.hub?.ad === 'lobi' && !girdi.durdu) { if (girdi.basildi('sohbet') && !document.activeElement?.matches?.('button')) u.oyunici.sohbetAc(); else if (girdi.basildi('ifade')) u.oyunici.carkAc(); } u.sahne?.kare(dt); ui.kare(dt); if (u.sahne?.acik) { sesDinle(); u.motor.ciz(dt); } }
    sesGoster(dt); hataSay = Math.max(0, hataSay - dt * 0.2);
  } catch (e) { if (hataSay++ < 5) uyar('kare', e); }
}
const sesDinle = () => { try { const p = u.motor.kamera.position; const e = u.motor.kamera.matrixWorld.elements; ses.dinleyici?.([p.x, p.y, p.z], Math.atan2(e[8], e[10])); } catch { /* */ } };
function sesGoster(dt) { if (u.baglanti.konus.durum !== 'konusuluyor') return; u._sg = (u._sg || 0) + dt; if (u._sg < 0.08) return; u._sg = 0; const i = u.hub.sesDugme?.querySelector('.seviye i'); if (i) i.style.height = u.baglanti.sesSeviyesi() * 100 + '%'; }
// Sekme arkaya alınınca tarayıcı çizimi durdurur; eş beklemesin diye simülasyon bir işçinin saatiyle sürer.
let isci = null; const arka = () => { const an = performance.now(), dt = Math.min(0.34, (an - once) / 1000); once = an; if (u.durum === 'oyun' && u.g && u.sim) try { girdi.guncelle(dt); simAdimla(dt); } catch (e) { if (hataSay++ < 5) uyar('arka plan', e); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (isci) return; try { isci = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)']))); isci.onmessage = () => document.hidden && arka(); } catch { isci = null; } } else { isci?.terminate(); isci = null; once = performance.now(); } });
window.addEventListener('beforeunload', (e) => { if (u.durum === 'oyun' && u.oturum.durum === 'bagli' && SINAMA.yol !== 'yerel' && !navigator.webdriver) { e.preventDefault(); e.returnValue = ''; } });

// Açık sekmeye davet linki yapıştırılırsa yalnız # değişir, sayfa yenilenmez: biz yenileyelim.
window.addEventListener('hashchange', () => { if (/[#&]oda=\w/.test(location.hash) && SINAMA.yol !== 'yerel') location.reload(); });

// ---- açılış ----
const enCok = (p, ms) => Promise.race([Promise.resolve(p).catch((e) => uyar('ısıtma', e)), new Promise((r) => setTimeout(r, ms))]); // yavaş ekran kartı açılışı sonsuza dek bekletmesin
async function ac() {
  const ac = document.getElementById('acilis'); if (ac) { ac.innerHTML = `<div class="acilis-ic">${ikon('kule')}<p>Fener yakılıyor…</p></div>`; } ayarOku(); const tuval = document.getElementById('sahne'); girdi.kur(tuval);
  ui.kur({ kok: document.getElementById('arayuz'), ses }); u.oyunici = new Oyunici(u); u.hub = new Hub(u); if (KATLAR.includes(SINAMA.oyun)) u.hub.secili = SINAMA.oyun; gezintiKur({ ui, kok: ui.kokler.menu, menuAcik: () => !!u.hub.ad, geri: () => { if (['katil', 'hata'].includes(u.hub.ad)) u.odadanCik(); else if (u.hub.ad === 'isim' && u.odul.d.ad) u.hub.goster('ana'); } });
  girdi.kilitDustu = () => { if (u.durum === 'oyun' && !document.hidden) u.oyunici.duraklat(); };
  girdi.menude = () => u.durum !== 'oyun' && !!u.hub.ad;
  try { u.motor = await MotorM.motorKur(tuval, ayar); ui.kur({ motor: u.motor }); fovBak = fovKur(u.motor.kamera); }
  catch (e) { uyar('motor', e); if (ac) { ac.innerHTML = '<div class="acilis-ic" style="max-width:36rem"><p style="font-size:2rem">Görüntü motoru açılamadı</p><p style="font:400 1.2rem sans-serif;margin-top:1rem">OYNA.html dosyasını güncel Chrome ya da Edge ile aç. Sorun sürerse tarayıcı ayarlarında “Donanım hızlandırma” seçeneğini aç ve ekran kartı sürücünü güncelle.</p></div>'; } return; }
  ayarDinle((a, k) => { girdi.ayar.hassasiyet = a.hassasiyet; girdi.ayar.tersY = a.tersY; document.documentElement.style.setProperty('--altyazi', a.altyazi); try { ses.ayar?.({ ana: a.ana, muzik: a.muzik, efekt: a.efekt }); } catch { /* */ } soz.duzey(a.seslendirme); u.baglanti.sesGuc(a.konusma); if (k === 'uyarlamali' && !a.uyarlamali) try { u.motor.isleme?.olcekle?.(1); } catch (e) { uyar('çözünürlük', e); } /* kapatılınca düşürülmüş çözünürlükte takılı kalmasın */ if (k) try { (u.motor.ayarla || u.motor.ayar)?.call(u.motor, a, k); } catch (e) { uyar('motor ayarı', e); } });
  const ilk = () => { u.sesAc(); try { ses.muzik?.(u.durum === 'oyun' ? undefined : 'menu'); } catch { /* */ } window.removeEventListener('pointerdown', ilk, true); window.removeEventListener('keydown', ilk, true); }; window.addEventListener('pointerdown', ilk, true); window.addEventListener('keydown', ilk, true);
  u.sahne = new FenerSahne(u.motor, u); try { await u.motor.varlik?.yukle?.(['animasyon', 'k_Rogue', 'k_Rogue_Hooded', 'hdr_night'], () => {}); } catch (e) { uyar('karakterler', e); } try { await u.sahne.kur(); await enCok(u.motor.isit?.(), 7000); } catch (e) { uyar('fener sahnesi', e); }
  if (u.durum === 'acilis') u.durum = 'hub'; window.__sf = { get motor() { return u.motor; }, get sim() { return u.sim; }, get oturum() { return u.oturum; }, ui, ses, odul: u.odul, girdi, u, baslat: (id, bolum) => u.baslat(id, bolum) };
  requestAnimationFrame((t) => { once = t; requestAnimationFrame(kare); }); setTimeout(() => { ac?.classList.add('git'); setTimeout(() => ac?.remove(), 900); }, 250);
  if (!depo || u.odul.depoHatasi) setTimeout(depoUyar, 900); // hata daha açılırken oldu: o an dinleyen yoktu
  await u.baglanti.agYokla(); if (u.baglanti.agVar) u.baglanti.yol = 'ag';
  if (SINAMA.rol && SINAMA.oda && (SINAMA.yol === 'yerel' || u.odul.d.ad)) { if (!u.odul.d.ad) { u.profil.ad = u.odul.d.ad = SINAMA.rol === 'kur' ? 'Deniz' : 'Mert'; } u.adTamam(); } else if (SINAMA.rol && SINAMA.yol === 'internet' && navigator.webdriver) { u.profil.ad = u.odul.d.ad = SINAMA.rol === 'kur' ? 'Deniz' : 'Mert'; u.adTamam(); } else if (!u.hub.ad) u.hub.goster(u.odul.d.ad ? 'ana' : 'isim');
}
ac();
