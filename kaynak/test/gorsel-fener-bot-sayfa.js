// Gerçek oyuna takılan bot: her sayfa yalnız kendi oyuncusunu, kendi sim'inden okuyarak oynar.
import { Bot, uzakXZ } from './botlar/fener-ortak.mjs';
import { B1, B2, B3, kayikBetik, b5Betik } from './botlar/fener-betik.mjs';
import { hareketliKutu } from '../src/oyunlar/fener/dunya.js';
window.__sf.girdi.kilitDustu = null; // iki sayfa tek pencerede: öne gelme değişince mola açılmasın
window.FB = {
  hiz: 1, dur: false, ayrinti: [],
  tak(son = ['birak', 'birak']) {
    const s = window.__sf.sim, g = window.__sf.u.g, F = this; if (!s || !g || s.__bot === g) return false; s.__bot = g;
    const c = { sim: { [s.ben]: s, get [1 - s.ben]() { return s; } } }, L = { b1: B1, b2: B2, b3: B3, b4: kayikBetik(0.05), b5: b5Betik(son) };
    const b = (F.b = new Bot(c, s.ben, s.rol(s.ben))); b.gir.yaw = g.ic.kam.yaw; let es = '', bitti = ''; F.hat?.close(); const hat = (F.hat = new BroadcastChannel('fb-' + window.__sf.oturum.kod)); hat.onmessage = (m) => { if (m.data[0] !== s.ben) { if (es !== m.data[1]) { es = m.data[1]; if (bitti) hat.postMessage([s.ben, bitti]); } } }; // adımlar iki botta birlikte başlar
    let bl = null, ai = -1, gen = null, isin = null, bek = 40;
    const bul = () => { const A = L[s.ortak.bolum]; let n = 0; A.forEach((a, i) => { if (a.bas && s.ortak.bayrak[a.bas]) n = i; }); ai = n; gen = A[n][b.rol](b); F.adim = A[n].ad; };
    const adim = () => {
      b.rol = s.rol(s.ben); b.temiz(); const o = s.ortak; if (F.dur || o.asama !== 'oyun' || o.sinema?.kilit) { gen = o.asama === 'secim' || o.sinema ? gen : null; if (o.asama === 'secim' && !F.secme) { bek = (bek || 0) + 1; if (bek > 240 && !o.secildi[s.ben]) { s.istek('secim', { s: son[s.ben] }); bek = 0; } } return; }
      if (o.bolum !== bl || o.isinla.no !== isin) { bl = o.bolum; isin = o.isinla.no; gen = null; bek = 40; } if (bek > 0) { bek--; return; }
      if (!gen) bul(); try { const r = gen.next(); if (r.done) { const A = L[bl], n = ai; bitti = bl + n; hat.postMessage([s.ben, bitti]); if (n + 1 >= A.length) gen = (function* () { while (true) yield; })(); else if (es === bl + n || es === bl + (n + 1)) { ai++; gen = A[ai][b.rol](b); F.adim = A[ai].ad; } else gen = (function* () { while (es !== bl + n && es !== bl + (n + 1)) { yield; } })(); } } catch (e) { F.ayrinti.push(s.t.toFixed(0) + ' ' + e.message); gen = null; bek = 60; }
    };
    const eski = s.adim; s.adim = function (dt, gir) { if (F.serbest) { eski.call(this, dt, gir); return; } for (let k = 0; k < F.hiz; k++) { adim(); eski.call(this, dt, { ...b.gir }); } };
    const kare = g.kare; g.kare = (dt) => { if (!F.serbest) { const k = g.ic.kam, ni = b.gir.isik && b.gir.nisan; const y = ni ? b.gir.nisan[0] : b.gir.yaw ?? 0, p = ni ? b.gir.nisan[1] : -0.1; let d = (y - k.yaw) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; const u = 1 - Math.exp(-4 * dt * F.hiz); k.yaw += d * u; k.pitch += (p - k.pitch) * u; } kare(dt); };
    return true;
  },
  // Ekrandaki her yazı: üst üste binme denetimi için
  yazilar() { const l = []; const w = document.createTreeWalker(document.getElementById('arayuz'), NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, x = n.textContent.trim(); if (!x) continue; let e = n.parentElement, op = 1; for (let q = e; q && q !== document.body; q = q.parentElement) { const c = getComputedStyle(q); if (c.display === 'none' || c.visibility === 'hidden') { op = 0; break; } op *= +c.opacity; } if (op < 0.15) continue; const r = document.createRange(); r.selectNodeContents(n); const k = r.getBoundingClientRect(); if (k.width < 1 || k.right < 0 || k.left > innerWidth || k.bottom < 0 || k.top > innerHeight) continue; l.push({ x: x.slice(0, 60), k: [k.left, k.top, k.right, k.bottom].map(Math.round), s: e.closest('[class]')?.className || '' }); } return l; },
  binen() { const l = this.yazilar(), s = []; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i].k, b = l[j].k, w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (w > 4 && h > 4) s.push(`${l[i].x} [${l[i].s}] <> ${l[j].x} [${l[j].s}]`); } return s; },
  D() { const q = window.__sf.sim, o = q?.ortak; if (!o) return null; return { t: +q.t.toFixed(1), rol: q.rol(q.ben), bolum: o.bolum, asama: o.asama, hedef: o.hedef, adim: this.adim, p: q.oy[q.ben].p.map((x) => +x.toFixed(1)), diy: o.diyalog?.id, can: o.can, pencere: window.__sf.ui.pencereAcik, hata: this.ayrinti.slice(-3) }; },
  hareketliKutu, uzakXZ,
};
