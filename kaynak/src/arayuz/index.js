// "ui": oyunların kullandığı HUD takımı. Oyun kapanınca ui.temizle() her şeyi siler.
import './stil.css';
import { el, simge, dugme } from './dom.js';
import { ikonVar } from './ikon.js';
import { girdi } from './girdi.js';

const KISI_RENK = ['#ffc866', '#8fdccf', '#ffa58c', '#bcd98a', '#cdb4ff', '#8ec8ff'];
const SUS = '<svg class="sus" viewBox="0 0 240 18" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"><path d="M4 9.500c30-3 66 2 98-.5M138 9c32 2 66-3 98 .5M120 2.500l6 6.500-6 6.500-6-6.500z"/><circle cx="108" cy="9" r="1.300" fill="currentColor"/><circle cx="132" cy="9" r="1.300" fill="currentColor"/></svg>';
const TUR = { bilgi: ['bilgi', '#8fdccf'], basari: ['tik', '#97cf95'], uyari: ['uyari', '#ffc866'], hata: ['uyari', '#ef7d62'], isik: ['isik', '#ffc866'], basarim: ['kupa', '#ffd98a'], hediye: ['hediye', '#ffc866'], sohbet: ['sohbet', '#8fdccf'], baglanti: ['bag', '#8fdccf'], esya: ['sandik', '#e7c98b'] };
const ISARET = { gorev: ['kule', '#ffc866'], hedef: ['kule', '#ffc866'], isaret: ['isaret', '#7fe3d0'], es: ['can', '#8fdccf'], tehlike: ['tehlike', '#ef7d62'], dusman: ['tehlike', '#ef7d62'], esya: ['sandik', '#e7c98b'], kapi: ['yuva', '#ffc866'], yardim: ['i_yardim', '#ff9a7a'], etkiles: ['i_tamam', '#ffc866'], araba: ['araba', '#ff8fc0'] };
const kis = (v, a, b) => (v < a ? a : v > b ? b : v);
const NIS = {
  nokta: () => '<circle cx="24" cy="24" r="1.800" fill="currentColor"/>',
  arti: () => '<circle cx="24" cy="24" r="1" fill="currentColor"/><g class="kol"><path d="M24 17v-7"/><path d="M24 31v7"/><path d="M17 24h-7"/><path d="M31 24h7"/></g>',
  daire: () => '<circle cx="24" cy="24" r="11"/><circle cx="24" cy="24" r="1.300" fill="currentColor"/>',
  pompa: () => '<path d="M14 14a14 14 0 0 1 20 0M14 34a14 14 0 0 0 20 0"/><circle cx="24" cy="24" r="1.300" fill="currentColor"/>',
  keskin: () => '<path d="M24 4v15M24 29v15M4 24h15M29 24h15"/><circle cx="24" cy="24" r=".9" fill="#ff6a4a" stroke="none"/>',
  yay: () => '<path d="M24 12v8M24 28v4M24 35v3M24 41v2M14 20c3-3 5-4 10-4s7 1 10 4"/>',
};

