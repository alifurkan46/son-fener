// Notaların denetimi (Node): ölçüler tam mı, akorla ezgi uyuşuyor mu, desenler doğru mu. node test/ses-nota.mjs
import { TEMALAR } from '../src/ses/temalar/index.js'; import { hazirla, gerekli } from '../src/ses/besteci.js';
let hata = 0; const ist = ['menu', 'fener_huzun', 'fener_firtina', 'fener_final', 'miras_radyo', 'zindan', 'zindan_patron', 'istasyon', 'istasyon_savas', 'bogaz', 'bogaz_kovalama', 'kazandin', 'veda'];
for (const t of ist) if (!TEMALAR[t]) { console.log('EKSİK TEMA', t); hata++; }
for (const [ad, T] of Object.entries(TEMALAR)) for (const p of T.liste || [T]) {
  try {
    hazirla(p); const olcu = p.sira.reduce((a, b) => a + p.bolumler[b].uz, 0); let uzun = 0, disi = 0; const kotu = [];
    // Uzun ya da kuvvetli zamana düşen ezgi notaları akorun içinde (7'li, 9'lu dahil) olmalı; geçişler serbest
    for (const b of Object.values(p.bolumler)) for (const [k, l] of Object.entries(b.parti)) for (const n of l) { const i = Math.floor(n.a / p.olcu), a = n.a % p.olcu, ak = b.akorlar[i], c = ak[Math.min(ak.length - 1, Math.floor(a / (p.olcu / ak.length)))]; if (n.s < 6) continue; uzun++; const pc = Math.round(n.n + 0.01) % 12, u = Math.min(...c.sesler.map((x) => Math.min((x - pc + 12) % 12, (pc - x + 12) % 12))); if (u === 1 || u > 2) { disi++; kotu.push(`${b.ad}/${k} ölçü${i + 1} ${c.ad} nota ${n.n}`); } }
    console.log(ad.padEnd(15), (p.ad || '').padEnd(16), `${p.bpm} vuruş/dk`, `${olcu} ölçü`, `${(olcu * p.olcu * p.adimSn).toFixed(0)} sn`, `örnek ${gerekli(p, 1).length}`, `uzun nota ${uzun}, akor yarım sesi ${disi}`); if (kotu.length) console.log('   ', kotu.join(' ; '));
  } catch (e) { hata++; console.log('HATA', ad, e.message); }
}
console.log(hata ? 'BAŞARISIZ' : 'TAMAM'); process.exit(hata ? 1 : 0);
