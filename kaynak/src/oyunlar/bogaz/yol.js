// Boğaz Gecesi: yol matematiği (DOM/THREE yok). Yollar eşit aralıklı örneklerden oluşur.
// Yön kuralı: ileri = (sin yaw, cos yaw); d > 0 sürücünün SAĞI; sağ = (-cos yaw, sin yaw).
// Araba modelleri +Z'ye baktığı için nesne.rotation.y = yaw doğrudan kullanılabilir.
export const ORNEK = 2;               // iki örnek arası ~2 m
export const kis = (v, a, b) => (v < a ? a : v > b ? b : v);
export const yumusak = (u) => { u = kis(u, 0, 1); return u * u * (3 - 2 * u); };
export const aciFark = (a, b) => { let f = (a - b) % (Math.PI * 2); if (f > Math.PI) f -= Math.PI * 2; if (f < -Math.PI) f += Math.PI * 2; return f; };

// Bölge türlerinin varsayılanları. w: yarı genişlik, t: km başına trafik, yon: 'cift' ise soldaki iki şerit karşıdan gelir.
export const BOLGE = {
  sanayi: { w: 8, t: 5, yon: 'cift', sol: 'sanayi', sag: 'sanayi' },
  sahil: { w: 8.5, t: 9, yon: 'cift', sol: 'deniz', sag: 'sehir' },
  sehir: { w: 8.5, t: 11, yon: 'cift', sol: 'sehir', sag: 'sehir' },
  eski: { w: 7.2, t: 6, yon: 'cift', sol: 'eski', sag: 'eski' },
  tunel: { w: 8, t: 8, yon: 'tek', sol: 'tunel', sag: 'tunel' },
  kopru: { w: 10, t: 9, yon: 'tek', sol: 'bosluk', sag: 'bosluk' },
  otoyol: { w: 10, t: 12, yon: 'tek', sol: 'yesil', sag: 'yesil' },
  liman: { w: 9.5, t: 0, yon: 'cift', sol: 'deniz', sag: 'liman' },
  kule: { w: 10, t: 6, yon: 'tek', sol: 'kule', sag: 'kule' },
};
export const SERIT = [-0.73, -0.25, 0.25, 0.73]; // şerit merkezleri, yarı genişliğin oranı

function kutuSuz(a, r, kapali) { // kutu filtresi (r örnek yarıçap)
  const n = a.length, c = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let t = 0;
    for (let k = -r; k <= r; k++) { const j = kapali ? (i + k + n) % n : kis(i + k, 0, n - 1); t += a[j]; }
    c[i] = t / (2 * r + 1);
  }
  return c;
}

