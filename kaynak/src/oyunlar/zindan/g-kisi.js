// KARA ZİNDAN görünümü: kahramanlar, düşmanlar, patronlar. Konum yumuşatma, klip karışımı, durum efektleri.
import { SINIFLAR, DUSMANLAR, SECKINLER, NADIRLIK } from './veri.js';
import { zindanYama } from './g-golge.js';
import { ozelModeller } from './g-dunya.js';
import { OYUNCU_RENK } from './g-kat.js';
import { Z, I } from './g-efekt.js';

const PI = Math.PI, kis = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), acF = (a, b) => { let d = (a - b) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
// Klibin vuruş anı (sürenin oranı); test/gorsel-zindan-katalog.mjs ile ölçüldü
const VUR = { '1H_Melee_Attack_Chop': 0.52, '1H_Melee_Attack_Jump_Chop': 0.55, '1H_Melee_Attack_Slice_Diagonal': 0.42, '1H_Melee_Attack_Slice_Horizontal': 0.28, '1H_Melee_Attack_Stab': 0.3, '2H_Melee_Attack_Chop': 0.5, '2H_Melee_Attack_Slice': 0.36, '2H_Melee_Attack_Spin': 0.31, Dualwield_Melee_Attack_Chop: 0.4, Dualwield_Melee_Attack_Slice: 0.5, '2H_Ranged_Shoot': 0.2, '1H_Ranged_Shoot': 0.24, Throw: 0.52, Taunt: 0.6, Spellcast_Raise: 0.42, Spellcast_Shoot: 0.36, Spellcast_Long: 0.57, Spellcast_Summon: 0.62, Block: 0.6, Spawn_Ground_Skeletons: 0.5, Block_Hit: 0.12, Cheer: 0.3 };

// Uygulanmış hız + düzeltme: 60 Hz sim'i 144 Hz ekranda titremesiz gösterir
export function yumusat(s, x, z, vx, vz, dt, k = 20) { const ox = s.x, oz = s.z; s.x += vx * dt; s.z += vz * dt; const q = 1 - Math.exp(-dt * k); s.x += (x - s.x) * q; s.z += (z - s.z) * q; if (Math.abs(x - s.x) + Math.abs(z - s.z) > 3.2) { s.x = x; s.z = z; } const u = dt > 0 ? 1 / dt : 0, h = Math.hypot(s.x - ox, s.z - oz) * u; s.hiz = (s.hiz || 0) + (Math.min(h, 14) - (s.hiz || 0)) * (1 - Math.exp(-dt * 14)); }

function yamala(G, kr) { for (const o of kr.mesh) zindanYama(o.material, G.U, 'k'); kr.kok.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) zindanYama(o.material, G.U, 'k'); }); }
export function kisiYap(G, ad, opt) { const k = G.motor.karakter(ad, opt); yamala(G, k); return k; }
// Yayın geçiş kadrajı: klibi, vuruş anı sn sonrasına gelecek hızda oynat
function vurKlip(kr, klip, sn, o = {}) { const s = kr.sure(klip); if (!s) return; kr.birKez(klip, { hiz: kis((s * (VUR[klip] ?? 0.4)) / Math.max(0.05, sn), 0.25, 6), gecis: 0.07, ...o }); }
const elyaf = (G, kr, klip, kat = 'ust') => { const c = G.motor.karakterler.klipler.get(klip); return c ? kr.mixer.clipAction(c[kat], kr.ic) : null; };

