// miras botları: yalnız gerçek girdiler (gir nesnesi + menü komutları). Sim durumuna yazmaz.
import { DT } from '../../src/cekirdek/agsim.js';
import { MirasSim, DUGUM, DNO, dugumDurum, HEDEFLER, VERI, esyaKonum } from '../../src/oyunlar/miras/sim.js';
const { YER, HEDEF_YER, KATMAN, BUYUK, FAB, MAKINE } = VERI;
const uz = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const uz3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const nis = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; return [Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz))]; };

// Gecikmeli hat; koparma ve sayfa yenileme (yeni misafir sim'i) destekli.
export function cift({ tohum = 1, secenek = {}, gecikme = 0.08, titreme = 0.03 } = {}) {
  let an = 0, r = 12345, bagli = true; const hat = [[], []]; const rs = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const c = { bayt: [0, 0], enBuyuk: 0 };
  const yolla = (kime) => (m) => { if (!bagli) return; const s = JSON.stringify(m), q = hat[kime], son = q.length ? q[q.length - 1][0] : 0; c.bayt[1 - kime] += s.length; c.enBuyuk = Math.max(c.enBuyuk, s.length); q.push([Math.max(son, an + gecikme + rs() * titreme), s]); };
  const yeni = (i) => { const s = new MirasSim({ host: !i, ben: i, tohum, secenek: JSON.parse(JSON.stringify(secenek)), gonder: () => {} }); s.kur(); s.gonder = yolla(1 - i); return s; };
  c.sim = [yeni(0), yeni(1)]; c.sim[0].tamGonder();
  c.adim = (ga, gb) => { an += DT; for (const i of [0, 1]) while (hat[i].length && hat[i][0][0] <= an) { const m = JSON.parse(hat[i].shift()[1]); if (bagli) c.sim[i].al(m); } c.sim[0].adim(DT, ga); if (bagli) c.sim[1].adim(DT, gb); };
  c.kopar = () => { bagli = false; hat[0].length = hat[1].length = 0; c.sim[0].bagli = false; };
  c.baglan = () => { bagli = true; const d = c.sim[1].dinleyen; c.sim[1] = yeni(1); c.sim[1].dinleyen = d; c.sim[0].bagli = true; c.sim[0].tamGonder(); };
  c.bosalt = () => { if (!bagli) return; const [a, b] = c.sim; b._yayinla(); for (let n = 0; n < 60; n++) { an += DT; for (const i of [0, 1]) while (hat[i].length && hat[i][0][0] <= an) c.sim[i].al(JSON.parse(hat[i].shift()[1])); if (n === 20 || n === 40) a._yayinla(); } };
  c.bagliMi = () => bagli;
  return c;
}

