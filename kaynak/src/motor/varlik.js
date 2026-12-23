// Varlıklar: GLB paketleri, HDR, normal haritaları. Sayfaya gömülü (#v:dosya) ya da fetch ile. Bir kez çözülür, oyunlar arasında paylaşılır.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { yamala, ekle, dunyaVar, gurultuDokusu } from './genel.js';

async function baytlar(dosya, taban) {
  const e = document.getElementById('v:' + dosya);
  if (e) { const s = e.textContent; if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s).buffer; const b = atob(s), n = b.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u.buffer; }
  const c = await fetch(taban + dosya); if (!c.ok) throw new Error(`varlık yüklenemedi: ${dosya} (${c.status})`); return c.arrayBuffer();
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3();
// Yerleşim: Matrix4 | [x, y, z, yaw?, ölçek?] | { p, yaw, olcek (sayı|[x,y,z]), egim }
export function matris(y, hedef = new THREE.Matrix4()) {
  if (y.isMatrix4) return hedef.copy(y); if (y.isObject3D) { y.updateMatrixWorld(); return hedef.copy(y.matrixWorld); }
  const d = Array.isArray(y), p = d ? y : y.p || [0, 0, 0], a = d ? y[3] || 0 : y.yaw || 0, o = (d ? y[4] : y.olcek) ?? 1; _p.set(p[0] ?? p.x, p[1] ?? p.y, p[2] ?? p.z); _e.set((!d && y.egim?.[0]) || 0, a, (!d && y.egim?.[1]) || 0, 'YXZ');
  return hedef.compose(_p, _q.setFromEuler(_e), Array.isArray(o) ? _s.set(...o) : _s.setScalar(o));
}
// Parçaları (sıkıştırılmış tamsayı köşeler dahil) tek geometriye pişir. parca: { g, m, renk?, mr? }
export function birlestir(parcalar, { uv = true, renk = false } = {}) {
  let nv = 0, ni = 0; for (const { g } of parcalar) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(nv * 3), Nn = new Float32Array(nv * 3), U = uv && new Float32Array(nv * 2), C = renk && new Float32Array(nv * 3), M = renk && new Float32Array(nv * 2), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, q = 0; const nm = new THREE.Matrix3();
  for (const { g, m, renk: c, mr } of parcalar) {
    const a = g.attributes, n = a.position.count, ters = m && m.determinant() < 0; if (m) nm.getNormalMatrix(m);
    for (let i = 0; i < n; i++) { _v.fromBufferAttribute(a.position, i); if (m) _v.applyMatrix4(m); _v.toArray(P, (v + i) * 3); if (a.normal) { _v.fromBufferAttribute(a.normal, i); if (m) _v.applyMatrix3(nm); _v.normalize().toArray(Nn, (v + i) * 3); } if (U && a.uv) { U[(v + i) * 2] = a.uv.getX(i); U[(v + i) * 2 + 1] = a.uv.getY(i); } if (C) { C.set(c || [1, 1, 1], (v + i) * 3); M.set(mr || [0, 0.6], (v + i) * 2); } }
    const k = g.index ? g.index.count : n; for (let i = 0; i < k; i++) { const j = ters ? i - (i % 3) + (2 - (i % 3)) : i; I[q + i] = v + (g.index ? g.index.getX(j) : j); } v += n; q += k;
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); if (U) o.setAttribute('uv', new THREE.BufferAttribute(U, 2)); if (C) { o.setAttribute('color', new THREE.BufferAttribute(C, 3)); o.setAttribute('aMR', new THREE.BufferAttribute(M, 2)); } o.setIndex(new THREE.BufferAttribute(I, 1)); o.computeBoundingSphere(); o.computeBoundingBox(); return o;
}
// Düz paletli KayKit yüzeylerine ince renk/pürüz oynaması (plastik görünmesin)
export function zenginlestir(m) {
  return yamala(m, 'zengin', (s) => { dunyaVar(s, true); s.uniforms.tG = { value: gurultuDokusu() }; s.fragmentShader = ekle(s.fragmentShader, '#include <common>', 'uniform sampler2D tG;');
    s.fragmentShader = ekle(s.fragmentShader, '#include <roughnessmap_fragment>', `{ vec3 w = abs( normalize( vSfN ) ); vec2 q = w.y > 0.6 ? vSfW.xz : ( w.x > w.z ? vSfW.zy : vSfW.xy ); float a = texture2D( tG, q * 0.13 ).r, b = texture2D( tG, q * 0.61 ).a, c = texture2D( tG, q * 2.3 ).r; diffuseColor.rgb *= 0.74 + 0.3 * a + 0.16 * b + 0.10 * c; roughnessFactor = clamp( roughnessFactor + 0.18 + ( b - 0.5 ) * 0.4 + ( c - 0.5 ) * 0.18, 0.12, 1.0 ); }`); });
}

