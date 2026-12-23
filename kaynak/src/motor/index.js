// SON FENER grafik motoru (three.js 0.187). Sözleşme: SOZLESME.md "Motor API".
//
// YÖN KURALI: her yerde cekirdek/geo.js bakis(yaw, pitch) geçerli. karakter.kok.rotation.y = yaw ve arac.kok.rotation.y = yaw
//   verilince model bakis(yaw) yönüne (yaw=0 -> -Z) bakar. p her yerde [x,y,z] dizisi, Vector3, Object3D ya da { p } olabilir.
// IŞIK: motor.isik sınırsız çağrılabilir; en önemli 4-10 tanesi gerçek ışığa atanır (gölgelendirici yeniden derlenmez).
//   Sahneye elle PointLight/SpotLight EKLEME (tüm malzemeleri yeniden derletir, donma yapar).
// PERFORMANS: aynı modelden çok varsa varlik.yigin, farklı durağan modeller için varlik.sahnele (tek çizim). Kurulum bitince await motor.isit().
import * as THREE from 'three';
import { golgelendiriciKur, golgeAyir, bosalt, v3, G, yamala } from './genel.js';
import { gokKur } from './gok.js'; import { isikKur } from './isik.js'; import { islemeKur, KALITE } from './isleme.js'; import { parcacikKur } from './parcacik.js'; import { havaKur } from './hava.js'; import { izKur } from './iz.js'; import { suKur } from './su.js'; import { kameraKur } from './kamera.js'; import { ortamKur } from './ortam.js'; import { varlikKur, aracKur } from './varlik.js'; import { karakterKur } from './karakter.js'; import { malzeme, malzemeBagla, malzemeBosalt, malzemeIsit } from './malzeme.js';
export { KALITE, THREE }; export { dalgaYukseklik, dalgaEgim } from './dalga.js';

const oran = (v, yok = 1) => (v === undefined || v === null ? yok : v === true ? 1 : v === false ? 0 : +v);

