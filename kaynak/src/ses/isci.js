// İşçi: ses üretimi oyun karesini bekletmesin diye burada yapılır. isci-metni.js bu dosyadan derlenir (test/ses-isci-uret.mjs).
import { render } from 'plinkfx/core';
import { calgiUret } from './calgilar.js';
import { DONGU, motorUret, odaUret, EK, dikis } from './ortamsesi.js';
import { rast } from './dsp.js';
export function uret(i) {
  const sr = i.sr, th = i.tohum || 1;
  if (i.tur === 'calgi') return calgiUret(i.ad, i.f || 100, sr, th);
  if (i.tur === 'dongu') return DONGU[i.ad](sr, rast(th * 97 + i.ad.length));
  if (i.tur === 'motor') return motorUret(i.no, sr, th);
  if (i.tur === 'oda') return odaUret(i.ad, sr, th);
  if (i.tur === 'ek') return EK[i.ad](sr, rast(th * 131 + 5));
  const x = render(i.ses, { sampleRate: sr, seed: th - 1 }); // plinkfx
  if (!i.dondur) return { k: [x], dongu: i.ses.loop ? [0, x.length] : null };
  const g = Math.round(Math.min(0.25 * sr, x.length * 0.25)), L = x.length - g; return { k: [dikis(x, L)], dongu: [0, L] };
}
if (typeof WorkerGlobalScope !== 'undefined' && typeof self !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = (e) => { const i = e.data; try { const s = uret(i); self.postMessage({ no: i.no_, k: s.k, dongu: s.dongu }, s.k.map((x) => x.buffer)); } catch (h) { self.postMessage({ no: i.no_, hata: String(h?.message || h) }); } };
}
