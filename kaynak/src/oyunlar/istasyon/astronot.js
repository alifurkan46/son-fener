// KIZIL İSTASYON görünüm: zırhlı uzay giysili oyuncu gövdesi (KayKit iskeleti üstüne sert parçalar), eşin canlandırması, yatan giysiler ve uyuyanlar.
import { THREE, Kurucu, sertMalzeme } from './parca.js';
import { dunyaSilahi, SILAH_TANIM } from './silah.js';
import { SILAH_SIRA } from './veri.js';

const _v = new THREE.Vector3(), _d = new THREE.Vector3();
const AK = '#e3e5e2', SY = '#23272d', GR = '#7b848d';
// Parçalar iskeletin dinlenme duruşunda, model uzayında yazılır (ön = +z, sol = +x). Sonra kemiğin tersiyle bağlanır.
const PARCA = (v, aras) => ({
  hips(K) { K.k([0, 0.52, 0], [0.5, 0.2, 0.42], AK, { b: 0.06 }).k([0, 0.6, 0], [0.53, 0.07, 0.45], SY, { t: 'kaucuk', b: 0.02 }).k([0, 0.6, 0.22], [0.13, 0.08, 0.05], v, { b: 0.012 }); for (const s of [-1, 1]) K.k([s * 0.28, 0.55, 0.02], [0.1, 0.17, 0.2], aras ? '#5a4a36' : '#3d5260', { t: 'kumas', b: 0.03 }); },
  chest(K) {
    K.k([0, 0.89, 0.0], [0.56, 0.48, 0.42], AK, { b: 0.1 }).k([0, 0.72, 0.01], [0.48, 0.14, 0.4], SY, { t: 'kaucuk', b: 0.05 }).k([0, 0.96, 0.2], [0.4, 0.26, 0.1], v, { b: 0.04 }).k([0, 0.86, 0.235], [0.26, 0.15, 0.09], SY, { t: 'koyu', b: 0.02 }).k([-0.05, 0.875, 0.285], [0.11, 0.07, 0.01], '#7fe8ff', { is: 2.2, b: 0 }).k([0.07, 0.89, 0.285], [0.04, 0.025, 0.01], '#ff6a30', { is: 3, b: 0 }).k([0.07, 0.85, 0.285], [0.04, 0.025, 0.01], '#8dff9a', { is: 3, b: 0 });
    K.halka([0, 1.15, 0], 0.235, 0.05, GR, { t: 'metal', eks: 'y', seg: 26 }).halka([0, 1.185, 0], 0.235, 0.022, v, { eks: 'y', seg: 26 });
    K.k([0, 0.93, -0.33], [0.46, 0.56, 0.24], AK, { b: 0.06 }).k([0, 0.93, -0.46], [0.3, 0.4, 0.04], v, { b: 0.015 }).k([0, 1.06, -0.485], [0.2, 0.03, 0.01], '#ffffff', { is: 2, ch: 2, b: 0 }); for (const s of [-1, 1]) K.s([s * 0.19, 0.93, -0.42], 0.085, 0.5, GR, { t: 'metal', seg: 14 }).s([s * 0.19, 1.2, -0.42], 0.045, 0.08, SY, {}).s([s * 0.15, 0.6, -0.36], 0.06, 0.1, SY, { t: 'koyu', r2: 0.045 }).boru([[s * 0.2, 1.18, -0.4], [s * 0.34, 1.16, -0.2], [s * 0.28, 1.02, 0.12], [s * 0.16, 0.94, 0.24]], 0.026, '#2a2e34', { t: 'kaucuk', bol: 16 }).k([s * 0.31, 1.08, 0.02], [0.16, 0.1, 0.3], AK, { b: 0.035 });
    K.c([-0.2, 1.15, -0.44], [-0.24, 1.62, -0.5], 0.008, SY, { t: 'koyu' }).kure([-0.24, 1.62, -0.5], 0.022, '#ff4020', { is: 5, ch: 1, ayr: 8 });
  },
  head(K) {
    K.kure([0, 1.53, 0], [0.37, 0.38, 0.38], AK, { ayr: 26 }).don([0, 1.24, 0], [[0, -0.03], [0.24, -0.03], [0.27, 0.03], [0.24, 0.08], [0, 0.08]], GR, { t: 'metal', seg: 24 }).k([0, 1.9, -0.04], [0.09, 0.05, 0.46], v, { b: 0.02 });
    K.kure([0, 1.53, 0.09], [0.315, 0.27, 0.335], '#0d1a24', { ayr: 24, mr: [0.65, 0.06] }).halka([0, 1.53, 0.17], 0.3, 0.03, SY, { t: 'koyu', seg: 30 }).halka([0, 1.53, 0.185], 0.292, 0.012, v, { is: 1.5, seg: 30 }); K.kure([0.07, 1.62, 0.33], [0.11, 0.035, 0.05], '#9ad8ee', { r: [-0.4, 0.2, -0.2], mr: [0.3, 0.05], is: 0.25, ayr: 12 });
    for (const s of [-1, 1]) K.s([s * 0.37, 1.53, -0.02], 0.1, 0.08, SY, { eks: 'x', t: 'koyu', seg: 16 }).s([s * 0.415, 1.53, -0.02], 0.065, 0.03, v, { eks: 'x', seg: 16 }); K.k([0.33, 1.72, 0.12], [0.1, 0.09, 0.18], SY, { t: 'koyu', b: 0.02 }).s([0.33, 1.72, 0.215], 0.036, 0.02, '#fff6dc', { eks: 'z', is: 7, ch: 3, seg: 14 });
  },
  ...Object.fromEntries([1, -1].flatMap((s) => { const t = s > 0 ? '.l' : '.r'; return [
    ['upperarm' + t, (K) => K.kure([s * 0.29, 1.12, 0], [0.16, 0.15, 0.165], AK, { ayr: 16 }).k([s * 0.33, 1.2, 0], [0.18, 0.07, 0.24], v, { b: 0.03 }).s([s * 0.38, 1.11, 0], 0.105, 0.17, AK, { eks: 'x', t: 'kumas', seg: 14 }).halka([s * 0.45, 1.11, 0], 0.1, 0.028, SY, { eks: 'x', t: 'kaucuk', seg: 16 })],
    ['lowerarm' + t, (K) => K.kure([s * 0.46, 1.11, 0], 0.1, SY, { t: 'kaucuk', ayr: 12 }).s([s * 0.58, 1.11, 0], 0.1, 0.18, AK, { eks: 'x', seg: 14 }).k([s * 0.58, 1.2, 0], [0.16, 0.05, 0.12], s > 0 ? SY : v, { t: 'koyu', b: 0.015 }).halka([s * 0.68, 1.11, 0], 0.098, 0.022, v, { eks: 'x', seg: 18 }).k([s * 0.57, 1.23, 0], [0.11, 0.012, 0.08], s > 0 ? '#7fe8ff' : v, { is: s > 0 ? 2 : 0, b: 0 })],
    ['hand' + t, (K) => { K.k([s * 0.82, 1.1, 0], [0.13, 0.12, 0.14], SY, { t: 'kumas', b: 0.04 }).k([s * 0.8, 1.16, 0], [0.1, 0.03, 0.11], GR, { t: 'plastik', b: 0.012 }); for (let i = 0; i < 3; i++) K.c([s * 0.88, 1.1, -0.045 + i * 0.045], [s * 0.925, 1.05, -0.045 + i * 0.045], 0.026, SY, { t: 'kumas', seg: 6 }); K.c([s * 0.82, 1.08, 0.06], [s * 0.88, 1.06, 0.1], 0.026, SY, { t: 'kumas', seg: 6 }); }],
    ['upperleg' + t, (K) => K.kure([s * 0.17, 0.5, 0], 0.13, AK, { t: 'kumas', ayr: 14 }).s([s * 0.17, 0.4, 0], 0.13, 0.2, AK, { t: 'kumas', r2: 0.14, seg: 14 }).k([s * 0.19, 0.42, 0.11], [0.15, 0.17, 0.05], v, { b: 0.02 })],
    ['lowerleg' + t, (K) => K.kure([s * 0.17, 0.29, 0], 0.115, SY, { t: 'kaucuk', ayr: 12 }).k([s * 0.17, 0.3, 0.1], [0.14, 0.11, 0.06], GR, { t: 'plastik', b: 0.025 }).s([s * 0.17, 0.2, -0.01], 0.12, 0.13, AK, { seg: 14 })],
    ['foot' + t, (K) => K.k([s * 0.17, 0.085, 0.05], [0.22, 0.15, 0.36], AK, { b: 0.05 }).k([s * 0.17, 0.03, 0.05], [0.24, 0.05, 0.38], SY, { t: 'kaucuk', b: 0.015 }).k([s * 0.17, 0.14, 0.14], [0.17, 0.05, 0.14], v, { b: 0.015 })],
  ]; })),
});
const GIZLE = ['Cape', 'Head', 'Body', 'Hat', 'Helmet', 'ArmLeft', 'ArmRight'];