export async function motorKur(canvas, ayar = {}) {
  golgelendiriciKur();
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance', antialias: false, alpha: false, stencil: false, depth: false, preserveDrawingBuffer: !!ayar.ekranGoruntusu });
  renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false; renderer.debug.checkShaderErrors = !!ayar.hataAyikla;
  const gl = renderer.getContext(), di = gl.getExtension('WEBGL_debug_renderer_info');
  const kamera = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 2500); kamera.position.set(0, 3, 8); kamera.layers.enable(1);
  const motor = {
    THREE, renderer, canvas, kamera, sahne: null, ayar, odak: new THREE.Vector3(), fov: 60, _fovEk: 0, zamanCarpani: 1, zaman: 0, _suVar: 0, ekranKarti: di ? gl.getParameter(di.UNMASKED_RENDERER_WEBGL) : '?',
    _opak: { tRenk: { value: null }, tDerin: { value: null }, tOnceki: { value: null } }, _yakinUzak: { value: new THREE.Vector2(0.1, 2500) },
    _sarsAyar: () => oran(motor.ayar.sarsinti ?? motor.ayar.titreme ?? motor.ayar.titresim ?? motor.ayar.kameraSarsinti), _cakmaAyar: () => (motor.ayar.cakmaAz || motor.ayar.isikHassas ? 0.2 : oran(motor.ayar.cakma ?? motor.ayar.simsek)),
  };
  let yedek = null; motor._yedekHdr = () => (yedek ||= (() => { const t = new THREE.DataTexture(new Float32Array(4 * 8).fill(0.05), 4, 2, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; t.userData = { ortak: true }; return t; })());
  motor._matKopya = (m) => { const l = m.userData.sfYama || [], u = m.userData.u, k = m.clone(); k.userData = { u }; k.defines = { ...m.defines }; for (const y of l) yamala(k, y.ad, y.fn); return k; };
  const isleme = (motor.isleme = islemeKur(motor)); motor._opak = { tRenk: isleme.tRenk, tDerin: isleme.tDerin, tOnceki: isleme.tOnceki };
  const varlik = (motor.varlik = varlikKur(motor)); malzemeBagla((a) => varlik.normal(a), renderer.capabilities.getMaxAnisotropy());
  const gok = (motor.gok = gokKur()), isiklar = (motor.isiklar = isikKur(motor)), par = parcacikKur(motor), hava = havaKur(motor), izler = izKur(motor), sular = suKur(motor), kam = (motor._kam = kameraKur(motor)), ort = ortamKur(motor), kar = karakterKur(motor), arac = aracKur(motor);
  const sabit = new THREE.Group(); sabit.name = 'motor-sabit'; sabit.add(gok.mesh, isiklar.kok, par.mesh, hava.kok, izler.mesh, ...isleme.kancalar); const temizlik = new Set(); const _v = new THREE.Vector3(); let durus = 0, golgeSay = 0, sonAyarK = ayar.kalite, isindi = false;

  function yeniSahne() {
    if (motor.sahne) { for (const f of temizlik) { try { f(); } catch (e) { console.error(e); } } temizlik.clear(); kar.temizle(); sular.temizle(); par.temizle(); isiklar.temizle(); izler.temizle(); sabit.removeFromParent(); const e = motor.sahne; e.environment = null; bosalt(e); e.clear(); renderer.renderLists.dispose(); }
    const s = new THREE.Scene(); s.fog = new THREE.FogExp2(0x2a3a4c, 0.01); s.add(sabit); motor.sahne = s; motor._suVar = 0; ort.sifirla(); kam.temizle(); hava.sifirla(); durus = 0; motor.zamanCarpani = 1; motor.odak.set(0, 0, 0); isleme.sahneDegisti(); gok.ata(s); return s;
  }
  function kaliteAyarla(ad) { const K = KALITE[ad] || KALITE.yuksek; motor.kalite = KALITE[ad] ? ad : 'yuksek'; isiklar.kur(K); isleme.kur(K); par.oran(K.parcacik); sular.adim.value = K.yansima; }

  Object.assign(motor, {
    yeniSahne, kaliteAyarla, ortam: ort.ortam, simsek: ort.simsek, su: sular.su, islakZemin: sular.islakZemin, karakter: kar.karakter, karakterler: kar, arac, malzeme, malzemeIsit,
    parcacik: par.parcacik, surekli: par.surekli, isik: isiklar.isik, huzme: isiklar.huzme, iz: izler.iz, sars: kam.sars, fovVur: kam.fovVur, ucuncuSahis: kam.ucuncuSahis, birinciSahis: kam.birinciSahis, takipArac: kam.takipArac, ustten: kam.ustten,
    vurusDur(sn = 0.06) { durus = Math.max(durus, Math.min(sn, 0.25)); },
    kapanis(f) { temizlik.add(f); return f; }, // yeniSahne çağrılınca çalışır
    ayarla(y) { const k = motor.ayar.kalite; Object.assign(motor.ayar, y); if (y.kalite && y.kalite !== motor.kalite) kaliteAyarla(y.kalite); return k; },
    ortamDurum: () => ort.durum,
    ekrana(p) { v3(p, _v).applyMatrix4(kamera.matrixWorldInverse); const arka = _v.z > -0.05; if (arka) _v.z = -0.05; _v.applyMatrix4(kamera.projectionMatrix); if (arka) { const m = Math.max(Math.abs(_v.x), Math.abs(_v.y), 1e-3); _v.x = (_v.x / m) * 1.5; _v.y = -Math.abs(_v.y / m) - 1; } const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; return { x: (_v.x * 0.5 + 0.5) * w, y: (0.5 - _v.y * 0.5) * h, gorunur: !arka && Math.abs(_v.x) <= 1 && Math.abs(_v.y) <= 1, arka }; },
    // Kurulum sonunda çağır: tüm gölgelendiriciler ve dokular önceden hazırlanır, oyun sırasında takılma olmaz.
    async isit(nesne = null) {
      const gizli = []; if (!nesne) { for (const o of hava.kok.children) { gizli.push([o, o.visible]); o.visible = true; } }
      kamera.updateMatrixWorld(); ort.guncelle(0.0001); isiklar.guncelle(0.016, kamera, motor.odak, 0); renderer.setRenderTarget(isleme.com.inputBuffer); try { await renderer.compileAsync(nesne || motor.sahne, kamera, motor.sahne); } finally { renderer.setRenderTarget(null); }
      for (const [o, g] of gizli) o.visible = g; if (!nesne) { const fr = []; motor.sahne.traverse((o) => { if (o.isMesh && o.frustumCulled) { fr.push(o); o.frustumCulled = false; } }); motor.ciz(0.016, true); motor.ciz(0.016, true); for (const o of fr) o.frustumCulled = true; isindi = true; isleme.olcumSifirla(); }
    },
    ciz(dt, isitma = false) {
      if (++golgeSay % 60 === 1 || isitma) golgeAyir(motor.sahne);
      if (!ort.kuruldu) ort.ortam({}, { sure: 0 });
      dt = Math.min(Math.max(dt, 0), 0.1); if (motor.ayar.kalite !== sonAyarK) { sonAyarK = motor.ayar.kalite; if (KALITE[sonAyarK] && sonAyarK !== motor.kalite) kaliteAyarla(sonAyarK); } /* yalnız ayar DEĞİŞİNCE: elle verilen kaliteyi ezme */ if (isleme.boyutDegisti()) isleme.boyutla(); renderer.info.reset(); if (durus > 0) { durus -= dt; motor.zamanCarpani = 0.04; } else motor.zamanCarpani = 1; const ds = dt * motor.zamanCarpani; motor.zaman += ds;
      kam.once(dt); kamera.updateMatrixWorld(); motor._yakinUzak.value.set(kamera.near, kamera.far); ort.guncelle(dt); isiklar.guncelle(dt, kamera, motor.odak, motor.zaman); sular.guncelle(ds, kamera); par.guncelle(ds, kamera); izler.guncelle(ds); const fr = motor.sahne.fog.color; par.u.uOrtam.value.copy(ort.ortamRenk); par.u.fogColor.value.copy(fr); hava.u.fogColor.value.copy(fr);
      hava.guncelle(ds, ort.durum, motor.odak, kamera, ort.ortamRenk, isiklar.sanal, isleme.K); isleme.ciz(dt, !isitma && isindi && motor.ayar.uyarlamali !== false); sular.vp.value.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse); kam.sonra();
    },
    // Tümleşik (zayıf) ekran kartı mı? Ayar ekranı öneri göstermek için kullanabilir; motor kendiliğinden kalite değiştirmez, yalnız uyarlamalı çözünürlük uygular.
    get tumlesik() { return /Radeon\(TM\) Graphics|Vega \d+ Graphics|Intel.*(UHD|HD|Iris)|SwiftShader|Basic Render/i.test(motor.ekranKarti); }, get onerilenKalite() { return motor.tumlesik ? 'orta' : 'yuksek'; },
    istatistik() { const i = renderer.info; return { fps: Math.round(1000 / Math.max(isleme.ort, 0.01)), ms: +isleme.ort.toFixed(2), gpu: +isleme.gpu.toFixed(2), cagri: i.render.calls, ucgen: i.render.triangles, olcek: isleme.olcek, hafif: isleme.hafif, program: i.programs.length, geometri: i.memory.geometries, doku: i.memory.textures, kart: motor.ekranKarti }; },
    kapat() { yeniSahne(); sabit.removeFromParent(); for (const x of [kar, sular, par, hava, izler, isiklar, gok, isleme, varlik, arac]) x.kapat(); malzemeBosalt(); renderer.dispose(); },
  });
  yeniSahne(); kaliteAyarla(ayar.kalite || 'yuksek'); return motor;
}
