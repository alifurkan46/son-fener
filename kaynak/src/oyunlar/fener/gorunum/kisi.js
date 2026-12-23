// Ela ve Kerem: giydirilmiş figür, karışan klipler, kemiklere ek poz, atkı benzetimi. Kerem'in gölgesi, izi, yansıması yoktur (hiç açıklanmaz).
import * as THREE from 'three';
import { Yapi, G } from './yapi.js';
import { Serit, Huzme } from './efekt.js';
import { giysiYama } from './malzeme.js';

const PI = Math.PI, V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _d = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), YUK = new THREE.Vector3(0, 1, 0);
const fark = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };

export class Kisi {
  constructor(motor, rol, kz, mal) {
    this.m = motor; this.rol = rol; const ela = (this.ela = rol === 'ela'); const o = ela ? { olcek: 0.745, gizle: ['Cape'], kenar: 0x6a88a8 } : { olcek: 0.83, gizle: ['Hat', 'Cape'], kenar: 0x6f9ade, golge: false, yansimasiz: true };
    const k = (this.k = motor.karakter(ela ? 'Rogue_Hooded' : 'Mage', o)); this.kok = k.kok; giysiYama(k.malzeme, ela ? 0 : 1, ela ? 0xf5ad12 : 0x22457e); if (ela) { k.malzeme.emissive?.set(0x5a3606); k.malzeme.emissiveIntensity = 0.32; } // ay ışığında yağmurluk zeytin yeşiline kaçmasın
    if (!ela) this._topuzsuz(k.mesh[0]); this.ek = []; const parca = (kemik, f) => { const Y = new Yapi(mal, 1e9); f(Y); const g = Y.bitir(); for (const m of g.children) { if (!ela) { m.material = this._saydam(m.material); m.renderOrder = 9500; m.castShadow = false; } } k.kemik(kemik).add(g); this.ek.push(g); return g; }; this.kopya = new Map();
    if (ela) {
      const S = 0xf5b21a, K = 'y:mus'; parca('hips', (Y) => { Y.yuzey(K, 26, 5, (u, v) => { const a = u * 2 * PI, r = 0.4 + v * 0.2 + 0.02 * Math.sin(a * 8) * v; return [Math.sin(a) * r, 0.2 - v * 0.44, Math.cos(a) * r * 0.9]; }, { renk: S }); Y.g(K, G.halka(0.05, 26, 5), 0, -0.235, 0, 0.585, 0.4, 0.527, { renk: 0xd8950c }); Y.g('y:mat', G.halka(0.05, 24, 5), 0, 0.13, 0, 0.415, 0.6, 0.365, { renk: 0x5a3a20 }); Y.k('y:pirinc', 0.13, 0.11, 0.04, 0, 0.13, 0.375); });
      parca('chest', (Y) => { for (let i = 0; i < 3; i++) Y.g('y:mat', G.silindir(8), 0.0, 0.16 - i * 0.15, 0.352 - i * 0.004, 0.034, 0.03, 0.034, { r: [PI / 2, 0, 0], renk: 0x4a2c18 }); Y.g('y:mat', G.halka(0.34, 20, 7), 0, 0.33, 0.03, 0.24, 0.24, 0.225, { renk: 0x2a8f8a }); Y.k('y:mat', 0.13, 0.3, 0.05, -0.1, 0.12, 0.35, { renk: 0x2a8f8a, r: [0, 0, 0.12], pah: 0.02 }); Y.k('y:mat', 0.07, 0.86, 0.03, 0.05, 0.02, -0.36, { r: [0, 0, -0.62], renk: 0x5a3a20 }); });
      parca('hips', (Y) => { Y.k('y:mat', 0.34, 0.28, 0.14, 0.44, -0.04, -0.04, { r: [0, PI / 2, 0], renk: 0x6a4226, pah: 0.04 }); Y.k('y:mat', 0.35, 0.13, 0.17, 0.445, 0.06, -0.04, { r: [0, PI / 2, 0], renk: 0x7f5330, pah: 0.04 }); Y.g('y:pirinc', G.kure(8), 0.54, 0.0, -0.04, 0.03, 0.03, 0.03); });
      for (const y of ['r', 'l']) parca('foot.' + y, (Y) => { Y.g('y:mus', G.silindir(12, 0.95, 1.1), 0, 0.12, -0.02, 0.13, 0.26, 0.14, { renk: 0x1f6f78 }); });
    } else {
      const R = 0xc42a24, N = 0x23406e; parca('chest', (Y) => { Y.g('y:mat', G.halka(0.36, 24, 8), 0, 0.34, 0.0, 0.29, 0.3, 0.27, { renk: R }); Y.g('y:mat', G.halka(0.3, 24, 8), 0, 0.27, 0.02, 0.31, 0.28, 0.285, { renk: 0xa8221e, r: [0.12, 0, 0.1] }); Y.g('y:mat', G.kure(10), 0.13, 0.24, 0.29, 0.1, 0.09, 0.075, { renk: R }); Y.k('y:mat', 0.16, 0.4, 0.05, 0.14, 0.02, 0.35, { renk: R, r: [-0.05, 0, 0.08], pah: 0.02 }); for (let i = 0; i < 5; i++) Y.k('y:mat', 0.02, 0.06, 0.03, 0.08 + i * 0.03, -0.2, 0.36, { renk: 0xe6dcc4 }); });
      parca('hips', (Y) => { Y.yuzey('y:mat', 24, 4, (u, v) => { const a = u * 2 * PI, r = 0.395 + v * 0.09; return [Math.sin(a) * r, 0.2 - v * 0.38, Math.cos(a) * r * 0.88]; }, { renk: N }); });
      parca('head', (Y) => { const M = 0x274a86; Y.g('y:mat', G.yari(24), 0, 0.60, -0.035, 0.505, 0.44, 0.52, { renk: M, r: [-0.13, 0, 0] }); Y.yuzey('y:mat', 30, 5, (u, v) => { const a = u * 2 * PI, r = 0.5 + 0.045 * Math.sin(v * PI) ** 0.6, z = Math.cos(a) * r * 1.03; return [Math.sin(a) * r, 0.50 + v * 0.2 + z * 0.13, z - 0.035]; }, { renk: 0x305aa0 }); Y.g('y:mat', G.kure(10), 0, 1.05, -0.09, 0.05, 0.03, 0.05, { renk: 0x305aa0 }); });
      const s = { renk: R, yansimasiz: true, golge: false }; this.serit = [new Serit(motor, { ...s, uz: 0.8, en: 0.17 }), new Serit(motor, { ...s, uz: 0.6, en: 0.15 })];
    }
    if (kz?.sapka && this._sapka) this._sapka(kz); this.p = V(); this.yaw = 0; this.eklentiler = new Map(); this.taban = ''; this.nis = 0; this.bas = [0, 0]; this.konus = 0; this.hav = false; this.dus = 0; this.egri = 0; this.onceY = 0; this.nefes = 2; this.pos = null; this.gorunur = true;
  }
  // Mage kalıbının ensedeki topuzunu başın içine göm (Kerem bere takar)
  _topuzsuz(o) { const g = o.geometry.clone(); g.userData = {}; const P = g.attributes.position, b = this.k.kemik('head'), i0 = o.skeleton.bones.indexOf(b), J = g.attributes.skinIndex; for (let i = 0; i < P.count; i++) if (J.getX(i) === i0 && P.getZ(i) < -0.4) P.setXYZ(i, P.getX(i) * 0.3, 1.4, -0.15); P.needsUpdate = true; o.geometry = g; this.topuz = g; }
  _saydam(m) { let k = this.kopya.get(m); if (!k) { k = this.m._matKopya(m); k.transparent = true; this.kopya.set(m, k); } return k; }
  // Klip üstüne kemik dönüşü ekler; klip o karede yazmadıysa eskisini geri alır
  _geri() { for (const [b, s] of this.eklentiler) if (b.quaternion.equals(s.son)) b.quaternion.copy(s.baz); }
  ekle(ad, x, y, z) { const b = this.k.kemik(ad); if (!b) return; let s = this.eklentiler.get(b); if (!s) this.eklentiler.set(b, (s = { baz: new THREE.Quaternion(), son: new THREE.Quaternion() })); if (s.kare !== this.kareNo) { s.kare = this.kareNo; s.baz.copy(b.quaternion); } b.quaternion.multiply(_q.setFromEuler(_e.set(x, y, z, 'YXZ'))); s.son.copy(b.quaternion); }
  // Kolu dünyadaki bir noktaya uzat (yan: 'l' | 'r')
  kol(yan, hedef, w = 1) { const u = this.k.kemik('upperarm.' + yan), a = this.k.kemik('lowerarm.' + yan); if (!u || w < 0.01) return; for (const b of [u, a]) { let s = this.eklentiler.get(b); if (!s) this.eklentiler.set(b, (s = { baz: new THREE.Quaternion(), son: new THREE.Quaternion() })); if (s.kare !== this.kareNo) { s.kare = this.kareNo; s.baz.copy(b.quaternion); } } u.updateWorldMatrix(true, false); _a.setFromMatrixPosition(u.matrixWorld); _b.set(hedef[0], hedef[1], hedef[2]).sub(_a).normalize(); u.parent.getWorldQuaternion(_q2).invert(); _b.applyQuaternion(_q2); _q.setFromUnitVectors(_c.set(0, 1, 0), _b); u.quaternion.slerp(_q, w); a.quaternion.slerp(_q.identity(), w * 0.8); this.eklentiler.get(u).son.copy(u.quaternion); this.eklentiler.get(a).son.copy(a.quaternion); }
  _klip(ad, hiz, gecis = 0.18) { if (this.taban !== ad) { this.taban = ad; this.k.oynat(ad, { hiz, gecis }); } else { for (const x of ['alt', 'ust']) { const e = this.k.mixer.existingAction?.(ad + ':' + x); void e; } if (Math.abs((this._hz || 0) - hiz) > 0.08) this.k.oynat(ad, { hiz }); } this._hz = hiz; }
  birKez(ad, o) { this.k.birKez(ad, o); }
  el(yan = 'r', h = _d) { const b = this.k.kemik('handslot.' + yan); return b.getWorldPosition(h); }
  basP(h = _d) { return this.k.kemik('head').getWorldPosition(h); }
  // d: { p, yaw, anim, h:[x,y,z], hiz, nisan:bool, ay, ap, bak:[x,y,z]|null, konusuyor, oturY, ruz }
  guncelle(dt, d) {
    const k = this.k; this.kareNo = (this.kareNo || 0) + 1; this._geri(); this.p.set(d.p[0], d.p[1], d.p[2]); let an = d.anim, yaw = d.yaw; const yerel = [Math.sin(yaw), Math.cos(yaw)], f = -(d.h[0] * yerel[0] + d.h[2] * yerel[1]), s = d.h[0] * yerel[1] - d.h[2] * yerel[0];
    // indi mi, düştü mü, kalktı mı
    if (an !== 'dusuk' && this.yatti) { this.yatti = false; k.dur(); this.taban = ''; this.birKez('Lie_StandUp', { hiz: 1.5, kal: false }); this.kalkT = 0.8; } if (an === 'dusuk' && !this.yatti) { this.yatti = true; this.birKez('Death_A', { hiz: 1.3, kal: true }); } this.kalkT = Math.max(0, (this.kalkT || 0) - dt);
    const havada = an === 'zipla' || an === 'dus'; if (havada && !this.hav && an === 'zipla') { this.birKez('Jump_Start', { hiz: 1.9 }); this.taban = ''; } if (!havada && this.hav) { this.dus = Math.min(1, Math.max(0.3, this.dusHiz / 9)); if (d.hiz < 1) this.birKez('Jump_Land', { hiz: 1.7 }); } this.hav = havada; if (havada) this.dusHiz = Math.max(0, -d.h[1]);
    if (!this.yatti && !this.kalkT) switch (an) {
      case 'yuru': this._klip('Walking_A', Math.max(0.7, d.hiz / 1.9)); break;
      case 'kos': if (d.nisan && f < -0.45 * d.hiz) this._klip('Walking_Backwards', d.hiz / 2.4); else if (d.nisan && Math.abs(s) > Math.abs(f) * 1.2) this._klip(s > 0 ? 'Running_Strafe_Right' : 'Running_Strafe_Left', d.hiz / 4.4); else this._klip('Running_A', d.hiz / 4.6); break;
      case 'zipla': case 'dus': this._klip('Jump_Idle', 1, 0.12); break;
      case 'otur': this._klip('Sit_Chair_Idle', 1, 0.3); break; case 'kurek': this._klip('Sit_Floor_Idle', 1, 0.3); break;
      default: this._klip(d.klip || 'Idle', d.klipHiz || 1, 0.25);
    }
    // yan yatma, inişte çökme
    const donus = fark(this.yaw, yaw) / Math.max(dt, 1e-3); this.yaw = yaw; this.egri += (Math.max(-0.12, Math.min(0.12, -donus * 0.012 * Math.min(1, d.hiz / 4))) - this.egri) * Math.min(1, dt * 8); this.dus = Math.max(0, this.dus - dt * 4.5);
    this.kok.position.set(d.p[0], d.p[1] + (d.oturY || 0), d.p[2]); this.kok.rotation.set(d.egim?.[0] || 0, yaw, (d.egim?.[1] || 0) + this.egri, 'YXZ'); const cok = Math.sin(this.dus * PI) * 0.12 * (this.dus > 0 ? 1 : 0), t = this.m.zaman; k.ic.scale.set(k.ic.scale.z * (1 + cok * 0.4), k.ic.scale.z * (1 - cok), k.ic.scale.z);
    k.guncelle(dt); this.nis += ((d.nisan ? 1 : 0) - this.nis) * Math.min(1, dt * 11);
    if (!this.yatti && !this.kalkT) {
      if (this.nis > 0.01) { const w = this.nis; this.ekle('chest', -d.ap * 0.35 * w, 0, 0); }
      // baş: baktığı yöne / konuştuğu kişiye döner
      let hy = 0, hp = 0; if (d.bak) { this.basP(_a); _b.set(d.bak[0], d.bak[1], d.bak[2]).sub(_a); hy = fark(yaw, Math.atan2(-_b.x, -_b.z)); if (Math.abs(hy) > 1.9) hy = 0; hy = Math.max(-1.05, Math.min(1.05, hy)); hp = Math.max(-0.5, Math.min(0.5, Math.atan2(_b.y, Math.hypot(_b.x, _b.z)))); } else if (d.nisan || d.ben) { hy = Math.max(-0.9, Math.min(0.9, fark(yaw, d.ay))); hp = d.ap * 0.6; }
      const u = Math.min(1, dt * 6); this.bas[0] += (hy - this.bas[0]) * u; this.bas[1] += (hp - this.bas[1]) * u; this.konus += ((d.konusuyor ? 1 : 0) - this.konus) * Math.min(1, dt * 8); const kn = this.konus; this.ekle('head', -this.bas[1] + kn * (Math.sin(t * 9.1) * 0.05 + Math.sin(t * 5.3) * 0.04), this.bas[0] + kn * Math.sin(t * 2.7) * 0.05, kn * Math.sin(t * 3.4) * 0.05); if (kn > 0.05) this.ekle('chest', Math.sin(t * 2.2) * 0.02 * kn, Math.sin(t * 1.7) * 0.05 * kn, 0);
      if (d.poz) d.poz(this, dt);
    }
    if (this.serit) { const b = this.k.kemik('chest'); b.updateWorldMatrix(true, false); const ge = _c.set(Math.sin(yaw), 0, Math.cos(yaw)); [[0.05, 0.30, -0.25], [-0.09, 0.26, -0.25]].forEach((q, i) => { _a.set(...q).applyMatrix4(b.matrixWorld); this.serit[i].guncelle(dt, _a, ge, d.ruz, t); }); }
    this.gor(d.gizle !== true);
  }
  gor(x) { if (this.gorunur === x) return; this.gorunur = x; this.kok.visible = x; for (const s of this.serit || []) { s.o.visible = x; s.ilk = true; } }
  solgun(x) { this.k.solgun(x); for (const m of this.kopya.values()) m.opacity = 1 - x; const esik = this.ela ? 0.3 : 0.99; for (const g of this.ek) g.visible = x < esik; for (const s of this.serit || []) s.o.material.opacity = 1 - x; for (const s of this.serit || []) s.o.visible = x < 0.99; }
  vurul() { this.k.vurul(0xffd0c0); if (!this.yatti) this.birKez('Hit_A', { ust: true, hiz: 1.4 }); }
  kapat() { for (const s of this.serit || []) s.kapat(); for (const m of this.kopya.values()) m.dispose(); for (const g of this.ek) g.traverse((o) => o.geometry?.dispose()); this.k.kapat(); this.topuz?.dispose(); }
}

