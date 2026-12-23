// Dünya nesneleri: katı kutular, sinyaller, ışık/ses tepkileri. DOM/THREE yok.
import { kis, yumusak, uzak, uzakXZ, aydinlatir, aydinlatirKutu, icinde } from '../../cekirdek/geo.js';
import { ETKILESIM_R } from '../../cekirdek/sabitler.js';

export const SEMBOLLER = ['capa', 'balik', 'yildiz', 'marti', 'ay', 'fener'];
const VARSAYILAN = {
  kopru: { dolu: 0, kati: false, kal: 2.4 },
  sis: { acik: false, t0: null, ters: false },
  can: { r: 7.5, nota: 0, aktif: false, calT: -99, sure: 5 },
  levha: { r: 1.0, aktif: false },
  kristal: { gerek: 1.6, dolu: 0, aktif: false, kalici: false, dusus: 0.25, alan: 0 },
  kapi: { acik: false, t0: null },
  kol: { aktif: false, dolu: 0, gerek: 0.4 },
  hareketli: { u0: 0, hedef: 0, t0: 0 },
  yazi: {},
  bulmaca: { ilerleme: 0, aktif: false },
  tahta: { curuk: false, kirik: false },
  cam: { alindi: false },
  hatira: { alindi: false },
  telsiz: { caliyor: false },
  oturak: {},
  piyano: { sira: 0, aktif: false },
  ayna: {},
  engel: { aktif: false },
};
export const varlikYap = (v) => ({ ...(VARSAYILAN[v.t] || {}), ...JSON.parse(JSON.stringify(v)) });

// Hareketli zeminin ilerlemesi (0..1): iki tarafta ortak saatten aynı çıkar.
export function ilerleme(v, t) {
  if (v.tekrar) { const f = (((t + (v.faz || 0)) / v.sure) % 2 + 2) % 2; return yumusak(kis((f < 1 ? f : 2 - f) * 1.3 - 0.15, 0, 1)); }
  const yon = v.hedef > v.u0 ? 1 : -1;
  const u = v.u0 + (yon * Math.max(0, t - v.t0)) / v.sure;
  return yumusak(yon > 0 ? Math.min(u, v.hedef) : Math.max(u, v.hedef));
}
const hamIlerleme = (v, t) => { const yon = v.hedef > v.u0 ? 1 : -1; const u = v.u0 + (yon * Math.max(0, t - v.t0)) / v.sure; return yon > 0 ? Math.min(u, v.hedef) : Math.max(u, v.hedef); };
export function hareketliKutu(v, t) { const u = ilerleme(v, t); return v.k.map((q, i) => q + v.yol[i % 3] * u); }
export const suY = (su, t) => (su ? (su.sure ? su.y0 + (su.y1 - su.y0) * kis((t - su.t0) / su.sure, 0, 1) : su.y0) : -1e9);

// Bu varlık, rolü verilen oyuncu için şu anda katı mı? Kutu ya da null.
export function katiKutu(v, rol, t) {
  switch (v.t) {
    case 'kopru': return v.kati ? v.k : null;
    case 'sis': return !v.acik && rol === (v.ters ? 'kerem' : 'ela') ? v.k : null;
    case 'kapi': return !v.acik || t < v.t0 + 0.7 ? v.k : null;
    case 'tahta': return v.kirik ? null : v.k;
    case 'engel': return v.aktif ? v.k : null;
    case 'hareketli': { const k = hareketliKutu(v, t); k.vid = v.id; return k; }
    default: return null;
  }
}
// İki nokta arasında duvar var mı? (kristal ve gölge için ışık geçmez)
export function engelli(a, b, kutular) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  for (const k of kutular) {
    let g = 0.02, c = 0.97, vur = true;
    for (let e = 0; e < 3; e++) {
      if (Math.abs(d[e]) < 1e-9) { if (a[e] < k[e] || a[e] > k[e + 3]) { vur = false; break; } continue; }
      let p = (k[e] - a[e]) / d[e], q = (k[e + 3] - a[e]) / d[e]; if (p > q) [p, q] = [q, p];
      g = Math.max(g, p); c = Math.min(c, q); if (g >= c) { vur = false; break; }
    }
    if (vur) return true;
  }
  return false;
}
const nic = (x) => Math.round(x * 20) / 20;

export function saglandi(s, kosul) { return kosul.every((id) => s.sart(id)); }