export function varlikKur(motor) {
  const depo = new Map(), sozler = new Map(), hdrler = new Map(), nrmler = new Map(); const yukleyici = new GLTFLoader(); yukleyici.setMeshoptDecoder(MeshoptDecoder); const aniso = Math.min(8, motor.renderer.capabilities.getMaxAnisotropy()); const uyari = new Set();
  let taban = motor.ayar.varlikYolu || window.__varlikTaban || 'varlik/';
  async function glb(ad) {
    const b = await baytlar(ad + '.glb', taban), gl = await yukleyici.parseAsync(b, ''); const mat = new Set();
    gl.scene.updateMatrixWorld(true); gl.scene.traverse((o) => { if (o.geometry) o.geometry.userData.ortak = true; if (o.material) mat.add(o.material); });
    for (const m of mat) { m.userData.ortak = true; if (m.map) { m.map.anisotropy = aniso; m.map.userData.ortak = true; } }
    const d = { ad, gltf: gl, sahne: gl.scene, klipler: gl.animations, parcalar: new Map(), matlar: mat };
    if (!/^(k_|o_|t_|animasyon)/.test(ad)) {
      for (const m of mat) { m.envMapIntensity = 1; zenginlestir(m); }
      for (const k of gl.scene.children) { const l = []; const ters = new THREE.Matrix4().copy(k.matrixWorld).invert(); k.traverse((o) => { if (o.isMesh) l.push({ g: o.geometry, mat: o.material, m: new THREE.Matrix4().multiplyMatrices(ters, o.matrixWorld) }); }); d.parcalar.set(k.userData.name || k.name, l); }
    }
    return d;
  }
  async function tek(ad) {
    if (depo.has(ad) || hdrler.has(ad) || nrmler.has(ad)) return; if (sozler.has(ad)) return sozler.get(ad);
    const s = (async () => {
      if (ad.startsWith('hdr_')) { const e = new EXRLoader().parse(await baytlar(ad + '.exr', taban)); const t = new THREE.DataTexture(e.data, e.width, e.height, e.format, e.type); t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.mapping = THREE.EquirectangularReflectionMapping; t.flipY = false; t.needsUpdate = true; t.userData = { ortak: true }; hdrler.set(ad, t); }
      else if (ad.startsWith('nrm_')) { const b = await createImageBitmap(new Blob([await baytlar(ad + '.webp', taban)], { type: 'image/webp' })); const c = document.createElement('canvas'); c.width = c.height = 512; c.getContext('2d').drawImage(b, 0, 0, 512, 512); b.close(); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.colorSpace = THREE.NoColorSpace; t.userData.ortak = true; nrmler.set(ad, t); }
      else depo.set(ad, await glb(ad));
    })().finally(() => sozler.delete(ad)); sozler.set(ad, s); return s;
  }
  const paketAl = (p) => { const d = depo.get(p); if (!d) throw new Error(`paket yüklenmemiş: ${p} (önce motor.varlik.yukle)`); return d; };
  const parca = (p, ad) => { const l = paketAl(p).parcalar.get(ad); if (!l) throw new Error(`model yok: ${p}/${ad}`); return l; };
  const V = {
    async yukle(adlar, ilerleme) { const l = [...new Set([].concat(adlar))]; let n = 0; ilerleme?.(0); await Promise.all(l.map((a) => tek(a).then(() => { n++; ilerleme?.(n / l.length); }))); },
    var: (p) => depo.has(p), paket: paketAl, adlar: (p) => [...paketAl(p).parcalar.keys()], get taban() { return taban; }, set taban(x) { taban = x; },
    al(p, ad, { golge = true, mat = null } = {}) { const l = parca(p, ad); const yap = (q) => { const o = new THREE.Mesh(q.g, mat || q.mat); o.castShadow = golge; o.receiveShadow = true; o.matrixAutoUpdate = false; o.matrix.copy(q.m); o.matrixWorldNeedsUpdate = true; return o; }; const k = new THREE.Group(); k.name = ad; for (const q of l) k.add(yap(q)); return k; },
    yigin(p, ad, matrisler, { golge = true, mat = null, dinamik = false } = {}) { const l = parca(p, ad), k = new THREE.Group(); k.name = ad; k.yigin = [];
      for (const q of l) { const o = new THREE.InstancedMesh(q.g, mat || q.mat, matrisler.length); if (dinamik) o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); matrisler.forEach((m, i) => o.setMatrixAt(i, matris(m, _m).multiply(q.m))); o.castShadow = golge; o.receiveShadow = true; o.computeBoundingSphere(); if (dinamik) o.frustumCulled = false; o.userData.yerel = q.m; k.add(o); k.yigin.push(o); }
      k.koy = (i, m) => { for (const o of k.yigin) { o.setMatrixAt(i, matris(m, _m).multiply(o.userData.yerel)); o.instanceMatrix.needsUpdate = true; } }; k.adet = (n) => { for (const o of k.yigin) o.count = n; }; return k; },
    // Aynı paketten birçok farklı DURAĞAN modeli az sayıda çizime indirir. liste: [{ ad, p, yaw, olcek }]. hucre: kamera dışını elemek için bölme boyu (m)
    sahnele(p, liste, { hucre = 24, golge = true, mat = null } = {}) { const h = new Map(); for (const y of liste) { const m = matris(y), a = Math.floor(m.elements[12] / hucre) + ',' + Math.floor(m.elements[14] / hucre); if (!h.has(a)) h.set(a, []); for (const q of parca(p, y.ad)) h.get(a).push({ g: q.g, m: new THREE.Matrix4().multiplyMatrices(m, q.m), mat: q.mat }); }
      const k = new THREE.Group(); k.name = 'sahnele:' + p; for (const l of h.values()) { const o = new THREE.Mesh(birlestir(l), mat || l[0].mat); o.castShadow = golge; o.receiveShadow = true; o.matrixAutoUpdate = false; k.add(o); } return k; },
    olcu(p, ad) { const k = new THREE.Box3(), b = new THREE.Box3(); for (const q of parca(p, ad)) { q.g.boundingBox || q.g.computeBoundingBox(); k.union(b.copy(q.g.boundingBox).applyMatrix4(q.m)); } return [k.min.toArray(), k.max.toArray()]; },
    malzeme: (p) => [...paketAl(p).matlar][0],
    hdr(ad, sessiz = false) { const t = hdrler.get(ad.startsWith('hdr_') ? ad : 'hdr_' + ad); if (!t && !sessiz && !uyari.has(ad)) { uyari.add(ad); console.warn('HDR yüklenmemiş', ad); } return t; },
    normal(ad) { const a = ad.startsWith('nrm_') ? ad : 'nrm_' + ad; return nrmler.get(a); },
    // Birleştirme için ham parça: { g, m, mat }[]
    parca, birlestir, matris, depo,
    kapat() { for (const d of depo.values()) { d.sahne.traverse((o) => { o.geometry?.dispose(); }); for (const m of d.matlar) { m.map?.dispose(); m.dispose(); } } depo.clear(); for (const t of [...hdrler.values(), ...nrmler.values()]) t.dispose(); hdrler.clear(); nrmler.clear(); },
  };
  return V;
}

