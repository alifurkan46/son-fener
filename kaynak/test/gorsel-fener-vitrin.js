// Geliştirme sayfası: yalnız motor + model kontak baskısı.
import { motorKur } from '../src/motor/index.js';
let m, T, kare = null, once = 0;
window.V = {
  async ac(k = 'yuksek') { m = window.m = await motorKur(document.getElementById('sahne'), { kalite: k, uyarlamali: false }); T = window.T = m.THREE; const d = (t) => { requestAnimationFrame(d); const dt = Math.min(0.05, (t - once) / 1000); once = t; if (kare) { kare(dt); m.ciz(dt); } }; requestAnimationFrame(d); },
  async kisiler(liste) {
    const pk = [...new Set(liste.map((l) => 'k_' + l[0]))]; await m.varlik.yukle(['hdr_sky', 'animasyon', ...pk]); m.yeniSahne();
    m.ortam({ gok: { ust: 0x556677, ufuk: 0x99aabb, alt: 0x334455 }, hdr: 'sky', hdrGuc: 0.6, gunes: { yon: [0.4, 0.8, 0.7], guc: 2.2 }, dolgu: { ust: 0xffffff, alt: 0x888888, guc: 0.8 }, sis: null }, { sure: 0 });
    const z = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-1.5708), m.malzeme('beton')); z.receiveShadow = true; m.sahne.add(z); const K = [];
    liste.forEach(([ad, o, yaw = Math.PI, klip = 'Idle'], i) => { const k = m.karakter(ad, { boy: 1.7, ...o }); k.kok.position.set((i - (liste.length - 1) / 2) * 1.5, 0, 0); k.yaw = yaw; k.oynat(klip); K.push(k); });
    m.kamera.position.set(0, 1.5, Math.max(4, liste.length * 0.95)); m.kamera.lookAt(0, 0.85, 0); kare = (dt) => K.forEach((k) => k.guncelle(dt)); window.K = K; return pk.map((p) => p + ': ' + m.karakterler.hazirla(p).parcalar.join(', ') + ' | ' + [...m.karakterler.hazirla(p).esya.keys()].join(', ') + ' boy ' + m.karakterler.hazirla(p).boy.toFixed(2)).join('\n');
  },
};
