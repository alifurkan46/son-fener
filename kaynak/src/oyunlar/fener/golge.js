// Gölgeler: yalnız host'ta düşünür. Kerem kabuğu kırar, Ela yakar. Konumlar saniyede 10 kez gider.
import { YANKI_R } from '../../cekirdek/sabitler.js';
import { kis, uzak, uzakXZ, tasi, aydinlatir } from '../../cekirdek/geo.js';
import { engelli } from './dunya.js';

export const TURLER = {
  golge: { can: 42, kabuk: 1, hiz: 2.4, menzil: 1.5, hazir: 0.85, ara: 1.7, vur: 1, boy: 1.7, r: 0.5 },
  fisilti: { can: 28, kabuk: 1, hiz: 1.9, menzil: 10, hazir: 1.1, ara: 3.2, vur: 1, boy: 2.1, r: 0.45, uzaktan: true },
  hirsiz: { can: 24, kabuk: 0, hiz: 3.9, menzil: 1.3, hazir: 0.4, ara: 3, vur: 0, boy: 1.2, r: 0.4 },
  iri: { can: 95, kabuk: 2, hiz: 1.8, menzil: 2.3, hazir: 1.1, ara: 2.2, vur: 1, boy: 2.7, r: 0.8 },
  tellal: { can: 260, kabuk: 3, hiz: 1.5, menzil: 7, hazir: 1.3, ara: 3.4, vur: 1, boy: 3.6, r: 1.1 },
};
export const YAKMA = 32;          // ışığın saniyelik gücü
const BAG_KABUK = 9, BAG_YAKMA = 13;
const y2 = (x) => Math.round(x * 100) / 100;

export function golgeEkle(s, tur, p, ek = {}) {
  const T = TURLER[tur];
  const v = s.ekle({ id: 'g' + ++s.hd.golgeNo + '_' + s.ortak.bolumNo, t: 'golge', tur, p: [...p], yaw: 0, can: T.can, canMax: T.can, kabuk: T.kabuk, kabukMax: T.kabuk, durum: 'dogus', dt: y2(s.t), yanan: false, ...ek });
  s.hd.beyin.set(v.id, { p: [...p], can: T.can, itme: [0, 0], sonVur: s.t + 0.5, kirikT: -99, yavas: 1, gonder: s.rasgele() * 0.1 });
  s.yay('golgeDogdu', { id: v.id, tur, p });
  return v;
}
export const golgeler = (s) => [...s.v.values()].filter((v) => v.t === 'golge' && v.durum !== 'ol');
export function golgeleriSil(s) { for (const v of [...s.v.values()]) if (['golge', 'mermi', 'halka'].includes(v.t)) s.sil(v.id); s.hd.beyin.clear(); }
const durumYap = (s, v, durum) => s.degis(v, { durum, dt: y2(s.t) });

export function golgeHasar(s, v, n) {
  const b = s.hd.beyin.get(v.id); if (!b || v.durum === 'ol' || v.durum === 'dogus') return;
  b.can -= n;
  if (b.can <= 0) {
    s.degis(v, { can: 0, yanan: false }); durumYap(s, v, 'ol'); s.yay('golgeYandi', { id: v.id, tur: v.tur, p: b.p.map(y2) });
    s.bagEkle(v.tur === 'tellal' ? 0 : BAG_YAKMA); s.ortak.bagAc && s.ilerledi(); s.hd.yanan++;
    s.sonra(0.9, () => { s.sil(v.id); s.hd.beyin.delete(v.id); });
  } else { const c = Math.ceil(b.can / 4) * 4; if (c !== v.can) s.degis(v, { can: c }); }
}
export function yankiVur(s, p) {
  for (const v of golgeler(s)) {
    const b = s.hd.beyin.get(v.id); if (!b || v.durum === 'dogus') continue; const d = uzak(p, b.p); if (d > YANKI_R) continue;
    const T = TURLER[v.tur], agir = v.tur === 'tellal' ? 0.15 : v.tur === 'iri' ? 0.45 : 1, m = Math.max(0.5, uzakXZ(p, b.p));
    b.itme = [((b.p[0] - p[0]) / m) * 7 * agir, ((b.p[2] - p[2]) / m) * 7 * agir];
    if (v.kabuk > 0) {
      s.degis(v, { kabuk: v.kabuk - 1 }); s.bagEkle(BAG_KABUK); if (v.kabuk === 0) b.kirikT = s.t;
      s.yay('kabukKirildi', { id: v.id, p: b.p.map(y2), kalan: v.kabuk });
      s.bir('ilkKabuk', () => s.konus('ilk_kabuk'));
      if (v.kabuk === 0 || v.tur !== 'tellal') { durumYap(s, v, 'sersem'); b.sersem = s.t + (v.tur === 'tellal' ? 2.2 : 1.3); }
    } else if (v.tur !== 'tellal') { durumYap(s, v, 'sersem'); b.sersem = s.t + 0.7; }
  }
}

