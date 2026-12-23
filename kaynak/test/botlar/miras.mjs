// miras: her gün (bölüm) ve her son baştan sona, iki rolle, 80 ms hatta, ortada kopma ile.
//   node test/botlar/miras.mjs            hepsi (paralel süreçler)
//   node test/botlar/miras.mjs gun3 ters  tek bölüm
import { spawn } from 'child_process'; import { fileURLToPath } from 'url'; import os from 'os';
import { oyna } from './miras-bot.mjs';
const [, , ne, ek] = process.argv;
const KOS = {}; for (let g = 1; g <= 6; g++) KOS['gun' + g] = { secenek: { bolum: g === 1 ? 'yeni' : 'gun' + g }, dur: (c) => c.sim[0].ortak.gun > g, dakika: 45, kopma: g < 3 ? [20] : [35, 150] };
KOS.gun7 = { secenek: { bolum: 'gun7' }, dakika: 45, oylar: ['ac', 'ac'], kopma: [25, 60] };
KOS.gun7sat = { secenek: { bolum: 'gun7' }, dakika: 45, oylar: ['sat', 'sat'], kopma: [90] };
KOS.gun7farkli = { secenek: { bolum: 'gun7' }, dakika: 45, oylar: ['sat', 'ac'] };       // üç anlaşmazlık -> yazı tura
KOS.gun7ikna = { secenek: { bolum: 'gun7' }, dakika: 45, oylar: ['ac', (b) => (b.s.t - b.goT > 6 ? 'ac' : 'sat')] }; // ikinci turda anlaşırlar
if (ne) {
  const k = KOS[ne]; if (!k) { console.error('bilinmeyen bölüm', ne, Object.keys(KOS)); process.exit(1); }
  const r = oyna({ ...k, ters: ek === 'ters', tohum: ek === 'ters' ? 42 : 11 }), s = r.c.sim[0], h = []; if (r.hata) h.push(r.hata); if (r.fark.length) h.push('DURUM FARKI ' + r.fark.slice(0, 6).join(' | ')); if (Math.max(...r.kbsn) > 25) h.push('ağ ' + r.kbsn); if (!r.son.kayit) h.push('kayıt yok'); if (r.kop < 1 && k.kopma) h.push('kopma denenmedi');
  if (ne.startsWith('gun7') && !r.hata) { const b = { gun7: 'ac', gun7sat: 'sat', gun7ikna: 'ac' }[ne]; if (b && s.ortak.son !== b) h.push('yanlış son ' + s.ortak.son); if (ne === 'gun7farkli' && !r.olay.some((o) => o[1] === 'yaziTura')) h.push('yazı tura yok'); }
  console.log(`${h.length ? 'HATA' : 'tamam'} ${ne}${ek ? ' ' + ek : ''}: ${r.dakika.toFixed(1)} dk oyun, ${r.islemci.toFixed(1)} sn işlemci, en uzun hedef ${(r.enUzun / 60).toFixed(1)} dk, ağ ${r.kbsn.join('/')} KB/sn, kopma ${r.kop}, en büyük ileti ${(r.enBuyuk / 1024).toFixed(0)} KB, son "${s.ortak.son}"`);
  if (h.length || process.env.AYRINTI) { console.log(h.join('\n')); console.log(r.kilometre.map((k) => k.join(' ')).join('\n')); console.log(r.olay.slice(-25).map((o) => JSON.stringify(o)).join('\n')); } process.exit(h.length ? 1 : 0);
}
const isler = Object.keys(KOS).flatMap((k) => [[k], [k, 'ters']]); let kod = 0, n = 0; const kos1 = () => new Promise((bit) => { const a = isler[n++]; if (!a) return bit(); const p = spawn(process.execPath, [fileURLToPath(import.meta.url), ...a], { stdio: 'inherit' }); p.on('exit', (c) => { if (c) kod = 1; kos1().then(bit); }); });
await Promise.all(Array.from({ length: Math.min(6, Math.max(2, os.cpus().length >> 1)) }, kos1)); console.log(kod ? 'miras: BAŞARISIZ' : 'miras: tamam'); process.exit(kod);
