// Kamera düzenekleri: üçüncü şahıs, birinci şahıs, araç takibi, üstten. Yön kuralı cekirdek/geo.js bakis(yaw,pitch) ile aynı.
import * as THREE from 'three';
import { v3, kis, yaklas, aciFark } from './genel.js';

const bakis = (yaw, p, h) => h.set(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p));
// Işın - kutu (pay kadar şişirilmiş). Dönen: uzaklık ya da Infinity
export function isinKutu(o, d, k, pay = 0) {
  let a = 0, b = Infinity;
  for (let i = 0; i < 3; i++) {
    const oi = i === 0 ? o.x : i === 1 ? o.y : o.z, di = i === 0 ? d.x : i === 1 ? d.y : d.z, lo = k[i] - pay, hi = k[i + 3] + pay;
    if (Math.abs(di) < 1e-9) { if (oi < lo || oi > hi) return Infinity; continue; }
    let t1 = (lo - oi) / di, t2 = (hi - oi) / di; if (t1 > t2) { const q = t1; t1 = t2; t2 = q; } if (t1 > a) a = t1; if (t2 < b) b = t2; if (a > b) return Infinity;
  }
  return a > 0 ? a : Infinity; // içeriden başlayan ışın o kutuyu yok sayar
}
const enYakin = (o, d, katilar, uz, pay) => { let e = uz; if (katilar) for (const k of katilar) { const q = Array.isArray(k) ? k : k.k || k.kutu; if (!q) continue; const t = isinKutu(o, d, q, pay); if (t < e) e = t; } return e; };

