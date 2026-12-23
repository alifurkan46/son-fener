// Boğaz Gecesi: araba fiziği (saf mantık). Atari sürüşü: tutuş kipi + kilitlenen drift kipi.
import { kis, aciFark } from './yol.js';

// hiz: m/s azami, ivme m/s², tutus: yanal g çarpanı, drift: kayarken dönüş, kutle: çarpışma ağırlığı
export const ARABALAR = [
  { id: 'quickstep', paket: 'o_quickstep', ad: 'Çıtır', aciklama: 'Çevik ve affedici. İlk gece için birebir.', hiz: 56, ivme: 14.5, tutus: 1.08, drift: 1.0, nitro: 1.0, kutle: 1.0, renk: '#ff8a3d', acilis: 0 },
  { id: 'skipjack', paket: 'o_skipjack', ad: 'Palamut', aciklama: 'Hafif, sıçrak. Nitrosu çabuk dolar.', hiz: 55, ivme: 15.5, tutus: 1.04, drift: 1.04, nitro: 1.25, kutle: 0.9, renk: '#35d0c0', acilis: 0 },
  { id: 'windshift', paket: 'o_windshift', ad: 'Poyraz', aciklama: 'Dengeli; ıslak yolda bile yere yapışır.', hiz: 57.5, ivme: 13.8, tutus: 1.12, drift: 0.95, nitro: 1.0, kutle: 1.05, renk: '#5b8cff', acilis: 0 },
  { id: 'longnote', paket: 'o_longnote', ad: 'Uzunhava', aciklama: 'Yan gitmek için doğmuş. Drift ustası.', hiz: 58, ivme: 14, tutus: 1.0, drift: 1.16, nitro: 1.1, kutle: 1.0, renk: '#d64bd8', acilis: 1 },
  { id: 'broadside', paket: 'o_broadside', ad: 'Lodos', aciklama: 'Ağır abi. Omuz atınca karşısı düşünür.', hiz: 57, ivme: 13, tutus: 1.0, drift: 1.0, nitro: 0.95, kutle: 1.4, renk: '#e8433f', acilis: 2 },
  { id: 'bluehour', paket: 'o_bluehour', ad: 'Mavi Saat', aciklama: 'Köprünün en hızlısı. Virajda sabır ister.', hiz: 61.5, ivme: 14.5, tutus: 1.02, drift: 1.05, nitro: 1.05, kutle: 1.0, renk: '#1f2f7a', acilis: 4 },
];
export const RENKLER = ['#ff8a3d', '#35d0c0', '#5b8cff', '#d64bd8', '#e8433f', '#1f2f7a', '#f4d03f', '#f2f2f2', '#23262e', '#4caf6d'];

export const YER = 24;                 // yerçekimi (m/s²)
export const NITRO_HIZ = 15;           // nitroyla eklenen azami hız
export const NITRO_HARCAMA = 0.23;     // /sn
export const NITRO_IVME = 13;
export const YARI_BOY = 1.25, YARICAP = 1.06; // araba = önde ve arkada iki daire
export const KAZA_SURE = 1.35;
const VITES = [0, 15, 27, 40, 53, 82];

export function aracYeni(kim) {
  return {
    kim, araba: 0, x: 0, y: 0, z: 0, yaw: 0, vx: 0, vy: 0, vz: 0, w: 0, dir: 0,
    yol: 0, s: 0, d: 0, hiz: 0,          // hiz: işaretli ileri hız (m/s)
    drift: 0, beta: 0, driftSure: 0, driftPuan: 0, _birak: 0,   // drift: 0 yok, +1 sola, -1 sağa
    nitro: 0.35, nitroAcik: false, itki: 0, // itki: drift çıkışı/roket kalkış artığı (sn)
    hava: 0, kaza: 0, hayalet: 0, fren: false, elFreni: false, korna: false,
    hortum: 0, yetis: 0, bekle: 0, ters: 0, sikisik: 0, rampa: null, isin: 0, yerNo: 0,
    devir: 0.2, vites: 1, yatma: 0, egim: 0, sarsinti: 0, hasar: 0, duvarT: -9, carpT: -9,
  };
}

