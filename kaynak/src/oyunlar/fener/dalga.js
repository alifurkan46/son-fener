// Bölüm 5: Dalga ile karşılaşma. Host yürütür. Üç aşama: kalbi aç, fenerleri yak, birbirinin arkasında dur.
import { kis, uzak, uzakXZ, aydinlatir } from '../../cekirdek/geo.js';
import { YANKI_R } from '../../cekirdek/sabitler.js';
import { golgeEkle, golgeler, golgeleriSil } from './golge.js';

const y2 = (x) => Math.round(x * 100) / 100;
export const DALGA = { y: 18, yari: 11, kalp: [0, 19.4, -9.6], uzakKalp: [0, 24, -19], yakma: 9.5, selSure: 4.5, selUyari: 4 };
const ESIK = { 1: 67, 2: 34 };

export function dalgaKur(s) {
  s.ekle({ id: 'b5.dalga', t: 'dalga', faz: 1, can: 100, kabuk: 3, acik: false, durum: 'gelis', dt: y2(s.t), kalp: DALGA.uzakKalp, yanan: false });
  s.hd.dalga = { can: 100, sira: 0, t: s.t + 5, saldiri: [], sel: 0, bekle: 0 };
}
const V = (s) => s.v.get('b5.dalga');
const durum = (s, d, ek = {}) => s.degis(V(s), { durum: d, dt: y2(s.t), ...ek });
function saldiri(s, tur, ek) {
  const v = s.ekle({ id: 's' + ++s.hd.golgeNo + '_' + s.ortak.bolumNo, t: 'saldiri', tur, t0: y2(s.t), y: DALGA.y, ...ek });
  s.hd.dalga.saldiri.push({ v, vurulan: [false, false] }); s.yay('saldiri', { id: v.id, tur }); return v;
}
function acKalp(s, sure) { const D = s.hd.dalga; D.t = s.t + sure; durum(s, 'acik', { acik: true, kalp: DALGA.kalp }); s.yay('kalpAcildi', { p: DALGA.kalp }); s.bir('kalpIlk', () => s.konus('b5_kalp')); }
function kapaKalp(s, d = 'saldir') { const D = s.hd.dalga; D.t = s.t + 1.6; D.sira = 0; durum(s, d, { acik: false, kalp: DALGA.uzakKalp, yanan: false }); }

export function dalgaYanki(s, p) {
  const v = V(s); if (!v || !v.acik || v.kabuk <= 0 || uzak(p, v.kalp) > YANKI_R) return;
  s.degis(v, { kabuk: v.kabuk - 1 }); s.yay('kalpCatladi', { kalan: v.kabuk, p: v.kalp }); s.ilerledi();
}
export function dalgaBag(s) {
  const v = V(s); if (!v || v.durum !== 'son') return false;
  durum(s, 'bitti', { can: 0, acik: false }); s.yay('dalgaDagildi', {}); golgeleriSil(s);
  for (const q of s.hd.dalga.saldiri) s.sil(q.v.id); s.hd.dalga.saldiri = []; s.bayrakKoy('dalgaBitti'); return true;
}
export function dalgaSifirla(s) { // ikisi de düştü: aynı aşamanın başı
  const v = V(s), D = s.hd.dalga; if (!v || v.durum === 'bitti') return;
  for (const q of D.saldiri) s.sil(q.v.id); D.saldiri = []; golgeleriSil(s);
  if (v.durum !== 'son') { kapaKalp(s); D.t = s.t + 3.5; if (v.faz === 3) D.sel = Math.min(D.sel, 2); }
}

