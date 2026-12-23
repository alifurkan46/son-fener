// Işıklar: gölgeli güneş/ay, dolgu, sabit sayıda gerçek ışık + sınırsız sanal ışık (havuz), ışık hüzmesi.
import * as THREE from 'three';
import { v3, kis, G, SIS_GLSL, gurultuDokusu } from './genel.js';

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
const KANDELA = 14;

export function isikKur(motor) {
  const kok = new THREE.Group(); kok.name = 'isiklar';
  const gunes = new THREE.DirectionalLight(0xffffff, 1); gunes.castShadow = true; gunes.shadow.bias = -0.0004; gunes.shadow.normalBias = 0.035;
  gunes.shadow.camera.near = 1; gunes.shadow.camera.far = 220; kok.add(gunes, gunes.target);
  const dolgu = new THREE.HemisphereLight(0xffffff, 0x222222, 1); kok.add(dolgu);
  let nokta = [], spot = [], gNokta = null; const sanal = new Set(); const huzmeler = new Set();

  function kur(K) { // kaliteye göre gerçek ışık sayısı (yalnız kalite değişince gölgelendiriciler yeniden derlenir)
    for (const s of [...nokta, ...spot, ...(gNokta ? [gNokta] : [])]) { kok.remove(s.l); s.l.target && kok.remove(s.l.target); s.l.dispose(); if (s.v) s.v._yuva = null; }
    nokta = Array.from({ length: K.isik }, () => ({ l: new THREE.PointLight(0xffffff, 0, 10, 2), v: null, s: 0 }));
    spot = Array.from({ length: 2 }, () => { const l = new THREE.SpotLight(0xffffff, 0, 20, 0.5, 0.5, 2); l.castShadow = true; l.shadow.mapSize.setScalar(K.spotGolge); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03; l.shadow.camera.near = 0.15; l.shadow.radius = 2.2; return { l, v: null, s: 0 }; });
    const gl = new THREE.PointLight(0xffffff, 0, 10, 2); gl.castShadow = true; gl.shadow.mapSize.setScalar(K.spotGolge / 2); gl.shadow.bias = -0.002; gl.shadow.normalBias = 0.05; gl.shadow.camera.near = 0.1; gl.shadow.radius = 2; gNokta = { l: gl, v: null, s: 0 };
    for (const s of nokta) kok.add(s.l); for (const s of spot) kok.add(s.l, s.l.target); kok.add(gl);
    for (const s of [...spot, gNokta]) { s.l.shadow.autoUpdate = false; s.l.shadow.needsUpdate = true; }
    gunes.shadow.mapSize.setScalar(K.golge); gunes.shadow.map?.dispose(); gunes.shadow.map = null; gunes.shadow.radius = K.golge >= 2048 ? 2.4 : 1.6;
  }

  function isik({ p, renk = 0xffb060, guc = 1, menzil = 9, titrek = 0, golge = false, yon = null, aci = 0.5, yumusak = 0.6, oncelik = 1 } = {}) {
    const v = { p, yon, guc, menzil, titrek: titrek === true ? 0.35 : +titrek || 0, golge, aci, yumusak, oncelik, acik: true, _renk: new THREE.Color(renk), _t: Math.random() * 99, _w: new THREE.Vector3(), _yuva: null,
      get renk() { return this._renk; }, set renk(c) { this._renk.set(c); }, kapat() { sanal.delete(v); v.olu = true; } };
    sanal.add(v); return v;
  }
  const havuz = (yuvalar, adaylar, dt) => {
    const sec = adaylar.sort((x, y) => y._puan - x._puan).slice(0, yuvalar.length);
    for (const s of yuvalar) if (s.v && (s.v.olu || !sec.includes(s.v) || s.v._yuva !== s)) { s.s -= dt * 7; if (s.s <= 0 || s.v.olu) { if (s.v._yuva === s) s.v._yuva = null; s.v = null; s.s = 0; } }
    for (const v of sec) if (!yuvalar.includes(v._yuva)) { const s = yuvalar.find((y) => !y.v); if (!s) break; s.v = v; v._yuva = s; s.s = v._yeni ? 0.02 : 0.6; }
    for (const s of yuvalar) if (s.v && sec.includes(s.v)) s.s = Math.min(1, s.s + dt * 7);
  };
  const titre = (v, t) => 1 - v.titrek * (0.5 + 0.28 * Math.sin(t * 11.3 + v._t) + 0.22 * Math.sin(t * 23.7 + v._t * 3.1) * Math.sin(t * 5.1 + v._t));

  function guncelle(dt, kamera, odak, t) {
    const A = [], S = [], GN = []; kamera.getWorldDirection(_b);
    for (const v of sanal) {
      v3(v.p, v._w); v._yeni = true;
      if (!v.acik || v.guc <= 0.001) { if (v._yuva) { v._yuva.v = null; v._yuva.s = 0; v._yuva = null; } continue; }
      const m = Math.min(v._w.distanceTo(odak), v._w.distanceTo(kamera.position) * 0.8);
      const arka = _a.copy(v._w).sub(kamera.position).dot(_b) < -v.menzil ? 0.05 : 1;
      v._puan = (v.oncelik * v.guc * v.menzil * arka * (v._yuva ? 1.3 : 1)) / (1 + m * m * 0.03 + m * 0.1);
      (v.yon ? S : v.golge ? GN : A).push(v);
    }
    havuz(spot, S, dt); havuz([gNokta], GN, dt);
    for (const v of S) if (!v._yuva || nokta.includes(v._yuva)) A.push(v); // yuva bulamayanlar gölgesiz nokta ışık olur
    for (const v of GN) if (!v._yuva || nokta.includes(v._yuva)) A.push(v);
    havuz(nokta, A, dt);
    for (const s of nokta) {
      const v = s.v; if (!v) { s.l.intensity = 0; continue; }
      s.l.position.copy(v._w); if (v.yon) s.l.position.addScaledVector(v3(v.yon, _a).normalize(), v.menzil * 0.22);
      s.l.color.copy(v._renk); s.l.distance = v.menzil * (v.yon ? 0.6 : 1); s.l.intensity = v.guc * KANDELA * s.s * titre(v, t);
    }
    for (const s of spot) {
      const v = s.v, g = s.l.shadow; g.autoUpdate = !!v; if (!v) { s.l.intensity = 0; continue; }
      s.l.position.copy(v._w); s.l.target.position.copy(v._w).add(v3(v.yon, _a)); s.l.target.updateMatrixWorld();
      s.l.color.copy(v._renk); s.l.distance = v.menzil; s.l.angle = v.aci; s.l.penumbra = v.yumusak; s.l.intensity = v.guc * KANDELA * 2.2 * s.s * titre(v, t);
    }
    { const s = gNokta, v = s.v; s.l.shadow.autoUpdate = !!v; if (!v) s.l.intensity = 0; else { s.l.position.copy(v._w); s.l.color.copy(v._renk); s.l.distance = v.menzil; s.l.intensity = v.guc * KANDELA * s.s * titre(v, t); } }
    for (const h of huzmeler) h._guncelle(kamera, t);
  }

  // Gölge kamerası odağı izler; doku pikseline oturtulur ki gölgeler titremesin.
  function gunesYerlestir(yon, alan, odak) {
    const c = gunes.shadow.camera, r = alan / 2;
    if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
    const px = alan / gunes.shadow.mapSize.x; const z = _a.copy(yon).normalize(), x = _b.crossVectors(Math.abs(z.y) > 0.99 ? _c.set(0, 0, 1) : Y, z).normalize(), y = _c.crossVectors(z, x);
    const u = Math.round(odak.dot(x) / px) * px, w = Math.round(odak.dot(y) / px) * px, d = odak.dot(z);
    gunes.target.position.set(0, 0, 0).addScaledVector(x, u).addScaledVector(y, w).addScaledVector(z, d);
    gunes.position.copy(gunes.target.position).addScaledVector(z, 110); gunes.target.updateMatrixWorld(); gunes.updateMatrixWorld();
  }

  // Görünür ışık hüzmesi (deniz feneri, el feneri, araba farı). Gerçek ışık vermez; motor.isik ile birlikte kullan.
  const hGeo = new THREE.CylinderGeometry(1, 1, 1, 28, 12, true).rotateX(-Math.PI / 2).translate(0, 0, 0.5); hGeo.userData.ortak = true; // z: 0 -> 1
  const hMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uRenk: { value: new THREE.Color() }, uGuc: { value: 1 }, uUz: { value: 10 }, uR: { value: new THREE.Vector2(0.1, 3) }, uZ: { value: 0 }, tG: { value: gurultuDokusu() }, tDerin: { value: null }, uYakin: { value: 0.1 }, uUzak: { value: 1000 }, sfG: { value: G } },
    vertexShader: `uniform float uUz; uniform vec2 uR; varying float vS; varying vec3 vN, vV, vW; varying float vZ;
      void main() { float r = mix( uR.x, uR.y, position.z ); vS = position.z; vec3 p = vec3( position.xy * r, position.z * uUz );
        vec4 w = modelMatrix * vec4( p, 1.0 ); vW = w.xyz; vec4 mv = viewMatrix * w; vV = -mv.xyz; vZ = -mv.z;
        vN = mat3( viewMatrix ) * mat3( modelMatrix ) * vec3( position.xy, -( uR.y - uR.x ) / uUz ); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uRenk; uniform float uGuc, uZ, uYakin, uUzak; uniform sampler2D tG, tDerin; varying float vS; varying vec3 vN, vV, vW; varying float vZ; ${SIS_GLSL}
      void main() { float f = abs( dot( normalize( vN ), normalize( vV ) ) );
        float a = pow( f, 2.2 ) * pow( 1.0 - vS, 1.6 ) * smoothstep( 0.0, 0.03, vS );
        float n = texture2D( tG, vW.xz * 0.045 + vec2( uZ * 0.02, vW.y * 0.06 ) ).r * texture2D( tG, vW.zy * 0.11 - uZ * 0.013 ).a;
        a *= 0.45 + 1.7 * n;
        float dz = texture2D( tDerin, gl_FragCoord.xy / vec2( textureSize( tDerin, 0 ) ) ).r; float sz = uYakin * uUzak / ( uUzak - dz * ( uUzak - uYakin ) );
        a *= smoothstep( 0.0, 1.2, sz - vZ ) * smoothstep( 0.2, 2.0, vZ );
        gl_FragColor = vec4( uRenk * a * uGuc, 1.0 ); }`,
  }); hMat.userData.ortak = true;
  function huzme({ p, yon = [0, 0, -1], renk = 0xfff0c8, guc = 1, uzunluk = 14, aci = 0.35, bas = 0.08 } = {}) {
    const m = hMat.clone(); for (const a of ['tG', 'sfG']) m.uniforms[a] = hMat.uniforms[a]; m.uniforms.tDerin = motor._opak.tDerin; m.userData = {};
    const mesh = new THREE.Mesh(hGeo, m); mesh.frustumCulled = false; mesh.renderOrder = 60; motor.sahne.add(mesh);
    const h = { p, yon, guc, uzunluk, aci, acik: true, mesh, renk: new THREE.Color(renk), kapat() { huzmeler.delete(h); mesh.removeFromParent(); m.dispose(); },
      _guncelle(kamera, t) { mesh.visible = h.acik && h.guc > 0.001; if (!mesh.visible) return; v3(h.p, mesh.position); v3(h.yon, _a).normalize(); mesh.quaternion.setFromUnitVectors(_c.set(0, 0, 1), _a);
        const u = m.uniforms; u.uRenk.value.set(h.renk); u.uGuc.value = h.guc * 0.55; u.uUz.value = h.uzunluk; u.uR.value.set(bas, bas + Math.tan(h.aci) * h.uzunluk); u.uZ.value = t; u.uYakin.value = kamera.near; u.uUzak.value = kamera.far; } };
    huzmeler.add(h); return h;
  }
  return { kok, gunes, dolgu, kur, isik, huzme, guncelle, gunesYerlestir, sanal,
    temizle() { for (const v of sanal) { v.olu = true; if (v._yuva) { v._yuva.v = null; v._yuva.s = 0; v._yuva = null; } } sanal.clear(); for (const h of [...huzmeler]) h.kapat(); },
    kapat() { this.temizle(); hGeo.dispose(); hMat.dispose(); for (const s of [...nokta, ...spot, gNokta]) s.l.dispose(); gunes.dispose(); dolgu.dispose(); } };
}
