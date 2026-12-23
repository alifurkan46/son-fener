// Birinci şahıs eller ve aletler: kürek, kazma, delici, vakum, kasa taşıma, kara delik topu, taşıma tutuşu. Yay sistemiyle canlanır.
import { kis, yum, kar, T } from './kur.js';
import { yumrukGeo, kolGeo } from './modeller.js';
const PI = Math.PI;
const cik = (x) => 1 - (1 - x) ** 3;

export function elKur(K) {
  const { motor, sim } = K, kok = new T.Group(); kok.name = 'el'; motor.sahne.add(kok); const m = K.mat.el, mes = (g) => { const o = new T.Mesh(g, m); o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; return o; };
  const renk = sim.ben === 0 ? 0xf0a83a : 0x4fc8d8, yg = (K.gm.yumruk = yumrukGeo(renk)), kg0 = (K.gm.onkol = kolGeo(renk)), eller = [], v = new T.Vector3();
  // el: yumruk aletin çocuğu, ön kol dirsek noktasına (kamera uzayı) döner
  const el = (ust, sol, p, r, dirsek) => { const y = mes(yg), g = new T.Group(); if (sol) y.scale.x = -1; g.add(y); g.position.set(...p); g.rotation.set(...r); ust.add(g); const k = mes(kg0); kok.add(k); const h = { g, k, d: new T.Vector3(...dirsek), ust }; eller.push(h); return h; };
  const DR = [0.36, -0.62, -0.06], DL = [-0.2, -0.66, -0.12];
  const alet = new T.Group(); kok.add(alet); const sag = el(alet, false, [0, 0, 0.1], [0, 0, 0], DR), sol = el(alet, true, [0, 0, -0.32], [0, 0, 0], DL); let ad = '', govde = null; const uc = mes(K.gm.uc); alet.add(uc);
  const vak = new T.Group(); vak.add(mes(K.gm.vakum)); el(vak, false, [0, -0.1, -0.05], [PI / 2 - 0.2, 0, 0], DR); kok.add(vak); vak.visible = false;
  const top = new T.Group(); top.add(mes(K.gm.top)); el(top, false, [0, -0.13, -0.12], [PI / 2 - 0.2, 0, 0], DR); el(top, true, [-0.02, -0.09, -0.38], [0, 0, -0.9], DL); kok.add(top); top.visible = false;
  const kasa = new T.Group(); const kg = mes(K.gm.kasa); kg.rotation.y = PI; kasa.add(kg); for (const s of [-1, 1]) el(kasa, s < 0, [s * 0.4, 0.2, 0.12], [0, 0, s * 1.3], [s * 0.5, -0.7, 0]); kok.add(kasa); kasa.visible = false; kasa.scale.setScalar(0.62);
  const bos = new T.Group(); el(bos, false, [0.2, 0, 0], [0.2, 0.3, 1.2], [0.36, -0.7, 0.1]); el(bos, true, [-0.2, 0, 0], [0.2, -0.3, -1.2], [-0.36, -0.7, 0.1]); kok.add(bos); bos.visible = false;
  const cak = new T.Group(); el(cak, true, [0, 0, 0], [1.4, 0, 0], [-0.4, -0.7, 0]); kok.add(cak); cak.visible = false;
  const Y = { x: 0, y: 0, vx: 0, vy: 0 }; let sal = 0, vSure = 0.5, sert = 0, vz = 0, tz = 0, kz = 0, bz = 0, az = 1, yan = 1, cakT = 0, uzat = 0, sonYaw = 0, sonP = 0, faz = 0, vurK = false; const E = { kok };
  E.salla = (s) => { sal = 1; vSure = Math.min(0.52, 1 / (sim.st.kazHiz * 1.02)); sert = s ? 1 : 0; vurK = false; yan = -yan; }; E.cak = () => { cakT = 1; }; E.al = () => { uzat = 1; }; E.vurus = null;
  E.guncelle = (dt, z, kam, d) => { // d: { hiz, yer, vakum, kara, kasa, tasi, gizli }
    const yeni = K.aletAdi(); if (yeni !== ad) { ad = yeni; if (govde) govde.removeFromParent(); govde = mes(K.gm.alet[ad]); alet.add(govde); uc.visible = ad === 'delici' || ad === 'titan'; uc.geometry = ad === 'titan' ? K.gm.uc2 : K.gm.uc; uc.position.set(0, 0, -0.6); if (uc.visible) { sag.g.position.set(0, -0.11, -0.05); sag.g.rotation.set(PI / 2 - 0.25, 0, 0); sol.g.position.set(-0.11, 0.02, -0.42); sol.g.rotation.set(0, PI / 2, 0); } else { sag.g.position.set(0, 0, 0.1); sag.g.rotation.set(0, 0, 0.5); sol.g.position.set(0, 0, -0.34); sol.g.rotation.set(0, 0, -0.35); } }
    kok.visible = !d.gizli; if (d.gizli) return; kok.position.copy(kam.position); kok.quaternion.copy(kam.quaternion);
    let dy = K.kam.yaw - sonYaw; const dp = K.kam.pitch - sonP; sonYaw = K.kam.yaw; sonP = K.kam.pitch; if (Math.abs(dy) > 1) dy = 0; const ad2 = Math.min(dt, 0.033); Y.vx += kis(dy * 1.5, -0.12, 0.12) - Y.x * 160 * ad2 - Y.vx * 14 * ad2; Y.vy += kis(-dp * 1.5, -0.12, 0.12) - Y.y * 160 * ad2 - Y.vy * 14 * ad2; Y.x = kis(Y.x + Y.vx * ad2 * 5, -0.07, 0.07); Y.y = kis(Y.y + Y.vy * ad2 * 5, -0.06, 0.06); faz += dt * (d.yer ? 5 + d.hiz * 1.1 : 2); const yu = kis(d.hiz / 6) * (d.yer ? 1 : 0.2), bx = Math.cos(faz) * 0.012 * yu, by = -Math.abs(Math.sin(faz)) * 0.018 * yu + Math.sin(z * 1.6) * 0.003, hav = d.yer ? 0 : 0.03;
    const k = 1 - Math.exp(-dt * 13); vz = kar(vz, d.vakum ? 1 : 0, k); tz = kar(tz, d.kara ? 1 : 0, k); kz = kar(kz, d.kasa ? 1 : 0, k); bz = kar(bz, d.tasi ? 1 : 0, k); az = kar(az, kis(1 - vz * 1.2 - tz * 1.4 - kz * 1.4 - bz * 1.4), k);
    alet.visible = az > 0.04; const mk = uc.visible; let px = 0.38, py = -0.36, pz = -0.56, rx = ad === 'kazma' ? 0.46 : 0.33, ry = 0.27, rz = -0.1; if (mk) { px = 0.33; py = -0.33; pz = -0.56; rx = 0.2; ry = 0.42; rz = -0.05; }
    if (sal > 0) {
      sal = Math.max(0, sal - dt / vSure); const u = 1 - sal; if (u > 0.3 && !vurK) { vurK = true; E.vurus?.(sert); }
      if (mk) { const g = u < 0.16 ? cik(u / 0.16) : 1 - yum(0.35, 1, u); pz -= 0.12 * g; px -= 0.06 * g; py += 0.03 * g; const tit = u < 0.5 ? (Math.random() - 0.5) * 0.02 : 0; px += tit; py += tit * 0.7; rz += (Math.random() - 0.5) * 0.03 * g; uc.rotation.z += dt * 40; }
      else if (ad === 'kazma') { const h = u < 0.3 ? -cik(u / 0.3) * 0.1 + (u / 0.3) ** 3 * 1.1 : u < 0.46 ? 1 - sert * (u - 0.3) * 3 : 1 - yum(0.46, 1, u), ka = u < 0.14 ? cik(u / 0.14) : Math.max(0, 1 - (u - 0.14) / 0.14); rx += ka * 0.95 - h * 1.0; py += ka * 0.17 - h * 0.03; pz += ka * 0.1 - h * 0.2; px -= h * 0.12; rz += yan * 0.06 * h; }
      else { // kürek: geri çek, sapla, kaldır-savur
        const ge = u < 0.16 ? cik(u / 0.16) : Math.max(0, 1 - (u - 0.16) / 0.12), sp = u < 0.16 ? 0 : u < 0.32 ? cik((u - 0.16) / 0.16) : Math.max(0, 1 - yum(0.36, 0.66, u)), kl = u < 0.38 ? 0 : Math.sin(yum(0.38, 1, u) * PI); pz += ge * 0.17 - sp * 0.42 * (1 - sert * 0.55); py += ge * 0.05 - sp * 0.0 + kl * 0.1; px -= sp * 0.13 - kl * 0.1; rx += -0.3 * sp + ge * 0.1 + kl * 0.55; ry += -sp * 0.18 + kl * 0.5 * yan; rz += kl * -0.5 * yan; if (sert && u > 0.3 && u < 0.6) { px += (Math.random() - 0.5) * 0.02; rx += (Math.random() - 0.5) * 0.06; }
      } } else if (mk) uc.rotation.z += dt * 2;
    uzat = Math.max(0, uzat - dt * 2.4); const uz = Math.sin(uzat * PI); py -= uz * 0.045; const kac = 1 - az; alet.position.set(px + bx + Y.x, py + by + Y.y - kac * 0.55 + hav, pz); alet.rotation.set(rx + kac * 0.6 + Y.y * 1.6, ry + Y.x * 2.2, rz);
    vak.visible = vz > 0.03; if (vak.visible) { const tt = d.vakum ? (Math.random() - 0.5) * 0.006 : 0; vak.position.set(0.25 + bx + Y.x + tt, -0.22 + by + Y.y - (1 - vz) * 0.5 + tt, -0.48); vak.rotation.set(0.06 + (1 - vz) * 0.8, 0.12, 0); }
    top.visible = tz > 0.03; if (top.visible) { const s2 = sim.ortak.kdS || 0, tt = (Math.random() - 0.5) * 0.02 * s2; top.position.set(0.2 + bx + Y.x + tt, -0.23 + by + Y.y - (1 - tz) * 0.5 + tt, -0.5 + s2 * 0.05); top.rotation.set(0.04 + (1 - tz) * 0.7, 0.1, s2 * 0.1); }
    kasa.visible = kz > 0.03; if (kasa.visible) { kasa.position.set(bx * 1.5, -0.62 + by * 1.6 - (1 - kz) * 0.6, -0.66); kasa.rotation.set(-0.12, Y.x * 1.4, bx * 1.2); }
    bos.visible = bz > 0.03; if (bos.visible) bos.position.set(bx + Y.x, -0.3 + by + Y.y - (1 - bz) * 0.4 + Math.sin(z * 8) * 0.004, -0.52);
    cakT = Math.max(0, cakT - dt * 1.9); cak.visible = cakT > 0; if (cakT > 0) { const u = Math.sin((1 - cakT) * PI); cak.position.set(-0.24 + u * 0.16, -0.42 + u * 0.4, -0.42 - u * 0.12); }
    for (const h of eller) { h.k.visible = h.ust.visible; if (!h.k.visible) continue; h.ust.updateMatrix(); h.g.updateMatrix(); v.set(0.045, -0.008, 0.02).applyMatrix4(h.g.matrix).applyMatrix4(h.ust.matrix); h.k.position.copy(v); m4.lookAt(h.d, v, UP); h.k.quaternion.setFromRotationMatrix(m4); }
  };
  const m4 = new T.Matrix4(), UP = new T.Vector3(0, 1, 0.01);
  E.namlu = (h = new T.Vector3()) => h.set(0.2, -0.17, -0.85).applyQuaternion(motor.kamera.quaternion).add(motor.kamera.position); E.sepet = (h = new T.Vector3()) => h.set(-0.28, -0.55, -0.25).applyQuaternion(motor.kamera.quaternion).add(motor.kamera.position);
  return E;
}