export function aracKoy(o, ag, yol, s, d = 0, v = 0) {
  const y = ag.yollar[yol], k = y.ornek(s), p = y.yer(s, d);
  Object.assign(o, { yol, s: y.sar(s), d, x: p[0], y: p[1], z: p[2], yaw: k.yaw, vx: Math.sin(k.yaw) * v, vz: Math.cos(k.yaw) * v, vy: 0, w: 0, dir: 0, hiz: v, drift: 0, beta: 0, driftSure: 0, hava: 0, kaza: 0, rampa: null, ters: 0, sikisik: 0, nitroAcik: false, itki: 0, hayalet: 1.6 });
  o.isin = (o.isin + 1) % 1000;
}

// Yol yüzeyi + rampa yüksekliği. bosluk içindeyse -Infinity
export function zeminY(ort, o) {
  const y = ort.ag.yollar[o.yol], k = y.ornek(o.s, _k); let h = k.y + Math.tan(k.yatis) * o.d;
  for (const b of ort.bosluklar) if (b.yol === o.yol && o.s > b.s0 && o.s < b.s1) return -Infinity;
  if (ort.rampalar.length) {
    let r = o.rampa;
    if (!r) for (const q of ort.rampalar) if (q.yol === o.yol && Math.abs(o.d - q.d) < q.en / 2 + 0.4) { const u = (o.s - q.s) / q.boy; if (u >= 0 && u < 0.3) { r = o.rampa = q; break; } }
    if (r) { const u = (o.s - r.s) / r.boy; if (u >= 0 && u <= 1 && r.yol === o.yol && Math.abs(o.d - r.d) < r.en / 2 + 0.6) h += r.h * u * (0.45 + 0.55 * u); else o.rampa = null; }
  }
  return h;
}
const _k = {};