export function golgeAdim(s, dt) {
  const l = golgeler(s); if (!l.length && !s.hd.mermi.length && !s.hd.halka.length) return;
  const f = s.oy[s.ortak.fener]; const isik = f.isik && !s.ortak.dusuk[s.ortak.fener]; const lamba = [f.p[0], f.p[1] + 1.25, f.p[2]];
  const alanlar = [...s.v.values()].filter((v) => v.t === 'kristal' && v.alan && v.aktif);
  let vuran = l.filter((v) => v.durum === 'hazirlan').length;
  for (const v of l) {
    const T = TURLER[v.tur], b = s.hd.beyin.get(v.id); if (!b) continue;
    if (v.durum === 'dogus') { if (s.t > v.dt + 1.1) durumYap(s, v, 'kovala'); continue; }
    // ışık
    const orta = [b.p[0], b.p[1] + T.boy * 0.55, b.p[2]];
    const yanik = isik && aydinlatir(f, orta) && !engelli(lamba, orta, s.isikKeser());
    const alan = alanlar.some((q) => uzakXZ(q.p, b.p) < q.alan);
    b.yavas = (yanik && v.kabuk > 0) || alan ? 0.45 : 1;
    if (v.kabuk === 0 && (yanik || alan)) golgeHasar(s, v, YAKMA * dt * (yanik ? 1 : 0.35));
    if (v.durum === 'ol') continue;
    const yn = yanik && v.kabuk === 0; if (yn !== v.yanan) s.degis(v, { yanan: yn });
    if (v.kabuk === 0 && v.kabukMax && !yn && s.t > b.kirikT + (v.tur === 'tellal' ? 8 : 9)) { s.degis(v, { kabuk: v.kabukMax }); s.yay('kabukGeri', { id: v.id }); }
    // hedef: en yakın ayakta oyuncu
    const ad = [0, 1].filter((i) => !s.ortak.dusuk[i]); if (!ad.length) continue;
    const kim = ad.sort((p, q) => uzakXZ(s.oy[p].p, b.p) - uzakXZ(s.oy[q].p, b.p))[0]; const h = s.oy[kim]; const m = uzakXZ(h.p, b.p) || 0.01;
    const yon = [(h.p[0] - b.p[0]) / m, (h.p[2] - b.p[2]) / m]; let git = [0, 0];
    if (v.durum === 'sersem') { if (s.t > b.sersem) durumYap(s, v, 'kovala'); }
    else if (v.durum === 'kovala') {
      const uz = v.tur === 'fisilti' ? 7 : T.menzil * 0.75;
      if (m > uz) git = yon; else if (T.uzaktan && m < 4.5) git = [-yon[0], -yon[1]];
      // birbirini itme
      for (const q of l) if (q !== v) { const c = s.hd.beyin.get(q.id); if (!c) continue; const d = uzakXZ(c.p, b.p); if (d < 1.5 && d > 0.01) { git = [git[0] + ((b.p[0] - c.p[0]) / d) * 0.6, git[1] + ((b.p[2] - c.p[2]) / d) * 0.6]; } }
      if (m < T.menzil && Math.abs(h.p[1] - b.p[1]) < 1.8 && s.t > b.sonVur + T.ara && vuran < 2) { vuran++; b.kim = kim; durumYap(s, v, 'hazirlan'); s.yay('golgeHazir', { id: v.id }); }
    } else if (v.durum === 'hazirlan' && s.t > v.dt + T.hazir) { b.sonVur = s.t; durumYap(s, v, 'kovala'); vurus(s, v, b, T); }
    const hz = T.hiz * b.yavas; b.itme[0] *= Math.exp(-5 * dt); b.itme[1] *= Math.exp(-5 * dt);
    const dd = [(git[0] * hz + b.itme[0]) * dt, -0.12, (git[1] * hz + b.itme[1]) * dt];
    tasi(b.p, dd, s.golgeKati());
    const yaw = Math.atan2(-yon[0], -yon[1]);
    b.gonder += dt;
    if (b.gonder >= 0.1) { b.gonder %= 0.1; if (uzak(v.p, b.p) > 0.03) s.degis(v, { p: b.p.map(y2) }); if (Math.abs(yaw - v.yaw) > 0.08) s.degis(v, { yaw: y2(yaw) }); }
  }
  // uçan fısıltılar
  for (const m of [...s.hd.mermi]) {
    const v = m.v, yer = (u) => [0, 1, 2].map((i) => v.p[i] + v.yon[i] * v.hiz * u); const p = yer(s.t - v.t0); let bitti = s.t - v.t0 > 3.4;
    for (const i of [0, 1]) { const q = s.oy[i].p, p = yer(s.zamani(i) - v.t0); if (!s.ortak.dusuk[i] && Math.hypot(p[0] - q[0], p[2] - q[2]) < 0.6 && p[1] > q[1] - 0.2 && p[1] < q[1] + 1.9) { s.hasar(i, 1, v.p); bitti = true; } }
    if (bitti) { s.hd.mermi = s.hd.mermi.filter((q) => q !== m); s.yay('mermiBitti', { id: v.id, p: p.map(y2) }); s.sil(v.id); }
  }
  // genişleyen halkalar: üstünden zıplanır
  for (const v of [...s.hd.halka]) {
    const r = (s.t - v.t0) * v.hiz - 1.5;
    for (const i of [0, 1]) { const q = s.oy[i].p, r = (s.zamani(i) - v.t0) * v.hiz; if (!s.ortak.dusuk[i] && Math.abs(uzakXZ(q, v.p) - r) < 0.35 && q[1] - v.p[1] < 0.45) s.hasar(i, 1, v.p); }
    if (r > v.son) { s.hd.halka = s.hd.halka.filter((q) => q !== v); s.sil(v.id); }
  }
}
export function halkaYap(s, p, hiz, son) {
  const v = s.ekle({ id: 'h' + ++s.hd.golgeNo + '_' + s.ortak.bolumNo, t: 'halka', p: p.map(y2), t0: y2(s.t), hiz, son }); s.hd.halka.push(v); s.yay('halka', { id: v.id, p: v.p });
}
function vurus(s, v, b, T) {
  const h = s.oy[b.kim];
  if (v.tur === 'fisilti') {
    const a = [b.p[0], b.p[1] + 1.4, b.p[2]], q = [h.p[0], h.p[1] + 0.9, h.p[2]], m = uzak(a, q) || 1;
    const z = s.ekle({ id: 'm' + ++s.hd.golgeNo + '_' + s.ortak.bolumNo, t: 'mermi', p: a.map(y2), yon: [0, 1, 2].map((i) => +((q[i] - a[i]) / m).toFixed(3)), hiz: 5.5, t0: y2(s.t) });
    s.hd.mermi.push({ v: z }); s.yay('golgeVurdu', { id: v.id, tur: v.tur }); return;
  }
  s.yay('golgeVurdu', { id: v.id, tur: v.tur, p: b.p.map(y2) });
  if (v.tur === 'tellal') { halkaYap(s, [b.p[0], b.p[1], b.p[2]], 6.5, 15); return; }
  for (const i of [0, 1]) {
    if (s.ortak.dusuk[i] || uzakXZ(s.oy[i].p, b.p) > T.menzil + 0.35 || Math.abs(s.oy[i].p[1] - b.p[1]) > 1.4) continue;
    if (v.tur === 'hirsiz') { s.yay('yakitCalindi', { kim: i, tane: 30 }); s.bir('hirsizIlk', () => s.konus('hirsiz')); } else s.hasar(i, T.vur, b.p);
  }
}

