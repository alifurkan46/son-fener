// Ortam durumu: gökyüzü, güneş/ay, sis, hava, renk düzeni. Yeni çağrı eskisinin üstüne yazılır ve yumuşak geçer.
import * as THREE from 'three';
import { G, karis, kis, v3 } from './genel.js';

const R = (c) => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
// Düz sayısal durum (geçişte doğrudan ara değer alınır)
const VARSAYILAN = { ust: R(0x0b1626), ufuk: R(0x2a3a4c), alt: R(0x05080c), yildiz: 0, bulut: 0, bulutRenk: R(0x8a96a8), ayYon: [0.4, 0.5, -0.75], ayRenk: R(0xdfe8ff), ayBoy: 1, ayVar: 0, gunYon: [0.5, 0.3, -0.8], gunRenk: R(0xffd9a0), gunBoy: 1, gunVar: 0,
  hdrGuc: 0.5, gokPay: 1, sisRenk: R(0x2a3a4c), sisYog: 0.008, sisYuk: 0.05, sisTaban: 0, sisDuz: 0.12, sisGok: 1, sacilma: 0.5, isikYon: [0.4, 0.8, 0.45], isikRenk: R(0xffffff), isikGuc: 1.5, golgeAlani: 36, golgeleme: 1,
  dUst: R(0x9fb4d0), dAlt: R(0x2a2620), dGuc: 0.5, yagmur: 0, kar: 0, toz: 0, sicrama: 1, islak: 0, karOrtu: 0, ruzgar: [1.2, 0.5], pozlama: 1, parlama: 0.7, aoGuc: 2.4, aoYaricap: 1.6, doygunluk: 1.05, kontrast: 1.06, sicaklik: 0, kose: 0.35, hizme: 0.6 };

