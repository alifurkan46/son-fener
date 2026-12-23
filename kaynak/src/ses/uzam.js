// Üç boyutlu yerleşim: dinleyiciye göre uzaklık, sağ/sol ve arka.
export const nokta = (p) => (!p ? null : Array.isArray(p) || ArrayBuffer.isView(p) ? [+p[0] || 0, +p[1] || 0, +p[2] || 0] : [+p.x || 0, +p.y || 0, +p.z || 0]);
// Değişmeyen parametreye olay yazma: hem ana iş parçacığını hem ses iş parçacığını rahatlatır.
export function yanas(par, x, t, sn, esik = 0.01) { const o = par._son; if (o !== undefined && Math.abs(o - x) <= esik * Math.max(Math.abs(o), Math.abs(x)) + 1e-5) return; par._son = x; if (sn) par.setTargetAtTime(x, t, sn); else par.value = x; }
export class Dinleyici {
  constructor() { this.p = [0, 0, 0]; this.yaw = 0; this.var = false; }
  koy(p, yaw = 0) { const q = nokta(p); if (!q) return; this.p = q; this.yaw = +yaw || 0; this.var = true; }
  // -> { g: kazanç, pan, kes: alçak geçiren Hz, uz: metre }   (yaw=0 iken -Z'ye bakılır, sağ = +X)
  hesap(p, ref, menzil) {
    const x = p[0] - this.p[0], y = p[1] - this.p[1], z = p[2] - this.p[2], uz = Math.hypot(x, y, z); if (uz >= menzil) return { g: 0, pan: 0, kes: 800, uz };
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), sag = x * c - z * s, on = -x * s - z * c, yer = Math.hypot(sag, on) || 1e-6;
    const yakin = Math.min(1, uz / 2.5), pan = Math.max(-1, Math.min(1, (sag / yer) * 0.85 * yakin)), arka = Math.max(0, -on / yer) * yakin;
    const son = 1 - (uz / menzil) ** 2, g = (ref / (ref + Math.max(0, uz - ref) * 1.15)) * son * (1 - 0.18 * arka);
    return { g, pan, kes: Math.max(700, 19000 / (1 + (uz / menzil) * 7) * (1 - 0.55 * arka)), uz };
  }
}