// Arena: ikisi içeri girince kapanır, dalgalar bitince açılır. İkisi de düşerse aynı dalga yeniden başlar.
export function arenaAdim(s) {
  for (const a of s.bolumVeri.arenalar || []) {
    const d = (s.hd.arena[a.id] ||= { durum: 'bekle', dalga: 0 });
    if (d.durum === 'bekle') {
      if (a.kosul && !a.kosul.every((q) => s.bayrak(q))) continue;
      if ([0, 1].every((i) => s.icerde(i, a.k) && !s.ortak.dusuk[i])) {
        d.durum = 'ara'; d.t = s.t + (a.gecikme ?? 0.8); s.engel(a.kapilar, true); s.degisOrtak({ arena: { id: a.id, dalga: d.dalga, toplam: a.dalgalar.length } });
        s.yay('arenaBasladi', { id: a.id }); if (a.diyalog) s.bir('ar_' + a.id, () => s.konus(a.diyalog)); if (a.hedef) s.hedef(a.hedef);
      }
    } else if (d.durum === 'ara' && s.t > d.t) {
      for (const [tur, p] of a.dalgalar[d.dalga]) golgeEkle(s, tur, p);
      d.durum = 'dovus'; s.degisOrtak({ arena: { id: a.id, dalga: d.dalga + 1, toplam: a.dalgalar.length } }); s.yay('dalgaBasladi', { arena: a.id, no: d.dalga + 1 });
    } else if (d.durum === 'dovus' && !golgeler(s).length) {
      d.dalga++; s.ilerledi();
      if (d.dalga < a.dalgalar.length) { d.durum = 'ara'; d.t = s.t + 2.2; } else {
        d.durum = 'bitti'; s.engel(a.kapilar, false); s.degisOrtak({ arena: null }); s.bayrakKoy('arena_' + a.id); s.yay('arenaBitti', { id: a.id });
        s.bitenArena(a);
      }
    }
  }
}
export function arenaSifirla(s) {
  golgeleriSil(s); s.hd.mermi = []; s.hd.halka = [];
  for (const id in s.hd.arena) { const d = s.hd.arena[id]; if (d.durum === 'ara' || d.durum === 'dovus') { d.durum = 'bekle'; s.engel(s.bolumVeri.arenalar.find((a) => a.id === id).kapilar, false); } }
  s.degisOrtak({ arena: null });
}
