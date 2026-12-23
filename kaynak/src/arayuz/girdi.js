// Klavye + fare + oyun kolu. Eylem adları sözleşmedeki gibidir. Menü/sohbet açıkken (girdi.dur(true)) her şey sıfır döner.
export const EYLEMLER = {
  ileri: ['KeyW', 'ArrowUp'], geri: ['KeyS', 'ArrowDown'], sol: ['KeyA', 'ArrowLeft'], sag: ['KeyD', 'ArrowRight'],
  zipla: ['Space'], kos: ['ShiftLeft', 'ShiftRight'], egil: ['ControlLeft', 'KeyC'], etkiles: ['KeyE'],
  yetenek1: ['KeyQ'], yetenek2: ['KeyR'], yetenek3: ['KeyF'], ates: ['Fare0'], nisan: ['Fare2'], isaret: ['KeyG', 'Fare1'],
  envanter: ['Tab', 'KeyI'], duraklat: ['Escape'], 1: ['Digit1', 'Numpad1'], 2: ['Digit2', 'Numpad2'], 3: ['Digit3', 'Numpad3'], 4: ['Digit4', 'Numpad4'], 5: ['Digit5', 'Numpad5'],
  sohbet: ['Enter', 'NumpadEnter'], ifade: ['KeyT'],
};
const TUS = new Map(); for (const e in EYLEMLER) for (const t of EYLEMLER[e]) TUS.set(t, e);
// Standart kol düzeni: düğme -> eylem
const KOL = { 0: 'zipla', 1: 'egil', 2: 'etkiles', 3: 'yetenek1', 4: 'yetenek2', 5: 'yetenek3', 6: 'nisan', 7: 'ates', 8: 'envanter', 9: 'duraklat', 10: 'kos', 11: 'isaret', 12: '1', 13: 'ifade', 14: '2', 15: '3' };
const ETIKET = { ileri: 'W', geri: 'S', sol: 'A', sag: 'D', zipla: 'Boşluk', kos: 'Shift', egil: 'C', etkiles: 'E', yetenek1: 'Q', yetenek2: 'R', yetenek3: 'F', ates: 'Sol tık', nisan: 'Sağ tık', isaret: 'G', envanter: 'Tab', duraklat: 'Esc', sohbet: 'Enter', ifade: 'T' };
const KOL_ETIKET = { zipla: 'A', egil: 'B', etkiles: 'X', yetenek1: 'Y', yetenek2: 'LB', yetenek3: 'RB', nisan: 'LT', ates: 'RT', envanter: 'View', duraklat: 'Menü', kos: 'L3', isaret: 'R3', ifade: 'Yön aşağı', 1: 'Yön yukarı', 2: 'Yön sol', 3: 'Yön sağ' };
const ikili = (x, y, ek) => Object.assign([x, y], { x, y }, ek);
const olu = (v, e = 0.16) => { const m = Math.abs(v); return m < e ? 0 : Math.sign(v) * (m - e) / (1 - e); };

