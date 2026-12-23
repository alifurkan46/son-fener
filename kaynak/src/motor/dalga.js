// Dalga yüksekliği: saf matematik (THREE yok). sim.js de import edebilir; görüntüyle birebir aynı sonucu verir.
// Her satır: [yön açısı (rad), dalga boyu (m), genlik (m, dalga=1), diklik]
export const DALGALAR = [[0.35, 31, 0.62, 0.75], [-0.42, 19, 0.36, 0.8], [1.15, 11, 0.2, 0.85], [-1.05, 6.4, 0.105, 0.8], [0.1, 3.7, 0.055, 0.7]];
export const SAYISAL = DALGALAR.map(([a, L, A, Q]) => { const k = (2 * Math.PI) / L; return { x: Math.cos(a), z: Math.sin(a), k, w: Math.sqrt(9.81 * k), A, Q }; });
// Gerstner: yüzey noktası yatayda da kayar; istenen (x,z) için ters çözüm (3 yineleme yeter).
export function dalgaYukseklik(x, z, t, dalga = 1) {
  if (dalga <= 0) return 0; let px = x, pz = z, y = 0;
  for (let i = 0; i < 4; i++) {
    let dx = 0, dz = 0; y = 0;
    for (const d of SAYISAL) { const f = d.k * (d.x * px + d.z * pz) - d.w * t, A = d.A * dalga, c = Math.cos(f); y += A * Math.sin(f); dx += d.Q * A * d.x * c; dz += d.Q * A * d.z * c; }
    px = x - dx; pz = z - dz;
  }
  return y;
}
export function dalgaEgim(x, z, t, dalga = 1) { // [dy/dx, dy/dz] tekneyi yatırmak için
  const e = 0.6, y = dalgaYukseklik(x, z, t, dalga); return [(dalgaYukseklik(x + e, z, t, dalga) - y) / e, (dalgaYukseklik(x, z + e, t, dalga) - y) / e];
}