// ort: { ag, rampalar, bosluklar, engeller:[{yol,s,id}], limit?:azami hız, nitroYok, yardim, islak:0..1, kilit }
// olay(ad, veri): yerel olaylar
export function aracAdim(o, g, dt, ort, olay) {
  const A = ARABALAR[o.araba] || ARABALAR[0];
  o.hayalet = Math.max(0, o.hayalet - dt); o.sarsinti = Math.max(0, o.sarsinti - dt * 2.5); o.hasar = Math.max(0, o.hasar - dt * 0.02);
  let gaz = kis(+g.gaz || 0, 0, 1), fren = kis(+g.fren || 0, 0, 1), dir = kis(+g.direksiyon || 0, -1, 1), el = !!g.elFreni, nit = !!g.nitro;
  if (ort.kilit) { gaz = 0; fren = 0; dir = 0; el = true; nit = false; }
  if (o.kaza > 0) { gaz = fren = dir = 0; el = nit = false; }
  // direksiyon yumuşatma: klavye için; yüksek hızda daha sakin, bırakınca çabuk toplar
  const v0 = Math.hypot(o.vx, o.vz), hizO = kis(v0 / 60, 0, 1);
  const oran = (Math.abs(dir) < Math.abs(o.dir) || dir * o.dir < 0 ? 8.5 : 5.6 - 2.2 * hizO) * dt;
  o.dir += kis(dir - o.dir, -oran, oran);
  const yol = ort.ag.yollar[o.yol], k = yol.ornek(o.s, _q), sn = Math.sin(o.yaw), cs = Math.cos(o.yaw);
  let vf = o.vx * sn + o.vz * cs, vs = -o.vx * cs + o.vz * sn; // vs: sağa kayma
  const yerde = o.hava === 0;

  // ---- nitro ----
  const nitroOlur = nit && !ort.nitroYok && !ort.kilit && o.nitro > (o.nitroAcik ? 0 : 0.06) && vf > 4;
  if (nitroOlur && !o.nitroAcik) olay('nitroBasla', { kim: o.kim });
  if (!nitroOlur && o.nitroAcik) olay('nitroBitti', { kim: o.kim });
  o.nitroAcik = nitroOlur;
  if (nitroOlur) o.nitro = Math.max(0, o.nitro - NITRO_HARCAMA * dt);
  else o.nitro = Math.min(1, o.nitro + 0.008 * dt);
  o.itki = Math.max(0, o.itki - dt);

  // ---- azami hız ve itiş ----
  const yetis = kis(o.yetis, 0, 1), hrt = o.hortum >= 1 ? 1 : 0;
  let vmax = A.hiz + (nitroOlur ? NITRO_HIZ : 0) + (o.itki > 0 ? 5 : 0) + hrt * 6 + yetis * 12 - o.bekle * 30;
  if (ort.limit) vmax = Math.min(vmax, ort.limit);
  let a = 0;
  if (gaz > 0 && yerde) {
    a = vf < 0 ? 26 * gaz : A.ivme * gaz * Math.max(0, 1 - (vf / vmax) ** 2.2);
    if (nitroOlur) a += NITRO_IVME * Math.max(0, 1 - (vf / vmax) ** 3);
    if (o.itki > 0) a += 9 * Math.max(0, 1 - vf / vmax);
    a += (hrt * 4 + yetis * 5) * Math.max(0, 1 - vf / vmax);
  }
  if (vf > vmax) a -= Math.min(9, (vf - vmax) * 1.2);
  if (fren > 0 && yerde) { if (vf > 0.6) a -= 30 * fren; else a -= 11 * fren * Math.max(0, 1 + vf / 13); }
  if (gaz < 0.05 && fren < 0.05 && yerde) a -= Math.sign(vf) * Math.min(Math.abs(vf) / dt, 2.6 + Math.abs(vf) * 0.05);
  if (el && yerde && !o.drift) a -= Math.sign(vf) * Math.min(Math.abs(vf) / dt, ort.kilit ? 40 : 13);
  if (yerde) a -= YER * 0.3 * k.egim * Math.cos(aciFark(o.yaw, k.yaw));
  o.fren = fren > 0.1 && vf > 0.6; o.elFreni = el;

  // ---- drift kipi ----
  if (o.drift && (!yerde || vf < 9 || o.kaza > 0)) driftBit(o, olay, false);
  if (!o.drift && yerde && el && !ort.kilit && Math.abs(o.dir) > 0.2 && vf > 15) { o.drift = o.dir > 0 ? -1 : 1; o.driftSure = 0; o.driftPuan = 0; o._birak = 0; o.beta = aciFark(o.yaw, Math.atan2(o.vx, o.vz)); olay('driftBasla', { kim: o.kim, yon: o.drift }); }
  if (o.drift) {
    const D = o.drift, c = -o.dir * D;             // c: +1 viraja, -1 ters direksiyon
    let v = Math.hypot(o.vx, o.vz), fi = Math.atan2(o.vx, o.vz);
    const hb = D * (0.36 + 0.2 * c + (el ? 0.1 : 0));
    o.beta += (hb - o.beta) * Math.min(1, dt * 5.5);
    const donus = D * ((34 * A.drift * (1 - 0.08 * (ort.islak || 0))) / Math.max(v, 12)) * kis(0.56 + 0.5 * c, 0.02, 1.06);
    fi += donus * dt; o.w = donus;
    const suru = 3.2 + 7 * Math.abs(o.beta) + (el ? 5 : 0);
    v = Math.max(0, v + (a * 0.92 - suru * (gaz > 0.1 ? 0.55 : 1)) * dt);
    o.vx = Math.sin(fi) * v; o.vz = Math.cos(fi) * v; o.yaw = fi + o.beta;
    o.driftSure += dt; o.driftPuan += v * Math.abs(o.beta) * dt * 9;
    o.nitro = Math.min(1, o.nitro + (nitroOlur ? 0 : 0.17) * A.nitro * kis(Math.abs(o.beta) / 0.4, 0.4, 1.3) * dt);
    if (!el && (c < 0.12)) o._birak += dt * (c < -0.4 ? 1.6 : 1); else o._birak = 0;
    if (o._birak > 0.3) driftBit(o, olay, true);
  } else {
    // ---- tutuş kipi ----
    const av = Math.max(Math.abs(vf), 0.01), yan = 23.5 * A.tutus * (1 - 0.07 * (ort.islak || 0)) * (el ? 1.15 : 1);
    let hw = -o.dir * Math.min(2.3 * kis(av / 7, 0, 1), yan / Math.max(av, 6)) * Math.sign(vf || 1);
    if (ort.yardim && yerde && vf > 14) {
      const f = aciFark(k.yaw, o.yaw);
      if (Math.abs(f) < 0.5) hw += vf * k.k * 0.38 + (Math.abs(o.dir) < 0.12 ? f * 1.5 : 0);
    }
    if (!yerde) hw = o.w * 0.98;
    o.w += (hw - o.w) * Math.min(1, dt * (yerde ? 11 : 2));
    if (o.kaza > 0) o.w = o.kazaW * (o.kaza / KAZA_SURE);
    o.yaw += o.w * dt;
    if (yerde) {
      const sn2 = Math.sin(o.yaw), cs2 = Math.cos(o.yaw);
      vf = o.vx * sn2 + o.vz * cs2; vs = -o.vx * cs2 + o.vz * sn2;
      const once = Math.hypot(vf, vs);
      if (o.kaza > 0) { const f = Math.exp(-1.5 * dt); vf *= f; vs *= f; } else {
        vs *= Math.exp(-dt * (el ? 3.2 : 8.5)); vf += a * dt;
        if (Math.abs(vf) > 3) vf += Math.sign(vf) * Math.max(0, once - Math.hypot(vf - a * dt, vs)) * 0.75; // yön değişirken hız erimesin
      }
      o.vx = sn2 * vf - cs2 * vs; o.vz = cs2 * vf + sn2 * vs;
    }
    o.beta += (0 - o.beta) * Math.min(1, dt * 8);
  }

  // ---- hareket ----
  const eskiS = o.s, eskiYol = o.yol;
  o.x += o.vx * dt; o.z += o.vz * dt;
  const tasma = ort.ag.konumla(o, 0.95);
  if (tasma > 0) {
    const kk = ort.ag.yollar[o.yol].ornek(o.s, _q), taraf = Math.sign(o.d), nx = -Math.cos(kk.yaw) * taraf, nz = Math.sin(kk.yaw) * taraf;
    o.x -= nx * tasma; o.z -= nz * tasma; o.d -= taraf * tasma;
    const vn = o.vx * nx + o.vz * nz;
    if (vn > 0) {
      const tx = -nz, tz = nx, vt = o.vx * tx + o.vz * tz, kayip = Math.min(Math.abs(vt), vn * 0.32 + 1.5 * dt);
      const yt = vt - Math.sign(vt) * kayip, geri = vn > 5 ? vn * 0.3 : 0;
      o.vx = tx * yt - nx * geri; o.vz = tz * yt - nz * geri;
      const hed = Math.atan2(o.vx, o.vz), f = aciFark(hed, o.yaw);
      if (Math.abs(f) < 1.5) o.yaw += f * Math.min(1, 0.12 + vn * 0.03);
      if (o.drift && vn > 3) driftBit(o, olay, false);
      if (vn > 4 && ort.t - o.duvarT > 0.25) { o.duvarT = ort.t; o.sarsinti = Math.min(1, vn / 22); o.hasar = Math.min(1, o.hasar + vn / 90); olay('duvar', { kim: o.kim, g: +vn.toFixed(1), taraf, p: [o.x + nx, o.y + 0.5, o.z + nz] }); }
      else if (vn > 0.5 && Math.abs(vt) > 12) olay('surtme', { kim: o.kim, taraf, p: [o.x + nx, o.y + 0.4, o.z + nz] });
      if (vn > 27) kazaYap(o, taraf, olay);
    }
  }
  // kapalı kapı / barikat: yolu enine kesen duvar
  const Y = ort.ag.yollar[o.yol];
  for (const e of ort.engeller) {
    if (e.yol !== o.yol) continue;
    const f = Y.fark(o.s, e.s); if (Math.abs(f) > 2.5) continue;
    const onceki = eskiYol === o.yol ? Y.fark(eskiS, e.s) : f, yon = onceki < 0 ? -1 : 1;
    if (e.gec && e.gec(o)) continue;
    const kk = Y.ornek(o.s, _q), tx = Math.sin(kk.yaw), tz = Math.cos(kk.yaw), it = 2.5 * yon - f;
    o.x += tx * it; o.z += tz * it; o.s += it; const vt = o.vx * tx + o.vz * tz;
    if (vt * yon < 0) { o.vx -= tx * vt * 1.22; o.vz -= tz * vt * 1.22; if (Math.abs(vt) > 5 && ort.t - o.carpT > 0.3) { o.carpT = ort.t; o.sarsinti = Math.min(1, Math.abs(vt) / 25); olay('engel', { kim: o.kim, id: e.id, g: +Math.abs(vt).toFixed(1), p: [o.x, o.y + 0.6, o.z] }); } if (o.drift) driftBit(o, olay, false); }
  }

  // ---- dikey ----
  const gy = zeminY(ort, o);
  if (o.hava === 0) {
    const yb = o.y + (o.vy - YER * dt) * dt;
    if (yb > gy + 0.07) { o.vy -= YER * dt; o.y = yb; o.hava = dt; o._tepe = o.y; if (o.drift) driftBit(o, olay, true); }
    else { o.vy = kis((gy - o.y) / dt, -30, 16); o.y = gy; }
  } else {
    o.vy -= YER * dt; o.y += o.vy * dt; o.hava += dt; o._tepe = Math.max(o._tepe || o.y, o.y);
    if (o.y <= gy) {
      const sure = o.hava, g2 = -o.vy; o.y = gy; o.vy = 0; o.hava = 0;
      if (sure > 0.28) { o.sarsinti = Math.min(1, g2 / 20); olay('inis', { kim: o.kim, sure: +sure.toFixed(2), g: +g2.toFixed(1), p: [o.x, o.y, o.z] }); o.nitro = Math.min(1, o.nitro + sure * 0.18); }
    } else if (o.hava > 0.28 && o.hava - dt <= 0.28) olay('ziplama', { kim: o.kim });
    if (gy === -Infinity && o.y < Y.ornek(o.s, _q).y - 7) olay('dustu', { kim: o.kim });
  }

  if (o.kaza > 0) { o.kaza -= dt; if (o.kaza <= 0) { o.kaza = 0; olay('kazaBitti', { kim: o.kim }); } }

  // ---- durum bilgisi ve görünüm yardımcıları ----
  const s3 = Math.sin(o.yaw), c3 = Math.cos(o.yaw); o.hiz = o.vx * s3 + o.vz * c3;
  gorunum(o, dt, ort, a, gaz);
  const bak = aciFark(Y.ornek(o.s, _q).yaw, o.yaw);
  o.ters = Math.abs(bak) > 2 && o.hiz > 4 ? o.ters + dt : 0;
  o.sikisik = !ort.kilit && (gaz > 0.3 || fren > 0.3) && Math.abs(o.hiz) < 2.2 && o.kaza === 0 ? o.sikisik + dt : 0;
}

