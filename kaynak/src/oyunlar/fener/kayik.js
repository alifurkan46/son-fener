// Bölüm 4: iki kürekli kayık. Host yürütür. Ela sol kürek, Kerem sağ kürek.
import { kis } from '../../cekirdek/geo.js';

export const KAYIK = { r: 1.15, itis: 1.22, donus: 0.17, surtunme: 0.42, esZaman: 0.34, canMax: 6 };
const y2 = (x) => Math.round(x * 100) / 100, y3 = (x) => Math.round(x * 1000) / 1000;
// Rota: bölüm verisindeki [x, z] noktaları arasından geçen yumuşak yol
export function rotaX(rota, z) {
  for (let i = 1; i < rota.length; i++) if (z >= rota[i][1]) {
    const [x0, z0] = rota[i - 1], [x1, z1] = rota[i]; const u = kis((z - z0) / (z1 - z0), 0, 1), q = u * u * (3 - 2 * u); return x0 + (x1 - x0) * q;
  }
  return rota[rota.length - 1][0];
}
export const rotaYaw = (rota, z) => Math.atan2(-(rotaX(rota, z - 6) - rotaX(rota, z)), 6);

export function kayikKur(s, p) {
  const v = s.ekle({ id: 'b4.kayik', t: 'kayik', p: [...p], yaw: 0, hiz: 0, uyum: 0, kurek: [[-9, 1], [-9, 1]], vuruldu: -9, siper: [false, false] });
  s.hd.kayik = { p: [...p], v: [0, 0], w: 0, yaw: 0, uyum: 0, vurus: [-9, -9], nokta: 0, bekle: 0, dokunmaz: 0, itis: 1 };
  s.degisOrtak({ binek: 'kayik', kayikId: v.id, kayikCan: KAYIK.canMax });
  return v;
}
export function kurekGeldi(s, kim, veri) {
  const k = s.hd.kayik, v = s.v.get('b4.kayik'); if (!k || !v || s.ortak.binek !== 'kayik' || s.t < k.bekle) return;
  const yon = veri.yon === -1 ? -1 : veri.yon === 1 ? 1 : 0; if (!yon) return;
  const t = Number.isFinite(veri.t) ? kis(veri.t, s.t - 0.4, s.t) : s.t;
  const taraf = s.rol(kim) === 'ela' ? 0 : 1; // 0 sol, 1 sağ
  if (t - k.vurus[taraf] < 0.45) return;
  const es = 1 - taraf; const fark = Math.abs(t - k.vurus[es]); const birlikte = fark < KAYIK.esZaman && k.yon?.[es] === yon && !k.sayildi?.[es];
  k.vurus[taraf] = t; k.yon ||= [1, 1]; k.yon[taraf] = yon; k.sayildi ||= [false, false]; k.sayildi[taraf] = birlikte; if (birlikte) k.sayildi[es] = true;
  const g = KAYIK.itis * (1 + k.uyum * 0.55) * (yon > 0 ? 1 : -0.7);
  k.v[0] += -Math.sin(k.yaw) * g; k.v[1] += -Math.cos(k.yaw) * g;
  k.w += (taraf === 0 ? -1 : 1) * KAYIK.donus * yon * 1.6;     // sol kürek sağa, sağ kürek sola döndürür
  if (birlikte) {
    k.uyum = kis(k.uyum + 0.14, 0, 1); k.seri = (k.seri || 0) + 1; k.w *= 0.45;
    s.yay('uyum', { uyum: y2(k.uyum), seri: k.seri });
    if (k.seri === 5) s.ilerledi('uyum5'); if (k.seri >= 25) s.basarim('tek_yurek');
  } else if (s.t - k.vurus[es] > 1.9) k.seri = 0;
  const kr = v.kurek.map((q) => [...q]); kr[taraf] = [y2(t), yon]; s.degis(v, { kurek: kr }); s.yay('kurek', { kim, taraf, yon, birlikte });
}
export function kayikVur(s, n, itme) {
  const k = s.hd.kayik; if (s.t < k.dokunmaz) return; k.dokunmaz = s.t + 1.6;
  k.uyum *= 0.4; k.seri = 0; if (itme) { k.v[0] = itme[0]; k.v[1] = itme[1]; }
  const can = Math.max(0, s.ortak.kayikCan - n); s.degisOrtak({ kayikCan: can }); s.degis(s.v.get('b4.kayik'), { vuruldu: y2(s.t) }); s.yay('kayikCarpti', { can });
  s.ortak.sayac.dusme++;
  if (can <= 0) kayikDon(s, 'devrildi');
}
// Son şamandıradan yeniden
export function kayikDon(s, neden) {
  const k = s.hd.kayik; const q = s.hd.samandira || s.bolumVeri.kayikBas;
  s.yay('kayikDevrildi', { neden }); k.bekle = s.t + 1.8; k.v = [0, 0]; k.w = 0; k.uyum = 0; k.p = [...q]; k.yaw = rotaYaw(s.bolumVeri.rota, q[2]); k.dokunmaz = s.t + 4;
  s.degisOrtak({ kayikCan: KAYIK.canMax, karart: { t0: y2(s.t), sure: 1.8 } }); s.bolumVeri.kayikDondu?.(s, neden);
}
export function kayikAdim(s, dt) {
  const k = s.hd.kayik, v = s.v.get('b4.kayik'); if (!k || !v || s.ortak.binek !== 'kayik') return;
  const b = s.bolumVeri; const ilerK = Math.exp(-KAYIK.surtunme * dt);
  // yana kayma ileri gitmeden çabuk söner (omurga)
  const f = [-Math.sin(k.yaw), -Math.cos(k.yaw)], y = [f[1], -f[0]]; let ih = k.v[0] * f[0] + k.v[1] * f[1], yh = k.v[0] * y[0] + k.v[1] * y[1];
  ih *= ilerK; yh *= Math.exp(-1.8 * dt); k.v = [f[0] * ih + y[0] * yh, f[1] * ih + y[1] * yh];
  const hy = rotaYaw(b.rota, k.p[2]); k.w += (hy - k.yaw) * 0.55 * dt; k.w *= Math.exp(-1.9 * dt); k.yaw += k.w * dt; k.yaw = kis(k.yaw, -1.5, 1.5);
  k.uyum = kis(k.uyum - 0.028 * dt, 0, 1);
  // akıntı: koridorun dışına çıkanı geri iter
  const dx = k.p[0] - rotaX(b.rota, k.p[2]); if (Math.abs(dx) > b.genislik) k.v[0] -= Math.sign(dx) * (Math.abs(dx) - b.genislik) * 1.8 * dt;
  else if (Math.abs(dx) > 4.5) k.v[0] -= Math.sign(dx) * (Math.abs(dx) - 4.5) * 0.22 * dt * Math.max(1, ih); // hafif yardım
  if (s.t >= k.bekle) { k.p[0] += k.v[0] * dt; k.p[2] += k.v[1] * dt; }
  for (const q of b.kayalar) {
    const [x, z, r] = q; if (Math.abs(z - k.p[2]) > 8) continue; const d = Math.hypot(k.p[0] - x, k.p[2] - z), en = r + KAYIK.r;
    if (d < en) { const nx = (k.p[0] - x) / (d || 1), nz = (k.p[2] - z) / (d || 1); k.p[0] = x + nx * en; k.p[2] = z + nz * en; const vur = k.v[0] * nx + k.v[1] * nz; if (vur < -1.2) { k.w += (hy - k.yaw) * 1.2; kayikVur(s, 1, [k.v[0] - nx * vur * 1.7, k.v[1] - nz * vur * 1.7]); } else if (vur < 0) { k.v[0] -= nx * vur; k.v[1] -= nz * vur; } }
  }
  const sip = [0, 1].map((i) => s.oy[s.kimdir(i ? 'kerem' : 'ela')].etk);
  s.degis(v, { p: [y2(k.p[0]), y2(k.p[1]), y2(k.p[2])], yaw: y3(k.yaw), hiz: y2(ih), uyum: Math.round(k.uyum * 20) / 20 });
  if (sip[0] !== v.siper[0] || sip[1] !== v.siper[1]) s.degis(v, { siper: sip });
}
// Ekranda akıcı dursun: iki tarafta yumuşatılmış konum { p, yaw } (yalnız gösterim)
export function kayikGoster(g, v, dt) {
  if (!g || Math.hypot(g.p[0] - v.p[0], g.p[2] - v.p[2]) > 6) return { p: [...v.p], yaw: v.yaw };
  const u = 1 - Math.exp(-11 * dt), on = v.hiz * 0.07;
  g.p[0] += (v.p[0] - Math.sin(v.yaw) * on - g.p[0]) * u; g.p[1] = v.p[1]; g.p[2] += (v.p[2] - Math.cos(v.yaw) * on - g.p[2]) * u; g.yaw += (v.yaw - g.yaw) * u;
  return g;
}
