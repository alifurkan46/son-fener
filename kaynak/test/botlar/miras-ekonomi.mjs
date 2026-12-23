// miras ekonomi eğrisi: insan hızında (duraksayan, okuyan, geç satın alan) iki oyuncuyla baştan sona.
//   node test/botlar/miras-ekonomi.mjs [tohum] [ters] [hizli]     hizli: duraksamasız botlar
import { oyna } from './miras-bot.mjs'; import { HEDEFLER } from '../../src/oyunlar/miras/sim.js';
const t = +process.argv[2] || 11, ters = process.argv.includes('ters'), insan = !process.argv.includes('hizli');
const al = []; const r = oyna({ secenek: { bolum: 'yeni' }, tohum: t, ters, insan, dakika: 200, kopma: [400, 2400], izle: (c, sn) => { const n = c.sim[0].ortak.al.length; while (al.length < n) al.push(+(sn / 60).toFixed(1)); } });
const h = []; if (r.hata) h.push(r.hata); if (r.fark.length) h.push('fark ' + r.fark.slice(0, 5).join(' | '));
let once = 0; const satir = []; for (const g of [1, 2, 3, 4, 5, 6, 7]) { const l = r.kilometre.filter((k) => HEDEFLER.find((x) => x.id === k[0])?.gun === g); if (!l.length) continue; satir.push(`gün ${g}: ${(l.at(-1)[1] - once).toFixed(1)} dk | ` + l.map((k) => `${k[0]} ${k[1]}`).join(', ')); once = l.at(-1)[1]; }
if (al[0] > 1) h.push('ilk geliştirme 60 sn üstünde: ' + al[0]); const on = al.filter((x) => x <= 10).length; if (insan && (on < 8 || on > 15)) h.push('ilk 10 dk geliştirme sayısı ' + on);
console.log(satir.join('\n')); console.log(`tohum ${t}${ters ? ' ters' : ''}: toplam ${r.dakika.toFixed(1)} dk; ilk geliştirme ${al[0]} dk; ilk 10 dk'da ${on}; toplam geliştirme ${al.length}; en uzun hedef ${(r.enUzun / 60).toFixed(1)} dk; kazanç ${Math.round(r.c.sim[0].ist.kazanc)}; ağ ${r.kbsn.join('/')} KB/sn; kayıt ${(r.son.kayit?.length / 1024).toFixed(0)} KB; işlemci ${r.islemci.toFixed(0)} sn`);
console.log('geliştirme dakikaları: ' + al.join(' ')); if (h.length) console.log('SORUN: ' + h.join('; ')); process.exit(h.length ? 1 : 0);