export class Yol {
  // X,Y,Z,W: eşit aralıklı örnekler. bolgeler: [{s0,s1,tur,w,t,yon,sol,sag}]
  constructor({ id, X, Y, Z, W, adim, kapali = false, bolgeler }) {
    this.id = id; this.X = X; this.Y = Y; this.Z = Z; this.W = W; this.adim = adim; this.kapali = kapali;
    this.n = X.length; this.uz = kapali ? this.n * adim : (this.n - 1) * adim; this.bolgeler = bolgeler;
    const n = this.n, A = (this.A = new Float64Array(n)), K = new Float64Array(n), G = (this.G = new Float64Array(n));
    const i0 = (i) => (kapali ? (i + n) % n : Math.max(0, i)), i1 = (i) => (kapali ? i % n : Math.min(n - 1, i));
    for (let i = 0; i < n; i++) {
      const a = i0(i - 1), b = i1(i + 1);
      A[i] = Math.atan2(X[b] - X[a], Z[b] - Z[a]);
      G[i] = (Y[b] - Y[a]) / (((b - a + n) % n) * adim);
    }
    for (let i = 0; i < n; i++) { const a = i0(i - 1), b = i1(i + 1); K[i] = aciFark(A[b], A[a]) / (((b - a + n) % n) * adim); }
    this.K = kutuSuz(K, 3, kapali);          // + sola dönüş
    const E = new Float64Array(n);
    for (let i = 0; i < n; i++) { const tur = this.bolge(i * adim).tur; E[i] = tur === 'kopru' ? 0 : Math.atan(kis(this.K[i] * 11, -0.12, 0.12)); }
    this.E = kutuSuz(E, 8, kapali);          // yatıklık (rad): + ise sağ kenar yüksek
  }
  sar(s) { return this.kapali ? ((s % this.uz) + this.uz) % this.uz : kis(s, 0, this.uz); }
  bolge(s) {
    s = this.sar(s); const b = this.bolgeler; let a = 0, z = b.length - 1;
    while (a < z) { const o = (a + z + 1) >> 1; if (b[o].s0 <= s) a = o; else z = o - 1; }
    return b[a];
  }
  // s noktasındaki yol kesiti: { x, y, z, yaw, egim (dy/ds), yatis (rad), w (yarı genişlik), k (eğrilik, + sol) }
  ornek(s, c = {}) {
    s = this.sar(s); const f = s / this.adim; let i = Math.floor(f), u = f - i;
    if (!this.kapali && i >= this.n - 1) { i = this.n - 2; u = 1; }
    if (this.kapali) i %= this.n;
    const j = (i + 1) % this.n, h = this.adim;
    c.x = this.X[i] + (this.X[j] - this.X[i]) * u; c.z = this.Z[i] + (this.Z[j] - this.Z[i]) * u;
    const u2 = u * u, u3 = u2 * u;
    c.y = (2 * u3 - 3 * u2 + 1) * this.Y[i] + (u3 - 2 * u2 + u) * h * this.G[i] + (3 * u2 - 2 * u3) * this.Y[j] + (u3 - u2) * h * this.G[j];
    c.yaw = this.A[i] + aciFark(this.A[j], this.A[i]) * u;
    c.egim = this.G[i] + (this.G[j] - this.G[i]) * u; c.yatis = this.E[i] + (this.E[j] - this.E[i]) * u;
    c.w = this.W[i] + (this.W[j] - this.W[i]) * u; c.k = this.K[i] + (this.K[j] - this.K[i]) * u;
    return c;
  }
  // (s, d, yükseklik) -> dünya noktası
  yer(s, d = 0, h = 0) { const o = this.ornek(s, _a); return [o.x - Math.cos(o.yaw) * d, o.y + Math.tan(o.yatis) * d + h, o.z + Math.sin(o.yaw) * d]; }
  // dünya noktasının yola izdüşümü; s0 yakın bir tahmin olmalı
  izdusum(x, z, s0, c = { s: 0, d: 0 }) {
    let s = s0, d = 0;
    for (let t = 0; t < 6; t++) {
      const o = this.ornek(s, _b), sn = Math.sin(o.yaw), cs = Math.cos(o.yaw), dx = x - o.x, dz = z - o.z;
      const ds = dx * sn + dz * cs; d = -dx * cs + dz * sn;
      const b = Math.max(0.35, 1 + o.k * d); const y = kis(ds / b, -30, 30);
      s = this.kapali ? s + y : kis(s + y, 0, this.uz);
      if (Math.abs(y) < 0.004) break;
    }
    c.s = this.sar(s); c.d = d; return c;
  }
  // kapalı pistte işaretli mesafe (b - a), en kısa yönden
  fark(b, a) { let f = b - a; if (this.kapali) { f %= this.uz; if (f > this.uz / 2) f -= this.uz; if (f < -this.uz / 2) f += this.uz; } return f; }
}
const _a = {}, _b = {};

