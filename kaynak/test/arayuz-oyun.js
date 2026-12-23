// Arayüzü denemek için sahte beş oyun: gerçek AgSim, iki karakter, tuşlarla tetiklenen olaylar.
import { AgSim } from '../src/cekirdek/agsim.js';
class DenemeSim extends AgSim {
  kur() { this.oy = [0, 1].map((i) => ({ p: [i * 1.6 - 0.8, 0, 0], ay: 0, can: 1 })); this.zipla = 0; if (this.host) this.degisOrtak({ sayac: 0, bolum: this.secenek.bolum }); }
  adimYerel(dt, g) { const o = this.oy[this.ben]; if (!g) return; o.p[0] += (Math.cos(g.yaw) * g.x - Math.sin(g.yaw) * g.y) * dt * 4; o.p[2] += (-Math.sin(g.yaw) * g.x - Math.cos(g.yaw) * g.y) * dt * 4; o.ay = g.yaw; if (g.zipla) this.zipla++; }
  adimHost() { const s = Math.floor(this.t); if (s !== this.ortak.sayac) this.degisOrtak({ sayac: s }); }
  oyuncuPaket(o) { return { p: o.p.map((x) => +x.toFixed(2)), ay: +o.ay.toFixed(2) }; }
  istekGeldi(ad, v) {
    if (ad === 'odul') this.yay('odul', { tane: 7, neden: 'deneme' }); if (ad === 'basarim') this.yay('basarim', { id: 'b1' });
    if (ad === 'son') this.yay('bolumSonu', { bolum: 'b1', istatistik: { sure: 754, dusman: 41, isabet: '%78', olum: 2 }, madalya: 'altin', toplanan: 5, toplam: 6, son: !!v.son });
    if (ad === 'final') this.yay('oyunSonu', { son: 'safak', ad: 'Şafak', metin: 'Fener sabaha kadar yandı. Yıkım ekibi geldiğinde ışık hâlâ dönüyordu; kimse şalteri indirmeye kıyamadı.' }); if (ad === 'kaydet') this.yay('kaydet', { veri: { b2: true } });
  }
}
const gorsel = async ({ motor, ui, ses, girdi, sim }) => {
  const S = motor.sahne, T = motor.THREE; motor.ortam({ hdr: 'night', gok: { ust: '#081a33', ufuk: '#2a5670', alt: '#0a1a26', yildiz: 1, ay: { yon: [0.4, 0.4, -0.7], renk: '#dfe9ff', boy: 1 } }, sis: { renk: '#16364a', yogunluk: 0.01 }, gunes: { yon: [0.4, 0.8, 0.3], renk: '#9fc0ee', guc: 1.6 }, dolgu: { ust: '#3c6488', alt: '#15202b', guc: 0.8 } });
  const z = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), motor.malzeme('kaldirim')); z.receiveShadow = true; S.add(z); for (let i = 0; i < 14; i++) { const k = new T.Mesh(new T.BoxGeometry(1.5, 2.5, 1.5), motor.malzeme('tas')); k.position.set(Math.cos(i) * 11, 1.25, Math.sin(i) * 11); k.castShadow = k.receiveShadow = true; S.add(k); }
  const kr = ['Rogue_Hooded', 'Rogue'].map((a, i) => motor.karakter(a, { renk: sim.secenek.kozmetik[i].kaban, olcek: 0.78 })); motor.isik({ p: [0, 2.5, 0], renk: '#ffb458', guc: 3, menzil: 14 }); const rig = motor.ucuncuSahis({ mesafe: 5 }); girdi.kilitle(true);
  ui.gorev('Çanı bulun', 'Kerem sisi dağıtsın, Ela ışığı tutsun.'); ui.bant('Birinci bölüm', 'İskele'); ui.nisangah('arti'); ui.can(0, 1); ui.can(1, 0.7); ui.isaretci('can', { p: [6, 2, -9], metin: 'Çan', tur: 'gorev' }); window.__deneme = { ui, sim, rig }; if (sim.ben === 0) ses.muzik?.('fener_huzun');
  return { girdi(dt) { const [dx, dy] = girdi.fare(); rig.cevir(dx, dy); const [x, y] = girdi.eksen(); return { x, y, yaw: rig.yaw, zipla: girdi.basildi('zipla') }; },
    kare(dt) { sim.oy.forEach((o, i) => { const k = kr[i]; const h = Math.hypot(k.kok.position.x - o.p[0], k.kok.position.z - o.p[2]); k.kok.position.lerp(new T.Vector3(...o.p), 0.3); k.kok.rotation.y = o.ay; k.oynat(h > 0.02 ? 'Running_A' : 'Idle'); k.guncelle(dt); }); rig.guncelle(dt, sim.oy[sim.ben].p, []); }, kapat() {}, nisanNoktasi: () => rig.nisanNoktasi(30) };
};
const yap = (id, ad, tur, ozet, sure, renk, b) => ({ id, ad, tur, ozet, sure, renk, paketler: ['animasyon', 'k_Rogue', 'k_Rogue_Hooded'], bolumler: (k) => b.map(([ad2, oz], i) => ({ id: 'b' + (i + 1), ad: ad2, ozet: oz, acik: i === 0 || !!k?.['b' + (i + 1)] })), basarimlar: Array.from({ length: 9 }, (_, i) => ({ id: 'b' + i, ad: ['Sönmeyen Fitil', 'İlk Çan', 'Su Yükselirken', 'Gölgeyi Kovalamak', 'Aynı Kürek', 'Dalgaya Karşı', 'Otuz Deniz Camı', 'Kimse Düşmedi', 'Cevap Yok'][i], aciklama: 'Deneme başarımı: bölümü tamamla.', gizli: i === 8 })), Sim: DenemeSim, gorsel });
export default [
  yap('fener', 'Son Fener', 'Hikâyeli macera', 'Yarın yıkılacak bir fener, on iki yıldır konuşmayan iki kardeş ve fırtınadan önceki son gece.', '40 dk', '#ffc866', [['İskele', 'Fırtına yaklaşırken ilk adım.'], ['Batık Ev', 'Çocukluk evi suyun altında.'], ['Gölge Pazarı', 'Gece pazarı artık onların.'], ['Kayık', 'İki kürek, tek ritim.'], ['Son Fener', 'Merdivenin sonunda ne var?']]),
  yap('miras', 'Kayıp Miras', 'Kazı ve atölye', 'Hurdacı dedenin serveti dev yığının içinde bir yerde. Yedi gününüz var.', '1-3 saat', '#f0a251', [['Yeni hurdalık', 'Baştan başla.'], ['Kaldığın yerden', 'Kayıtlı hurdalığa dön.']]),
  yap('zindan', 'Kara Zindan', 'Aksiyon RYO', 'Köyün altından her gece iskeletler çıkıyor. İnip nedenini öğrenin.', '35 dk', '#a78bff', [['Mahzen', 'Mezarcı bekliyor.'], ['Kuyular', 'İkiz Muhafızlar.'], ['Kemik Kütüphane', 'Kemik Büyücü.'], ['Taht', 'Unutulan Kral.']]),
  yap('istasyon', 'Kızıl İstasyon', 'Birinci şahıs nişancı', 'Mars’taki Anka-7 üssü kırk gündür sessiz. Kapıyı içeriden biri kilitlemiş.', '30 dk', '#ff7a55', [['İniş', 'Toz ve sessizlik.'], ['Sera', 'Bir şey hâlâ çalışıyor.']]),
  yap('bogaz', 'Boğaz Gecesi', 'Yarış ve kovalamaca', 'Sabaha kadar beş paket. Kimin gönderdiğini sormak yok.', '25 dk', '#ff6fa8', [['İlk Paket', 'Sahil yolu.'], ['Tünel', 'Peşinizde biri var.']]),
];