class Girdi {
  constructor() {
    this.ayar = { hassasiyet: 1, tersY: false };
    this.basili = new Set(); this.yeni = new Set(); this.kalkan = new Set(); this._bekYeni = new Set(); this._bekKalkan = new Set();
    this._dx = 0; this._dy = 0; this._fx = 0; this._fy = 0; this._tk = 0; this._teker = 0; this._im = [0, 0];
    this.kolda = false; this._kol = []; this._cubuk = [0, 0, 0, 0]; this._tetik = [0, 0];
    this.istenen = false; this.kilitli = false; this.kilitYok = false; this.durdu = false; this._sonKilit = 0;
    this.kilitDustu = null;   // (fn) kilit kullanıcı tarafından (Esc) bırakılınca
    this.kilitDegisti = null; // (fn) her değişimde
    this.menude = null;       // () => bool: penceresiz menü ekranı açık mı (oyun kolu orada da gezinsin)
    this.menuOlay = null;     // (eylem) menü açıkken kolun ürettiği gezinme olayları
  }
  kur(tuval) {
    this.tuval = tuval; const w = window, d = document;
    const yazi = (e) => e.target?.closest?.('input,textarea,select,[contenteditable]');
    w.addEventListener('keydown', (e) => {
      if (e.isComposing) return; this._kolda(false); const ey = TUS.get(e.code); if (!ey) return;
      if (this.durdu || yazi(e)) return;
      if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) || (e.ctrlKey && e.code !== 'KeyC')) e.preventDefault();
      if (!e.repeat) this._bas(ey);
    });
    w.addEventListener('keyup', (e) => { const ey = TUS.get(e.code); if (ey && !EYLEMLER[ey].some((t) => t !== e.code && this._ham?.has(t))) this._birak(ey); });
    d.addEventListener('mousedown', (e) => {
      this._kolda(false); if (this.durdu || e.target !== this.tuval) return;
      if (this.istenen && !this.kilitli && !this.kilitYok) { this._kilitle(true); return; } // kilidi geri alan tık ateş etmez
      if (e.button === 1) e.preventDefault(); const ey = TUS.get('Fare' + e.button); if (ey) this._bas(ey);
    });
    w.addEventListener('mouseup', (e) => { const ey = TUS.get('Fare' + e.button); if (ey) this._birak(ey); });
    d.addEventListener('mousemove', (e) => {
      this._im = [e.clientX, e.clientY]; if (this.durdu) return;
      if (this.kilitli || (this.istenen && this.kilitYok)) { if (Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400) { this._dx += e.movementX; this._dy += e.movementY; } } // Chrome'un ara sıra verdiği sıçramayı at
    });
    d.addEventListener('wheel', (e) => { if (!this.durdu && (this.kilitli || e.target === this.tuval)) this._tk += Math.sign(e.deltaY); }, { passive: true });
    tuval.addEventListener('contextmenu', (e) => e.preventDefault()); d.addEventListener('contextmenu', (e) => { if (this.istenen) e.preventDefault(); });
    d.addEventListener('pointerlockchange', () => {
      // Kilit isteği eşzamansızdır: oyun kapandıktan ya da menü açıldıktan sonra verilirse hemen bırak, fare menüde tutsak kalmasın.
      if (document.pointerLockElement && (!this.istenen || this.durdu)) { document.exitPointerLock(); return; }
      const once = this.kilitli; this.kilitli = d.pointerLockElement === this.tuval; if (this.kilitli) this._hata = 0;
      if (once && !this.kilitli) { this._sonKilit = performance.now(); this.temizle(); if (this.istenen && !this.durdu) this.kilitDustu?.(); }
      this.kilitDegisti?.(this.kilitli);
    });
    d.addEventListener('pointerlockerror', () => { if (!this._sozlu) this._kilitHata(); }); // söz (Promise) veren tarayıcıda aynı hata oradan da gelir: iki kez sayma
    w.addEventListener('blur', () => this.temizle()); d.addEventListener('visibilitychange', () => { if (d.hidden) this.temizle(); });
  }
  _bas(e) { if (!this.basili.has(e)) this._bekYeni.add(e); this.basili.add(e); }
  _birak(e) { if (this.basili.delete(e)) this._bekKalkan.add(e); }
  temizle() { for (const e of this.basili) this._bekKalkan.add(e); this.basili.clear(); this._bekYeni.clear(); this._dx = this._dy = this._tk = 0; }
  _kolda(v) { if (this.kolda !== v) { this.kolda = v; document.documentElement.classList.toggle('kolda', v); } }
  // ---- fare kilidi ----
  // tik: gerçek fare tıklamasıyla istendi. Tıklama yokken tarayıcı kilidi reddedebilir (misafirde oyun kendiliğinden açılır); bu olağandır, "Devam etmek için tıkla" görünür.
  _kilitle(tik = false) {
    if (this.kilitli || !this.tuval) return; const hata = () => this._kilitHata(tik);
    try {
      const p = this.tuval.requestPointerLock({ unadjustedMovement: true });
      this._sozlu = !!p?.catch; p?.catch?.((h) => { if (h?.name === 'NotSupportedError' && this.istenen && !this.durdu) { try { this.tuval.requestPointerLock()?.catch?.(hata); } catch { hata(); } } else hata(); });
    } catch { hata(); }
  }
  // Esc'ten hemen sonra tarayıcı 1-2 sn kilit vermez; bu hata sayılmaz. Üst üste olursa kilitsiz kipe geç.
  _kilitHata(tik) { if (!tik || performance.now() - this._sonKilit < 2500) { this.kilitDegisti?.(false); return; } this._hata = (this._hata || 0) + 1; if (this._hata >= 2) this.kilitYok = true; this.kilitDegisti?.(false); }
  kilitle(ac) { this.istenen = !!ac; if (ac) { if (!this.durdu) this._kilitle(); } else if (document.pointerLockElement) document.exitPointerLock(); this.kilitDegisti?.(this.kilitli); }
  // Menü/sohbet açıkken oyun girdisi kesilir ve fare serbest kalır; kapanınca eski istek geri gelir.
  dur(v) { v = !!v; if (v === this.durdu) return; this.durdu = v; this.temizle(); this.yeni.clear(); if (v) { if (document.pointerLockElement) document.exitPointerLock(); } else if (this.istenen) this._kilitle(); this.kilitDegisti?.(this.kilitli); }

  // ---- kare başı ----
  guncelle(dt) {
    this._kolOku(dt);
    this.yeni = this._bekYeni; this._bekYeni = new Set(); this.kalkan = this._bekKalkan; this._bekKalkan = new Set();
    const h = 0.0022 * this.ayar.hassasiyet, ty = this.ayar.tersY ? -1 : 1;
    this._fx = this._dx * h + this._cubuk[2] * dt * 3.2 * this.ayar.hassasiyet; this._fy = (this._dy * h + this._cubuk[3] * dt * 2.2 * this.ayar.hassasiyet) * ty;
    this._teker = this._tk; this._dx = this._dy = this._tk = 0;
  }
  // Aynı karede ikinci sabit adım için: basılı tuşlar kalır, "bu karede basıldı" ve fare hareketi silinir.
  kenarTemizle() { this.yeni = new Set(); this.kalkan = new Set(); this._fx = this._fy = this._teker = 0; }
  _kolOku() {
    let k = null; try { for (const g of navigator.getGamepads?.() || []) if (g?.connected && g.mapping === 'standard') { k = g; break; } } catch { /* izin yok */ }
    if (!k) { if (this._kol.length) { this._kol = []; this._cubuk = [0, 0, 0, 0]; this._tetik = [0, 0]; } return; }
    const c = [0, 1, 2, 3].map((i) => olu(k.axes[i] || 0)); c[2] = Math.sign(c[2]) * c[2] * c[2]; c[3] = Math.sign(c[3]) * c[3] * c[3];
    const sim = k.buttons.map((b, i) => b.pressed || ((i === 6 || i === 7) && b.value > 0.35));
    if (c.some((x) => x) || sim.some((x) => x)) this._kolda(true);
    if (this.durdu || this.menude?.()) {
      const yon = c[1] < -0.5 ? 'yukari' : c[1] > 0.5 ? 'asagi' : c[0] < -0.5 ? 'sol' : c[0] > 0.5 ? 'sag' : null; const an = performance.now();
      if (yon !== this._yon) { this._yon = yon; this._yonT = an + 380; if (yon) this.menuOlay?.(yon); } else if (yon && an > this._yonT) { this._yonT = an + 130; this.menuOlay?.(yon); }
      const ad = { 0: 'tamam', 1: 'geri', 9: 'duraklat', 12: 'yukari', 13: 'asagi', 14: 'sol', 15: 'sag', 4: 'onceki', 5: 'sonraki' };
      sim.forEach((b, i) => { if (b && !this._kol[i] && ad[i]) this.menuOlay?.(ad[i]); });
      if (Math.abs(k.axes[3]) > 0.3) this.menuOlay?.('kaydir', k.axes[3]);
      this._cubuk = [0, 0, 0, 0]; this._tetik = [0, 0];
    } else {
      sim.forEach((b, i) => { const e = KOL[i]; if (e && b !== !!this._kol[i]) { if (b) this._bas(e); else this._birak(e); } });
      this._cubuk = c; this._tetik = [k.buttons[6]?.value || 0, k.buttons[7]?.value || 0];
    }
    this._kol = sim;
  }
  // ---- oyunların kullandığı ----
  tus(e) { return !this.durdu && this.basili.has(String(e)); }
  basildi(e) { return !this.durdu && this.yeni.has(String(e)); }
  birakildi(e) { return !this.durdu && this.kalkan.has(String(e)); }
  eksen() {
    if (this.durdu) return ikili(0, 0);
    let x = (this.basili.has('sag') ? 1 : 0) - (this.basili.has('sol') ? 1 : 0) + this._cubuk[0], y = (this.basili.has('ileri') ? 1 : 0) - (this.basili.has('geri') ? 1 : 0) - this._cubuk[1];
    const b = Math.hypot(x, y); if (b > 1) { x /= b; y /= b; } return ikili(x, y);
  }
  fare() { return this.durdu ? ikili(0, 0) : ikili(this._fx, this._fy); }        // radyan: [yaw, pitch] farkı
  imlec() { const [x, y] = this._im; return ikili(x, y, { nx: (x / innerWidth) * 2 - 1, ny: 1 - (y / innerHeight) * 2 }); } // piksel; nx/ny: -1..1
  teker() { return this.durdu ? 0 : this._teker; }
  tetik() { return this.durdu ? [0, 0] : [Math.max(this._tetik[0], this.basili.has('nisan') ? 1 : 0), Math.max(this._tetik[1], this.basili.has('ates') ? 1 : 0)]; }
  cubuk() { return this.durdu ? [0, 0, 0, 0] : [...this._cubuk]; }
  etiket(e) { return (this.kolda ? KOL_ETIKET[e] : ETIKET[e]) || String(e); }
  titret(guc = 0.5, sn = 0.15) { try { for (const g of navigator.getGamepads?.() || []) if (g?.connected && this.kolda) g.vibrationActuator?.playEffect('dual-rumble', { duration: sn * 1000, strongMagnitude: guc, weakMagnitude: guc * 0.7 }).catch(() => {}); } catch { /* desteklenmiyor */ } }
  // Test kolaylığı: gerçek fare kilidi olmadan bakış çevirme (piksel).
  fareEkle(dx, dy) { this._dx += dx; this._dy += dy; }
}
export const girdi = new Girdi();
export default girdi;