// ---- Kaplumbağa dili ile yol yazma ----
// "[sahil] d200 L60r120y+6 R40r90 *etiket w9 t0 cift tek"
//  d<uzunluk>  L/R<derece>r<yarıçap>  y<+-m> o parçada yükselti farkı  *ad etiket  w,t,cift,tek bölge ayarı
export function yolYaz(id, metin, { x = 0, y = 2, z = 0, yaw = 0 } = {}) {
  const kes = [], etiket = {}, bolgeler = []; let s = 0, oz = { tur: 'sehir', ...BOLGE.sehir };
  const yeniBolge = () => { const son = bolgeler[bolgeler.length - 1]; if (son && son.s0 === s) bolgeler.pop(); bolgeler.push({ s0: s, s1: s, ...oz }); };
  yeniBolge();
  for (const p of metin.trim().split(/\s+/)) {
    let m;
    if ((m = /^\[(\w+)\]$/.exec(p))) { if (!BOLGE[m[1]]) throw new Error('bölge yok ' + p); oz = { tur: m[1], ...BOLGE[m[1]] }; yeniBolge(); }
    else if (p[0] === '*') { if (etiket[p.slice(1)] !== undefined) throw new Error('çift etiket ' + p); etiket[p.slice(1)] = s; }
    else if ((m = /^w([\d.]+)$/.exec(p))) { oz = { ...oz, w: +m[1] }; yeniBolge(); }
    else if ((m = /^t([\d.]+)$/.exec(p))) { oz = { ...oz, t: +m[1] }; yeniBolge(); }
    else if (p === 'cift' || p === 'tek') { oz = { ...oz, yon: p }; yeniBolge(); }
    else if ((m = /^d(\d+)(?:y([+-][\d.]+))?$/.exec(p))) { kes.push([+m[1], 0, +(m[2] || 0)]); s += +m[1]; }
    else if ((m = /^([LR])([\d.]+)r(\d+)(?:y([+-][\d.]+))?$/.exec(p))) { const a = (+m[2] * Math.PI) / 180, L = a * +m[3]; kes.push([L, m[1] === 'L' ? a : -a, +(m[4] || 0)]); s += L; }
    else throw new Error('anlaşılmayan parça: ' + p);
  }
  for (let i = 0; i < bolgeler.length; i++) bolgeler[i].s1 = i + 1 < bolgeler.length ? bolgeler[i + 1].s0 : s;
  const n = Math.floor(s / ORNEK) + 1, ks = new Float64Array(n), hs = new Float64Array(n), ws = new Float64Array(n);
  let q = 0, qs = 0, qy = y, b = 0;
  for (let i = 0; i < n; i++) {
    const si = i * ORNEK;
    while (q < kes.length - 1 && si >= qs + kes[q][0]) { qs += kes[q][0]; qy += kes[q][2]; q++; }
    ks[i] = kes[q][1] / kes[q][0]; hs[i] = qy + kes[q][2] * kis((si - qs) / kes[q][0], 0, 1);
    while (b < bolgeler.length - 1 && si >= bolgeler[b + 1].s0) b++;
    ws[i] = bolgeler[b].w;
  }
  const K = kutuSuz(ks, 7), Y = kutuSuz(kutuSuz(hs, 15), 12), W = kutuSuz(kutuSuz(ws, 10), 6);
  const X = new Float64Array(n), Z = new Float64Array(n); let a = yaw; X[0] = x; Z[0] = z;
  for (let i = 1; i < n; i++) { const o = a + ((K[i - 1] + K[i]) / 2) * ORNEK * 0.5; a += ((K[i - 1] + K[i]) / 2) * ORNEK; X[i] = X[i - 1] + Math.sin(o) * ORNEK; Z[i] = Z[i - 1] + Math.cos(o) * ORNEK; }
  return { yol: new Yol({ id, X, Y, Z, W, adim: ORNEK, bolgeler }), etiket };
}