export function dalgaAdim(s, dt) {
  const v = V(s), D = s.hd.dalga; if (!v || v.durum === 'bitti') return;
  saldiriAdim(s, dt);
  if (v.acik && v.kabuk <= 0) {
    const f = s.oy[s.ortak.fener]; const yan = f.isik && !s.ortak.dusuk[s.ortak.fener] && aydinlatir(f, v.kalp);
    if (yan !== v.yanan) s.degis(v, { yanan: yan });
    if (yan) {
      D.can = Math.max(0, D.can - DALGA.yakma * dt); const c = Math.ceil(D.can); if (c !== v.can) s.degis(v, { can: c });
      const esik = v.faz < 3 ? ESIK[v.faz] : [23, 12, 0][D.sel - 1] ?? 0;
      if (D.can <= esik) {
        if (v.faz < 3) fazGec(s, v.faz + 1);
        else if (D.can <= 0) { golgeleriSil(s); durum(s, 'son', { acik: true, yanan: false }); s.bagEkle(100); s.konus('b5_son_vurus'); s.hedef('b5_bag'); }
        else kapaKalp(s, 'saldir');
        return;
      }
    }
  }
  if (v.durum === 'son') { if (s.ortak.bag < 100) s.bagEkle(100); return; }
  if (s.t < D.t) return;
  if (v.durum === 'gelis') { durum(s, 'saldir'); D.t = s.t + 0.5; return; }
  if (v.durum === 'acik') { s.konus(['b5_dalga_1', 'b5_dalga_2', 'b5_dalga_3'][(D.soz = (D.soz || 0) + 1) % 3]); kapaKalp(s); return; }
  if (v.durum === 'selUyari') { durum(s, 'sel'); D.t = s.t + DALGA.selSure; D.selVur = false; s.yay('sel', { sure: DALGA.selSure }); return; }
  if (v.durum === 'sel') { if (v.kabuk <= 0) s.degis(v, { kabuk: 1 }); acKalp(s, 9); return; }
  // saldır
  const ayakta = [0, 1].filter((i) => !s.ortak.dusuk[i]); if (!ayakta.length) return;
  if (v.faz === 3) {
    D.sel++; if (D.sel > 3) D.sel = 3; durum(s, 'selUyari'); D.t = s.t + DALGA.selUyari; s.yay('selUyari', { sure: DALGA.selUyari }); s.bir('selIlk', () => s.konus('b5_arkama')); return;
  }
  const sutun = () => { for (const i of ayakta) { const p = s.oy[i].p; saldiri(s, 'enkaz', { p: [y2(p[0]), DALGA.y, y2(p[2])], r: 2, vur: y2(s.t + 1.45) }); } };
  if (v.faz === 1) {
    const n = D.sira++;
    if (n < 2) { sutun(); D.t = s.t + 2.1; } else if (n === 2) { saldiri(s, 'supurme', { z0: -DALGA.yari - 1, hiz: 6, vur: y2(s.t + 1.6), yuk: 0.6 }); D.t = s.t + 5; } else acKalp(s, 11);
  } else {
    const n = D.sira++; const yanik = ['b5.l1', 'b5.l2', 'b5.l3', 'b5.l4'].every((q) => s.v.get(q)?.aktif);
    if (yanik && n >= 1) { s.ilerledi(); acKalp(s, 12); return; }
    if (n % 3 === 0 && golgeler(s).length < 2) { golgeEkle(s, 'golge', [-8, DALGA.y, -3]); golgeEkle(s, n % 6 === 0 ? 'golge' : 'fisilti', [8, DALGA.y, -3]); D.t = s.t + 5; }
    else if (n % 3 === 1) { sutun(); D.t = s.t + 4; } else { saldiri(s, 'supurme', { z0: -DALGA.yari - 1, hiz: 6, vur: y2(s.t + 1.6), yuk: 0.6 }); D.t = s.t + 6; }
  }
}
function fazGec(s, faz) {
  const D = s.hd.dalga, v = V(s); golgeleriSil(s); D.can = faz === 2 ? 67 : 34; kapaKalp(s);
  s.degis(v, { faz, kabuk: faz === 2 ? 2 : 1, can: D.can }); D.t = s.t + 5; D.sel = 0; s.yay('dalgaFaz', { faz }); s.ilerledi(); s.kayitYap(null, true);
  if (faz === 2) { s.konus('b5_faz2'); s.hedef('b5_fenerler'); for (const i of [1, 2, 3, 4]) s.degis(s.v.get('b5.l' + i), { kapali: false }); } else { s.konus('b5_faz3'); s.hedef('b5_arkama'); }
}
function saldiriAdim(s) {
  const D = s.hd.dalga, v = V(s);
  for (const q of [...D.saldiri]) {
    const a = q.v; let bitti = false;
    if (a.tur === 'enkaz') {
      for (const i of [0, 1]) if (!q.vurulan[i] && s.zamani(i) >= a.vur) { q.vurulan[i] = true; if (uzakXZ(s.oy[i].p, a.p) < a.r && s.oy[i].p[1] < a.y + 1.6) s.hasar(i, 1, a.p); }
      if (!q.dustu && s.t >= a.vur) { q.dustu = true; s.yay('enkazDustu', { id: a.id, p: a.p }); }
      bitti = s.t > a.vur + 0.8;
    } else {
      for (const i of [0, 1]) {
        const z = a.z0 + (s.zamani(i) - a.vur) * a.hiz; if (s.zamani(i) < a.vur || q.vurulan[i] || Math.abs(s.oy[i].p[2] - z) > 0.32) continue;
        if (s.rol(i) === 'kerem') { q.vurulan[i] = true; s.yay('dalgaGecti', { kim: i }); s.bir('gectiIlk', () => s.konus('b5_degmedi')); } // Dalga ona dokunmaz
        else if (s.oy[i].p[1] - a.y < a.yuk) { q.vurulan[i] = true; s.hasar(i, 1, [s.oy[i].p[0], a.y, z - 1]); }
      }
      bitti = a.z0 + (s.t - a.vur) * a.hiz > DALGA.yari + 3;
    }
    if (bitti) { D.saldiri = D.saldiri.filter((x) => x !== q); s.sil(a.id); }
  }
  if (v.durum === 'sel' && !D.selVur && s.t > v.dt + 0.4) {
    const e = s.kimdir('ela'), E = s.oy[e].p, K = s.oy[1 - e].p; const dz = E[2] - K[2];
    const siper = !s.ortak.dusuk[1 - e] && dz > 0.2 && dz < 5 && Math.abs(E[0] - K[0]) < 1.35;
    if (!s.ortak.dusuk[e]) { D.acikta = siper ? 0 : (D.acikta || 0) + dt60; if (D.acikta > 0.35) { D.selVur = true; D.acikta = 0; s.hasar(e, 1, [E[0], E[1], E[2] - 2]); s.bir('selVurdu', () => s.konus('b5_arkama_2')); } }
  }
}
const dt60 = 1 / 60;
export const kalpYakin = (p) => kis(1 - uzak(p, DALGA.kalp) / 12, 0, 1);
