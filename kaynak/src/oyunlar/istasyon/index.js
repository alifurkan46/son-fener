// KIZIL İSTASYON: oyun modülü (hub kartı, paketler, başarımlar, sim, görünüm)
import { IstasyonSim, bolumler } from './sim.js';
import { BASARIMLAR } from './hikaye.js';
import { gorsel } from './gorsel.js';

export default {
  id: 'istasyon', ad: 'Kızıl İstasyon', tur: 'Birinci şahıs nişancı', ozet: 'Mars’taki üs kırk gündür susuyor. Kapıları çift açın, sırt sırta verin, Ayça’nın ne sakladığını bulun.', sure: '30 dakika', renk: '#ff5a3c',
  paketler: ['uzay', 'mobilya', 'animasyon', 'k_Rogue', 'k_Mage', 'hdr_dawn', 'hdr_sunset', 'hdr_warehouse', 'nrm_0007', 'nrm_0003', 'nrm_0000', 'nrm_0016'],
  bolumler, basarimlar: BASARIMLAR, Sim: IstasyonSim, gorsel,
};