// Gaz lambası: pirinç gövde, buğulu cam, öne bakan mercek. Elde sallanır; yakılınca hüzme + gölgeli ışık verir.
export class ElFeneri {
  constructor(motor, mal, renk = '#ffc866') {
    this.m = motor; const Y = new Yapi(mal, 1e9), P = 'y:pirinc'; Y.g(P, G.silindir(14, 0.86, 1), 0, -0.2, 0, 0.115, 0.09, 0.115); Y.g(P, G.silindir(14), 0, -0.15, 0, 0.1, 0.03, 0.1); Y.g(P, G.koni(14), 0, 0.17, 0, 0.115, 0.1, 0.115); Y.g(P, G.silindir(12, 0.7, 1), 0, 0.23, 0, 0.05, 0.06, 0.05); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; Y.s(P, 0.009, 0.27, Math.cos(a) * 0.098, 0, Math.sin(a) * 0.098, { n: 5 }); } Y.g(P, G.dilim(0.06, PI, 14, 5), 0, 0.24, 0, 0.1, 0.12, 0.1); Y.g(P, G.boru(14, 0.75, 1), 0, 0, -0.13, 0.085, 0.09, 0.085, { r: [PI / 2, 0, 0] }); Y.g(P, G.halka(0.12, 16, 5), 0, 0, -0.17, 0.082, 0.082, 0.082, { r: [PI / 2, 0, 0] });
    this.kok = Y.bitir(); this.R = new THREE.Color(renk).lerp(new THREE.Color(0xffc574), 0.45); this.cam = new THREE.MeshBasicMaterial({ color: 0xffffff }); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.082, 0.24, 12), this.cam); this.kok.add(c); this.mercek = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16).rotateY(PI), this.cam); this.mercek.position.z = -0.165; this.kok.add(this.mercek); this.kok.scale.setScalar(0.92); motor.sahne.add(this.kok);
    this.genel = motor.isik({ p: [0, 0, 0], renk: this.R, guc: 0.8, menzil: 7.5, titrek: 0.08, oncelik: 6 }); this.isin = motor.isik({ p: [0, 0, 0], yon: [0, 0, -1], renk: this.R, guc: 0, menzil: 21, aci: 0.41, yumusak: 0.75, golge: true, oncelik: 9 }); this.hz = new Huzme(motor, { renk: this.R });
    this.g = 0; this.sal = new THREE.Vector2(); this.salV = new THREE.Vector2(); this.eski = V(); this.yon = V().set(0, 0, -1); this.p = V(); this.u = { p: { value: this.p }, y: { value: this.yon }, g: { value: 0 } }; this.pat = 0;
  }
  // el: dünya konumu; yaw/pitch: nişan; acik, yakit 0..100
  guncelle(dt, el, yaw, ay, ap, acik, yakit, gor = true) {
    const t = this.m.zaman; this.pat = Math.max(0, this.pat - dt * 2.2); this.g += ((acik ? 1 : 0) - this.g) * Math.min(1, dt * (acik ? 16 : 10)); const az = yakit < 22 && acik ? 0.72 + 0.28 * Math.sin(t * 31) * Math.sin(t * 13) : 1, nf = this.g * az;
    const hx = (el.x - this.eski.x) / Math.max(dt, 1e-3), hz = (el.z - this.eski.z) / Math.max(dt, 1e-3); this.eski.copy(el); if (Math.abs(hx) < 20) { this.salV.x += (-this.sal.x * 70 - this.salV.x * 5 - hx * 1.6) * dt; this.salV.y += (-this.sal.y * 70 - this.salV.y * 5 - hz * 1.6) * dt; this.sal.addScaledVector(this.salV, dt); this.sal.clampLength(0, 0.5); }
    const yk = Math.max(0, this.g); this.kok.position.set(el.x + this.sal.x * 0.2 * (1 - yk), el.y - 0.2 * (1 - yk) - 0.02, el.z + this.sal.y * 0.2 * (1 - yk)); _q.setFromEuler(_e.set(ap, ay, 0, 'YXZ')); _q2.setFromEuler(_e.set(this.sal.y * 0.9, yaw, -this.sal.x * 0.9, 'YXZ')); this.kok.quaternion.copy(_q2).slerp(_q, yk); this.kok.visible = gor;
    this.cam.color.copy(this.R).multiplyScalar(1.7 + 7 * nf + this.pat * 5); this.yon.set(0, 0, -1).applyQuaternion(_q); this.p.copy(this.kok.position).addScaledVector(this.yon, 0.17); const pp = this.p; this.genel.p = [pp.x, pp.y + 0.12, pp.z]; this.genel.guc = gor ? 0.6 + 0.4 * nf + this.pat * 1.5 : 0; this.isin.p = [pp.x + this.yon.x * 0.25, pp.y + this.yon.y * 0.25 + 0.05, pp.z + this.yon.z * 0.25]; this.isin.yon = [this.yon.x, this.yon.y, this.yon.z]; this.isin.guc = nf * 4.6 * (gor ? 1 : 0);
    this.hz.guncelle(pp, _q, this.yon, nf * (gor ? 0.34 : 0)); this.u.g.value = nf;
  }
  parla() { this.pat = 1; }
  kapat() { this.genel.kapat(); this.isin.kapat(); this.hz.kapat(); this.kok.traverse((o) => o.geometry?.dispose()); this.cam.dispose(); this.kok.removeFromParent(); }
}
export { YUK, fark };