export function gorunum(o, dt, ort, a = 0, gaz = 1) {
  const h = Math.abs(o.hiz); let v = 1; while (v < 5 && h > VITES[v]) v++;
  const alt = VITES[v - 1] * 0.62; let dv = kis((h - alt) / (VITES[v] - alt), 0, 1);
  if (ort.kilit) dv = gaz * 0.8; o.vites = v;
  o.devir += (0.16 + 0.84 * dv - o.devir) * Math.min(1, dt * 9);
  const y = ort.ag.yollar[o.yol].ornek(o.s, _q);
  const yt = kis(-o.w * h * 0.0032, -0.09, 0.09) + (o.drift ? o.drift * 0.03 : 0), eg = kis(a * 0.0022, -0.05, 0.035);
  const f = Math.min(1, dt * 8);
  o.yatma += ((o.hava ? o.yatma : y.yatis * Math.cos(aciFark(o.yaw, y.yaw)) + yt) - o.yatma) * f;         // + ise sağ taraf yüksek
  o.egim += ((o.hava ? kis(Math.atan2(o.vy, h + 5) * 0.6, -0.35, 0.3) : Math.atan(y.egim) * Math.cos(aciFark(o.yaw, y.yaw)) + eg + (o.rampa ? 0.12 : 0)) - o.egim) * f; // + ise burun yukarı
}