// Klip bağlarını önceden kur: ilk vuruşta takılma olmasın
const DKLIP = ['Skeletons_Awaken_Floor', 'Walking_D_Skeletons', 'Running_C', 'Idle', 'Idle_Combat', 'Hit_A', 'Death_C_Skeletons', '1H_Melee_Attack_Slice_Diagonal'], OKLIP = ['Running_A', 'Idle_Combat', 'Dodge_Forward', 'Running_Strafe_Left', 'Running_Strafe_Right', 'Walking_Backwards', 'Hit_A', 'Interact', 'Use_Item'];
function klipIsit(G, kr, l) { for (const k of l) for (const q of ['alt', 'ust']) { const a = elyaf(G, kr, k, q); if (a && !a.isRunning()) { a.play(); a.stop(); } } }
// ---- ele takılan özel silahlar ----
function silahYap(G, tur) {
  const { T, motor } = G; G._sil ||= {}; if (!G._sil[tur]) {
    const M = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)), r = (c) => { const k = new T.Color(c); return [k.r, k.g, k.b]; }; let l;
    if (tur === 'kurek') l = [{ g: new T.CylinderGeometry(0.045, 0.055, 1.9, 7), m: M(0, 0.45, 0), renk: r(0x6b4526) }, { g: new T.CylinderGeometry(0.3, 0.12, 0.62, 5, 1), m: M(0, 1.6, 0, 0, 0.3, PI), renk: r(0x7d868c) }, { g: new T.BoxGeometry(0.34, 0.07, 0.07), m: M(0, -0.5, 0), renk: r(0x6b4526) }];
    else { const O = (G.ozelM ||= ozelModeller(T)); l = O.kazma.map((q) => ({ g: q.g, m: new T.Matrix4().makeTranslation(0, -0.45, -0.1).multiply(q.m), renk: q.renk })); }
    const g = motor.varlik.birlestir(l, { renk: true, uv: false }), m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.15 }); zindanYama(m, G.U, 'k'); G._sil[tur] = { g, m }; G.kapanis.push(() => { g.dispose(); m.dispose(); });
  }
  const o = new T.Mesh(G._sil[tur].g, G._sil[tur].m); o.castShadow = true; return o;
}
function tac(G) { const { T } = G; if (!G._tac) { const g = G.motor.varlik.birlestir([{ g: new T.CylinderGeometry(0.44, 0.42, 0.18, 14, 1, true), m: new T.Matrix4() }, ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 6.283; return { g: new T.ConeGeometry(0.075, 0.26 + (i % 2) * 0.1, 4), m: new T.Matrix4().makeTranslation(Math.cos(a) * 0.42, 0.2, Math.sin(a) * 0.42) }; })], { uv: false }), m = new T.MeshStandardMaterial({ color: 0xe8b84a, roughness: 0.28, metalness: 0.75, emissive: 0x5a3500, emissiveIntensity: 0.6, side: T.DoubleSide }); zindanYama(m, G.U, 'k'); G._tac = { g, m }; G.kapanis.push(() => { g.dispose(); m.dispose(); }); } const o = new T.Mesh(G._tac.g, G._tac.m); o.castShadow = true; return o; }