// Arabalar (o_* oyuncu, t_* trafik): gövde boyası, camlar, farlar, 4 teker. Ön taraf -Z (bakis(yaw) ile aynı yön).
export function aracKur(motor) {
  const kalip = new Map(); const MR = (m) => [m.metalness, m.roughness];
  const mrYama = (m) => yamala(m, 'mr', (s) => { s.vertexShader = ekle(s.vertexShader, '#include <common>', 'attribute vec2 aMR; varying vec2 vMR;'); s.vertexShader = ekle(s.vertexShader, '#include <begin_vertex>', 'vMR = aMR;'); s.fragmentShader = ekle(s.fragmentShader, '#include <common>', 'varying vec2 vMR;'); s.fragmentShader = ekle(s.fragmentShader, '#include <metalnessmap_fragment>', 'metalnessFactor = vMR.x; roughnessFactor = vMR.y;'); });
  let ortakMat = null;
  function hazirla(ad) {
    if (kalip.has(ad)) return kalip.get(ad); const d = motor.varlik.paket(ad); const oy = ad.startsWith('o_'); ortakMat ||= { diger: mrYama(new THREE.MeshStandardMaterial({ vertexColors: true })), cam: new THREE.MeshStandardMaterial({ color: 0x0a1016, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.72 }) }; for (const m of Object.values(ortakMat)) m.userData.ortak = true;
    const G = { boya: [], diger: [], cam: [], far: [], stop: [], doku: [] }, tek = [], don = new THREE.Matrix4().makeRotationY(Math.PI), t = {};
    d.sahne.traverse((o) => { if (!o.isMesh) return; const mt = o.material, a = mt.name.toLowerCase(); if (a === 'shadow') return; let tk = null; for (let q = o; q; q = q.parent) { const w = /^wheel_(\w\w)$/i.exec(q.userData.name || q.name); if (w) tk = [w[1].toLowerCase(), q]; }
      const c = mt.color ? [mt.color.r, mt.color.g, mt.color.b] : [1, 1, 1];
      if (tk) { const [k, dg] = tk; const y = (t[k] ||= { l: [], p: new THREE.Vector3().setFromMatrixPosition(dg.matrixWorld), mat: mt.map ? mt : null }); y.l.push({ g: o.geometry, m: new THREE.Matrix4().makeTranslation(-y.p.x, -y.p.y, -y.p.z).multiply(o.matrixWorld).premultiply(don), renk: c, mr: a === 'rim' || a === 'chrome' ? [0.9, 0.28] : MR(mt) }); return; }
      const p = { g: o.geometry, m: new THREE.Matrix4().multiplyMatrices(don, o.matrixWorld), renk: c, mr: a === 'chrome' ? [0.95, 0.2] : MR(mt) }; const nm = (o.userData.name || o.name).toLowerCase() + (o.parent?.userData.name || '').toLowerCase();
      if (a === 'paint' && oy) { G.boya.push(p); G.boyaRenk = mt.color; } else if (a === 'glass') G.cam.push(p); else if (a === 'headlight' || a === 'lamp') G.far.push(p); else if (a === 'taillight') G.stop.push(p); else if (mt.map) { (/headlights/.test(nm) ? G.far : /taillights/.test(nm) ? G.stop : G.doku).push(p); G.dokuMat = mt; } else G.diger.push(p); });
    const K = { oy, boyaRenk: G.boyaRenk?.clone(), dokuMat: G.dokuMat, geo: {}, teker: {} }; for (const a of ['boya', 'diger', 'cam', 'far', 'stop', 'doku']) if (G[a].length) { K.geo[a] = birlestir(G[a], { renk: a === 'diger' || a === 'far' || a === 'stop' }); K.geo[a].userData.ortak = true; }
    for (const k in t) { const g = birlestir(t[k].l, { renk: true }); g.userData.ortak = true; K.teker[k] = { g, p: t[k].p.clone().applyMatrix4(don), mat: t[k].mat }; } if (K.dokuMat) { K.dokuMat.roughness = 0.42; K.dokuMat.metalness = 0.15; }
    const kt = new THREE.Box3(); for (const a in K.geo) kt.union(K.geo[a].boundingBox); K.olcu = [kt.min.toArray(), kt.max.toArray()]; kalip.set(ad, K); return K;
  }
  // -> { kok, teker:{fl,fr,rl,rr}, govde, don(radyan), direksiyon(aci), fren(0|1), far(0..1), boya(renk), yatir(x,z), kapat() }
  function arac(ad, { renk = null, golge = true } = {}) {
    const K = hazirla(ad), kok = new THREE.Group(), govde = new THREE.Group(); kok.name = ad; kok.add(govde); const ozel = []; const ek = (g, m, gl = golge) => { const o = new THREE.Mesh(g, m); o.castShadow = gl; o.receiveShadow = true; govde.add(o); return o; };
    let bm = null; if (K.geo.boya) { bm = new THREE.MeshPhysicalMaterial({ color: renk ?? K.boyaRenk, roughness: 0.34, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.06 }); ozel.push(bm); ek(K.geo.boya, bm); }
    if (K.geo.doku) { let m = K.dokuMat; if (renk != null) { m = m.clone(); m.userData = {}; m.color.set(renk); bm = m; ozel.push(m); } ek(K.geo.doku, m); } if (K.geo.diger) ek(K.geo.diger, ortakMat.diger); if (K.geo.cam) ek(K.geo.cam, ortakMat.cam, false);
    const fm = new THREE.MeshStandardMaterial({ color: 0x99a0a8, emissive: 0xeaf2ff, emissiveIntensity: 0, roughness: 0.2 }), sm = new THREE.MeshStandardMaterial({ color: 0x400406, emissive: 0xff1420, emissiveIntensity: 0.6, roughness: 0.25 }); ozel.push(fm, sm); if (K.geo.far) ek(K.geo.far, fm, false); if (K.geo.stop) ek(K.geo.stop, sm, false);
    const teker = {}, yon = {}; for (const k in K.teker) { const t = K.teker[k], y = new THREE.Group(), o = new THREE.Mesh(t.g, t.mat || ortakMat.diger); y.position.copy(t.p); o.castShadow = golge; o.receiveShadow = true; y.add(o); kok.add(y); teker[k] = o; yon[k] = y; }
    const yc = K.teker.fl ? K.teker.fl.p.y : 0.33; let ac = 0;
    return { kok, govde, teker, yon, olcu: K.olcu, yaricap: yc, don(a) { ac = (ac + a) % (Math.PI * 200); for (const k in teker) teker[k].rotation.x = -ac; }, direksiyon(a) { for (const k of ['fl', 'fr']) if (yon[k]) yon[k].rotation.y = a; }, far(x) { fm.emissiveIntensity = x * 7; }, fren(x) { sm.emissiveIntensity = 0.6 + x * 6; }, boya(c) { bm?.color.set(c); }, yatir(x = 0, z = 0, y = 0) { govde.rotation.set(x, 0, z); govde.position.y = y; }, kapat() { kok.removeFromParent(); for (const m of ozel) m.dispose(); } };
  }
  arac.olcu = (ad) => hazirla(ad).olcu; arac.kapat = () => { for (const K of kalip.values()) { for (const a in K.geo) K.geo[a].dispose(); for (const a in K.teker) K.teker[a].g.dispose(); } kalip.clear(); if (ortakMat) for (const m of Object.values(ortakMat)) m.dispose(); }; return arac;
}
