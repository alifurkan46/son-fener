// SON FENER: Beş Hikâye'nin ana oyunu.
import { FenerSim, BOLUMLER } from './sim.js';
import { bolumListesi, BASARIMLAR } from './hikaye.js';
import { gorsel } from './gorsel.js';
void BOLUMLER;
// Hub'da gösterilen on iki başarım (sim daha fazlasını yayar, fazlası sessizce geçilir)
const SECILEN = ['dort_el', 'kardes_eli', 'bag', 'ayakta', 'tek_yurek', 'samandiralar', 'dalga_ustasi', 'butun_camlar', 'on_hatira', 'bolum_b5', 'son_safak', 'uc_son'];
export default {
  id: 'fener', ad: 'Son Fener', tur: 'Hikâyeli macera', ozet: 'Yarın sabah yıkılacak bir fener, on iki yıl sonra yeniden buluşan iki kardeş. Biri ışığı tutar, öbürünün sesi yol açar.', sure: 'Yaklaşık 40 dakika', renk: '#ffc866',
  paketler: ['animasyon', 'k_Rogue_Hooded', 'k_Mage', 'k_Skeleton_Minion', 'k_Skeleton_Mage', 'k_Skeleton_Rogue', 'k_Skeleton_Warrior', 'mobilya', 'zindan', 'mezarlik', 'ortacag', 'sehir', 'hdr_night', 'hdr_dawn', 'nrm_0003', 'nrm_0011', 'nrm_0000', 'nrm_0016', 'nrm_0025', 'nrm_0007'],
  bolumler: bolumListesi, basarimlar: SECILEN.map((id) => BASARIMLAR.find((b) => b.id === id)), Sim: FenerSim, gorsel,
};
