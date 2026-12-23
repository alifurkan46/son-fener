// 4. Kayık: iki kürek, tek yön. Kayalar, dev dalgalar, arkadan gelen Dalga, sonunda eski kayık.
import { kutu, zemin, bolge, model, cizim, cam } from './yardim.js';
import { kayikKur, kayikDon, kayikVur, rotaX, KAYIK } from '../kayik.js';
import { kis } from '../../../cekirdek/geo.js';
const O = 'ortacag';
const rota = [[0, 0], [0, -70], [8, -118], [-6, -168], [4, -212], [0, -262], [0, -332], [7, -380], [-5, -430], [0, -480], [0, -560]];
// Kayalar rotanın iki yanında: ortada en az ~9 m açıklık kalır
const kayalar = [];
[[-84, -1, 2.2], [-94, 1, 2.8], [-104, -1, 2.4], [-113, 1, 3], [-124, -1, 2.6], [-134, 1, 2.4], [-145, -1, 3], [-155, 1, 2.6], [-166, -1, 2.4], [-177, 1, 3], [-188, -1, 2.6], [-198, 1, 2.4]].forEach(([z, y, r]) => { kayalar.push([rotaX(rota, z) + y * (r + 5), z, r]); kayalar.push([rotaX(rota, z) - y * (r + 9.5), z - 4, r * 0.8]); });
[[-342, 1, 2.4], [-362, -1, 2.8], [-398, 1, 2.6], [-412, -1, 2.4], [-444, 1, 2.8], [-462, -1, 2.4]].forEach(([z, y, r]) => kayalar.push([rotaX(rota, z) + y * (r + 5.4), z, r]));
const SAM = [-68, -140, -210, -268, -328, -405, -474];
const DALGALAR = [-224, -250, -276, -302];
const ENKAZ = [-352, -388, -428, -455];

