export const yuv = (x) => Math.round(x * 100) / 100;
export const kis = (v, a, b) => (v < a ? a : v > b ? b : v);
export const aciFark = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const sayi = (x, y = 0) => (typeof x === 'number' && Number.isFinite(x) ? x : y);
export const nokta = (p) => (Array.isArray(p) && p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]) ? p : null);