function driftBit(o, olay, temiz) {
  const s = o.driftSure, p = Math.round(o.driftPuan); o.drift = 0; o._birak = 0;
  if (temiz && s > 0.7) o.itki = Math.min(1.1, s * 0.35);
  olay('driftBitti', { kim: o.kim, sure: +s.toFixed(2), puan: p, temiz: !!temiz });
}
export function kazaYap(o, taraf, olay) {
  if (o.kaza > 0 || o.hayalet > 0.4) return;
  o.kaza = KAZA_SURE; o.kazaW = taraf * 7; o.hasar = Math.min(1, o.hasar + 0.35); o.sarsinti = 1; if (o.drift) driftBit(o, olay, false);
  olay('kaza', { kim: o.kim, p: [o.x, o.y + 0.6, o.z] });
}

// İki arabanın (önde/arkada iki daire) çakışması. b: { x,z,yaw,boy?,r? }. Dönen: null | { nx, nz (b'den a'ya), derin }
export function cakis(a, b) {
  const ab = YARI_BOY, bb = b.boy || YARI_BOY, rr = YARICAP + (b.r || YARICAP);
  const dx = a.x - b.x, dz = a.z - b.z; if (dx * dx + dz * dz > (ab + bb + rr) ** 2) return null;
  let en = null; const as = Math.sin(a.yaw), ac = Math.cos(a.yaw), bs = Math.sin(b.yaw), bc = Math.cos(b.yaw);
  for (const i of [ab, -ab]) for (const j of bb > 1.8 ? [bb, 0, -bb] : [bb, -bb]) {
    const x = dx + as * i - bs * j, z = dz + ac * i - bc * j, m = Math.hypot(x, z);
    if (m < rr && (!en || rr - m > en.derin)) en = { nx: m > 0.01 ? x / m : ac, nz: m > 0.01 ? z / m : -as, derin: rr - m };
  }
  return en;
}
// a'ya itme uygula. Dönen: yaklaşma hızı (>0 çarptı)
export function carpTepki(a, b, c, bk = 1, pay = 1, sek = 0.25) {
  a.x += c.nx * c.derin * pay; a.z += c.nz * c.derin * pay;
  const vn = (a.vx - b.vx) * c.nx + (a.vz - b.vz) * c.nz; if (vn >= 0) return 0;
  const ak = (ARABALAR[a.araba] || ARABALAR[0]).kutle, j = (-(1 + sek) * vn * bk) / (ak + bk);
  a.vx += c.nx * j; a.vz += c.nz * j; return -vn;
}
const _q = {};