export class Astronot {
  // opt: { rol, p, yaw, silahli, golge }
  constructor(C, { rol = 'deniz', silahli = true, solgun = false, renk } = {}) {
    this.C = C; const m = C.motor, v = renk || (rol === 'aras' ? '#f07a24' : '#2f9fd4'); this.rol = rol; this.kanal = new Float32Array(8).fill(1); this.mat = sertMalzeme({ kanal: this.kanal });
    this.k = m.karakter('Rogue', { gizle: GIZLE, renk: '#3a4048', renkGuc: 1, boy: null, olcek: 0.93, kenar: 0x000000 }); const isk = this.k.mesh[0].skeleton, P = PARCA(v, rol === 'aras'); this.geo = [];
    for (const ad in P) { const t = ad.replace(/[.]/g, ''), i = isk.bones.findIndex((b) => b.name === t); if (i < 0) continue; const K = new Kurucu(); P[ad](K); const g = K.bitir(); this.geo.push(g); const o = new THREE.Mesh(g, this.mat); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; o.matrix.copy(isk.boneInverses[i]); isk.bones[i].add(o); }
    this.gogus = this.k.kemik('chest'); this.bas = this.k.kemik('head'); this.gq = this.gogus.quaternion.clone(); this.bq = this.bas.quaternion.clone(); this.silahlar = {}; this.elde = null; this.silahli = silahli; this.pitch = 0; this.t = 0; this.fF = 0;
    if (solgun) this.kanal.fill(0.02);
  }
  get p() { return this.k.kok.position; }
  silahSec(ad) { if (!this.silahli || this.elde === ad) return; if (this.elde) this.silahlar[this.elde].visible = false; let s = ad && this.silahlar[ad]; if (ad && !s) { s = this.silahlar[ad] = dunyaSilahi(ad, this.mat); s.rotation.y = -Math.PI / 2; s.scale.setScalar(1.32); s.position.set(0.02, 0.03, 0); this.k.kemik('handslot.r').add(s); } if (s) s.visible = true; this.elde = ad; }
  namlu(h) { const s = this.silahlar[this.elde]; if (!s) return h.copy(this.p); return s.localToWorld(h.set(...SILAH_TANIM[this.elde].namlu)); }
  guncelle(dt) { const g = this.gogus, b = this.bas; g.quaternion.copy(this.gq); b.quaternion.copy(this.bq); this.k.guncelle(dt); this.gq.copy(g.quaternion); this.bq.copy(b.quaternion); if (this.pitch) { g.rotateX(-this.pitch * 0.62); b.rotateX(-this.pitch * 0.32); } }
  kapat() { this.k.kapat(); for (const g of this.geo) g.dispose(); this.mat.dispose(); }
}

