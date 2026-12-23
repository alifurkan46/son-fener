// BOĞAZ GECESİ: oyun modülü.
import { BogazSim } from './sim.js';
import { bolumListesi, BASARIMLAR } from './hikaye.js';
import { gorselKur } from './gorsel.js';
export default {
  id: 'bogaz', ad: 'Boğaz Gecesi', tur: 'Yarış ve kovalamaca', renk: '#ff6fa8', sure: '30-40 dk',
  ozet: 'Beş paket, bir gece, iki araba. Yağmurlu İstanbul’da sabaha kadar teslimat: drift yapın, nitronuzu paylaşın, paketi elden ele geçirin. Göndereni sormayın.',
  paketler: ['o_quickstep', 'o_skipjack', 'o_windshift', 'o_longnote', 'o_broadside', 'o_bluehour', 't_hatchback_cocada', 't_hatchback_pirulito', 't_minivan_pacoca', 't_wagon_rapadura', 't_sedan_granito', 't_coupe_temporal', 't_wagon_forja', 't_suv_rescaldo', 't_pickup_granizo', 't_van_lajedo', 'animasyon', 'k_Rogue', 'k_Rogue_Hooded', 'k_Barbarian', 'k_Mage', 'k_Knight', 'hdr_night', 'hdr_city', 'hdr_dawn', 'hdr_warehouse'],
  bolumler: (kayit) => bolumListesi(kayit), basarimlar: BASARIMLAR, Sim: BogazSim, gorsel: gorselKur,
};