export function kameraKur(motor) {
  const K = motor.kamera, O = new THREE.Vector3(), B = new THREE.Vector3(), S = new THREE.Vector3(), H = new THREE.Vector3(), T = new THREE.Vector3();
  let travma = 0, itme = 0, itmeV = 0, sapma = 0, zaman = 0;
  const temiz = { p: new THREE.Vector3(), q: new THREE.Quaternion(), var: false }; const EK = new THREE.Quaternion(), EU = new THREE.Euler();
  const gur = (s, t) => Math.sin(t * 1.0 + s) * 0.5 + Math.sin(t * 2.3 + s * 1.7) * 0.3 + Math.sin(t * 4.1 + s * 2.9) * 0.2;
  const nisan = (rig, uz = 80) => { bakis(rig.yaw, rig.pitch, B); const e = enYakin(rig._bas, B, rig._katilar, uz, 0); return [rig._bas.x + B.x * e, rig._bas.y + B.y * e, rig._bas.z + B.z * e]; };
  const taban = (o) => ({ yaw: 0, pitch: 0, enAz: -1.35, enCok: 1.35, _bas: new THREE.Vector3(), _katilar: null, _uz: null, _y: null,
    cevir(dx, dy) { this.yaw -= dx; this.pitch = kis(this.pitch - dy, this.enAz, this.enCok); }, nisanNoktasi(uz) { return nisan(this, uz); }, ileri() { bakis(this.yaw, this.pitch, B); return [B.x, B.y, B.z]; }, isinla() { this._uz = null; this._y = null; }, ...o });
  const uygula = () => { K.updateMatrixWorld(); };

  function ucuncuSahis({ mesafe = 4.2, yukseklik = 1.5, omuz = 0.55, fov = 62 } = {}) {
    motor.fov = fov; return taban({ mesafe, yukseklik, omuz, nisanli: false, enAz: -1.2, enCok: 1.1, _n: 0,
      guncelle(dt, hedef, katilar) {
        v3(hedef, H); this._katilar = katilar; if (this._y === null || Math.abs(this._y - H.y) > 3) this._y = H.y; this._y = yaklas(this._y, H.y, 14, dt); // basamakta zıplamayı yumuşat
        this._n = yaklas(this._n, this.nisanli ? 1 : 0, 12, dt); const uzK = this.mesafe * (1 - 0.48 * this._n), om = this.omuz * (1 + 0.25 * this._n);
        bakis(this.yaw, this.pitch, B); S.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); O.set(H.x, this._y + this.yukseklik, H.z);
        const yan = Math.sign(om) * Math.max(0, enYakin(O, T.copy(S).multiplyScalar(Math.sign(om) || 1), katilar, Math.abs(om) + 0.22, 0) - 0.22); O.addScaledVector(S, yan);
        T.copy(B).negate(); const ist = Math.max(0.35, enYakin(O, T, katilar, uzK + 0.05, 0.18) - 0.05); this._uz = this._uz === null || ist < this._uz ? ist : yaklas(this._uz, ist, 5, dt); // engelde hemen yaklaş, açılınca yavaş uzaklaş
        K.position.copy(O).addScaledVector(T, this._uz); K.rotation.set(this.pitch, this.yaw, 0, 'YXZ'); this._bas.copy(O).addScaledVector(B, 0.2); motor.odak.copy(H); motor._fovEk = -12 * this._n; uygula();
      } });
  }
  function birinciSahis({ yukseklik = 1.52, fov = 75, sallan = 1 } = {}) {
    motor.fov = fov; return taban({ yukseklik, egim: 0, adimFaz: 0, _e: 0, _s: 0, _eski: new THREE.Vector3(), nisanli: false, _n: 0,
      guncelle(dt, hedef, katilar) {
        v3(hedef, H); this._katilar = katilar; if (this._y === null || Math.abs(this._y - H.y) > 3) { this._y = H.y; this._eski.copy(H); } this._y = yaklas(this._y, H.y, 18, dt);
        const hz = Math.min(8, Math.hypot(H.x - this._eski.x, H.z - this._eski.z) / Math.max(dt, 1e-3)), yer = Math.abs(H.y - this._eski.y) < 0.03; this._eski.copy(H);
        this._s = yaklas(this._s, yer ? hz / 6 : 0, 9, dt); this.adimFaz += dt * (5 + hz * 1.1) * (hz > 0.3 ? 1 : 0); this._e = yaklas(this._e, this.egim, 8, dt); this._n = yaklas(this._n, this.nisanli ? 1 : 0, 14, dt);
        const g = 0.034 * sallan * this._s * (1 - 0.7 * this._n) * (motor._sarsAyar() * 0.7 + 0.3); S.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
        K.position.set(H.x, this._y + this.yukseklik + Math.abs(Math.sin(this.adimFaz)) * g * 1.6, H.z).addScaledVector(S, Math.cos(this.adimFaz) * g); K.rotation.set(this.pitch, this.yaw, this._e + Math.cos(this.adimFaz) * g * 0.12, 'YXZ'); this._bas.copy(K.position); motor.odak.copy(H); motor._fovEk = -18 * this._n; uygula();
      } });
  }
  function takipArac({ mesafe = 6.2, yukseklik = 2.1, fov = 64 } = {}) { // hedef: { p, yaw, hiz (m/sn) } ya da Object3D
    motor.fov = fov; return taban({ mesafe, yukseklik, geri: false, ekYaw: 0, enAz: -0.6, enCok: 0.6, _h: 0, _yy: null, _eski: new THREE.Vector3(),
      guncelle(dt, hedef, katilar) {
        v3(hedef, H); this._katilar = katilar; const hy = hedef.yaw ?? hedef.rotation?.y ?? 0; if (this._yy === null || H.distanceTo(this._eski) > 25) { this._yy = hy; this._y = H.y; } const hz0 = hedef.hiz ?? H.distanceTo(this._eski) / Math.max(dt, 1e-3); this._eski.copy(H);
        this._h = yaklas(this._h, Math.min(1.3, Math.abs(hz0) / 55), 3, dt); this._yy += aciFark(this._yy, hy) * (1 - Math.exp(-(4.2 + this._h * 3) * dt)); this._y = yaklas(this._y, H.y, 10, dt);
        this.yaw = this._yy + this.ekYaw + (this.geri ? Math.PI : 0); const uz = this.mesafe * (1 + this._h * 0.16); O.set(H.x, this._y + this.yukseklik * 0.62, H.z); bakis(this.yaw, -0.1 + this.pitch, B); T.copy(B).negate(); T.y = (this.yukseklik * 0.55) / uz - this.pitch * 0.6; T.normalize();
        const e = Math.max(1.6, enYakin(O, T, katilar, uz, 0.25)); K.position.copy(O).addScaledVector(T, e); O.addScaledVector(B, 5); O.y = this._y + 1.05; K.up.set(0, 1, 0); K.lookAt(O); this._bas.copy(K.position); K.getWorldDirection(B); motor.odak.copy(H).addScaledVector(bakis(this.yaw, 0, S), 14); motor._fovEk = this._h * 15; uygula();
      }, nisanNoktasi(uz = 60) { K.getWorldDirection(B); return [K.position.x + B.x * uz, K.position.y + B.y * uz, K.position.z + B.z * uz]; } });
  }
  function ustten({ mesafe = 13, aci = 0.95, yaw = 0, fov = 42, onde = 1.4 } = {}) { // aci: yere bakış açısı (rad)
    motor.fov = fov; const D = new THREE.Vector3(); let ilk = true; return taban({ yaw, mesafe, aci, onde, yakin: 1,
      guncelle(dt, hedef, katilar, ikinci) {
        v3(hedef, H); this._katilar = katilar; let uz = this.mesafe * this.yakin; if (ikinci) { v3(ikinci, S); const m = Math.min(H.distanceTo(S), 14); if (m < 14) { H.lerp(S, 0.3); uz *= 1 + m * 0.022; } }
        if (ilk || D.distanceTo(H) > 14) { D.copy(H); ilk = false; } D.lerp(H, 1 - Math.exp(-7 * dt)); this.pitch = -this.aci; this._uz = this._uz === null ? uz : yaklas(this._uz, uz, 3, dt); bakis(this.yaw, -this.aci, B); O.copy(D); O.y += 0.8; S.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); O.addScaledVector(S, this.onde);
        K.position.copy(O).addScaledVector(B, -this._uz); K.rotation.set(-this.aci, this.yaw, 0, 'YXZ'); motor.odak.copy(D); this._hy = v3(hedef, S).y; motor._fovEk = 0; uygula();
      }, isinla() { ilk = true; },
      nisanNoktasi(ekran) { // ekran: [x, y] CSS pikseli (imleç). Dönen: oyuncu yüksekliğindeki düzlemde nokta
        const w = motor.canvas.clientWidth, h = motor.canvas.clientHeight, e = ekran || [w / 2, h / 2]; T.set((e[0] / w) * 2 - 1, 1 - (e[1] / h) * 2, 0.5).unproject(K).sub(K.position).normalize(); const y = (this._hy ?? 0) + 0.6, t = T.y < -0.02 ? (y - K.position.y) / T.y : 60; return [K.position.x + T.x * t, y, K.position.z + T.z * t]; } });
  }
  return {
    ucuncuSahis, birinciSahis, takipArac, ustten, get sapma() { return sapma; },
    sars(x) { travma = Math.min(1, Math.max(travma, 0) + x); if (x > 0.45) sapma = Math.min(1, sapma + x * 0.7); }, fovVur(d) { itmeV += d * 26; },
    once(dt) { // titreşimi yalnız çizim anında ekle, sonra geri al (oyun kamerayı temiz görür)
      zaman += dt; travma = Math.max(0, travma - dt * 1.7); sapma = Math.max(0, sapma - dt * 4); for (let k = Math.min(dt, 0.5); k > 1e-6; k -= 1 / 120) { const a = Math.min(k, 1 / 120); itmeV += (-itme * 260 - itmeV * 24) * a; itme += itmeV * a; } /* küçük adım: düşük karede yay ıraksamasın */ if (!isFinite(itme)) itme = itmeV = 0;
      const fov = kis(motor.fov + (motor._fovEk || 0) + itme * (0.4 + 0.6 * motor._sarsAyar()), 15, 120); if (Math.abs(K.fov - fov) > 0.01) { K.fov = Math.abs(K.fov - fov) > 40 ? fov : yaklas(K.fov, fov, 22, dt); K.updateProjectionMatrix(); }
      const g = travma * travma * motor._sarsAyar(); temiz.var = g > 0.0005; if (!temiz.var) return; temiz.p.copy(K.position); temiz.q.copy(K.quaternion); const t = zaman * 34;
      EU.set(gur(1, t) * 0.045 * g, gur(9, t) * 0.045 * g, gur(17, t) * 0.07 * g); K.quaternion.multiply(EK.setFromEuler(EU)); T.set(gur(25, t), gur(33, t), 0).multiplyScalar(0.16 * g).applyQuaternion(K.quaternion); K.position.add(T); K.updateMatrixWorld();
    },
    sonra() { if (temiz.var) { K.position.copy(temiz.p); K.quaternion.copy(temiz.q); K.updateMatrixWorld(); temiz.var = false; } },
    temizle() { travma = itme = itmeV = sapma = 0; motor._fovEk = 0; },
  };
}