// Kapalı pist: [x, z, y] denetim noktalarından düzgün eğri. bolgeOran: [[0,'sahil',{..}],[0.3,'tunel']...]
export function pistYaz(id, noktalar, bolgeOran) {
  const m = noktalar.length, P = (i) => noktalar[(i + m) % m], ince = [];
  for (let i = 0; i < m; i++) for (let k = 0; k < 60; k++) {   // düzgün küp B-eğrisi: eğrilik sürekli
    const u = k / 60, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    const w0 = (1 - u) ** 3 / 6, w1 = (3 * u ** 3 - 6 * u * u + 4) / 6, w2 = (-3 * u ** 3 + 3 * u * u + 3 * u + 1) / 6, w3 = u ** 3 / 6;
    ince.push([0, 1, 2].map((e) => a[e] * w0 + b[e] * w1 + c[e] * w2 + d[e] * w3));
  }
  return ornekle(id, ince, true, (L) => bolgeOran.map(([o, tur, ek], i) => ({ s0: o * L, s1: (bolgeOran[i + 1]?.[0] ?? 1) * L, tur, ...BOLGE[tur], ...ek })));
}
function ornekle(id, ince, kapali, bolgeYap, ekDizi) {
  const m = ince.length, top = [0]; const son = kapali ? m : m - 1;
  for (let i = 0; i < son; i++) { const a = ince[i], b = ince[(i + 1) % m]; top.push(top[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const L = top[son], n0 = Math.round(L / ORNEK), adim = L / n0, n = kapali ? n0 : n0 + 1;
  const X = new Float64Array(n), Y = new Float64Array(n), Z = new Float64Array(n), W = new Float64Array(n), ek = new Float64Array(n);
  const bolgeler = bolgeYap(L); let q = 0, b = 0;
  for (let i = 0; i < n; i++) {
    const s = i * adim; while (q < son - 1 && top[q + 1] < s) q++;
    const u = kis((s - top[q]) / (top[q + 1] - top[q] || 1), 0, 1), a = ince[q], c = ince[(q + 1) % m];
    X[i] = a[0] + (c[0] - a[0]) * u; Z[i] = a[1] + (c[1] - a[1]) * u; Y[i] = a[2] + (c[2] - a[2]) * u;
    if (ekDizi) ek[i] = ekDizi[q] + (ekDizi[Math.min(q + 1, m - 1)] - ekDizi[q]) * u;
    while (b < bolgeler.length - 1 && s >= bolgeler[b + 1].s0) b++;
    W[i] = bolgeler[b].w;
  }
  const yol = new Yol({ id, X, Y, Z, W: kutuSuz(kutuSuz(W, 10, kapali), 6, kapali), adim, kapali, bolgeler });
  yol._ek = ek; return yol;
}

// Yol ağı: ana yol (0) ve ondan ayrılıp yeniden birleşen kollar (1..).
export class YolAgi {
  constructor(ana) { this.yollar = [ana]; this.kollar = []; }
  get ana() { return this.yollar[0]; }
  // profil: [[u, yanal m (+sağ), yükselti farkı]...]; uçları 0 olmalı. bolgeOran pistYaz'daki gibi.
  kolEkle(ad, s0, s1, profil, bolgeOran) {
    const ana = this.ana, ince = [], ek = [], N = Math.round(s1 - s0);
    for (let i = 0; i <= N; i++) {
      const u = i / N; let q = 0; while (q < profil.length - 2 && u > profil[q + 1][0]) q++;
      const a = profil[q], b = profil[q + 1], t = (u - a[0]) / (b[0] - a[0]), v = yumusak5(t), vh = yumusak5(q === 0 ? (t - 0.42) / 0.58 : q === profil.length - 2 ? t / 0.58 : t); // yükselti ancak yollar ayrılınca değişir
      const s = s0 + (s1 - s0) * u, o = ana.ornek(s), d = a[1] + (b[1] - a[1]) * v, dh = a[2] + (b[2] - a[2]) * vh;
      ince.push([o.x - Math.cos(o.yaw) * d, o.z + Math.sin(o.yaw) * d, o.y + dh]); ek.push(s);
    }
    const no = this.yollar.length;
    const yol = ornekle(no, ince, false, (L) => bolgeOran.map(([o, tur, x], i) => ({ s0: o * L, s1: (bolgeOran[i + 1]?.[0] ?? 1) * L, tur, ...BOLGE[tur], ...x })), ek);
    const kol = { ad, no, yol, s0, s1, ana: yol._ek };
    // tam ayrıldığı ve yeniden değdiği yerler (iki yolun kenarları)
    const uz = (i) => { const p = ana.izdusum(yol.X[i], yol.Z[i], kol.ana[i]); return Math.abs(p.d) - yol.W[i] - ana.ornek(p.s).w; };
    let i0 = 0, i1 = yol.n - 1; while (i0 < yol.n - 1 && uz(i0) < 1.5) i0++; while (i1 > 0 && uz(i1) < 1.5) i1--;
    if (i0 >= i1) throw new Error('kol ayrılmıyor: ' + ad);
    kol.a0 = i0 * yol.adim; kol.a1 = i1 * yol.adim; kol.ana0 = kol.ana[i0]; kol.ana1 = kol.ana[i1];
    // kavşakta yatıklığı ve genişlik farkını sıfırla: iki yüzey aynı düzlemde olsun
    const sil = (y, s, a, b) => { for (let i = 0; i < y.n; i++) { const m = i * y.adim; const f = m < a ? (a - m) / 50 : m > b ? (m - b) / 50 : 0; y.E[i] *= yumusak(f); } };
    sil(yol, 0, -100, kol.a0 + 20); sil(yol, 0, kol.a1 - 20, yol.uz + 100);
    sil(ana, 0, s0 - 10, kol.ana0 + 25); sil(ana, 0, kol.ana1 - 25, s1 + 10);
    this.yollar.push(yol); this.kollar.push(kol); return kol;
  }
  kol(no) { return no > 0 ? this.kollar[no - 1] : null; }
  // herhangi bir yoldaki s -> ana yoldaki eşdeğer ilerleme
  anaS(no, s) { const k = this.kol(no); if (!k) return s; const f = kis(s / k.yol.adim, 0, k.yol.n - 1), i = Math.floor(f); return k.ana[i] + ((k.ana[i + 1] ?? k.ana[i]) - k.ana[i]) * (f - i); }
  koldaS(no, anaS) { const k = this.kol(no); if (!k) return anaS; let a = 0, z = k.yol.n - 1; while (a < z) { const o = (a + z) >> 1; if (k.ana[o] < anaS) a = o + 1; else z = o; } return a * k.yol.adim; }
  // Arabanın hangi yolda olduğunu güncelle. o: {x,z,yol,s,d}. Dönen: kenar taşması (+ ise yol dışında)
  konumla(o, pay = 0) {
    const y = this.yollar[o.yol]; y.izdusum(o.x, o.z, o.s, _i); o.s = _i.s; o.d = _i.d;
    let en = Math.abs(o.d) - (y.ornek(o.s, _o).w - pay), enD = Math.abs(o.d);
    if (this.kollar.length) {
      if (o.yol === 0) {
        for (const k of this.kollar) {
          if (!((o.s > k.s0 + 2 && o.s < k.ana0 + 30) || (o.s > k.ana1 - 30 && o.s < k.s1 - 2))) continue;
          const c = this._dene(k.no, k.yol, this.koldaS(k.no, o.s), o, pay); if (c && ((en > 0 && c.t < en) || (c.t <= 0 && Math.abs(c.d) < enD - 0.6))) { o.yol = k.no; o.s = c.s; o.d = c.d; return c.t; }
        }
      } else {
        const k = this.kol(o.yol);
        if (o.s < k.a0 + 30 || o.s > k.a1 - 30) {
          const c = this._dene(0, this.ana, this.anaS(o.yol, o.s), o, pay);
          if (c && ((en > 0 && c.t < en) || (c.t <= 0 && Math.abs(c.d) < enD - 0.6) || o.s < 1 || o.s > k.yol.uz - 1)) { o.yol = 0; o.s = c.s; o.d = c.d; return c.t; }
        }
      }
    }
    return en;
  }
  _dene(no, y, s, o, pay) { y.izdusum(o.x, o.z, s, _j); return { s: _j.s, d: _j.d, t: Math.abs(_j.d) - (y.ornek(_j.s, _o).w - pay) }; }
  // s noktasında bu yolun kenarında korkuluk çizilmeli mi? (kavşakta öteki yolun içine düşen kenar açıktır)
  korkulukVar(no, s, taraf) {
    const y = this.yollar[no], w = y.ornek(s, _o).w, p = y.yer(s, taraf * w);
    if (no === 0) { for (const k of this.kollar) if (s > k.s0 && s < k.s1 && (s < k.ana0 + 30 || s > k.ana1 - 30)) { k.yol.izdusum(p[0], p[2], this.koldaS(k.no, s), _j); if (Math.abs(_j.d) < k.yol.ornek(_j.s, _o).w - 0.05) return false; } } else {
      const k = this.kol(no); if (s < k.a0 + 30 || s > k.a1 - 30) { this.ana.izdusum(p[0], p[2], this.anaS(no, s), _j); if (Math.abs(_j.d) < this.ana.ornek(_j.s, _o).w - 0.05) return false; }
    }
    return true;
  }
}
const yumusak5 = (u) => { u = kis(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };
const _i = { s: 0, d: 0 }, _j = { s: 0, d: 0 }, _o = {};

// Görsel için örgü örnekleri: her satır bir kesit. aralik m; Dönen: [{ s, sol:[x,y,z], orta, sag, yaw, yatis, egim, w, k, tur, korkSol, korkSag }]
export function yolKesitleri(ag, no, aralik = 4, s0 = 0, s1 = ag.yollar[no].uz) {
  const y = ag.yollar[no], c = [], n = Math.max(1, Math.ceil((s1 - s0) / aralik));
  for (let i = 0; i <= n; i++) {
    const s = s0 + ((s1 - s0) * i) / n, o = y.ornek(s), b = y.bolge(s);
    c.push({ s, sol: y.yer(s, -o.w), orta: [o.x, o.y, o.z], sag: y.yer(s, o.w), yaw: o.yaw, yatis: o.yatis, egim: o.egim, w: o.w, k: o.k, tur: b.tur, yanSol: b.sol, yanSag: b.sag, yon: b.yon, korkSol: ag.korkulukVar(no, s, -1), korkSag: ag.korkulukVar(no, s, 1) });
  }
  return c;
}
