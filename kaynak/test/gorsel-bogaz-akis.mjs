// Yol akışı: düşük kare hızında ve en yüksek süratte arabanın çevresindeki parçalar hep kurulu mu? (bütçe yetişmezse araba boşlukta gider)
//   node test/gorsel-bogaz-akis.mjs
import * as THREE from 'three';
const sahte = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : k === 'width' ? 100 : sahte), apply: () => sahte, set: () => true }); globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => sahte }) };
const { Dunya } = await import(process.env.DUNYA || '../src/oyunlar/bogaz/g-dunya.js'); const { seviyeKur } = await import('../src/oyunlar/bogaz/seviyeler.js'); const { GORUNUM } = await import('../src/oyunlar/bogaz/g-gorunum.js'); const { BOLUM_IDLERI } = await import('../src/oyunlar/bogaz/sim.js');
const mat = new THREE.MeshBasicMaterial(), M = { sabit: mat, sabitCift: mat, cephe: mat, yol: mat, hale: mat, nesne: mat }, motor = { sahne: new THREE.Scene(), su: () => ({ mesh: new THREE.Mesh(), renk: new THREE.Color(), derinRenk: new THREE.Color(), kapat() {} }) }; 
const saat = performance.now.bind(performance); let kay = 0, hata = 0; const YAVAS = +(process.env.YAVAS || 8); performance.now = () => saat() * YAVAS + kay; /* YAVAS: işlemci bu kadar kat yavaşmış gibi */ const kam = new THREE.PerspectiveCamera(), B = 96;
for (const fps of [60, 15, 5]) for (const id of ['b1', 'b3', 'b5']) {
  const s = seviyeKur(id), D = new Dunya(motor, M); D._isikSec = () => {}; D.kur(s, GORUNUM[id]); const y = s.ag.ana, son = Math.min(4000, y.uz - 300), git = (S, dt, butce) => { const o = y.ornek(S); D.guncelle(dt, { ana: S, x: o.x, z: o.z }, kam, butce); };
  git(20, 0.016, 250); let bos = 0, kare = 0, uz = 0, top = 0;
  for (let S = 20; S < son; S += 80 / fps) { const t = saat(); git(S, 1 / fps, 3); const g = (saat() - t) * YAVAS; kay += Math.max(0, 1000 / fps - g); uz = Math.max(uz, g); top += g; kare++; for (let i = Math.max(0, Math.floor((S - 20) / B)); i <= Math.floor((S + 90) / B); i++) if (!D.p.get(i)) { bos++; break; } }
  if (bos) hata++; console.log(bos ? 'HATA ' : 'tamam', id, String(fps).padStart(2), 'kare/sn, 288 km/sa: yolu boş kare', bos + '/' + kare, ' güncelleme ort', (top / kare).toFixed(1), 'en uzun', uz.toFixed(0), 'ms (yavaşlatılmış)'); D.kapat();
}
console.log(hata ? 'HATALI ' + hata : 'akış: tamam'); process.exit(hata ? 1 : 0);
