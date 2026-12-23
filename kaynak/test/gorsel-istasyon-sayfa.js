// Tarayıcı testlerinde sayfaya eklenen yardımcı: Node botunu gerçek oyuna bağlar, adım atlatır. Oyunun kendisine dahil değildir.
import { Bot } from './botlar/istasyon-bot.mjs';
import * as G from '../src/oyunlar/istasyon/adimlar.js';
import { DT } from '../src/cekirdek/agsim.js';
const bc = new BroadcastChannel('ist-kanal'), depo = {}; bc.onmessage = (e) => Object.assign(depo, e.data); const kanal = new Proxy(depo, { set(o, k, v) { if (JSON.stringify(o[k]) !== JSON.stringify(v)) { o[k] = v; bc.postMessage({ [k]: v }); } return true; } });
const T = (window.__t = {
  sim: () => window.__sf.sim, hatalar: [],
  rol(r) { window.__ist.S.rol = r; },
  // host: i. adıma geç; önceki kapılar açılır, kalıcı olaylar yazılır
  adim(i) { const s = T.sim(), h = s.harita; for (let j = 0; j <= i; j++) { const a = h.adimlar[j]; for (const l of [j < i ? a.ac : null, a.acB]) for (const ad of l || []) { const v = s.etAl(ad); if (v) s.degis(v, { acik: true }); } if (j === i) break; if (a.olay) s.olayEkle(a.olay); if (a.olayB) s.olayEkle(a.olayB); if (a.statikKapat) s.degisOrtak({ statik: false }); if (a.tur === 'asansor') { const v = s.etAl(a.asansor); s.degis(v, { git: false, y: v.y1 }); } if (a.kopru) { s.degis(s.etAl(a.kopru), { acik: true, sabit: true }); } for (const ad of [...(a.iki || []), a.term, ...(a.panolar || []), ...(a.etl || []), a.kule, a.konsol].filter(Boolean)) { const v = s.etAl(ad); if (v) s.degis(v, { ak: false, bitti: true, il: 1 }); } if (a.yuvalar) for (const ad of a.yuvalar) s.degis(s.etAl(ad), { dolu: true, ak: false }); } s._temizle(); s._dinamik(); G.baslat(s, i); const a = h.adimlar[i]; for (const k of [0, 1]) { s.canla(k); s.isinla(k, G.kayitYeri(s, k)); } },
  yer(k, p, yaw = 0) { const s = T.sim(); s.isinla(k, [...p, yaw]); }, // host
  bak(yaw, pitch = 0) { window.__ist.S.yaw = yaw; window.__ist.S.pitch = pitch; },
  bot(opt = {}) { const s = T.sim(); if (T.b) { T.kapali = false; return; } T.b = new Bot(s, kanal, { rol: s.rol() || opt.rol, hacker: 0, gunluk: false, ...opt }); T.b.yaw = window.__ist.S.yaw; const e = (T.eski = s.adim.bind(s)); s.adim = (dt, g) => { if (T.kapali) return e(dt, g); e(dt, T.b.dusun(DT)); for (let i = 1; i < (T.hiz || 1); i++) if (s.bagli) e(dt, T.b.dusun(DT)); }; window.__ist.C.botlu = true; },
  elle() { T.kapali = true; window.__ist.C.botlu = false; },
  dogur(tur, p) { return import_dogur(T.sim(), tur, p); },
  bilgi() { const m = window.__sf.motor.istatistik(), s = T.sim(), o = s.oy[s.ben]; return { ...m, bolum: s.bolum, adim: s.harita.adimlar[s.ortak.adim]?.id, asama: s.ortak.asama, p: o.p.map((x) => +x.toFixed(1)), can: s.ov()?.can | 0, rob: s.gor.size, kurma: window.__ist?.S.kurma | 0 }; },
});
import { dogur as import_dogur } from '../src/oyunlar/istasyon/yapay.js';