// ==================================================================== KAHRAMAN
export class Kahraman {
  constructor(G, kim) { this.G = G; this.kim = kim; this.s = { x: 0, z: 0, hiz: 0 }; this.sinif = undefined; this.kr = null; this.en = -1; this.yon = 0; this.t = 0; this.gom = 0; this.renk = OYUNCU_RENK[kim]; this.ayakT = 0; this.y = 0; this.isik = G.motor.isik({ p: [0, 3, 0], renk: 0xffcf98, guc: 1, menzil: 10, oncelik: kim === G.sim.ben ? 9 : 6, titrek: 0.05, golge: false }); this.ilk = true; }
  kur(sinif) {
    this.kapatKisi(); this.sinif = sinif; const G = this.G, C = SINIFLAR[sinif], es = G.sim.kah(1 - this.kim)?.sinif === sinif && this.kim === 1;
    this.kr = kisiYap(G, C ? C.model : 'k_Rogue_Hooded', { esya: C ? C.esya : [], boy: 1.95, kenar: new G.T.Color(this.renk).multiplyScalar(0.7), ...(es ? { renk: '#2f8f86', renkGuc: 0.75 } : {}), ...(C ? {} : { renk: this.renk, renkGuc: 0.8 }) }); this.en = -1; this.dusmus = false; this.solgun = 0; this.klip = ''; if (C) klipIsit(G, this.kr, [...OKLIP, ...C.kombo.map((x) => x.klip), C.ag.klip, C.y1.klip, C.y2.klip, C.y3.klip]);
    const kz = G.sim.secenek?.kozmetik?.[this.kim]; if (kz?.atki && G.bag.kozmetik?.giydir) try { this.giy = G.bag.kozmetik.giydir(this.kr, { atki: kz.atki }); for (const k of ['govde']) this.kr.kemik(k)?.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) zindanYama(o.material, G.U, 'k'); }); } catch { /* süs yoksa olur */ }
  }
  kapatKisi() { this.giy?.kapat?.(); this.giy = null; this.kr?.kapat(); this.kr = null; }
  get p() { return [this.s.x, this.y, this.s.z]; }
  isinla() { const o = this.G.sim.oy[this.kim]; this.s.x = o.p[0]; this.s.z = o.p[2]; this.s.hiz = 0; }
  eylemBasla(o, k) {
    const kr = this.kr, C = SINIFLAR[this.sinif]; if (!C) return; const st = this.G.sim.stat(this.kim), e = o.e, hizli = Math.hypot(o.vx, o.vz) > 1.6; const ben = this.kim === this.G.sim.ben; this.gerEl = null; void ben;
    if (e[0] === 'k' && e !== 'kac') { const d = C.kombo[+e[1]] || C.kombo[0]; vurKlip(kr, d.klip, d.vur / st.seri, { ust: hizli, cikis: 0.22 }); if (e === 'k1' && this.sinif === 'barbar') kr.ic.scale.x = Math.abs(kr.ic.scale.x); }
    else if (e === 'ag') { if (C.ag.tur === 'blok') kr.birKez('Blocking', { ust: true, kal: true, hiz: 3, gecis: 0.08 }); else if (C.ag.tur === 'ayaz') this.don = 'Spellcasting'; else { const kl = this.sinif === 'avci' ? '2H_Ranged_Aiming' : C.ag.klip; kr.birKez(kl, { ust: true, kal: true, hiz: 1, gecis: 0.1 }); if (this.sinif !== 'avci') { this.gerEl = elyaf(this.G, kr, kl); } } }
    else if (e === 'agv') { const kl = C.ag.klip; kr.birKez(kl, { hiz: this.sinif === 'avci' ? 2.2 : 2.6, ust: hizli, gecis: 0.03 }); if (this.sinif !== 'avci') for (const q of ['alt', 'ust']) { const a = elyaf(this.G, kr, kl, q); if (a) a.time = 0.42; } }
    else if (e === 'y1' || e === 'y2' || e === 'y3') { const d = C[e]; if (d.tip === 'don') this.don = d.klip; else vurKlip(kr, d.klip, d.vur, { ust: hizli && d.tip !== 'atla' && e !== 'y1', cikis: 0.22 }); }
    else if (e === 'kac') { kr.birKez('Dodge_Forward', { hiz: 1.02, gecis: 0.04, cikis: 0.12 }); }
  }
  guncelle(dt) {
    const G = this.G, { sim, E } = G, o = sim.oy[this.kim], k = sim.kah(this.kim); if (!k) return; if (this.sinif !== k.sinif || !this.kr) this.kur(k.sinif); const kr = this.kr; this.t += dt;
    if (this.ilk) { this.ilk = false; this.isinla(); } yumusat(this.s, o.p[0], o.p[2], o.vx, o.vz, dt, this.kim === sim.ben ? 24 : 16); const yu = 1 - Math.exp(-dt * (o.e === 'bos' ? 16 : 26)); this.yon += acF(o.yon, this.yon) * yu; this.y = o.p[1]; const { x, z } = this.s, hz = this.s.hiz;
    const gomulu = k.gomulu > sim.t && !k.dusmus; this.gom += ((gomulu ? 1 : 0) - this.gom) * (1 - Math.exp(-dt * 9)); kr.kok.position.set(x, 0.05 + this.y - this.gom * 1.05, z); kr.yaw = this.yon + PI;
    // ---- düşme / kalkma ----
    if (k.dusmus !== this.dusmus) { this.dusmus = k.dusmus; if (k.dusmus) kr.birKez('Death_A', { kal: true, gecis: 0.08 }); else if (this.t > 0.5) { kr.dur(); kr.birKez('Lie_StandUp', { hiz: 2.6, gecis: 0.05, cikis: 0.2 }); } }
    // ---- eylemler ----
    if (o.en !== this.en || (o.e !== this.eskiE)) { const yeni = o.en !== this.en; this.en = o.en; const once = this.eskiE; this.eskiE = o.e; if (this.don) { this.don = null; this.klip = ''; } if (yeni && o.e !== 'bos' && !k.dusmus) this.eylemBasla(o, k); else if (o.e === 'bos' && (once === 'ag' || once === 'gom')) { kr.dur(); this.klip = ''; } }
    if (this.gerEl && o.e === 'ag') { this.gerEl.timeScale = 0; this.gerEl.time = 0.12 + 0.36 * Math.min(1, o.g); }
    if (!k.dusmus) this.yuruyus(o, k, hz, dt); kr.guncelle(dt);
    // ---- görünüm durumu ----
    const R = this._r || (this._r = new G.T.Color()); R.set(this.renk).multiplyScalar(0.55); if (k.ofke > sim.t) R.set(0xff3a12).multiplyScalar(1.6 + Math.sin(sim.t * 9) * 0.5); if (k.buzK > sim.t) R.set(0x7fe0ff).multiplyScalar(1.9); if (k.alevB > sim.t) R.set(0xff7a1c).multiplyScalar(1.9); kr.u.uKenar.value.copy(R);
    // ---- yer halkası, kalkan, silah parıltısı ----
    const ben = this.kim === sim.ben, C2 = SINIFLAR[this.sinif]; if (!k.dusmus) E.yer(Z.ayak, x, z, this.yon, 0.62, 0, this.renk, ben ? 0.9 : 0.75);
    if (k.dusmus) { const f = k.kaldir || 0; E.yer(Z.sec, x, z, 0, 1.5, Math.max(0.002, f), '#ff6a4a', 0.95); E.isi(I.isin, x, 0.1, z, 0.7, 6, '#ff7a55', 1.1, 0.35 + 0.15 * Math.sin(sim.t * 5), this.kim, 1); }
    if (gomulu) { E.yer(Z.sec, x, z, 0, 1.4, Math.max(0.002, k.kaldir || 0), '#e0b070', 0.95); }
    if (k.kalkan > 0) { const q = Math.min(1, k.kalkan / 60); E.isi(I.halka, x, 1.05 + this.y, z, 1.35, 1.45, '#bcd4ff', 0.8, 0.22 + q * 0.25, 0, 1); E.isi(I.parilti, x, 1 + this.y, z, 1.6, 1.6, '#7fa6ff', 0.6, 0.35 * q, 0, 1); }
    if (o.blok) { const a = this.yon; E.isi(I.halka, x + Math.sin(a) * 0.75, 1.05, z + Math.cos(a) * 0.75, 0.8, 0.95, k.buzK > sim.t ? '#8fe6ff' : '#ffe2a0', 1.2, 0.6, 0, 1); }
    const sl = k.esya?.silah; if (sl && sl.n >= 2 && !k.dusmus && Math.random() < dt * (sl.n === 3 ? 9 : 5)) { const p = kr.nokta('sagEl'); G.motor.parcacik('isik', p, { renk: NADIRLIK[sl.n].renk, adet: 0.1, guc: 0.4 }); }
    if (k.alevB > sim.t && Math.random() < dt * 60) { const p = kr.nokta('sagEl'); E.puf(I.alev, p[0], p[1], p[2], 0.5, 0.15, '#ff8a30', { guc: 3, sure: 0.35, ek: 0.9, oran: 2 }); }
    if (k.ofke > sim.t && Math.random() < dt * 14) G.motor.parcacik('isik', [x, 0.6, z], { renk: 0xff5a26, adet: 0.12 });
    if (o.e === 'ag' && C2?.ag.tur !== 'blok') { const q = kr.nokta('sagEl'), g = C2?.ag.tur === 'ayaz' ? 1 : o.g; if (C2?.ag.tur === 'ayaz') this.ayaz(o, x, z, dt); else { E.isi(I.parilti, q[0], q[1], q[2], 0.5 + g * 0.7, 0.5 + g * 0.7, g > 0.98 ? '#fff0c0' : C2.renk, 1.2 + g * 1.6, 0.35 + g * 0.5, 0, 1); if (g > 0.98 && !this.tamG) { this.tamG = 1; G.motor.parcacik('halka', q, { renk: C2.renk, guc: 0.35 }); if (ben) G.ses.cal('select', { guc: 0.5, perde: 1.5 }); } } } else this.tamG = 0;
    if (k.tasi) { const y = 2.75 + Math.sin(sim.t * 3) * 0.08; E.isi(I.yildiz, x, y, z, 0.9, 0.9, '#ffd98a', 1.6, 0.9, 0, 1, 0, 1, 0, sim.t * 0.8); G.plaka(k.tasi, x, y - 0.1, z, sim.t * 1.4); }
    // ayak tozu
    if (hz > 3.5 && !this.y) { this.ayakT -= dt * hz; if (this.ayakT <= 0) { this.ayakT = 2.05; G.motor.parcacik('toz', [x, 0.05, z], { adet: 0.12, guc: 0.45, renk: G.tozRenk }); if (ben || G.yakin(x, z, 16)) G.ses.cal(G.adimSes, { p: [x, 0, z], guc: ben ? 0.26 : 0.2, perde: this.sinif === 'sovalye' || this.sinif === 'barbar' ? 0.92 : 1.08 }); } }
    this.isik.p[0] = x + Math.sin(this.yon) * 0.3; this.isik.p[1] = 2.9 + this.y; this.isik.p[2] = z + 0.7; this.isik.guc = k.dusmus ? 0.35 : ben ? 1.15 : 0.85; this.isik.renk = k.alevB > sim.t ? 0xff8a3c : G.H.oyuncuIsik;
  }
  ayaz(o, x, z, dt) { const G = this.G, s = Math.sin(this.yon), c = Math.cos(this.yon); this.ayT = (this.ayT || 0) - dt; G.E.yer(Z.koni, x, z, this.yon, 5.6, 0.96, '#6fd4ff', 0.5, 1); if (this.ayT <= 0) { this.ayT = 0.035; const a = (Math.random() - 0.5) * 0.7, b = Math.sin(this.yon + a), d = Math.cos(this.yon + a); G.motor.parcacik('buz', [x + s * 0.9, 1.1, z + c * 0.9], { yon: [b, 0.05, d], adet: 0.18, guc: 1.5 }); } }
  yuruyus(o, k, hz, dt) {
    const kr = this.kr; if (kr.mesgul && !(this.don)) { if (!['ag'].includes(o.e) && !(hz > 1.6)) return; }
    let kl, h = 1; const savas = this.G.savasta; if (this.don) { kl = this.don; h = this.don === 'Spellcasting' ? 1.4 : 1.7; }
    else if (hz > 0.7) { const a = Math.atan2(o.vx, o.vz), f = acF(a, this.yon); const v = hz; if (Math.abs(f) < 1.0 || o.e === 'bos') { kl = v < 2.6 ? 'Walking_A' : 'Running_A'; h = v < 2.6 ? v / 1.9 : v / 5.4; } else if (Math.abs(f) > 2.2) { kl = 'Walking_Backwards'; h = v / 2; } else { kl = f > 0 ? 'Running_Strafe_Left' : 'Running_Strafe_Right'; h = v / 4.6; } h = kis(h, 0.6, 1.9); }
    else { kl = this.sinif === 'barbar' ? '2H_Melee_Idle' : savas && this.sinif ? 'Idle_Combat' : o.e === 'bos' && this.t % 14 > 10 ? 'Idle_B' : 'Idle'; }
    if (o.tut && hz < 0.7) { kl = 'Interact'; h = 0.9; } kr.oynat(kl, { hiz: h, gecis: 0.14 }); this.klip = kl;
  }
  kapat() { this.kapatKisi(); this.isik.kapat(); }
}