// Yalnız host. Işığı tutan oyuncuya ve konumlara göre her nesneyi ilerletir.
export function dunyaAdim(s, dt) {
  const o = s.ortak, f = s.oy[o.fener], ie = s.kimdir('ela'), ik = 1 - ie;
  const isik = f && f.isik && !o.dusuk[o.fener];
  const lamba = f && [f.p[0], f.p[1] + 1.25, f.p[2]];
  let katilar = null;
  const isikVar = (p) => {
    if (!isik || !aydinlatir(f, p)) return false;
    katilar ||= s.isikKeser();
    return !engelli(lamba, p, katilar);
  };
  s.isikVar = isikVar;
  for (const v of [...s.v.values()]) switch (v.t) {
    case 'kopru': {
      if (v.kapali) break;
      const yan = isik && aydinlatirKutu(f, v.k);
      let d = s.sayi(v, 'dolu'); d = kis(d + (yan ? dt / 0.3 : -dt / v.kal), 0, 1); s.sayiYaz(v, 'dolu', d);
      const kati = v.kati ? d > 0 : d >= 0.6;
      if (kati && !v.kati) s.yay('kopruKatilasti', { id: v.id });
      if (!kati && v.kati) s.yay('kopruCozuldu', { id: v.id });
      s.degis(v, { dolu: nic(d), kati });
      break;
    }
    case 'kristal': {
      if (v.kapali || (v.aktif && v.kalici)) break;
      const yan = isikVar(v.p); let d = s.sayi(v, 'dolu');
      d = kis(d + (yan ? dt / v.gerek : -dt * v.dusus), 0, 1); s.sayiYaz(v, 'dolu', d);
      let aktif = v.aktif ? d > 0.35 : d >= 1;
      if (aktif && !v.aktif) { s.yay('kristalDoldu', { id: v.id, p: v.p }); s.ilerledi(v.id); if (v.kalici) d = 1; }
      if (!aktif && v.aktif) s.yay('kristalSondu', { id: v.id });
      s.degis(v, { dolu: nic(d), aktif });
      break;
    }
    case 'levha': {
      const e = s.oy[ie], bas = !o.dusuk[ie] && uzakXZ(e.p, v.p) < v.r && Math.abs(e.p[1] - v.p[1]) < 0.4;
      if (bas !== v.aktif) { s.degis(v, { aktif: bas }); s.yay('levha', { id: v.id, aktif: bas }); s.ilerledi(v.id); }
      const k = s.oy[ik];
      if (!bas && uzakXZ(k.p, v.p) < v.r && Math.abs(k.p[1] - v.p[1]) < 0.4) {
        s.hd.ker[v.id] = (s.hd.ker[v.id] || 0) + dt;
        if (s.hd.ker[v.id] > 0.6) s.bir('levhaKerem', () => s.konus('levha_kerem'));
      }
      break;
    }
    case 'can': if (v.aktif && !v.kalici && s.t > v.calT + v.sure) s.degis(v, { aktif: false }); break;
    case 'kol': {
      if (v.aktif && v.kalici) break;
      const tut = [0, 1].some((i) => s.oy[i].etk && !o.dusuk[i] && uzak(s.oy[i].p, v.p) < ETKILESIM_R + 0.2 && (!v.kim || s.rol(i) === v.kim));
      let d = s.sayi(v, 'dolu'); d = kis(d + (tut ? dt / v.gerek : -dt / 0.7), 0, 1); s.sayiYaz(v, 'dolu', d);
      const aktif = v.aktif ? d > 0 : d >= 1;
      if (aktif !== v.aktif) { s.yay('kol', { id: v.id, aktif }); s.ilerledi(v.id); }
      s.degis(v, { dolu: nic(d), aktif });
      break;
    }
    case 'kapi': case 'sis':
      if (!v.acik && v.kosul && saglandi(s, v.kosul)) s.ac(v.id);
      break;
    case 'hareketli':
      if (v.kosul) {
        if (v.tekrar) break;
        const hedef = saglandi(s, v.kosul) ? 1 : 0;
        if (hedef !== v.hedef) { s.degis(v, { u0: hamIlerleme(v, s.t), t0: s.t, hedef }); s.yay('hareket', { id: v.id, hedef }); }
      }
      break;
    case 'tahta':
      if (v.curuk) {
        const e = s.oy[ie];
        const ust = !v.kirik && !o.dusuk[ie] && Math.abs(e.p[1] - v.k[4]) < 0.12 && icinde(e.p, v.k, -0.05);
        const z = (s.hd.ker[v.id] = ust ? (s.hd.ker[v.id] || 0) + dt : v.kirik ? s.hd.ker[v.id] : 0);
        if (ust && z > 0.3) {
          s.degis(v, { kirik: true }); s.yay('tahtaKirildi', { id: v.id, k: v.k }); s.hd.ker[v.id] = 0;
          s.bir('tahtaIlk', () => s.konus('tahta_kirildi'));
        } else if (v.kirik && (s.hd.ker[v.id] += dt) > 3) { s.degis(v, { kirik: false }); s.hd.ker[v.id] = 0; }
      }
      break;
    case 'cam':
      if (!v.alindi) for (const i of [0, 1]) if (!o.dusuk[i] && uzak([s.oy[i].p[0], s.oy[i].p[1] + 0.7, s.oy[i].p[2]], v.p) < (v.r || 1.6)) { s.camAl(v, i); break; }
      break;
  }
}

// Kerem'in sesi: çanlar. Sembollü çanlarda yalnız en yakın olan çalar.
export function canlariCal(s, p) {
  let en = null, enD = 1e9; const cal = [];
  for (const v of s.v.values()) if (v.t === 'can') {
    const d = uzak(p, v.p); if (d > v.r) continue;
    if (v.sembol) { if (d < enD) { enD = d; en = v; } } else cal.push(v);
  }
  if (en) cal.push(en);
  for (const v of cal) {
    s.degis(v, { aktif: true, calT: +s.t.toFixed(2) });
    s.yay('canCaldi', { id: v.id, nota: v.nota, p: v.p }); s.ilerledi(v.id);
    if (v.bulmaca) bulmacaCan(s, s.v.get(v.bulmaca), v);
  }
  return cal.length;
}
function bulmacaCan(s, b, v) {
  if (!b || b.aktif) return;
  if (b.cozum[b.ilerleme] === v.sembol) {
    const n = b.ilerleme + 1; s.degis(b, { ilerleme: n });
    s.yay('bulmacaDogru', { id: b.id, can: v.id, n });
    if (n === b.cozum.length) { s.degis(b, { aktif: true }); s.yay('bulmacaCozuldu', { id: b.id }); }
  } else {
    const ilk = b.cozum[0] === v.sembol; s.degis(b, { ilerleme: ilk ? 1 : 0 });
    s.yay('bulmacaYanlis', { id: b.id, can: v.id }); s.hd.yanlis = (s.hd.yanlis || 0) + 1;
    if (s.hd.yanlis === 3) s.konus('sembol_yanlis');
  }
}
