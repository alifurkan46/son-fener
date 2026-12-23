// Kayıp Miras: oyun modülü (sözleşme: SOZLESME.md)
import { MirasSim, bolumler } from './sim.js';
import { BASARIM } from './hikaye.js';
import { gorsel } from './gorsel.js';
export default {
  id: 'miras', ad: 'Kayıp Miras', tur: 'Kazı ve atölye', renk: '#f0a251', sure: '1-2 saat',
  ozet: 'Dedenizden kalan dağ gibi yığını kazın, eritin, fabrikanızı kurun ve doğru kasayı bulun.',
  paketler: ['animasyon', 'k_Rogue', 'k_Rogue_Hooded', 'k_Mage', 'mobilya', 'zindan', 'mezarlik', 't_sedan_granito', 't_wagon_rapadura', 't_hatchback_cocada', 't_van_lajedo', 't_pickup_granizo', 't_coupe_temporal', 'hdr_sunset', 'hdr_dawn', 'hdr_sky', 'hdr_night', 'hdr_city', 'nrm_0011', 'nrm_0016', 'nrm_0003', 'nrm_0000'],
  bolumler: (kayit) => bolumler(kayit && Object.keys(kayit).length ? kayit : null),
  basarimlar: BASARIM, Sim: MirasSim, gorsel,
};