export function ortamKur(motor) {
  let S = structuredClone(VARSAYILAN), A = null, B = null, u = 1, sure = 0, hdrAd = null, hdrA = null, ilk = true, haritaSay = 0, cakma = 0, cakmaV = [], cakSay = 0, cakSon = -9, z = 0; const gun = new THREE.Vector3(), gec = new THREE.Vector3(), sim = new THREE.Vector3(0.3, 0.8, -0.5), renk = new THREE.Color(), ortamRenk = new THREE.Color();
  const yon = (y) => { const v = v3(y).normalize(); return [v.x, v.y, v.z]; };
  const isikYonu = (y) => { const v = yon(y); return v[1] < 0 ? v.map((q) => -q) : v; }; // aşağı bakan yön verilirse ışığın geldiği yöne çevir

  function duzle(o, t) { // kullanıcı seçeneklerini düz duruma çevir
    const g = o.gok, c = (a, v) => { if (v !== undefined && v !== null) t[a] = R(v); }, n = (a, v) => { if (v !== undefined && v !== null) t[a] = +v; };
    if (g) { c('ust', g.ust); c('ufuk', g.ufuk); c('alt', g.alt ?? g.ufuk); n('yildiz', g.yildiz); n('bulut', g.bulut); c('bulutRenk', g.bulutRenk);
      if (g.ay !== undefined) { t.ayVar = g.ay ? g.ay.guc ?? 1 : 0; if (g.ay) { if (g.ay.yon) t.ayYon = yon(g.ay.yon); c('ayRenk', g.ay.renk); n('ayBoy', g.ay.boy); } }
      if (g.gunes !== undefined) { t.gunVar = g.gunes ? g.gunes.guc ?? 1 : 0; if (g.gunes) { if (g.gunes.yon) t.gunYon = yon(g.gunes.yon); c('gunRenk', g.gunes.renk); n('gunBoy', g.gunes.boy); } }
      if (g.ufuk !== undefined && !o.sis?.renk) c('sisRenk', g.ufuk); }
    n('hdrGuc', o.hdrGuc); n('gokPay', o.gokPay);
    if (o.sis === null) t.sisYog = 0; else if (o.sis) { c('sisRenk', o.sis.renk); n('sisYog', o.sis.yogunluk); n('sisYuk', o.sis.yukseklik !== undefined ? 1 / Math.max(o.sis.yukseklik, 0.5) : undefined); n('sisTaban', o.sis.taban); n('sisDuz', o.sis.duz); n('sisGok', o.sis.gok); n('sacilma', o.sis.sacilma); }
    if (o.gunes === null) t.isikGuc = 0; else if (o.gunes) { if (o.gunes.yon) t.isikYon = isikYonu(o.gunes.yon); c('isikRenk', o.gunes.renk); n('isikGuc', o.gunes.guc); n('golgeAlani', o.gunes.golgeAlani); }
    if (o.dolgu) { c('dUst', o.dolgu.ust); c('dAlt', o.dolgu.alt); n('dGuc', o.dolgu.guc); }
    for (const a of ['yagmur', 'kar', 'toz', 'sicrama', 'pozlama', 'parlama', 'hizme', 'karOrtu', 'aoYaricap']) n(a, o[a]); if (o.yagmur !== undefined && o.islak === undefined) t.islak = o.yagmur * 0.75; n('islak', o.islak); if (o.kar !== undefined && o.karOrtu === undefined) t.karOrtu = o.kar * 0.7;
    if (o.golgeleme !== undefined) t.aoGuc = o.golgeleme * 2.4; if (o.ruzgar) t.ruzgar = [o.ruzgar[0], o.ruzgar[1] ?? 0]; if (o.ton) { n('doygunluk', o.ton.doygunluk); n('kontrast', o.ton.kontrast); n('sicaklik', o.ton.sicaklik); n('kose', o.ton.kose); }
  }
  function ortam(o = {}, { sure: sn } = {}) {
    if (B && u < 1) ara(1, false); const yeni = structuredClone(ilk ? VARSAYILAN : S); duzle(o, yeni); const h = o.hdr ?? (ilk ? 'night' : hdrAd); const hu = motor.gok.hu, t = motor.varlik.hdr(h, !o.hdr) || motor._yedekHdr();
    if (h !== hdrAd || ilk) { hu.tA.value = ilk ? t : hdrA; hu.tB.value = t; hu.uGec.value = ilk ? 1 : 0; hdrA = t; hdrAd = h; } else if (!hu.tA.value) hu.tA.value = hu.tB.value = t;
    sure = sn ?? (ilk ? 0 : 2); A = S; B = yeni; u = 0; if (sure <= 0.02) { ara(1, true); } ilk = false; return motor;
  }
  function ara(x, harita) {
    u = Math.min(1, x); const k = u * u * (3 - 2 * u); if (u >= 1) { S = B; motor.gok.hu.uGec.value = 1; motor.gok.hu.tA.value = motor.gok.hu.tB.value; A = B = null; } else { const Y = {}; for (const a in B) Y[a] = Array.isArray(B[a]) ? B[a].map((v, i) => karis(A[a][i], v, k)) : karis(A[a], B[a], k); Ara = Y; motor.gok.hu.uGec.value = k; }
    if (harita) haritaSay = -1;
  }
  let Ara = null;
  function simsek({ yon: y = null, guc = 1 } = {}) { // en çok saniyede 3 parlak çakma; hassasiyet ayarında yumuşar
    if (z - cakSon < 0.36) return; cakSon = z; if (y) sim.copy(v3(y)).normalize(); else { const a = Math.random() * 6.28; motor.kamera.getWorldDirection(sim); sim.set(sim.x + Math.cos(a) * 0.7, 0.28 + Math.random() * 0.3, sim.z + Math.sin(a) * 0.7).normalize(); } const h = motor._cakmaAyar(); cakmaV = h < 0.35 ? [[0, 0.35 * guc]] : [[0, guc], [0.13, 0.45 * guc]]; cakSay = 0;
  }
  function guncelle(dt) {
    z += dt; if (B) { haritaSay -= dt; ara(u + dt / Math.max(sure, 0.001), false); if (!B) haritaSay = -1; }
    if (cakmaV.length) { cakSay += dt; while (cakmaV.length && cakSay >= cakmaV[0][0]) cakma = Math.max(cakma, cakmaV.shift()[1]); } cakma *= Math.exp(-dt * (motor._cakmaAyar() < 0.35 ? 3 : 8.5)); if (cakma < 0.003) cakma = 0;
    const s = B ? Ara || S : S, ca = cakma * motor._cakmaAyar(), gk = motor.gok.u, I = motor.isiklar;
    gk.uUst.value.fromArray(s.ust); gk.uUfuk.value.fromArray(s.ufuk); gk.uAlt.value.fromArray(s.alt); gk.uBulutRenk.value.fromArray(s.bulutRenk); gk.uYildiz.value = s.yildiz; gk.uBulut.value = s.bulut; gk.uAyVar.value = s.ayVar; gk.uAyBoy.value = s.ayBoy; gk.uAyRenk.value.fromArray(s.ayRenk); gk.uAyYon.value.fromArray(s.ayYon).normalize(); gk.uGunVar.value = s.gunVar; gk.uGunBoy.value = s.gunBoy; gk.uGunRenk.value.fromArray(s.gunRenk); gk.uGunYon.value.fromArray(s.gunYon).normalize(); gk.uZaman.value = z; gk.uSimsek.value = ca; gk.uSimsekYon.value.copy(sim); gk.fogColor.value.fromArray(s.sisRenk); gk.uSisGok.value = s.sisGok;
    const fog = motor.sahne.fog; fog.color.fromArray(s.sisRenk); fog.density = s.sisYog * 0.7;
    gun.fromArray(s.gunVar > 0.01 ? s.gunYon : s.ayVar > 0.01 ? s.ayYon : s.isikYon).normalize(); renk.fromArray(s.gunVar > 0.01 ? s.gunRenk : s.ayRenk); const sac = s.sacilma * (s.gunVar > 0.01 ? s.gunVar * 0.75 : s.ayVar * 0.16);
    G[0] = s.sisYuk; G[1] = s.sisTaban; G[2] = s.sisYog; G[3] = s.sisDuz; G[4] = renk.r * sac; G[5] = renk.g * sac; G[6] = renk.b * sac; G[7] = 7; G[8] = gun.x; G[9] = gun.y; G[10] = gun.z; G[11] = z; G[12] = s.islak; G[13] = s.karOrtu; G[14] = s.ruzgar[0]; G[15] = s.ruzgar[1]; G[16] = 0.62 * ca; G[17] = 0.74 * ca; G[18] = ca; G[19] = s.yagmur;
    // Şimşek anında ana ışık şimşeğin yönünden gelir: sert, dramatik gölgeler
    gec.fromArray(s.isikYon); if (ca > 0.22) gec.copy(sim).setY(Math.max(sim.y, 0.45)); I.gunesYerlestir(gec, s.golgeAlani, motor.odak); I.gunes.color.fromArray(s.isikRenk); I.gunes.intensity = s.isikGuc; if (ca > 0.22) { I.gunes.color.setRGB(0.7, 0.82, 1); I.gunes.intensity = s.isikGuc * 0.4 + ca * 5; }
    I.dolgu.color.fromArray(s.dUst); I.dolgu.groundColor.fromArray(s.dAlt); I.dolgu.intensity = s.dGuc + ca * 1.3; motor.gok.hu.uHdr.value = s.hdrGuc; motor.gok.hu.uGokPay.value = s.gokPay;
    ortamRenk.fromArray(s.dUst).multiplyScalar(s.dGuc * 0.6); ortamRenk.r += s.isikRenk[0] * s.isikGuc * 0.16 + s.sisRenk[0] * 0.5 + ca * 0.5; ortamRenk.g += s.isikRenk[1] * s.isikGuc * 0.16 + s.sisRenk[1] * 0.5 + ca * 0.55; ortamRenk.b += s.isikRenk[2] * s.isikGuc * 0.16 + s.sisRenk[2] * 0.5 + ca * 0.65;
    const P = motor.isleme, rk = P.renk?.uniforms; if (rk) { rk.get('uPoz').value = s.pozlama; rk.get('uDoy').value = s.doygunluk; rk.get('uKon').value = s.kontrast; rk.get('uSic').value = s.sicaklik; rk.get('uKose').value = s.kose; rk.get('uCakma').value = ca; P.bloom.intensity = s.parlama; P.son.uniforms.get('uSapma').value = motor._kam.sapma * motor._sarsAyar(); if (P.ao) { if (P.ao.configuration.intensity !== s.aoGuc) P.ao.configuration.intensity = s.aoGuc; if (P.ao.configuration.aoRadius !== s.aoYaricap) P.ao.configuration.aoRadius = s.aoYaricap; }
      if (P.hizme) { const q = gec.copy(gun).multiplyScalar(500).add(motor.kamera.position).project(motor.kamera), h = P.hizme.uniforms; const on = q.z < 1 ? kis(1.6 - Math.max(Math.abs(q.x), Math.abs(q.y))) : 0; h.get('uG').value.set(q.x * 0.5 + 0.5, q.y * 0.5 + 0.5, on); h.get('uHr').value.copy(renk); h.get('uHg').value = (s.gunVar + s.ayVar * 0.5) * s.hizme; } }
    if (haritaSay < 0) { haritaSay = 0.35; motor.gok.haritaUret(motor.renderer, motor.sahne); }
  }
  return { ortam, simsek, guncelle, ortamRenk, get durum() { return S; }, get cakma() { return cakma; }, get gecis() { return !!B; }, get kuruldu() { return !ilk; }, haritaIste() { haritaSay = -1; }, sifirla() { S = structuredClone(VARSAYILAN); A = B = null; u = 1; ilk = true; cakma = 0; cakmaV = []; } };
}