// ---- eş: ağdan gelen duruma göre canlandırma ----
export class EsOyuncu {
  constructor(C) { this.C = C; this.a = null; this.klip = ''; this.yerdeydi = false; this.havaT = 0; this.ss = { sonX: 0, sonZ: 0 }; this.vx = 0; this.vz = 0; this.adim = 0; this.isik = C.motor.isik({ p: [0, 0, 0], yon: [0, 0, -1], renk: 0xfff0d8, guc: 0.002, menzil: 24, aci: 0.42, yumusak: 0.7, oncelik: 2 }); this.huzme = C.motor.huzme({ p: [0, 0, 0], yon: [0, 0, -1], renk: 0xffe8c8, guc: 0, uzunluk: 7, aci: 0.3, bas: 0.04 }); this.yan = { t: 0 }; this.pilT = 0; }
  kur(rol) { if (this.a?.rol === rol) return; this.a?.kapat(); this.a = new Astronot(this.C, { rol }); this.klip = ''; this.a.silahSec('tufek'); this.a.pil = null; }
  oynat(ad, o = {}) { const a = ad + (o.hiz ? o.hiz.toFixed(1) : ''); if (this.klip === a) return; this.klip = a; this.a.k.oynat(ad, { gecis: 0.16, ...o }); }
  tek(ad, o) { this.a?.k.birKez(ad, { ust: true, ...o }); }
  ates(v) { // eş ateş etti
    if (!this.a) return; const { motor, ses, efekt } = this.C, n = this.a.namlu(_v); this.C.silahSesi(v.silah, [n.x, n.y, n.z], v.n); motor.parcacik('namlu', n, { yon: v.yon, guc: v.silah === 'sacma' || v.silah === 'keskin' ? 1.6 : 1, renk: v.silah === 'isin' ? 0x6ae4ff : undefined }); this.yan.t = 0.06; if (this.a.k.klip !== '2H_Ranged_Shooting' || !this.a.k.mesgul) this.tek(v.silah === 'tufek' || v.silah === 'isin' ? '2H_Ranged_Shooting' : '2H_Ranged_Shoot', { hiz: 1.4 });
    if (v.silah !== 'isin' && v.silah !== 'balyoz') { const tane = v.silah === 'sacma' ? 6 : 1; for (let i = 0; i < tane; i++) { const s = v.silah === 'sacma' ? 0.07 : 0.012, d = [v.yon[0] + (Math.random() - 0.5) * s, v.yon[1] + (Math.random() - 0.5) * s, v.yon[2] + (Math.random() - 0.5) * s], r = this.C.sim.atisTest(v.p, d, 60), uc = r ? r.p : [v.p[0] + d[0] * 60, v.p[1] + d[1] * 60, v.p[2] + d[2] * 60]; efekt.izMermi([n.x, n.y, n.z], uc, v.silah); if (r && !r.id) efekt.isabet(r.p, r.n, v.silah); else if (r) motor.parcacik('kivilcim', r.p, { guc: 0.6, adet: 0.6 }); } }
  }
  kare(dt, poz) {
    const { sim, motor } = this.C, k = 1 - sim.ben, o = sim.oy[k], ov = sim.ov(k), rol = sim.rol(k); if (!rol || !ov) { this.isik.guc = 0.002; this.huzme.guc = 0; if (this.a) this.a.k.kok.visible = false; return; } this.kur(rol); const a = this.a, kk = a.k; const [x, y, z, yaw] = poz; { const c = motor.kamera.position; kk.kok.visible = !this.gizli && !(Math.hypot(c.x - x, c.z - z) < 0.72 && Math.abs(c.y - y - 1.1) < 1.3); }
    const vx = dt > 0 ? (x - this.ss.sonX) / dt : 0, vz = dt > 0 ? (z - this.ss.sonZ) / dt : 0; if (Math.hypot(vx, vz) < 40) { const s = Math.min(1, dt * 12); this.vx += (vx - this.vx) * s; this.vz += (vz - this.vz) * s; } this.ss.sonX = x; this.ss.sonZ = z; const hz = Math.hypot(this.vx, this.vz), c = Math.cos(yaw), s = Math.sin(yaw), yan = this.vx * c - this.vz * s, on = -(this.vx * s + this.vz * c);
    kk.kok.position.set(x, y, z); const dus = ov.yer; a.pitch = dus ? 0 : o.gpitch; let don = yaw; const tas = sim.tasiyor(k); a.silahSec(tas ? null : o.silah);
    // yer kararı: havadaysa zıplama klibi
    const yy = this.C.yerY({ x, y: y + 0.4, z }), hava = y - yy > 0.35 && !dus; this.havaT = hava ? this.havaT + dt : 0;
    if (dus) { if (!this.yerdeydi) { this.yerdeydi = true; this.klip = 'Lie'; kk.birKez('Lie_Down', { hiz: 1.6, kal: true, sonra: 'Lie_Idle' }); } }
    else if (this.yerdeydi) { this.yerdeydi = false; this.klip = ''; kk.birKez('Lie_StandUp', { hiz: 1.7 }); }
    else if (o.bag || o.et) this.oynat('Interact', { hiz: 0.6 });
    else if (o.dal > 0 || o.kay > 0) { this.oynat('Dodge_Forward', { hiz: 0.7 }); }
    else if (this.havaT > 0.09) this.oynat('Jump_Idle');
    else if (hz < 0.5) this.oynat(o.nisan ? '2H_Ranged_Aiming' : tas ? 'Idle' : 'Idle_Combat');
    else { const h = Math.max(0.6, hz / 5.2); if (Math.abs(yan) > Math.abs(on) * 1.25) this.oynat(yan > 0 ? 'Running_Strafe_Right' : 'Running_Strafe_Left', { hiz: Math.round(h * 5) / 5 }); else if (on < -0.3) this.oynat('Walking_Backwards', { hiz: Math.round(h * 7) / 5 }); else this.oynat(o.kos ? 'Running_B' : tas || hz < 2.6 ? 'Walking_A' : 'Running_A', { hiz: Math.round((hz < 2.6 ? hz / 1.6 : h) * 5) / 5 }); }
    if (o.dol > 0 && !this.dolu) { this.dolu = true; this.tek('2H_Ranged_Reload', { hiz: 0.8 }); this.C.ses.cal('reload', { p: [x, y + 1.2, z], guc: 0.5 }); } else if (!(o.dol > 0)) this.dolu = false;
    kk.kok.rotation.y = don; a.guncelle(dt); a.kanal[1] = Math.sin(sim.t * 5) > 0.3 ? 1.4 : 0.1;
    if (o.jetT > 0 && Math.random() < dt * 60) for (const q of [-0.14, 0.14]) motor.parcacik('egzoz', [x + c * q + s * 0.34, y + 0.62, z - s * q + c * 0.34], { yon: [0, -1, 0], renk: 0x66c8ff, guc: 0.8 });
    // adım sesi
    if (!hava && !dus && hz > 1) { this.adim += dt * hz; if (this.adim > (o.kos ? 2.4 : 1.7)) { this.adim = 0; this.C.adimSesi([x, y, z], o.egil ? 0.2 : 0.5); } }
    // taşınan pil
    if (tas) { a.pil ||= this.C.nesne.pilModel(); if (a.pil.parent !== kk.kok) kk.kok.add(a.pil); a.pil.visible = true; a.pil.position.set(0, 1.05, -0.5); a.pil.rotation.set(0.2, 0, Math.PI / 2); } else if (a.pil) a.pil.visible = false;
    // kask feneri
    const b = this.C.dunya?.fener ?? 1, cp = Math.cos(o.gpitch), sp = Math.sin(o.gpitch); _d.set(-s * cp, sp, -c * cp); const fx = x + c * 0.3 - s * 0.25, fy = y + (dus ? 0.4 : 1.58), fz = z - s * 0.3 - c * 0.25; this.isik.p = [fx, fy, fz]; this.isik.yon = [_d.x, _d.y - 0.05, _d.z]; this.isik.guc = dus ? 0.002 : 1.7 * b + 0.002; this.huzme.p = this.isik.p; this.huzme.yon = this.isik.yon; this.huzme.guc = dus || !kk.kok.visible ? 0 : 0.35 * b * (this.C.dunya?.huzmeG ?? 1); if (this.yan.t > 0) this.yan.t -= dt;
  }
  kapat() { this.a?.kapat(); this.isik.kapat(); this.huzme.kapat(); }
}
export { SILAH_SIRA };