export class Bot {
  constructor(c, i, ops = {}) { this.c = c; this.i = i; this.op = { rol: i, insan: false, oy: 'ac', ...ops }; this.r = 777 + i * 31; this.durum = {}; this.alT = 0; this.bekle = 0; this.sonP = [0, 0, 0]; this.takilma = 0; this.zz = 0; this.goreve = ''; this.goT = 0; this.ePress = 0; this.gir = {}; }
  get s() { return this.c.sim[this.i]; }
  rs() { this.r = (Math.imul(this.r, 1103515245) + 12345) & 0x7fffffff; return this.r / 0x7fffffff; }
  get o() { return this.s.oy[this.i]; }
  get es() { return this.s.oy[1 - this.i]; }
  ev() { return this.s.v.get('o' + this.i); }
  bakTo(g, p, y = 0) { const [yaw, pitch] = nis(this.s.goz(this.o), [p[0], p[1] + y, p[2]]); g.yaw = yaw; g.pitch = Math.max(-1.5, Math.min(1.5, pitch)); return g; }
  git(g, p, r = 1, hizli = !this.op.insan) { // yürü; takılınca zıpla ve yana kay
    const d = uz(this.o.p, p); if (d <= r) { this.takilma = 0; return true; } this.bakTo(g, [p[0], this.o.p[1] + 1.4, p[2]]); g.ileri = 1; g.kos = hizli || d > 9;
    if (uz(this.o.p, this.sonP) < 0.03) this.takilma++; else this.takilma = Math.max(0, this.takilma - 0.5); this.sonP = [...this.o.p];
    if (this.takilma > 20) { g.zipla = this.takilma % 20 < 4; g.yan = Math.floor(this.takilma / 80) % 2 ? 1 : -1; if (this.takilma > 260 && this.s.st.halat && !this.s.yerel.hal && this.o.p[2] < 25) { g.yetenek2 = this.kare % 40 === 0; this.takilma = 0; } }
    return false;
  }
  bas(g, a) { g[a] = this.kare % 24 < 3; } // tuşa kısa kısa bas
  avluda() { return this.o.p[2] > 25.7; }
  git2(g, p, r) { // uzaksa halatla
    if (this.s.st.halat && !this.s.yerel.hal && !this.s.tuttugum() && this.s.v.get('dev').sur.indexOf(this.i) < 0) {
      if (p[2] > 26 && !this.avluda() && uz(this.o.p, p) > 7) { this.bas(g, 'yetenek2'); return false; }
    }
    return this.git(g, p, r);
  }
  // ---- iş: kaz, topla, boşalt ----
  santiye() { // en derin izinli katmandaki kazı yeri
    const guc = this.s.st.guc, id = this.s.ortak.g.id, H = HEDEF_YER, g = this.s.ortak.gun;
    if (this.saha) return this.saha;
    if (guc >= 8) return g >= 6 || id === 'kaptan' ? H.kabuk : this.s.v.get('ambar').a ? H.kabuk : H.ambarKapak; if (guc >= 4) return g >= 5 ? H.ambarKapak : H.jenerator; if (guc >= 1.8) return H.baba; return id === 'kasa1' ? H.kasa1 : [this.i ? 3 : -3, 16];
  }
  alt() { return this.s._altSinir(this.s.st.guc) / 100; }
  kazYer(g, x, z, dip) { // (x,z) çevresinde dip seviyesine kadar kaz; bitti mi?
    const a = this.s.arazi, d = this.durum; if (a.yuk(x, z) <= dip + 0.25) return true;
    if (!d.tp || d.tpA !== x + ',' + z || a.yuk(d.tp[0], d.tp[1]) <= dip + 0.3 || this.s.t > d.tpT) { // komşu yüksek noktaları da indir: huni gibi
      let en = null; for (let i = 0; i < 10; i++) { const w = this.rs() * 6.28, r = this.rs() * 2.2, q = [x + Math.cos(w) * r, z + Math.sin(w) * r], y = a.yuk(q[0], q[1]); if (y > dip + 0.3 && (!en || y > en[2])) en = [...q, y]; } d.tp = en || [x, z, 0]; d.tpA = x + ',' + z; d.tpT = this.s.t + 4;
    }
    const p = [d.tp[0], a.yuk(d.tp[0], d.tp[1]), d.tp[1]], u = uz(this.o.p, p);
    if (u > 2) { this.git(g, p, 1.6); if (u < 3 && this.takilma > 10) { this.bakTo(g, p, -0.1); g.ates = true; } if (this.takilma > 10) { g.pitch = -0.5; g.ates = true; } } else { this.bakTo(g, p, -0.1); g.ates = !this.op.insan || this.s.t % 5 < 3.9; g.ileri = u > 1.3 ? 0.5 : 0; }
    return false;
  }
  esyaAra(m) { let e = null, eu = m; for (const v of this.s.v.values()) if (v.t === 'e') { const d = uz3(v.b, this.o.p); if (d < eu) { eu = d; e = v; } } return e; }
  bosalt(g) { const ev = this.ev(); if (!ev.n) return true; const D = [YER.dokum[0] + (this.i ? 1 : -1), 0, YER.dokum[2] - 0.6]; if (uz(this.o.p, D) < 2) return false; this.git2(g, D, 0.8); return false; }
  calis(g) { // ekonomi döngüsü
    const d = this.durum, st = this.s.st, ev = this.ev();
    if (ev.tas) return this.kasaIs(g, ev.tas); // bulduğu kasayı okuyucuya götürür
    if (['hazine', 'kaset', 'kasa'].includes(this.s.hedef?.tur) && !this.s.tuttugum()) { this.bas(g, 'etkiles'); return; }
    if (d.mod === 'bosalt') { if (this.bosalt(g)) { d.mod = 'kaz'; d.son = this.s.t; } return; }
    if (ev.n >= st.canta * 0.92) { d.mod = 'bosalt'; return; }
    const y = this.santiye(), dip = this.alt();
    if (this.avluda() && st.halat && this.s.yerel.sonKazi && uz(this.s.yerel.sonKazi, [y[0], 0, y[1]]) < 9 && !this.s.yerel.hal) { this.bas(g, 'yetenek2'); return; }
    // kaz ve topla nöbeti
    const faz = (this.s.t + this.i * 3) % 9; const e = this.esyaAra(st.vakum ? st.vakum + 2 : 7);
    if (e && faz > (st.vakum ? 6 : 5.4)) { if (st.vakum && uz3(e.b, this.o.p) < st.vakum) { this.bakTo(g, e.b); g.vakum = true; if (uz3(e.b, this.o.p) > 2.5) g.ileri = 0.6; } else this.git(g, e.b, 0.8); return; }
    if (!d.nk || this.s.arazi.yuk(d.nk[0], d.nk[1]) <= dip + 0.4 || d.nkS !== String(y) || this.s.t > d.nkT) { // şantiye çevresinde yeni nokta: genişleyerek
      let en = null; for (let i = 0; i < 14; i++) { const w = this.rs() * 6.28, r = Math.sqrt(this.rs()) * (3 + (d.gen || 0)), q = [Math.max(-20, Math.min(20, y[0] + Math.cos(w) * r)), Math.max(-20, Math.min(21, y[1] + Math.sin(w) * r))], h = this.s.arazi.yuk(...q); if (h > dip + 0.6 && (!en || h < en[2])) en = [...q, h]; }
      if (!en) { d.gen = Math.min(16, (d.gen || 0) + 1); en = [y[0], y[1], 0]; } d.nk = en; d.nkS = String(y); d.nkT = this.s.t + 14;
    }
    this.kazYer(g, d.nk[0], d.nk[1], dip);
  }
  // ---- alışveriş ----
  gerekli() { const m = { halat: 't5', vakum: 't3', ucelik: 'k4', ehliyet: 'a1', kazma: 'k7', oyuncak: 'a8', delici: 'k11', top: 'g1', jenerator: 'a8' }; return m[this.s.ortak.g.id]; }
  zincir(id) { const al = this.s.ortak.al, l = []; const f = (i) => { if (al.includes(DNO[i]) || l.includes(i)) return; for (const o of DUGUM[DNO[i]].on) f(o); l.push(i); }; f(id); return l; }
  alisveris() {
    const s = this.s, o = s.ortak; if (s.t < this.alT) return; this.alT = s.t + (this.op.insan ? 4 + this.rs() * 4 : 1); if (o.g.id === 'mektup' || o.g.id === 'secim') return;
    let para = o.para; const ger = this.gerekli(), fab = s.v.get('fab'); let hedef = null, ayir = 0;
    // fabrika planları
    const pl = ['oyuncak', 'pres', 'ilk'].find((a) => VERI.PLAN[a].dugum.every((d) => o.al.includes(DNO[d]))); if (pl && this.plan !== pl) { const f = s.planFiyat(pl); if (f === 0) this.plan = pl; else if (para >= f) { s.komut('plan', { ad: pl }); return; } else if (f < para * 6 || o.g.id === 'fabrika' || o.g.id === 'oyuncak') ayir = f; }
    if (this.plan && s.st.vincSayi > 1) for (const [n, x, z, y] of [[2, 3, 1, 0], [3, 4, 0, 1]]) if (s.st.vincSayi >= n && fab.m[z * FAB.en + x] === '.' && para > MAKINE.vinc.fiyat + ayir) { s.komut('kur', { tip: 'vinc', x, z, yon: y }); return; }
    if (ger) { hedef = this.zincir(ger).find((i) => dugumDurum(DUGUM[DNO[i]], o.al, 1e12, o.gun) === 'alinir'); if (hedef && para - ayir >= DUGUM[DNO[hedef]].fiyat) { s.komut('al', { id: hedef }); return; } }
    const hf = hedef ? DUGUM[DNO[hedef]].fiyat : 0; const l = DUGUM.filter((d) => dugumDurum(d, o.al, para - ayir, o.gun) === 'alinir').sort((a, b) => a.fiyat - b.fiyat);
    for (const d of l) if (!hf || d.fiyat < hf * 0.4) { s.komut('al', { id: d.id }); return; }
    // vinç hedefleri: en derin izinli yer
    if (s.t > (this.vT || 0)) { this.vT = s.t + 45; const g = s.st.vincGuc, y = g >= 8 ? HEDEF_YER.kabuk : g >= 4 ? HEDEF_YER.jenerator : HEDEF_YER.baba; let i = 0; for (const v of s.v.values()) if (v.t === 'vinc') { const w = (i++ * 2.1) + s.t * 0.01, r = 3 + Math.min(8, s.t / 600); s.komut('vincHedef', { c: v.c, x: y[0] + Math.cos(w) * r, z: y[1] + Math.sin(w) * r }); } }
  }
  // ---- hikâye işleri ----
  esyaAl(g, v, tur) { // açıktaki nesneye git, E
    if (!v.a) { this.kazYer(g, v.p[0], v.p[2], v.p[1] - 0.2); return; } if (this.git(g, v.p, 1.4)) { this.bakTo(g, v.p); if ([tur, 'hazine', 'kaset'].includes(this.s.hedef?.tur)) this.bas(g, 'etkiles'); }
  }
  kasaIs(g, id) { const s = this.s, v = s.v.get(id), ev = this.ev(); if (ev.tas) { if (this.git2(g, [YER.okuyucu[0] + 0.3, 0, YER.okuyucu[2] + 1.6], 1.2) && s.hedef?.tur === 'koy') this.bas(g, 'etkiles'); return; } if (v.d || v.kim >= 0) return this.calis(g); if (this.op.rol === 0 || !v.a) this.esyaAl(g, v, 'kasa'); else this.calis(g); }
  buyukIs(g, id) {
    const s = this.s, v = s.v.get(id); if (!v) return this.calis(g); const b = s.tuttugum(); const H = BUYUK[v.c].dev !== undefined ? YER.devAlani : YER.kesim;
    if (b && b.id !== id) { this.bas(g, 'etkiles'); return; }
    if (b) { if (!b.kalk) return; if (s.st.halat && uz(this.o.p, H) > 7) { if (this.kare % 45 < 3) g.yetenek2 = true; return; } const q = [H[0], 0, H[2]]; this.git(g, q, 0.5, false); return; }
    if (!v.a) return this.kazYer(g, v.p[0], v.p[2], v.p[1] - 0.1); const u = s.uc(v, this.op.rol); if (uz(this.o.p, u) > 0.9) { this.git(g, u, 0.7); return; } this.bakTo(g, v.p); if (s.hedef?.tur === 'kaldir') this.bas(g, 'etkiles');
  }
  ikiliIs(g, id) { const v = this.s.v.get(id); if (v.bitti) return; if (!v.a) return this.kazYer(g, v.p[0], v.p[2], v.p[1] + 0.2); const u = v.u[this.op.rol]; if (this.git(g, [u[0], v.p[1], u[1]], 0.8)) { g.etkiles = true; } }
  dugumIs(g) { this.calis(g); }
  adim() {
    const s = this.s, g = (this.gir = {}); this.kare = (this.kare | 0) + 1; g.yaw = this.o.yaw; g.pitch = this.o.pitch; const id = s.ortak.g?.id; if (!id) return g; const o = this.o;
    if (id !== this.goreve) { this.goreve = id; this.goT = s.t; this.durum.mod = 'kaz'; this.durum.tp = null; if (this.op.insan) this.bekle = s.t + 2.5 + this.rs() * 3; }
    if (s.yerel.hal) return g; if (this.op.rol === 0) this.alisveris(); if (this.op.insan && s.t < this.bekle) return g;
    if (this.op.insan) { const f = (s.t + this.i * 17) % 40; if (f > 34) return g; } // insan: arada durur, bakar, konuşur
    if (this.op.gez && this.op.gez(this, g)) return g;
    const dev = s.v.get('dev'), v = (x) => s.v.get(x); if (id !== 'dip' && id !== 'dipkaz' && dev.sur.includes(this.i)) { if (this.i) this.bas(g, 'etkiles'); else this.bas(g, 'yetenek2'); return g; }
    switch (id) {
      case 'kaz': this.kazYer(g, this.i ? 2.5 : -2.5, 18, -0.5); break;
      case 'topla': { const e = this.esyaAra(12); if (e) this.git(g, e.b, 0.5); else this.kazYer(g, this.i ? 2.5 : -2.5, 17, -0.5); break; }
      case 'erit': if (this.ev().n) this.bosalt(g); else this.calis(g); break;
      case 'kasa1': case 'oku1': this.kasaIs(g, 'ks1'); break;
      case 'buzdolabi': this.buyukIs(g, 'bz'); break;
      case 'koruk': if (this.git2(g, YER.koruk[this.op.rol], 0.8) && this.kare % 60 === (this.op.rol ? 30 : 0)) g.etkiles = true; break;
      case 'baba': this.buyukIs(g, 'bb'); break;
      case 'katman2': this.saha = null; this.calis(g); break;
      case 'jenerator': this.ikiliIs(g, 'jenerator'); break;
      case 'guverte': this.kazYer(g, -2, -6, -13); break;
      case 'ambar': this.ikiliIs(g, 'ambar'); break;
      case 'kaptan': {
        const k = v('kaptan'), rol = k.kim.indexOf(this.i); if (rol === 0) { const i = k.adim; g.yan = 1; if (this.op.insan) g.yan = 0.8; break; }
        if (rol === 1) { const q = s.dinleSiddet(); if (q > 0.72) this.dinle = (this.dinle || 0) + 1; else this.dinle = 0; if (this.dinle === 12) g.ates = true; break; }
        const u = k.u[this.op.rol]; if (this.git(g, [u[0], k.p[1], u[1]], 1) && ['cevir', 'dinle'].includes(s.hedef?.tur)) this.bas(g, 'etkiles'); break;
      }
      case 'safta': this.kazYer(g, HEDEF_YER.kabuk[0], HEDEF_YER.kabuk[1], -19); break;
      case 'kabuk': { const p = [HEDEF_YER.kabuk[0], s.arazi.yuk(...HEDEF_YER.kabuk), HEDEF_YER.kabuk[1]]; if (s.arazi.yuk(...HEDEF_YER.kabuk) > -18.6) { this.kazYer(g, ...HEDEF_YER.kabuk, -19); break; } if (this.git(g, [p[0] + (this.op.rol ? 3 : -3), p[1], p[2]], 1.5) || (uz(o.p, p) < 5 && this.takilma > 8)) { this.bakTo(g, p); g.ileri = 0; if (s.t >= s.ortak.kdH) g.yetenek1 = true; } break; }
      case 'devparca': { const l = ['bcak', 'kol', 'kazan'].map(v).filter(Boolean); if (l.length) this.buyukIs(g, l[0].id); else this.calis(g); break; }
      case 'devkur': this.ikiliIs(g, 'devkur'); break;
      case 'dipkaz': case 'dip': {
        const ks = v('ks25'), rol = dev.sur.indexOf(this.i); if (ks.a && id === 'dip') { if (rol >= 0) { this.bas(g, 'etkiles'); break; } this.kasaIs(g, 'ks25'); break; }
        if (rol === 0) { const q = [ks.p[0], 0, ks.p[2]]; if (this.git(g, q, 1.2)) g.ates = true; else g.zipla = false; } else if (rol === 1) { const h = s.arazi.yuk(ks.p[0], ks.p[2]), d = uz(o.p, ks.p); if (d < 9) { this.bakTo(g, [ks.p[0] + Math.sin(s.t) * 1.5, h, ks.p[2] + Math.cos(s.t) * 1.5]); g.ates = true; } }
        else { const kn = s.devKonum(); if (this.op.rol === 1 && dev.sur[0] < 0) break; if (this.git2(g, kn.p, 3) && s.hedef?.tur === 'bin') this.bas(g, 'etkiles'); } break;
      }
      case 'dipoku': this.kasaIs(g, 'ks25'); break;
      case 'radyo': { const u = v('radyokasa').u[this.op.rol]; if (this.git2(g, [u[0] + (this.op.rol ? 0.1 : 0), 0, u[1] - 0.5], 0.7)) g.etkiles = true; break; }
      case 'mektup': if (this.git2(g, [YER.radyo[0], 0, YER.radyo[2] - 1.8], 2.5) && this.op.rol === 0 && (!this.op.insan || s.t > (this.mekT || 0)) && s.hedef?.tur === 'mektup') { this.bas(g, 'etkiles'); if (g.etkiles) this.mekT = s.t + 12; } break;
      case 'secim': { const oy = typeof this.op.oy === 'function' ? this.op.oy(this) : this.op.oy; if (s.t - this.goT > 3 && !s.ortak.son && this.kare % 90 === 0 && !s.ortak.sec[this.i]) s.komut('sec', { s: oy }); break; }
      default: this.calis(g);
    }
    if (this.op.insan) { g.kos = g.kos && s.t % 3 < 1.8; }
    return g;
  }
}

