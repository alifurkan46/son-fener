// KARA ZİNDAN bot oyuncusu: yalnız kendi sim'inin gördüğünü okur, yalnız gerçek girdi üretir.
import { akis, akisYon, goruyor } from '../../src/oyunlar/zindan/harita.js';
import { SINIFLAR, DUSMANLAR, esyaPuan } from '../../src/oyunlar/zindan/veri.js';
const uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export class Bot {
  // tepki: tehlikeyi fark etme gecikmesi (sn); dikkat: fark etme olasılığı; tempo: saldırıya ayrılan zaman oranı
  constructor(sim, { sinif = 'sovalye', rol = sim.ben, tepki = 0.28, dikkat = 0.9, tempo = 0.9, son = 'kapi', kesif = true, tohum = 1, iksirOran = 0.45 } = {}) { Object.assign(this, { sim, sinif, rol, tepki, dikkat, tempo, son, kesif, iksirOran }); this.r = tohum * 7919 + rol; this.f = {}; this.bas = 0; this.gorulen = new Map(); this.kare = 0; this.takili = 0; this.sonP = null; }
  rs() { this.r = (this.r * 1103515245 + 12345) & 0x7fffffff; return this.r / 0x7fffffff; }
  get p() { const o = this.sim.oy[this.sim.ben]; return [o.p[0], o.p[2]]; }
  v(f) { return [...this.sim.v.values()].filter(f); }
  git(g, q, dur = 0.5) { // hedefe yürü. true = vardı
    const s = this.sim, p = this.p, m = uz(p, q); this.hedefNo = q; if (m < dur) return true;
    if (m < 14 && goruyor(s.harita, p[0], p[1], q[0], q[1], s.dinamik(), 0.5, true)) { g.x = (q[0] - p[0]) / m; g.z = (q[1] - p[1]) / m; if (m < 1) { g.x *= 0.7; g.z *= 0.7; } return false; }
    const k = s.haritaKat + ':' + Math.round(q[0]) + ',' + Math.round(q[1]); if (this.fk !== k || s.t > this.ft) { this.fk = k; this.ft = s.t + 0.6; s.dinamik(); this.fa = akis(s.harita, q, null, s._kapKap); }
    const y = akisYon(s.harita, this.fa, p[0], p[1]); if (y) { g.x = y[0]; g.z = y[1]; } else if (m < 3) { g.x = (q[0] - p[0]) / m; g.z = (q[1] - p[1]) / m; } else this.yolYok = (this.yolYok || 0) + 1;
    return false;
  }
  ulasir(q) { const s = this.sim; s.dinamik(); const f = akis(s.harita, q, null, s._kapKap); const i = s.harita.ix(...this.p); return i >= 0 && (f[i] >= 0 || !!akisYon(s.harita, f, ...this.p)); }
  bE(g) { if (this.kare % 14 < 3) g.etkiles = true; }
  etkGit(g, v, dur = 1.6) { if (this.git(g, [v.p[0], v.p[2]], dur)) { this.bE(g); return true; } return false; }
  tutGit(g, v, dur = 1.7) { const q = v.t === 'kahraman' ? this.sim.oy[v.kim].p : v.p; if (this.git(g, [q[0], q[2]], dur)) { g.etkiles = true; g.x = g.z = 0; g.ates = g.agir = false; } }
  tehlike(g) { // yerdeki uyarılardan ve mermilerden kaç. true = kaçıyor
    const s = this.sim, p = this.p, t = s.t; let kac = null, en = 9;
    for (const h of s.tehlikeler) {
      if (h.gorsel) continue; let k = this.gorulen.get(h.no); if (k === undefined) { k = this.rs() < this.dikkat ? t + this.tepki * (0.7 + this.rs() * 0.6) : 1e9; this.gorulen.set(h.no, k); }
      if (t < k || t > h.tv + h.kal || !s.sekilde(h, p[0], p[1], 0.5)) continue; const u = h.tv - t; if (u < en) { en = u; kac = h; }
    }
    if (kac) {
      let iyi = null, eu = 1e9; for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, X = Math.sin(a), Z = Math.cos(a); for (let d = 0.6; d < 7; d += 0.5) { const q = [p[0] + X * d, p[1] + Z * d], j = s.harita.ix(q[0], q[1]); if (j < 0 || !s.harita.acik[j]) break; if (!s.sekilde(kac, q[0], q[1], 0.55)) { let c = d; for (const h of s.tehlikeler) if (h !== kac && !h.gorsel && s.sekilde(h, q[0], q[1], 0.3)) c += 3; if (c < eu) { eu = c; iyi = [X, Z]; } break; } } }
      if (kac.tip === 'halka') { if (en < 0.12) { g.kacin = this.kare % 2 === 0; const a = Math.atan2(kac.p[0] - p[0], kac.p[1] - p[1]); g.x = Math.sin(a); g.z = Math.cos(a); return true; } return false; }
      if (this.sinif === 'sovalye' && kac.yakin && en < 0.35 && !kac.delici) { const c = s.konum(kac.kim); if (c && s.yr.enerji > 30 && !s.yr.kirik) { g.agir = true; g.nisan = [c.x, c.z]; g.ates = false; return true; } }
      if (iyi) { g.x = iyi[0]; g.z = iyi[1]; if (eu > (en - 0.05) * 5 || en < 0.2) g.kacin = this.kare % 2 === 0; return true; }
    }
    for (const m of s.mermiler) if (m.kim < 0) { const dx = p[0] - m.x, dz = p[1] - m.z, sx = Math.sin(m.yon), sz = Math.cos(m.yon), u = dx * sx + dz * sz, w = dx * sz - dz * sx; if (u > 0 && u < 4.5 && Math.abs(w) < 0.95) { let k = this.gorulen.get('m' + m.no); if (k === undefined) { k = this.rs() < this.dikkat; this.gorulen.set('m' + m.no, k); } if (!k) continue; const y = w >= 0 ? 1 : -1; g.x = sz * y; g.z = -sx * y; if (u < 1.2 && this.rs() < 0.3) g.kacin = true; return true; } }
    const z = s.harita.tuzaklar.find((q) => Math.abs(q.p[0] - p[0]) < 2.3 && Math.abs(q.p[2] - p[1]) < 2.3); if (z && s.tuzakFaz(z) > 0 && s.tuzakFaz(z) < 3) { const dx = p[0] - z.p[0], dz = p[1] - z.p[2]; if (Math.abs(dx) > Math.abs(dz)) g.x = Math.sign(dx) || 1; else g.z = Math.sign(dz) || 1; return true; }
    return false;
  }
  savas(g, e, arka) {
    const s = this.sim, p = this.p, c = s.konum(e.id), D = DUSMANLAR[e.tur], y = s.yr, uzak = this.sinif === 'buyucu' || this.sinif === 'avci', q = [c.x, c.z], m = uz(p, q) - D.r, gor = goruyor(s.harita, p[0], p[1], q[0], q[1], s._kapKap || [], 0.3); g.nisan = q;
    const dur = uzak ? 8.5 : 1.7;
    if (arka) { const r = D.r + 1.6, h = [c.x - Math.sin(c.yon) * r, c.z - Math.cos(c.yon) * r]; this.git(g, h, 0.4); } else if (m > dur || !gor) this.git(g, q, D.r + dur); else if (uzak && m < 4) { const j = s.harita.ix(p[0] * 2 - q[0], p[1] * 2 - q[1]); if (j >= 0 && s.harita.acik[j]) { g.x = (p[0] - q[0]) / (m + 0.5); g.z = (p[1] - q[1]) / (m + 0.5); } else { g.x = (p[1] - q[1]) / (m + 0.5); g.z = -(p[0] - q[0]) / (m + 0.5); } }
    if ((this.kare / 60 | 0) % 10 >= this.tempo * 10) return; if (!gor || m > (uzak ? 13 : 3)) { if (this.sinif === 'barbar' && gor && m < 8 && m > 3) g.y2 = this.kare % 20 < 2; return; }
    const n = this.v((x) => s.vurulur(x) && uz(p, [s.konum(x.id).x, s.konum(x.id).z]) < 5).length, k = s.kah(s.ben), S = this.kare % 40;
    if (this.sinif === 'sovalye') { if (S === 0) g.y1 = true; if (S === 10 && (n > 2 || e.patron)) g.y2 = true; if (S === 20 && (n > 2 || e.patron)) g.y3 = true; }
    if (this.sinif === 'barbar') { if (S === 0 && (n > 2 || e.patron)) g.y1 = true; if (S === 10) g.y2 = true; if (S === 20 && (n > 2 || e.patron)) g.y3 = true; if (e.don > s.t || (e.isr > s.t && !y.bekle.y2)) { if (s.yr.e === 'ag') { g.agir = s.oy[s.ben].g < 0.98; return; } g.agir = true; return; } }
    if (this.sinif === 'buyucu') { if (S === 0) g.y1 = true; if (S === 10 && n > 1) g.y2 = true; if (S === 20 && (n > 2 || e.patron)) g.y3 = true; if (m < 4.6 && this.kare % 400 < 90 && y.enerji > 20) { g.agir = true; return; } }
    if (this.sinif === 'avci') { if (S === 0) g.y1 = true; if (S === 10) g.y2 = true; if (S === 20 && e.can > 80) g.y3 = true; if (this.kare % 300 < 60) { g.agir = !(s.yr.e === 'ag' && s.oy[s.ben].g > 0.98); return; } }
    g.ates = true; void k;
  }
  girdi() {
    const s = this.sim, g = { x: 0, z: 0, nisan: null }, k = s.kah(s.ben), es = s.kah(1 - s.ben); this.kare++; if (!k || !s.ortak.gorev) return g;
    const p = this.p, gr = s.ortak.gorev.id, t = s.t, st = s.stat(s.ben);
    // takılma çözücü
    if (this.kare % 60 === 0) { if (this.sonP && uz(p, this.sonP) < 0.3 && this.istedi) this.takili++; else this.takili = 0; this.sonP = p; this.istedi = false; }
    if (this.takili >= 2) { this.takili = this.kare % 60 < 30 ? this.takili : 0; const a = this.rs() * 6.28; this.kx ??= [Math.sin(a), Math.cos(a)]; if (this.kare % 60 === 59) this.kx = null; if (this.kx) { g.x = this.kx[0]; g.z = this.kx[1]; g.kacin = this.kare % 30 === 0; return g; } }
    const son = (x) => { if (Math.hypot(x.x, x.z) > 0.2) this.istedi = true; return x; };
    if (k.secenek && !k.dusmus && this.kare % 30 === 0) g.secim = 1 + Math.floor(this.rs() * 3);
    if (k.dusmus) { const e = s.oy[1 - s.ben].p; if (!es.dusmus) { g.x = Math.sign(e[0] - p[0]) * 0.5; g.z = Math.sign(e[2] - p[1]) * 0.5; } return g; }
    if (k.can < st.canMax * this.iksirOran && this.kare % 20 === 0) g.iksir = true;
    const dus = this.v((e) => s.vurulur(e) && e.tur !== 'kacan' && e.s !== 'diz'), yakin = [...dus].sort((a, b) => uz(p, [s.konum(a.id).x, s.konum(a.id).z]) - uz(p, [s.konum(b.id).x, s.konum(b.id).z])), yk = yakin[0] && uz(p, [s.konum(yakin[0].id).x, s.konum(yakin[0].id).z]);
    if (this.tehlike(g)) return son(g);
    if (es?.dusmus || es?.gomulu > t) { this.tutGit(g, es, 1.6); return son(g); }
    const V = (tur) => this.v((x) => x.t === 'duzenek' && x.tur === tur && x.acik).sort((a, b) => a.no - b.no), rol = this.rol, o = s.harita.odalar.filter((q) => q.yol >= 0)[s.ortak.oda];
    // savaşsızken ganimet, künye, sandık
    const patronSav = !!s.ortak.patron;
    if (!dus.length && !patronSav && !['levha', 'nobet', 'kollar', 'run', 'ayin', 'kacis', 'secim', 'oku', 'sinif'].includes(gr) && this.toplama(g)) return son(g);
    if (yakin[0] && !patronSav && ['ocak', 'kuyu', 'sonraki', 'bekle', 'merdiven'].includes(gr) && yk < 22 && this.uyg({ id: 'd' + yakin[0].id, p: yakin[0].p })) { this.savas(g, yakin[0]); return son(g); }
    switch (gr) {
      case 'sinif': { if (k.sinif) break; const q = this.v((x) => x.t === 'kaide' && x.sinif === this.sinif)[0]; if (q) this.etkGit(g, q, 1.9); break; }
      case 'ocak': case 'kuyu': { const q = this.v((x) => x.t === 'tezgah' && !x.satildi && x.fiyat <= s.ortak.altin && (x.tur === 'guc' || (x.kime === s.ben && x.esya && esyaPuan(x.esya) > esyaPuan(k.esya[x.esya.yuva]) + 6)))[0]; if (gr === 'kuyu' && q && t > (this.alT || 0)) { this.etkGit(g, q, 1.7); break; } const c = s.hedefNoktalari().find((x) => x.metin === 'Kapı'); if (c) { const dx = o.m[0] - c.p[0], dz = o.m[1] - c.p[2], m = Math.hypot(dx, dz) || 1; this.git(g, [c.p[0] + (dx / m) * 2.4, c.p[2] + (dz / m) * 2.4], 0.8 + rol * 0.7); } break; }
      case 'sonraki': case 'bekle': { const G = s.harita.kapilar.find((q) => q.oda === o.i && q.rol === 'giris'), Y = { K: [0, -1], D: [1, 0], B: [-1, 0], G: [0, 1] }[o.yon], w = rol ? 1.2 : -1.2; if (G) this.git(g, [G.p[0] + Y[0] * 3.6 + w * Math.abs(Y[1]), G.p[2] + Y[1] * 3.6 + w * Math.abs(Y[0])], 0.6); else this.git(g, o.m, 1); break; }
      case 'levha': { const l = V('levha').filter((x) => x.oda === o.i); if (l.length) this.git(g, [l[rol % l.length].p[0], l[rol % l.length].p[2]], 0.5); break; }
      case 'nobet': this.nobet(g, o, yakin, yk); break;
      case 'kollar': { const l = V('kol'); if (l.length) this.tutGit(g, l[rol % l.length]); break; }
      case 'run': { const T = this.v((x) => x.t === 'tahta' && x.oda === o.i)[0]; if (rol === 0) { const l = V('levha').find((x) => x.oda === o.i); if (yakin[0] && yk < 3) this.savas(g, yakin[0]); else this.git(g, [l.p[0], l.p[2]], 0.5); } else { if (T?.sira) this.sira = [...T.sira]; if (yakin[0] && yk < 5) this.savas(g, yakin[0]); else if (this.sira) { const q = this.v((x) => x.t === 'duzenek' && x.tur === 'run' && x.oda === o.i && x.sembol === this.sira[T.adim])[0]; if (q) { if (this.git(g, [q.p[0], q.p[2]], 1.5) && t > (this.runT || 0)) { g.etkiles = true; this.runT = t + 0.8; } } } } break; }
      case 'ayin': { const l = V('ocak')[0]; if (rol === 0 && l && !(yk < 2.2 && k.can < st.canMax * 0.5)) this.tutGit(g, l, 2.2); else if (yakin[0]) this.savas(g, yakin[0]); else if (l) this.git(g, [l.p[0], l.p[2]], 3.5); break; }
      case 'kacis': { const Y = { K: [0, -1], D: [1, 0], B: [-1, 0], G: [0, 1] }[o.yon]; const w = rol ? 7 : -7; this.git(g, [o.m[0] + w * Math.abs(Y[1]) + Y[0] * 2, o.m[1] + w * Math.abs(Y[0]) + Y[1] * 2], 0.8); break; }
      case 'mezarci_fener': case 'kral_zincir': { const l = V(gr === 'kral_zincir' ? 'zincir' : 'fener'); if (yakin[0] && !yakin[0].patron && yk < 6) this.savas(g, yakin[0]); else if (l.length) this.tutGit(g, l[rol % l.length]); break; }
      case 'gomulu': case 'mezarci': case 'katip': case 'kral': { const e = dus.find((x) => x.patron); const ek = yakin.find((x) => !x.patron); if (ek && uz(p, [s.konum(ek.id).x, s.konum(ek.id).z]) < 4 && rol === 1) this.savas(g, ek); else if (e) this.savas(g, e); else if (yakin[0]) this.savas(g, yakin[0]); break; }
      case 'muhafiz': case 'muhafiz_tek': { const l = dus.filter((x) => x.patron); if (!l.length) break; const ac = (e) => { const c = s.konum(e.id); let f = Math.atan2(p[0] - c.x, p[1] - c.z) - c.yon; f = Math.abs(Math.atan2(Math.sin(f), Math.cos(f))); return f - uz(p, [c.x, c.z]) * 0.05; }; const e = [...l].sort((a, b) => ac(b) - ac(a))[0]; this.savas(g, e, this.sinif !== 'buyucu' && this.sinif !== 'avci' && ac(e) > 1 && e.s !== 'sersem'); break; }
      case 'katip_kure': { const e = dus.find((x) => x.sahip === s.ben); if (e) this.savas(g, e); else if (yakin.find((x) => x.sahip < 0 && !x.patron)) this.savas(g, yakin.find((x) => x.sahip < 0 && !x.patron)); break; }
      case 'katip_kopya': { const e = dus.find((x) => x.tur === 'katip'); if (e && e.gor === s.ben) this.savas(g, e); break; }
      case 'katip_daire': { const l = s.hedefNoktalari().filter((x) => x.metin === 'Daire'); if (l.length > 1) { l.sort((a, b) => a.p[0] - b.p[0]); this.git(g, [l[rol].p[0], l[rol].p[2]], 0.8); } break; }
      case 'kral_yarim': { const e = this.v((x) => x.tur === 'kral')[0]; if (!k.tasi) { const l = this.v((x) => x.t === 'yarim').sort((a, b) => a.no - b.no), q = l[Math.min(rol, l.length - 1)]; if (q && !(yk < 2.5 && yakin[0] && !yakin[0].patron && (this.savas(g, yakin[0]), 1))) this.etkGit(g, q, 1.6); } else if (e) { const c = s.konum(e.id); if (this.git(g, [c.x + (rol ? 1.5 : -1.5), c.z + 1.2], 1.4)) g.etkiles = true; } break; }
      case 'merdiven': { const q = this.v((x) => x.t === 'merdiven')[0]; if (q && t > (this.merT ??= t + 2)) this.git(g, [q.p[0], q.p[2]], 1.2); break; }
      case 'secim': { this.secT ??= t; const a = V('muhur')[0], b = V('kapi')[0], h = this.son === 'muhur' ? a : b; const q = t - this.secT < 6 && rol === 1 ? (h === a ? b : a) : h; if (q) this.tutGit(g, q, 2); break; }
      case 'oku': if (s.ortak.oku?.kim === s.ben) this.bE(g); break;
      default: if (yakin[0]) this.savas(g, yakin[0]); else if (o) this.git(g, o.m, 3);
    }
    if (gr !== 'merdiven') this.merT = undefined;
    return son(g);
  }
  toplama(g) {
    const s = this.sim, k = s.kah(s.ben), p = this.p, sure = (id) => (this.f['s' + id] || 0) < 60 * 25;
    const odaD = s.ortak.od || '';
    const l = this.v((x) => (x.t === 'kunye' && s.ben === this.kunyeci()) || (x.t === 'sandik' && !x.acik && !x.kilit && this.rol === 0) || (x.t === 'ganimet' && (x.kime === s.ben || x.kime < 0) && k.sinif && esyaPuan(x.esya) > esyaPuan(k.esya[x.esya.yuva]) + 2)).filter((x) => sure(x.id) && s.harita.odaNo(x.p[0], x.p[2]) >= 0).sort((a, b) => uz(p, [a.p[0], a.p[2]]) - uz(p, [b.p[0], b.p[2]]));
    for (const x of l) if (uz(p, [x.p[0], x.p[2]]) < 60 && this.uyg(x)) { this.f['s' + x.id] = (this.f['s' + x.id] || 0) + 1; this.etkGit(g, x, 1.4); return true; }
    if (!this.kesif) return false;
    // yan odalar: ikimiz de gezelim; çatlak duvarı kıralım
    for (const o of s.harita.odalar) if ((o.tip === 'hazine' || o.tip === 'gizli') && +odaD[o.i] !== 3 && +odaD[o.onceki] === 3) {
      const id = 'oda' + s.haritaKat + o.i; this.f[id] = (this.f[id] || 0) + 1; if (this.f[id] > 60 * 50) continue;
      const c = this.v((x) => x.t === 'kapi' && x.tur === 'catlak' && !x.acik)[0]; if (o.tip === 'gizli' && c) { const Y = { K: [0, -1], D: [1, 0], B: [-1, 0], G: [0, 1] }[o.yon], q = [c.p[0] - Y[0] * 2.1, c.p[2] - Y[1] * 2.1]; if (this.git(g, q, 0.8)) { g.nisan = [c.p[0], c.p[2]]; g.ates = this.kare % 30 < 5; } return true; }
      this.git(g, o.m, 1); return true;
    }
    return false;
  }
  kunyeci() { return this.rol === 0 ? this.sim.ben : 1 - this.sim.ben; }
  uyg(x) { const k = 'u' + x.id; if (this.f[k] === undefined || this.sim.t - this.f[k + 't'] > 3) { this.f[k] = this.ulasir([x.p[0], x.p[2]]); this.f[k + 't'] = this.sim.t; } return this.f[k]; }
  nobet(g, o, yakin, yk) {
    const s = this.sim, Y = { K: [0, -1], D: [1, 0], B: [-1, 0], G: [0, 1] }[o.yon], yer = (q) => (q[0] - o.m[0]) * Y[0] + (q[1] - o.m[1]) * Y[1], e = s.oy[1 - s.ben].p, a = yer(this.p), b = yer([e[0], e[2]]);
    const bant = (h) => { const k = s.harita.kapilar.find((q) => q.oda === o.i && q.rol === 'bant' + h); return (k.p[0] - o.m[0]) * Y[0] + (k.p[2] - o.m[1]) * Y[1]; }, A = bant('a'), B = bant('b'), L = (n) => this.v((x) => x.t === 'duzenek' && x.tur === 'levha' && x.oda === o.i && x.no === n)[0], bolge = (u) => (u < A ? 0 : u < B ? 1 : 2), git = (n) => { const l = L(n); this.git(g, [l.p[0], l.p[2]], 0.4); };
    const ba = bolge(a), bb = bolge(b), rol = this.rol;
    if (yakin[0] && ba === 1 && yk < 9) { const c = s.konum(yakin[0].id); if (bolge(yer([c.x, c.z])) === 1) { this.savas(g, yakin[0]); return; } }
    if (yakin[0] && ba === 2 && bb === 2) { this.savas(g, yakin[0]); return; }
    const kuzey = [o.m[0] + Y[0] * (B + 4), o.m[1] + Y[1] * (B + 4)], orta = [o.m[0] + Y[0] * (A + 4), o.m[1] + Y[1] * (A + 4)];
    if (ba === 0) { if (bb === 0) { if (rol === 0) git(1); else this.git(g, orta, 0.5); } else this.git(g, orta, 0.5); }
    else if (ba === 1) { if (bb === 0) git(2); else if (bb === 1) { if (rol === 0) git(3); else this.git(g, kuzey, 0.5); } else this.git(g, kuzey, 0.5); }
    else if (bb < 2) git(4); else this.git(g, kuzey, 0.5);
  }
}
export { SINIFLAR };
