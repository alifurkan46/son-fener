// KARA ZİNDAN: oyun modülü (hub kartı, bölümler, başarımlar, görünüm girişi)
import { Sim, BOLUMLER } from './sim.js';
import { KATLAR } from './hikaye.js';
import { BASARIMLAR } from './veri.js';
import { gorselKur } from './gorsel.js';

export default {
  id: 'zindan', ad: 'Kara Zindan', tur: 'Aksiyon macera', renk: '#ff8a4c', sure: '35 dk',
  ozet: 'Köyün altındaki zindandan her gece iskeletler çıkıyor. Bir sınıf seçin, birlikte dört kat inin, en dipteki adı okuyun.',
  paketler: ['zindan', 'mezarlik', 'ortacag', 'animasyon', 'k_Knight', 'k_Barbarian', 'k_Mage', 'k_Rogue', 'k_Rogue_Hooded', 'k_Skeleton_Minion', 'k_Skeleton_Warrior', 'k_Skeleton_Rogue', 'k_Skeleton_Mage', 'hdr_night', 'hdr_dawn'],
  bolumler(kayit) { const en = Math.max(0, Math.min(3, kayit?.enKat | 0)); return KATLAR.map((k, i) => ({ id: BOLUMLER[i], ad: k.ad, ozet: k.ozet, acik: i <= en })); },
  basarimlar: BASARIMLAR,
  Sim,
  gorsel: (bag) => gorselKur(bag),
};
