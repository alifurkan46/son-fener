// Yalnız akış testleri için çizim yapmayan motor: aynı API, sıfır ekran kartı yükü. (Görüntü testleri gerçek motorla yapılır.)
import * as THREE from 'three';
export const KALITE = { dusuk: {}, orta: {}, yuksek: {}, ultra: {} };
export async function motorKur(canvas, ayar) {
  const bos = () => {}, kamera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 2500);
  const m = { THREE, canvas, kamera, ayar, fov: 60, odak: new THREE.Vector3(), sahne: new THREE.Scene(), zamanCarpani: 1, kareler: 0, varlik: { yukle: async (l, f) => { for (let i = 1; i <= 4; i++) { await new Promise((r) => setTimeout(r, 60)); f?.(i, 4); } }, hdr: () => null },
    yeniSahne: () => (m.sahne = new THREE.Scene()), ortam: bos, simsek: bos, su: () => ({ yukseklik: () => 0, kapat: bos }), malzeme: (a, o) => new THREE.MeshStandardMaterial({ color: o?.renk ?? 0x888888 }), parcacik: bos, surekli: () => ({ dur: bos }), isik: (o) => ({ ...o, kapat: bos }), huzme: () => ({ kapat: bos }), sars: bos, vurusDur: bos, ayarla: bos, isit: async () => {}, ekrana: (p) => { const v = new THREE.Vector3(...(p.toArray ? p.toArray() : p)).project(kamera); return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (0.5 - v.y * 0.5) * innerHeight, onde: v.z < 1 }; },
    karakter: () => { const kok = new THREE.Group(), k = {}; m.sahne.add(kok); return { kok, oynat: bos, birKez: bos, kemik: (a) => (k[a] ||= kok.add(new THREE.Group()).children.at(-1)), renk: bos, guncelle: bos, kapat: () => kok.removeFromParent() }; },
    ucuncuSahis: ({ mesafe = 5 } = {}) => { const r = { yaw: 0, pitch: 0, cevir(x, y) { r.yaw -= x; r.pitch -= y; }, guncelle(dt, p) { kamera.position.set(p[0] + Math.sin(r.yaw) * mesafe, p[1] + 2.5, p[2] + Math.cos(r.yaw) * mesafe); kamera.lookAt(p[0], p[1] + 1.5, p[2]); kamera.updateMatrixWorld(); }, nisanNoktasi: () => [0, 1, -8] }; return r; },
    ciz() { m.kareler++; }, istatistik: () => ({ kare: m.kareler }), kapat: bos };
  return m;
}
