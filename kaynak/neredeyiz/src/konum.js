// Konum listesi: sıkıştırılmış veriyi açar, dengeli seçer. Görüntülerin kendisi Panoramax ve Wikimedia Commons'tan gelir.
import VERI from '../veri/konumlar.json' with { type: 'json' };
import { ulkeAdi } from './ulke.js';
const AMERIKA = new Set('USA CAN MEX GTM BLZ HND SLV NIC CRI PAN CUB JAM HTI DOM PRI BHS TTO COL VEN GUY SUR ECU PER BOL PRY URY ARG CHL BRA GRL BLM'.split(' '));
const AVRUPA = new Set('ALB AND AUT BEL BGR BIH BLR CHE CYP CZE DEU DNK ESP EST FIN FRA FRO GBR GRC HRV HUN IRL ISL ITA KOS LIE LTU LUX LVA MCO MDA MKD MLT MNE NLD NOR POL PRT ROU SMR SRB SVK SVN SWE UKR VAT IMN JEY GGY'.split(' '));
const uuid = (s) => { const h = [...atob(s.replace(/-/g, '+').replace(/_/g, '/'))].map((c) => c.charCodeAt(0).toString(16).padStart(2, '0')).join(''); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; };
const adres = (k, i) => k.replace('{id}', i).replace('{yol}', `${i.slice(0, 2)}/${i.slice(2, 4)}/${i.slice(4, 6)}/${i.slice(6, 8)}/${i.slice(9)}`);
const LISANS = { b: 'CC BY-SA 4.0', e: 'Licence Ouverte 2.0', 0: 'CC0' };
export const KONUM = new Map(VERI.k.map((k) => [k.n, { no: k.n, ulke: k.u, ad: k.y, x: k.x, y: k.e, unlu: k.t === 1, h: k }]));
export const haritaListesi = (() => { const l = [...KONUM.values()]; const d = { dunya: l, unlu: l.filter((k) => k.unlu), turkiye: l.filter((k) => k.ulke === 'TUR'), avrupa: l.filter((k) => AVRUPA.has(k.ulke)), amerika: l.filter((k) => AMERIKA.has(k.ulke)) }; return (h) => d[h] || d.dunya; })();
export const yerAdi = (k) => [k.ad, ulkeAdi(k.ulke)].filter((x, i, a) => x && a.indexOf(x) === i).join(', ');
// Bir konumun yürünebilir kareleri: [{ sd, hd, x, y, yon }]
export function kareler(k) {
  if (k._kare) return k._kare; const v = k.h; if (v.t === 1) return (k._kare = [{ sd: v.sd, hd: v.hd, x: v.x, y: v.e, yon: 0 }]);
  const [sd, hd] = VERI.i[v.s]; return (k._kare = v.w.map(([i, dx, dy, az]) => { const id = uuid(i); return { sd: adres(sd, id), hd: adres(hd, id), x: v.x + dx / 1e5, y: v.e + dy / 1e5, yon: az ?? 0 }; }));
}
export const kaynak = (k) => { const v = k.h; return v.t === 1 ? { yazar: v.a || 'Wikimedia Commons', lisans: v.l, yer: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(v.f) } : { yazar: v.a, lisans: LISANS[v.l] || v.l, yer: 'Panoramax', url: 'https://api.panoramax.xyz/#focus=pic&pic=' + uuid(v.w[v.b][0]) }; };
export const yonu = (a, b) => { const c = Math.cos((a.y * Math.PI) / 180); return (Math.atan2((b.x - a.x) * c, b.y - a.y) * 180) / Math.PI; };
export const ilkBakis = (k) => { const l = kareler(k), b = k.h.b || 0; if (l.length < 2) return l[0].yon; return b + 1 < l.length ? yonu(l[b], l[b + 1]) : yonu(l[b - 1], l[b]); };
// Önce ülke, sonra yer: görüntüsü bol ülkeler listeyi ele geçirmesin.
export function sec(harita, kullanilan, { gorulen = [], rasgele = Math.random } = {}) {
  const hepsi = haritaListesi(harita), g = new Set(gorulen); let l = hepsi.filter((k) => !kullanilan.has(k.no) && !g.has(k.no)); if (l.length < 12) l = hepsi.filter((k) => !kullanilan.has(k.no)); if (!l.length) l = hepsi;
  const u = new Map(); for (const k of l) { if (!u.has(k.ulke)) u.set(k.ulke, []); u.get(k.ulke).push(k); } const a = [...u.values()], w = a.map((x) => x.length ** 0.6); let r = rasgele() * w.reduce((x, y) => x + y, 0), i = 0; while (i < a.length - 1 && (r -= w[i]) > 0) i++; return a[i][Math.floor(rasgele() * a[i].length)];
}
// Günün turu: tarihten üretilir, herkese aynı beş yer.
export function gununTuru(gun, n = 5) { let h = 2166136261; for (const c of 'neredeyiz' + gun) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; const r = () => { h = (h + 0x6d2b79f5) >>> 0; let x = Math.imul(h ^ (h >>> 15), h | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; const k = new Set(), l = [], u = new Set(); for (let d = 0; l.length < n && d < 200; d++) { const y = sec('dunya', k, { rasgele: r }); if (k.has(y.no) || (u.has(y.ulke) && d < 100)) continue; k.add(y.no); u.add(y.ulke); l.push(y); } return l; }
export const ozet = (k) => ({ no: k.no, x: k.x, y: k.y, ulke: k.ulke });