// ==================================================================== DÜŞMAN
const YURUR = new Set(['yuru', 'gomuk']);
export class Dusman {
  constructor(G, v) {
    this.G = G; this.id = v.id; this.tur = v.tur; const D = (this.D = DUSMANLAR[v.tur]), { T } = G; this.s = { x: v.p[0], z: v.p[2], hiz: 0 }; this.y = 0; this.yon = v.yon; this.eskiS = ''; this.t = Math.random() * 5; this.solgun = 0; this.can = v.can; this.iz = v.max ? v.can / v.max : 1; this.vurT = 9; this.S = v.secki ? SECKINLER[v.secki] : null; this.kr = null; this.ek = [];
    if (D.model) {
      this.kr = null; const an = D.model + '|' + D.olcek + '|' + v.tur, hz = G.havuz[an]; this.an = an; if (hz?.length) { this.kr = hz.pop(); G.motor.sahne.add(this.kr.kok); this.kr.kok.visible = true; this.kr.solgun(0); this.kr.dur(); } else { const ozel = v.tur === 'mezarci' || v.tur === 'madenci'; this.kr = kisiYap(G, D.model, { esya: ozel ? [] : D.esya, boy: 1.72 * D.olcek, renk: D.renk || null, renkGuc: 0.85, kenar: 0x000000 }); if (ozel) this.kr.kemik('sagEl').add(silahYap(G, v.tur === 'mezarci' ? 'kurek' : 'kazma')); if (v.tur === 'kral') { const c = tac(G); c.position.set(0, 0.92, 0); this.kr.kemik('bas').add(c); } if (v.tur === 'barutcu') { const f = G.motor.varlik.al('zindan', 'barrel_small', { mat: G.kisiMat }); f.scale.setScalar(0.62); f.position.set(0, -0.05, -0.42); this.kr.kemik('sirt').add(f); } this.kr._yeni = 1; }
      this.kr.oynat('Idle', { gecis: 0 }); this.kr.goz(this.S ? this.S.renk : { katip: '#c07bff', kopya: '#c07bff', kral: '#ffd35a', mezarci: '#a8ff7a', mavi: '#6fb0ff', kizil: '#ff5a3a', buyucu: '#ff8a3c', cagirici: '#c07bff', kacan: '#9fd8ff', barutcu: '#ff4a2a' }[v.tur] || '#ffe040', 5);
      this.boy = 1.72 * D.olcek * (this.S ? 1.12 : 1); this.kr.kok.scale.setScalar(this.S ? 1.12 : 1);
    } else this.boy = 1.8;
    this.kenar = new T.Color(this.S ? this.S.renk : D.patron ? '#ffffff' : '#8899bb').multiplyScalar(this.S ? 1.7 : D.patron ? 0.6 : 0.75);
    if (v.tur.startsWith('kure')) this.isik = G.motor.isik({ p: [v.p[0], 1.6, v.p[2]], renk: OYUNCU_RENK[+v.tur[4]], guc: 1.4, menzil: 9, oncelik: 2 });
    if (D.patron) this.isik = G.motor.isik({ p: [v.p[0], 3.4, v.p[2]], renk: { mezarci: 0x9ad06a, kizil: 0xff6040, mavi: 0x5a90ff, katip: 0xb070ff, kral: 0xffc85a }[v.tur], guc: 1, menzil: 9, oncelik: 3 });
  }
  static isit(G, tur, n) { for (let i = 0; i < n; i++) { const d = new Dusman(G, { id: 'isit', tur, p: [G.odak[0], 0, G.odak[2]], yon: 0, can: 1, max: 1 }); const kr = d.kr; d.isik?.kapat(); if (!kr) continue; d.kr = null; klipIsit(G, kr, tur === 'kacan' ? ['Running_B'] : DKLIP); kr.kok.visible = false; (G.havuz[d.an] ||= []).push(kr); } }
  hasar(n, kod) { if (kod & 32) return; this.vurT = 0; if (kod & 64 || !this.kr || this.t - (this.cakT || -9) < (this.D.patron ? 0.3 : 0.12)) return; this.cakT = this.t; const p = this.D.patron; this.kr.vurul(kod & 4 ? (p ? 0x5a3418 : 0xc87838) : kod & 8 ? (p ? 0x2f4f5a : 0x78b4cc) : p ? 0x555250 : 0xd8d4cc); }
  guncelle(dt, v) {
    const G = this.G, { sim, E } = G, t = sim.t, g = sim.gos.get(v.id), kr = this.kr, D = this.D; this.t += dt; this.vurT += dt; if (g) { const vx = g.vx || 0, vz = g.vz || 0; if (Math.hypot(g.x - this.s.x, g.z - this.s.z) > 3) { this.s.x = g.x; this.s.z = g.z; } yumusat(this.s, g.x, g.z, vx * 0.6, vz * 0.6, dt, 17); this.yon += acF(g.yon, this.yon) * (1 - Math.exp(-dt * 14)); }
    const { x, z } = this.s, gor = G.dunya.gorunur(x, z), donuk = v.don > t, hz = this.s.hiz; this.gor = gor;
    if (!kr) { this.kure(v, dt, x, z); return; }
    const gizli = v.s === 'gomuk' || gor < 0.3; kr.kok.visible = !gizli; kr.kok.position.set(x, 0.05, z); kr.yaw = this.yon + PI;
    if (v.s === 'gomuk') { E.yer(Z.buz, x, z, 0, 1.0, 0, '#5a4630', 0.95); if (Math.random() < dt * 30) G.motor.parcacik('toz', [x + Math.random() - 0.5, 0.1, z + Math.random() - 0.5], { adet: 0.25, guc: 0.9, renk: G.tozRenk }); this.eskiS = v.s; return; }
    const im = v.s + v.st; if (im !== this.eskiS) { const yeni = this.eskiS !== ''; this.eskiS = im; this.durum(v, t, yeni); }
    if (YURUR.has(v.s) && !(kr.mesgul && !kr.klip?.startsWith('Hit'))) { const o = D.olcek || 1; let kl, h; if (hz < 0.35) { kl = D.patron ? '2H_Melee_Idle' : v.tur === 'savasci' || D.onKalkan ? 'Idle_Combat' : 'Idle'; h = 1; } else if (hz < 3.0 * o) { kl = v.tur === 'savasci' || D.onKalkan ? 'Walking_C' : D.patron ? 'Walking_A' : 'Walking_D_Skeletons'; h = kis(hz / (1.75 * o), 0.5, 1.9); } else { kl = v.tur === 'kacan' ? 'Running_B' : 'Running_C'; h = kis(hz / (4.6 * o), 0.6, 1.8); } kr.oynat(kl, { hiz: h, gecis: 0.16 }); }
    if (donuk) { if (!this.donuk) { this.donuk = true; kr.renk(0x9fe0ff, 1); } kr.guncelle(0); E.yer(Z.buz, x, z, 0, D.r + 0.75, 0, '#a8ecff', 0.9); G.buz(x, z, D.r, this.boy, this.id); } else { if (this.donuk) { this.donuk = false; if (D.renk) kr.renk(D.renk, 0.85); else kr.u.uTon.value.w = 0; G.motor.parcacik('buz', [x, 1, z], { adet: 1 }); } kr.guncelle(dt); }
    // ---- solma (ölüm, huzur) ----
    let so = 0; if (v.s === 'olu') so = kis((t - v.st - (D.patron ? 3.2 : 1.15)) / (D.patron ? 2.4 : 1.0)); if (v.s === 'huzur') so = 0.18; if (Math.abs(so - this.solgun) > 0.004) { this.solgun = so; kr.solgun(so); if (so > 0.05 && so < 0.95 && v.s === 'olu' && Math.random() < 0.35) G.motor.parcacik('isik', [x + (Math.random() - 0.5) * 0.8, 0.4, z + (Math.random() - 0.5) * 0.8], { renk: G.H.vurgu, adet: 0.12, guc: 0.6 }); }
    // ---- kenar ışığı ----
    const K = kr.u.uKenar.value; K.copy(this.kenar); if (v.s === 'hazirlik') { const u = kis((t - v.st) / (v.ss || 1)); K.r += u * u * 2.2; K.g += u * u * 0.35; } if (v.isr > t) { K.r += 1.2 + Math.sin(t * 8) * 0.4; K.b += 0.7; } if (v.yan > t) { K.r += 1.5; K.g += 0.5; } if (v.ortu) { K.r += 0.3; K.b += 1.5; } if (v.tur === 'katip' && v.gor === sim.ben) { K.r += 2.4; K.g += 1.7; } if (v.tur === 'barutcu' && v.s === 'hazirlik') { const f = Math.sin((t - v.st) * (18 + (t - v.st) * 26)) > 0 ? 1 : 0; K.r += f * 4; K.g += f * 1.4; }
    // ---- durum işaretleri ----
    const bas = this.boy + 0.25; if (v.s === 'sersem') for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.094; E.isi(I.yildiz, x + Math.cos(a) * 0.55 * D.olcek, bas, z + Math.sin(a) * 0.55 * D.olcek, 0.4, 0.4, '#ffe27a', 1.5, 1, 0, 1); }
    if (v.isr > t) { E.yer(Z.nisan, x, z, t * 0.7, D.r + 0.55, 0, '#ff5a8a', 0.95); E.isi(I.halka, x, bas + 0.25, z, 0.28, 0.28, '#ff6a9a', 1.8, 0.9, 0, 1); }
    if (v.yan > t && v.s !== 'olu') { for (let i = 0; i < 3; i++) { const a = i * 2.1 + this.t * 0.6, q = Math.sqrt(D.olcek); E.isi(I.alev, x + Math.sin(a) * D.r * 0.6, 0.35 + (i % 2) * this.boy * 0.35, z + Math.cos(a) * D.r * 0.6 + 0.15, 0.34 * q, 0.95 * q, '#ff8a30', 2.8, 0.9, i * 1.7 + this.s.x, 0.9); } if (Math.random() < dt * 6) G.motor.parcacik('isik', [x, 1, z], { renk: 0xffa040, adet: 0.12 }); }
    if (v.ortu) { E.yer(Z.runcember, x, z, 0, D.r + 1.5, 0, v.tur === 'mezarci' ? '#5a8f4a' : v.tur === 'kral' ? '#ffb84a' : '#b07bff', 0.95); E.isi(I.halka, x, this.boy * 0.55, z, this.boy * 0.72, this.boy * 0.72, v.tur === 'mezarci' ? '#6fa04a' : v.tur === 'kral' ? '#ffb040' : '#a878ff', 1, 0.45 + 0.15 * Math.sin(t * 3), 0, 1); }
    if (v.tur === 'katip' && v.gor === sim.ben) { E.yer(Z.sec, x, z, 0, D.r + 1, 0, '#ffd76a', 1); E.isi(I.isin, x, 0.1, z, 0.9, 7, '#ffcf60', 1.2, 0.5, 0, 1); }
    if (v.tur === 'madenci' && v.s !== 'olu') { const p = kr.nokta('bas'); E.isi(I.parilti, p[0] + Math.sin(this.yon) * 0.35, p[1] + 0.72, p[2] + Math.cos(this.yon) * 0.35, 0.55, 0.55, '#ffc060', 2.2, 0.9, 0, 1); }
    if (v.tur === 'barutcu' && v.s !== 'olu') { const p = kr.nokta('sirt'); E.isi(I.yildiz, p[0] - Math.sin(this.yon) * 0.3, p[1] + 0.5, p[2] - Math.cos(this.yon) * 0.3, 0.34, 0.34, '#ffb050', 2.4, 0.9, 0, 1, 0, 1, 0, t * 9); }
    if (v.s === 'baygin') { E.yer(Z.sec, x, z, 0, 1.9, kis((sim.ortak.patron?.geri || 0) / 15), D.renk, 0.95); }
    if (v.tur === 'kral' && v.diz && v.s !== 'huzur') E.yer(Z.sec, x, z, 0, 2.7, Math.max(0.002, v.dolu || 0), '#ffd98a', 0.9);
    if (this.isik) { this.isik.p[0] = x; this.isik.p[1] = this.boy + 1; this.isik.p[2] = z; this.isik.guc = (v.s === 'olu' ? 0.3 : 1.1) * (gor > 0.3 ? 1 : 0); }
    // ---- can çubuğu ----
    const or = v.can / v.max; this.iz += (or - this.iz) * (1 - Math.exp(-dt * (this.vurT > 0.35 ? 6 : 0.01))); if (this.iz < or) this.iz = or; if (!D.patron && v.tur !== 'kopya' && v.s !== 'olu' && gor > 0.3 && (or < 0.999 || this.S)) { const w = this.S ? 84 : D.r > 0.8 ? 74 : 52, C = E.renk.set(this.S ? this.S.renk : '#ff5a44'); E.cubuk.yaz(x, bas + 0.3, z, w, or, this.iz, this.S ? 11 : 8, 0, C.r, C.g, C.b, 0.95); }
  }
  durum(v, t, yeni) {
    const kr = this.kr, k = v.k, gec = t - v.st;
    switch (v.s) {
      case 'dogus': { const kl = 'Skeletons_Awaken_Floor', s = kr.sure(kl); if (v.tur === 'kopya') break; kr.birKez(kl, { hiz: s / Math.max(0.3, v.ss || 1), gecis: 0 }); for (const q of ['alt', 'ust']) { const a = elyaf(this.G, kr, kl, q); if (a) a.time = Math.min(s * 0.95, gec * (s / (v.ss || 1))); } break; }
      case 'hazirlik': { if (!k) break; if (v.a === 'fitil') { kr.oynat('Running_C', { hiz: 0.2 }); break; } if (k === '2H_Melee_Attack_Spinning') { kr.birKez('2H_Melee_Attack_Spin', { hiz: (kr.sure('2H_Melee_Attack_Spin') * 0.3) / v.ss, gecis: 0.1 }); break; } vurKlip(kr, k, v.ss, { gecis: 0.12 }); break; }
      case 'sersem': kr.birKez(this.D.patron ? 'Hit_B' : 'Hit_A', { hiz: 0.9, gecis: 0.06, sonra: () => {} }); kr.oynat('Idle', { hiz: 0.5 }); break;
      case 'baygin': kr.birKez('Death_A', { kal: true, hiz: yeni ? 1.1 : 9 }); break;
      case 'diz': kr.birKez('Sit_Floor_Down', { hiz: yeni ? 0.9 : 9, kal: true, gecis: 0.3 }); break;
      case 'huzur': if (!yeni) kr.oynat('Sit_Floor_Idle'); else kr.oynat('Sit_Floor_Idle', { gecis: 0.5 }); break;
      case 'olu': kr.birKez(this.D.patron ? 'Death_B' : 'Death_C_Skeletons', { hiz: this.D.patron ? 1.1 : 1.7, kal: true, gecis: 0.06 }); if (gec > 1) kr.solgun(1); break;
      case 'yuru': if (kr.mesgul && /Awaken|Death|Lie/.test(kr.klip || '')) kr.dur(); break;
    }
  }
  kure(v, dt, x, z) { // altın / turkuaz büyü küresi
    const G = this.G, { E, sim } = G, kim = +v.tur[4], r = OYUNCU_RENK[kim], y = 1.5 + Math.sin(sim.t * 2 + kim) * 0.15, b = 0.9 + Math.max(0, 0.25 - this.vurT) * 1.6, or = v.can / v.max; if (v.s === 'olu') return; if (this.gor < 0.3) return; E.isi(I.kure, x, y, z, 1.5 * b, 1.5 * b, r, 1.7, 1, kim, 0.7); E.isi(I.halka, x, y, z, 1.35, 1.35, r, 1.3, 0.8, 0, 1, 0, 1, 0, sim.t); E.yer(Z.runcember, x, z, 0, 1.9, 0, r, kim === sim.ben ? 1 : 0.45); if (kim === sim.ben) E.isi(I.isin, x, 0.1, z, 1.0, 7, r, 1.3, 0.55, kim, 1); const C = E.renk.set(r); E.cubuk.yaz(x, 3.1, z, 80, or, or, 10, 0, C.r, C.g, C.b, 0.95); this.isik.guc = 1.5; if (Math.random() < dt * 8) G.motor.parcacik('isik', [x, y, z], { renk: r, adet: 0.12 });
  }
  kapat(havuza = true) { this.isik?.kapat(); const kr = this.kr; if (!kr) return; this.kr = null; if (havuza && (this.G.havuz[this.an]?.length || 0) < 5 && !this.D.patron) { kr.kok.removeFromParent(); if (this.donuk) kr.u.uTon.value.w = 0; kr.kok.visible = true; (this.G.havuz[this.an] ||= []).push(kr); } else kr.kapat(); }
}