// Host ile misafirin durumu aynı mı? (gizli host alanları hariç)
export function karsilastir(c) {
  const [a, b] = c.sim, h = []; const G = new Set(['yuk', 'sy', 'i', 'top', 'k_', 'bos']);
  if (a.arazi.ozet() !== b.arazi.ozet()) h.push('arazi farklı'); if (a.v.size !== b.v.size) h.push(`varlık sayısı ${a.v.size}/${b.v.size}`);
  for (const [id, v] of a.v) { const w = b.v.get(id); if (!w) { h.push('misafirde yok: ' + id); continue; } for (const k in v) if (!G.has(k) && !(v.t === 'kd') && JSON.stringify(v[k]) !== JSON.stringify(w[k])) h.push(`${id}.${k}: ${JSON.stringify(v[k])} / ${JSON.stringify(w[k])}`); }
  for (const k in a.ortak) if (JSON.stringify(a.ortak[k]) !== JSON.stringify(b.ortak[k])) h.push(`ortak.${k}: ${JSON.stringify(a.ortak[k])} / ${JSON.stringify(b.ortak[k])}`);
  return h;
}

// Bir oyunu oyna. dur(c) doğru dönünce biter. kopma: [saniye...] anlarında misafir 4 sn kopar ve sıfırdan döner.
export function oyna({ secenek = {}, tohum = 11, ters = false, insan = false, oylar = ['ac', 'ac'], dakika = 40, dur, kopma = [], izle, gez }) {
  const c = cift({ tohum, secenek }), b = [0, 1].map((i) => new Bot(c, i, { rol: ters ? 1 - i : i, insan, oy: oylar[i], gez })), olay = [], kilometre = [], son = { kayit: null, bitti: false }; let enUzun = 0, sonGorev = 0, sonId = '';
  c.sim[0].dinle((ad, x) => { if (ad === 'kaydet') son.kayit = JSON.stringify(x.veri); else if (ad === 'gorevBitti') kilometre.push([x.id, +(c.sim[0].t / 60).toFixed(1), c.sim[0].ortak.al.length, Math.round(c.sim[0].ist.kazanc)]); if (!['kaz', 'toplandi', 'dokum', 'satis', 'karma', 'kaydet', 'vincBosalt', 'gorevBitti'].includes(ad)) olay.push([+c.sim[0].t.toFixed(1), ad, x]); if (ad === 'oyunSonu') son.bitti = true; });
  const mis = new Set(); c.sim[1].dinle((ad) => mis.add(ad)); const t0 = performance.now(), kop = [...kopma]; let geri = 0, sonra = -1, kopSay = 0;
  const N = Math.round(dakika * 3600), basT = c.sim[0].t; let i = 0, hata = null;
  for (; i < N; i++) {
    const t = i * DT; if (kop.length && t > kop[0] && !geri) { kop.shift(); c.kopar(); geri = t + 4; } if (geri && t > geri) { geri = 0; c.baglan(); kopSay++; }
    const ga = b[0].adim(), gb = c.bagliMi() ? b[1].adim() : {}; c.adim(ga, gb); izle?.(c, t, b);
    const g = c.sim[0].ortak.g; if (g.id !== sonId) { sonId = g.id; sonGorev = t; } enUzun = Math.max(enUzun, t - sonGorev);
    if (sonra < 0 && (dur ? dur(c, son) : son.bitti)) sonra = i + 120; if (sonra >= 0 && i >= sonra) break;
    if (performance.now() - t0 > (+process.env.SURE || 55) * 1000) { hata = 'işlemci süresi doldu'; break; }
  }
  if (sonra < 0 && !hata) hata = 'süre bitti'; if (hata) hata += `; görev ${c.sim[0].ortak.g.id} ${c.sim[0].ortak.g.n}/${c.sim[0].ortak.g.m}, para ${c.sim[0].ortak.para}, p0 ${c.sim[0].oy[0].p.map((x) => +x.toFixed(1))} p1 ${c.sim[1].oy[1].p.map((x) => +x.toFixed(1))}`;
  const sn = i * DT; for (let j = 0; j < 90; j++) c.adim({}, {}); c.bosalt();
  return { kop: kopSay, c, b, olay, kilometre, son, hata, dakika: sn / 60, enUzun, fark: karsilastir(c), kbsn: c.bayt.map((x) => +(x / sn / 1024).toFixed(2)), enBuyuk: c.enBuyuk, islemci: (performance.now() - t0) / 1000, mis };
}