class Arayuz {
  constructor() { this.kokler = {}; this._isaret = new Map(); this._can = new Map(); this._huds = new Set(); this._stiller = new Set(); this._kisi = new Map(); this._pencereler = []; this.motor = null; this.ses = null; this.ben = 0; this.adlar = ['', '']; this._zaman = new Set(); }
  kur({ kok = document.getElementById('arayuz'), motor, ses } = {}) {
    if (motor) this.motor = motor; if (ses) this.ses = ses; if (this.kok) return this; this.kok = kok;
    const k = (ad, ...c) => (this.kokler[ad] = el('div.katman.k-' + ad, ...c));
    this._karart = el('div.katman.karart'); this._sinema = el('div.katman.sinema', el('i'), el('i'));
    this._gorev = el('div.gorev.yok'); this._canlar = el('div.canlar'); this._patron = el('div.patron'); this._altyazi = el('div.altyazi', { 'aria-live': 'polite' }); this._ipucu = el('div.ipucu.gizli');
    this._bildirim = el('div.bildirimler', { role: 'status' }); this._nis = el('div.nisangah'); this._vur = el('div.vurdu', { svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><path d="M4 4l5 5M20 4l-5 5M4 20l5-5M20 20l-5-5"/></svg>' }); this._hasar = el('div.katman.hasar'); this._bekle = el('div.beklemede.gizli');
    kok.append(k('isaret'), k('hud', this._hasar, this._nis, this._vur, this._canlar, this._patron, this._gorev), k('oyun'), this._karart, this._sinema, k('soz', this._ipucu, this._altyazi, this._bekle), k('menu'), k('pencere'), k('ust', this._bildirim));
    return this;
  }
  _cal(ad, o) { try { this.ses?.cal?.(ad, o); } catch { /* ses hazır değil */ } }
  _sonra(sn, f) { const z = setTimeout(() => { this._zaman.delete(z); f(); }, sn * 1000); this._zaman.add(z); return z; }

  // ---- oyuna özel HUD ve stil ----
  hud(html = '') { const n = el('div.oyun-hud'); if (typeof html === 'string') n.innerHTML = html; else n.append(html); this.kokler.oyun.append(n); this._huds.add(n); return n; }
  stil(css) { const s = el('style'); s.textContent = css; document.head.append(s); this._stiller.add(s); return s; }

  // ---- söz ----
  kisi(ad, renk) { this._kisi.set(ad, renk); }
  _kisiRenk(ad) { if (!this._kisi.has(ad)) this._kisi.set(ad, KISI_RENK[this._kisi.size % KISI_RENK.length]); return this._kisi.get(ad); }
  altyazi(kim, metin, sn) {
    if (this.sozYok?.()) return 0; // oyun kapandı: geciken replik fenerde duyulmasın
    metin = String(metin ?? ''); if (!metin) { this._altyazi.replaceChildren(); return; }
    const soz = this.sozCal?.(kim, metin) || 0; sn = Math.max(sn || Math.max(2.2, 1.2 + metin.length / 16), soz ? soz + 0.35 : 0); const p = el('p', kim ? el('b', String(kim)) : null, metin); if (kim) p.style.setProperty('--k', this._kisiRenk(String(kim)));
    const s = this._altyazi; while (s.children.length > 1) s.firstChild.remove(); s.append(p);
    this._sonra(sn, () => { p.classList.add('git'); this._sonra(0.3, () => p.remove()); }); return sn;
  }
  diyalog(liste) {
    this._diyBitir?.(); return new Promise((bitti) => {
      let i = 0, z, acik = true; const son = () => { if (!acik) return; acik = false; clearTimeout(z); this._diyBitir = null; bitti(); }; this._diyBitir = son;
      const ilerle = () => { if (!acik) return; const s = liste[i++]; if (!s) return son(); this._altyazi.replaceChildren(); const sn = this.altyazi(s.kim, s.metin, s.sn) || 2; z = this._sonra(sn + 0.15, ilerle); }; ilerle();
    });
  }
  diyalogBitir() { this._diyBitir?.(); this.sozDur?.(); this._altyazi.replaceChildren(); }
  gorev(baslik, alt) {
    const a = (baslik || '') + '\n' + (alt || ''); if (a === this._gorevSon) return; const yeni = baslik && this._gorevBaslik !== baslik; this._gorevSon = a; this._gorevBaslik = baslik; const g = this._gorev;
    g.classList.toggle('yok', !baslik); if (!baslik) return; g.replaceChildren(simge('fener'), el('div', el('b', baslik), alt ? el('small', alt) : null));
    if (yeni) { g.classList.remove('yeni'); void g.offsetWidth; g.classList.add('yeni'); this._cal('questNew', { guc: 0.4 }); }
  }
  bildirim(metin, tur = 'bilgi', { baslik, ikon, sn = 4.5, sessiz } = {}) {
    const [ik, renk] = TUR[tur] || TUR.bilgi; const n = el('div.bildirim.' + (TUR[tur] ? tur : 'bilgi'), { style: { '--r': renk } }, simge(ikon && ikonVar(ikon) ? ikon : ik), el('div', baslik ? el('b', baslik) : null, String(metin)));
    while (this._bildirim.children.length > 4) this._bildirim.firstChild.remove(); this._bildirim.append(n);
    if (!sessiz) this._cal({ basarim: 'achievement', isik: 'coinSoft', hata: 'deny', uyari: 'notify', basari: 'confirm', hediye: 'sparkle' }[tur] || 'message', { guc: 0.5 });
    setTimeout(() => { n.classList.add('git'); setTimeout(() => n.remove(), 320); }, sn * 1000); return n;
  }
  ipucu(tus, metin) {
    if (!tus || !metin) { if (this._ipSon) { this._ipSon = null; this._ipucu.classList.add('gizli'); } return; }
    const t = girdi.etiket(tus), a = t + '|' + metin; if (a === this._ipSon) return; this._ipSon = a; this._ipucu.replaceChildren(el('span.tus', t), el('span', String(metin))); this._ipucu.classList.remove('gizli');
  }
  bant(ust, alt) { this._bant?.remove(); this.bekleme(null); const n = (this._bant = el('div.bant', ust ? el('div.ust-yazi', String(ust)) : null, alt ? el('h1', String(alt)) : null)); n.insertAdjacentHTML('beforeend', SUS); this.kokler.soz.append(n); this._sonra(4.4, () => n.remove()); }
  sinema(ac) { this.sinemada = !!ac; this._sinema.classList.toggle('acik', !!ac); this.kokler.hud.style.opacity = ac ? 0 : 1; this.kokler.hud.style.transition = 'opacity .4s'; }
  bekleme(metin) { const b = this._bekle; b.classList.toggle('gizli', !metin); if (metin) b.replaceChildren(el('span.nokta3', el('i'), el('i'), el('i')), el('span', metin)); }

  // ---- seçim ve pencere ----
  secim(baslik, secenekler, { bekle, kapat } = {}) {
    this.bekleme(null); return new Promise((bitti) => {
      let acik = true; const sec = (s) => { if (!acik) return; acik = false; this._cal('confirm', { guc: 0.6 }); kapa(); if (bekle) { this.bekleme(bekle); this._sonra(90, () => this.bekleme(null)); } bitti(s); };
      const kartlar = secenekler.map((s, i) => el('button.dugme.kart', { type: 'button', onclick: () => sec(s.id), disabled: !!s.kapali }, el('span.tus', String(i + 1)), el('b', s.ad), s.alt ? el('small', s.alt) : null));
      const kutu = el('div.pano.secim', el('h2', baslik), el('div.sec' + (secenekler.length > 4 ? '.cok' : ''), kartlar));
      const { kapa } = this._ac(kutu, { esc: kapat ? () => sec(null) : null, tus: (e) => { const n = +e.key; if (n >= 1 && n <= kartlar.length && !kartlar[n - 1].disabled) sec(secenekler[n - 1].id); } });
    });
  }
  // html: kendi yazdığın sabit metin; ağdan gelen metni sonradan textContent ile koy.
  pencere(html, { kapat = true, sinif = '', odak = true } = {}) {
    const ic = el('div.ic'); if (typeof html === 'string') ic.innerHTML = html; else ic.append(html); const kutu = el('div.pano.pencere', ic); if (sinif) kutu.classList.add(...sinif.split(' '));
    const bitir = () => { if (!o.acik) return; o.acik = false; kapa(); if (typeof kapat === 'function') kapat(); };
    if (kapat !== false) kutu.append(dugme('', bitir, { sinif: 'dugme kare kapat', ikonu: 'carpi', baslik: 'Kapat' }));
    const o = { kok: ic, kutu, acik: true, kapat: bitir }; const { kapa, perde } = this._ac(kutu, { esc: kapat !== false ? bitir : null, odak }); if (sinif) perde.classList.add(...sinif.split(' ')); return o;
  }
  // Ortak pencere yığını: açıkken oyun girdisi durur, fare serbesttir; Esc en üsttekini kapatır.
  _ac(kutu, { esc, tus, odak = true, ust = 'pencere' } = {}) {
    const perde = el('div.perde', kutu); const kayit = { perde, esc, tus, an: performance.now() }; this._oncekiOdak ??= document.activeElement; this.kokler[ust].append(perde); this._pencereler.push(kayit); this._durBak();
    if (odak) setTimeout(() => { if (perde.isConnected && !document.activeElement?.closest?.('.sohbet form') && !perde.contains(document.activeElement)) (perde.querySelector('[autofocus],.ana:not(:disabled)') || perde.querySelector('button:not(:disabled):not(.kapat),input'))?.focus({ preventScroll: true }); }, 30);
    kayit.kapa = () => { perde.remove(); this._pencereler = this._pencereler.filter((x) => x !== kayit); this._durBak(); if (!this._pencereler.length) { this._oncekiOdak?.isConnected && this._oncekiOdak.focus?.({ preventScroll: true }); this._oncekiOdak = null; } }; return kayit;
  }
  get pencereAcik() { return this._pencereler.length > 0; }
  // Dışarıdan toplu kapatma: pencerenin kendi kapanış işini de yaptırır (dükkân vitrini, zamanlayıcılar...).
  hepsiniKapat() { while (this._pencereler.length) { const p = this._pencereler.at(-1); try { p.esc?.(); } catch (e) { console.warn('pencere', e); } if (this._pencereler.includes(p)) p.kapa(); } }
  geri() { const p = this._pencereler.at(-1); if (!p) return false; if (p.esc && performance.now() - p.an > 250) p.esc(); return true; }
  _durBak() { document.body.classList.toggle('pencerede', this.pencereAcik); girdi.dur(this.pencereAcik || !!this.disDur); }

  // ---- savaş ve durum ----
  // kim: 0/1 oyuncu sırası, 'ben', 'es' ya da 'patron'. oran 0..1; null = kaldır.
  can(kim, oran, ad) {
    const an = kim === 'patron' ? 'patron' : kim === 'ben' || kim === this.ben ? 'ben' : kim === 'es' || kim === 1 - this.ben ? 'es' : String(kim); let c = this._can.get(an);
    if (oran === null || oran === undefined) { c?.n.remove(); this._can.delete(an); return; }
    if (!c) { const i = el('i'), iz = el('i.iz'), ae = el('span'), y = el('em'); c = { n: el('div.can.' + (an === 'ben' ? 'ben' : an === 'patron' ? 'dev' : 'es'), ae, y, el('div.oluk', iz, i)), i, iz, ae, y }; this._can.set(an, c); (an === 'patron' ? this._patron : this._canlar)[an === 'ben' ? 'append' : 'prepend'](c.n); }
    oran = kis(+oran || 0, 0, 1); const yaz = ad ?? (an === 'ben' ? this.adlar[this.ben] : an === 'es' ? this.adlar[1 - this.ben] : '');
    if (c.yaz !== yaz) c.ae.textContent = c.yaz = yaz; if (c.oran !== oran) { c.oran = oran; c.i.style.transform = c.iz.style.transform = `scaleX(${oran})`; c.y.textContent = '%' + Math.ceil(oran * 100); c.n.classList.toggle('az', oran < 0.3 && an !== 'patron'); }
  }
  nisangah(tur, { acik = 0, renk } = {}) {
    if (tur !== this._nisTur) { this._nisTur = tur; this._nis.innerHTML = tur ? `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round">${(NIS[tur] || NIS.nokta)()}</svg>` : ''; this._nisKol = [...this._nis.querySelectorAll('.kol path')]; this._nisAcik = -1; }
    if (tur && renk !== this._nisRenk) { this._nisRenk = renk; this._nis.style.color = renk || ''; const s = this._nis.firstChild; if (s) s.style.color = renk || ''; }
    if (this._nisKol?.length && acik !== this._nisAcik) { this._nisAcik = acik; const d = acik * 14; [[0, -d], [0, d], [-d, 0], [d, 0]].forEach(([x, y], i) => this._nisKol[i].setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)); }
  }
  vurdu(kritik) { const v = this._vur; v.classList.remove('ani'); v.classList.toggle('kritik', !!kritik); void v.offsetWidth; v.classList.add('ani'); }
  // yon: bakışa göre açı (radyan; 0 ön, + sağ). Verilmezse tüm kenarlar.
  hasar(yon) {
    const n = Number.isFinite(yon) ? el('i', { style: { rotate: yon + 'rad' }, svg: '<svg viewBox="0 0 100 100"><path d="M26 13C40 3 60 3 74 13 60 8.500 40 8.500 26 13z" fill="#ff4a33"/></svg>' }) : el('div.kenar');
    while (this._hasar.children.length > 5) this._hasar.firstChild.remove(); this._hasar.append(n); this._sonra(0.9, () => n.remove());
  }
  // karart('#000', 1) -> ekran kararır; karart(null, 1) -> açılır. Bitince çözülen Promise döner.
  karart(renk, sn = 0.6) { const k = this._karart; k.style.transition = `opacity ${sn}s`; if (renk) k.style.background = renk; void k.offsetWidth; k.style.opacity = renk ? 1 : 0; return new Promise((r) => setTimeout(r, sn * 1000)); }

  // ---- dünyadaki işaretçiler ----
  // p: [x,y,z] | Vector3 | Object3D | () => p.  kenar:true -> ekran dışındaysa kenarda okla göster.
  isaretci(id, o) {
    let m = this._isaret.get(id); if (!o) { m?.n.remove(); this._isaret.delete(id); return; }
    const tur = ISARET[o.tur] ? o.tur : 'gorev', renk = o.renk || ISARET[tur][1];
    if (!m || m.tur !== tur || m.renk !== renk || m.kucuk !== !!o.kucuk) { m?.n.remove(); const ad = el('span.ad'), uz = el('small'), ok = el('div.ok', { svg: '<svg viewBox="0 0 60 60" width="100%" height="100%"><path d="M58 30 48 23v14z" fill="currentColor"/></svg>' }); m = { tur, renk, kucuk: !!o.kucuk, ad, uz, ok, n: el('div.isaretci', { style: { '--r': renk } }, ok, simge(o.ikon && ikonVar(o.ikon) ? o.ikon : ISARET[tur][0]), ad, uz) }; if (o.kucuk) m.n.classList.add('kucuk'); if (o.nabiz) m.n.classList.add('nabiz'); this.kokler.isaret.append(m.n); this._isaret.set(id, m); }
    m.p = o.p; m.kenar = o.kenar !== false; m.uzaklik = o.uzaklik !== false; if (m.metin !== o.metin) m.ad.textContent = m.metin = o.metin || '';
    if (o.sn) { clearTimeout(m.z); m.z = this._sonra(o.sn, () => { if (this._isaret.get(id) === m) this.isaretci(id, null); }); }
  }
  _yer(p, v) { if (typeof p === 'function') p = p(); if (!p) return null; if (p.isObject3D) return p.getWorldPosition(v); if (Array.isArray(p)) return v.set(p[0], p[1], p[2]); return Number.isFinite(p.x) ? v.set(p.x, p.y, p.z) : null; }
  // Dünya noktası -> ekran (motor.ekrana'dan bağımsız; arkadaki noktalar için yön de verir).
  ekranYeri(p) {
    const T = this.motor?.THREE, k = this.motor?.kamera; if (!T || !k) return null; this._v ||= new T.Vector3(); const w = this._yer(p, this._v); if (!w) return null;
    const uz = w.distanceTo(k.position); w.applyMatrix4(k.matrixWorldInverse); const arka = w.z > -0.05; const vx = w.x, vy = w.y; w.applyMatrix4(k.projectionMatrix);
    return { x: (w.x * 0.5 + 0.5) * innerWidth, y: (0.5 - w.y * 0.5) * innerHeight, arka, vx, vy, uz, gorunur: !arka && Math.abs(w.x) < 1 && Math.abs(w.y) < 1 };
  }
  kare() {
    const W = innerWidth, H = innerHeight, pay = H * 0.085;
    for (const m of this._isaret.values()) {
      const e = this.ekranYeri(m.p); if (!e) { m.n.style.display = 'none'; continue; } let { x, y } = e; const disi = e.arka || x < pay || x > W - pay || y < pay || y > H - pay * 1.6;
      if (disi && !m.kenar) { if (!e.gorunur) { m.n.style.display = 'none'; continue; } }
      else if (disi) { let dx = e.arka ? e.vx : x - W / 2, dy = e.arka ? -e.vy : y - H / 2; if (e.arka && Math.hypot(dx, dy) < 1e-3) dy = 1; if (e.arka) dy = Math.max(dy, Math.abs(dx) * 0.25); const o = Math.min((W / 2 - pay) / Math.max(1e-6, Math.abs(dx)), (H / 2 - pay * (dy > 0 ? 1.7 : 1)) / Math.max(1e-6, Math.abs(dy))); x = W / 2 + dx * o; y = H / 2 + dy * o; m.ok.style.rotate = Math.atan2(dy, dx) + 'rad'; }
      if (m.disi !== disi) { m.disi = disi; m.n.classList.toggle('kenarda', disi && m.kenar); } m.n.style.display = ''; m.n.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateX(-50%)`;
      const u = m.uzaklik && e.uz > 4 ? Math.round(e.uz) + ' m' : ''; if (m.u !== u) m.uz.textContent = m.u = u;
    }
    if (this._balon) { const b = this._balon, e = b.p && this.ekranYeri(b.p); const x = e && !e.arka ? kis(e.x, W * 0.1, W * 0.9) : W * 0.86, y = e && !e.arka ? kis(e.y, H * 0.16, H * 0.8) : H * 0.2; b.n.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
  }
  // Eşin ifadesi: başının üstünde (p verilirse) ya da sağ üstte konuşma balonu.
  balon(ikonu, metin, p) { this._balon?.n.remove(); const n = el('div.balon', el('div', simge(ikonu), el('span', metin))); this.kokler.isaret.append(n); const b = (this._balon = { n, p }); this.kare(); setTimeout(() => { n.classList.add('git'); setTimeout(() => { n.remove(); if (this._balon === b) this._balon = null; }, 300); }, 3200); }

  // Oyun kapanırken: HUD, işaretçi, pencere, zamanlayıcı ve stillerin tümünü sil.
  temizle() {
    this._diyBitir?.(); for (const z of this._zaman) clearTimeout(z); this._zaman.clear(); for (const p of [...this._pencereler]) if (p.perde.parentNode === this.kokler.pencere) { p.kapa(); }
    for (const n of this._huds) n.remove(); this._huds.clear(); for (const s of this._stiller) s.remove(); this._stiller.clear(); for (const m of this._isaret.values()) m.n.remove(); this._isaret.clear(); for (const c of this._can.values()) c.n.remove(); this._can.clear();
    this._altyazi.replaceChildren(); this._hasar.replaceChildren(); this._bant?.remove(); this.gorev(null); this.ipucu(null); this.nisangah(null); this.bekleme(null); this.sinema(false); this.karart(null, 0.3); this._kisi.clear();
  }
}
export const ui = new Arayuz();
export default ui;