export default {
  id: 'b4', no: 4, ad: 'Kayık', alt: 'Ela sol kürek, Kerem sağ kürek',
  muzik: { tema: 'fener_firtina', gerilim: 0.55 },
  ortam: { hdr: 'night', gok: { ust: '#070d18', ufuk: '#24384a', alt: '#050a10', yildiz: 0, bulut: 1 }, sis: { renk: '#1a2a38', yogunluk: 0.02 }, gunes: { yon: [-0.3, 0.6, -0.6], renk: '#8fa9cc', guc: 0.8, golgeAlani: 30 }, dolgu: { ust: '#33495e', alt: '#0c141b', guc: 0.65 }, yagmur: 1, toz: 0, ton: { doygunluk: 0.9, kontrast: 1.12, sicaklik: -0.15, kose: 0.4 } },
  ortamSakin: { gok: { ust: '#0c1730', ufuk: '#51688a', alt: '#0a1220', yildiz: 1, bulut: 0.15, ay: { yon: [0.1, 0.35, -0.9], renk: '#eef3ff', boy: 1.4 } }, sis: { renk: '#2a3b55', yogunluk: 0.012 }, yagmur: 0 }, // 'b4_sakin' bayrağından sonra
  deniz: { y: 0, renk: '#14303c', derinRenk: '#040b10', dalga: 1.1, kopuk: 0.8 }, denizSakin: { dalga: 0.12, kopuk: 0.05 },
  dusmeY: -50,
  baslangic: { ela: [-0.62, 0.35, 0], kerem: [0.62, 0.35, 0], yaw: 0 }, kayikBas: [0, 0.1, 0],
  ilkHedef: 'b4_kurek',
  rota, genislik: 11.5, kayalar, samandiralar: SAM, dalgaZ: DALGALAR,
  kutular: [zemin(-60, 6, 60, 20, -0.5, 'kum', 3)],
  varliklar: [
    ...SAM.map((z, i) => ({ id: 'b4.sam' + i, t: 'kristal', p: [rotaX(rota, z) + (i % 2 ? -5 : 5), 1.7, z], gerek: 0.9, dusus: 0.1, kalici: true, gorunum: 'samandira' })),
    ...ENKAZ.map((z, i) => ({ id: 'b4.enkaz' + i, t: 'enkaz', p: [rotaX(rota, z), 0.2, z], r: 2.4, kirik: false, don: i * 0.9 })),
    { id: 'b4.takip', t: 'takip', z: -270, aktif: false },
    { id: 'b4.eski', t: 'eskiKayik', p: [2.6, 0.2, -540], genis: 5.5, kapali: true, yazi: 'KEREM' },
    { id: 'b4.h7', t: 'hatira', no: 'h7', p: [rotaX(rota, -160) - 1.5, 0.5, -160], model: 'tek_kurek', otomatik: true, yuzer: true }, { id: 'b4.h8', t: 'hatira', no: 'h8', p: [-1, 0.5, -508], model: 'islak_sayfa', otomatik: true, yuzer: true },
    ...[[-45, 1], [-116, -1.5], [-183, 1], [-240, -1], [-370, 1.5], [-496, 1]].map(([z, d], i) => ({ ...cam('b4', i + 1, [rotaX(rota, z) + d, 1, z]), r: 3.4, yuzer: true })),
  ],
  bolgeler: [], atlamalar: [],
  dekor: [
    cizim('deniz_feneri', [0, 0, -640], 0, 2.2, { yanik: false }), cizim('kasaba_silueti', [0, 0, 70], 0, 1.4), cizim('iskele_ayaklari', [0, 0, 8]),
    ...[[-34, -40, 9], [36, -90, 12], [-38, -150, 14], [34, -205, 10], [-36, -260, 12], [38, -320, 14], [-40, -385, 12], [36, -440, 13], [-30, -500, 9]].map(([x, z, o], i) => model(O, ['rock_single_E', 'mountain_B', 'rock_single_D', 'mountain_C', 'rock_single_E'][i % 5], [x, -1.5, z], i * 1.3, i % 5 === 1 || i % 5 === 3 ? o * 0.8 : o * 1.6)),
    cizim('batik_direk', [-13, -1, -58], 0.2, 1), cizim('batik_direk', [18, -1, -160], -0.3, 1.2), cizim('batik_direk', [-14, -1, -400], 0.35, 1.1), cizim('yuzen_ahsap', [5, 0, -30], 0.6, 1), cizim('yuzen_ahsap', [-6, 0, -355], 1.6, 1),
  ],
  kur(s) { kayikKur(s, this.kayikBas); s.hd.kayikNo = -1; s.hd.sip = [-9, -9]; s.hd.dalgaNo = 0; s.konus('b4_giris'); },
  yanki(s, q) {
    const k = s.hd.kayik; for (const v of s.v.values()) if (v.t === 'enkaz' && !v.kirik && Math.hypot(v.p[0] - k.p[0], v.p[2] - k.p[2]) < 17) { s.degis(v, { kirik: true }); s.yay('enkazKirildi', { id: v.id, p: v.p }); s.ilerledi(); break; }
    s.yay('sonar', { p: q, r: 45 }); // görsel: kaya çizgileri 4 sn parlar
  },
  kayikDondu(s, neden) {
    const z = s.hd.kayik.p[2]; const tk = s.v.get('b4.takip'); if (tk.aktif) { s.hd.takipZ = z + 40; }
    for (const v of [...s.v.values()]) { if (v.t === 'devDalga') s.sil(v.id); if (v.t === 'enkaz' && v.p[2] < z) s.degis(v, { kirik: false }); }
    s.hd.dalgaNo = DALGALAR.filter((d) => d > z).length; s.konus(neden === 'yakalandi' ? 'b4_yakalandi' : 'b4_devrildi');
  },
  etkiles(s, v, kim) {
    if (v.t !== 'eskiKayik' || v.kapali) return; const l = (s.hd.eski ||= [false, false]); if (l[kim]) return; l[kim] = true; s.yay('eskiKayikBakti', { kim }); s.konus(s.rol(kim) === 'ela' ? 'b4_eski_ela' : 'b4_eski_kerem');
    if (l[0] && l[1]) { s.degis(v, { kapali: true }); s.hedef('b4_bekle'); s.konus('b4_eski_son'); s.hd.bitecek = true; }
  },
  adim(s, dt) {
    const k = s.hd.kayik, z = k.p[2], v = s.v.get('b4.kayik'), n = s.hd;
    for (const i of [0, 1]) if (s.oy[i].etk) n.sip[i] = s.t;
    if (k.seri >= 3) s.bir('ritim', () => { s.konus('b4_ritim'); });
    // şamandıralar: yanından geçince kayıt; Ela yakarsa kayık onarılır
    SAM.forEach((sz, i) => {
      if (z < sz + 1 && n.kayikNo < i) { n.kayikNo = i; n.samandira = [rotaX(rota, sz), 0.1, sz]; s.yay('kayitNoktasi', { samandira: i }); s.ilerledi(); }
      if (s.v.get('b4.sam' + i).aktif) s.bir('sam' + i, () => { s.degisOrtak({ kayikCan: Math.min(KAYIK.canMax, s.ortak.kayikCan + 2) }); k.uyum = kis(k.uyum + 0.2, 0, 1); s.bir('samIlk', () => s.konus('b4_samandira')); if ([0, 1, 2, 3, 4, 5, 6].every((q) => s.hd.bir.has('sam' + q))) s.basarim('samandiralar'); });
    });
    if (z < -62) s.bir('kaya', () => { s.hedef('b4_kayalar'); s.konus('b4_kayalar'); });
    if (z < -150) s.bir('ses', () => s.konus('b4_kurek_sesi'));
    if (z < -206) s.bir('dalga', () => { s.hedef('b4_dalgalar'); s.konus('b4_dalgalar'); });
    if (n.dalgaNo < DALGALAR.length && z < DALGALAR[n.dalgaNo]) { n.dalgaNo++; const d = s.ekle({ id: 'b4.dd' + ++n.golgeNo, t: 'devDalga', z: +(z - 62).toFixed(2), z0: +(z - 62).toFixed(2), hiz: 9, t0: +s.t.toFixed(2), yuk: 5 }); s.yay('devDalgaGeliyor', { id: d.id, sure: 62 / 12 }); }
    for (const d of [...s.v.values()]) if (d.t === 'devDalga') {
      const dz = d.z0 + (s.t - d.t0) * d.hiz;
      if (!d.gecti && dz > z - 1.5) {
        const sip = [0, 1].map((i) => s.t - n.sip[i] < 0.7), duz = Math.abs(k.yaw) < 0.75; const say = +sip[0] + +sip[1]; s.degis(d, { gecti: true });
        if (say === 2 && duz) { k.uyum = kis(k.uyum + 0.25, 0, 1); s.yay('dalgaAsildi', { tam: true }); s.ilerledi(); n.asilan = (n.asilan || 0) + 1; if (n.asilan === 4) s.basarim('dalga_ustasi'); s.bir('dalgaIlk', () => s.konus('b4_dalga_asildi')); }
        else { s.yay('dalgaAsildi', { tam: false, siper: sip, duz }); k.w += (s.rasgele() - 0.5) * 1.5; kayikVur(s, say === 1 && duz ? 1 : 2, [0, 3]); }
      }
      if (dz > z + 40) s.sil(d.id);
    }
    // arkadan gelen Dalga
    const tk = s.v.get('b4.takip');
    if (z < -332 && !tk.aktif && z > -474) { n.takipZ = z + 40; s.degis(tk, { aktif: true, z: n.takipZ }); s.yay('takipBasladi', {}); s.hedef('b4_kac'); s.konus('b4_kac'); }
    if (tk.aktif) {
      const ara = n.takipZ - z; const hiz = s.t < k.bekle ? 0 : ara > 34 ? 6.8 : ara > 19 ? 4.2 : 2.5; n.takipZ -= hiz * dt; s.degis(tk, { z: Math.round(n.takipZ * 10) / 10 });
      if (ara < 3.5 && s.t >= k.bekle) { s.yay('yakalandi', {}); s.ortak.sayac.dusme++; kayikDon(s, 'yakalandi'); }
      if (z < -478) { s.degis(tk, { aktif: false }); s.yay('takipBitti', {}); }
    }
    for (const e of s.v.values()) if (e.t === 'enkaz' && !e.kirik && Math.hypot(e.p[0] - k.p[0], e.p[2] - k.p[2]) < e.r + KAYIK.r) { s.degis(e, { kirik: true }); s.yay('enkazKirildi', { id: e.id, p: e.p }); kayikVur(s, 1, [k.v[0] * 0.2, k.v[1] * 0.2]); }
    if (z < -482) s.bir('sakin', () => { s.bayrakKoy('b4_sakin'); s.hedef('b4_sakin'); s.konus('b4_sakin'); });
    if (z < -520) s.bir('eski', () => { s.degis(s.v.get('b4.eski'), { kapali: false }); s.konus('b4_kayik_gorundu'); s.hedef('b4_eski'); });
    if (z < -533) { k.v[0] *= Math.exp(-2 * dt); k.v[1] *= Math.exp(-2 * dt); if (z < -546) k.v[1] += 4 * dt; }
    for (const h of s.v.values()) if (h.t === 'hatira' && h.otomatik && !h.alindi && Math.hypot(h.p[0] - k.p[0], h.p[2] - k.p[2]) < 3.4) s.etkilesGeldi(h.id, s.kimdir('ela'));
    if (n.bitecek && s.sozBitti()) { n.bitecek = false; s.sinema('b4_son', 6, () => s.bolumBitir()); }
    void v;
  },
};
