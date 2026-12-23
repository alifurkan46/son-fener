// Görüntü işleme: sahne -> AO -> (ışık hüzmesi + parlama + ton) -> SMAA + keskinlik. Uyarlamalı çözünürlük ve GPU süresi ölçümü.
import * as THREE from 'three';
import { EffectComposer, Pass, EffectPass, Effect, BloomEffect, SMAAEffect, SMAAPreset, EdgeDetectionMode, BlendFunction } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';

export const KALITE = {
  dusuk: { isik: 4, golge: 1024, spotGolge: 512, ao: null, yansima: 0, parcacik: 0.45, oran: 0.8, enAz: 0.5, parlama: 5, hizme: 0, smaa: SMAAPreset.LOW, yagmur: 0.4 },
  orta: { isik: 6, golge: 1536, spotGolge: 512, ao: ['Performance', true], yansima: 12, parcacik: 0.7, oran: 1, enAz: 0.55, parlama: 6, hizme: 0, smaa: SMAAPreset.MEDIUM, yagmur: 0.7 },
  yuksek: { isik: 8, golge: 2048, spotGolge: 1024, ao: ['Medium', true], yansima: 20, parcacik: 1, oran: 1, enAz: 0.6, parlama: 7, hizme: 18, smaa: SMAAPreset.HIGH, yagmur: 1 },
  ultra: { isik: 10, golge: 4096, spotGolge: 1024, ao: ['Medium', false], yansima: 30, parcacik: 1.3, oran: 1, enAz: 0.7, parlama: 8, hizme: 28, smaa: SMAAPreset.ULTRA, yagmur: 1.3 },
};

class SahnePass extends Pass {
  constructor(m) { super('SahnePass'); this.m = m; this.needsSwap = false; }
  render(r, giris) { r.setRenderTarget(this.renderToScreen ? null : giris); r.setClearColor(0x000000, 1); r.clear(true, true, false); r.render(this.m.sahne, this.m.kamera); }
}

class HizmeEffect extends Effect { // güneş/ay ışınları (ekran uzayı)
  constructor(tOnceki, n) {
    super('Hizme', `uniform sampler2D tOn; uniform vec3 uG; uniform vec3 uHr; uniform float uHg;
      void mainImage( const in vec4 ic, const in vec2 uv, out vec4 oc ) { vec3 t = vec3( 0.0 );
        if ( uHg > 0.001 ) { float j = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ); vec2 d = ( uG.xy - uv ) * 0.85; float g = 1.0, top = 0.0;
          for ( int i = 0; i < ADET; i ++ ) { vec2 q = uv + d * ( ( float( i ) + j ) / float( ADET ) ); vec4 s = textureLod( tOn, q, 1.0 );
            float yakin = max( 0.0, 1.0 - length( ( q - uG.xy ) * vec2( aspect, 1.0 ) ) * 2.4 ); t += step( 900.0, s.a ) * yakin * yakin * g * min( s.rgb, vec3( 2.0 ) ); top += g; g *= 0.955; }
          t *= uHr * uHg * uG.z / top; }
        oc = vec4( ic.rgb + t, ic.a ); }`,
    { blendFunction: BlendFunction.NORMAL, defines: new Map([['ADET', String(n)]]), uniforms: new Map([['tOn', tOnceki], ['uG', new THREE.Uniform(new THREE.Vector3())], ['uHr', new THREE.Uniform(new THREE.Color())], ['uHg', new THREE.Uniform(0)]]) });
  }
}
class RenkEffect extends Effect { // pozlama + ACES + renk düzeni. Çıkış: karekök (algısal), son geçiş geri açar.
  constructor() {
    super('Renk', `uniform float uPoz, uDoy, uKon, uSic, uKose, uCakma, uSolma; uniform vec3 uKarart;
      vec3 aces( vec3 c ) { c = mat3( 0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777 ) * c;
        c = ( c * ( c + 0.0245786 ) - 0.000090537 ) / ( c * ( 0.983729 * c + 0.4329510 ) + 0.238081 );
        return mat3( 1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602 ) * c; }
      void mainImage( const in vec4 ic, const in vec2 uv, out vec4 oc ) {
        vec3 c = max( ic.rgb, 0.0 ) * uPoz * 1.35; c *= 1.0 + uCakma * vec3( 0.55, 0.62, 0.8 ); c += uCakma * vec3( 0.012, 0.015, 0.022 );
        c *= vec3( 1.0 + uSic * 0.16, 1.0 + uSic * 0.02, 1.0 - uSic * 0.18 );
        vec2 q = uv - 0.5; c *= 1.0 - uKose * smoothstep( 0.18, 0.85, dot( q, q ) * 2.0 );
        c = clamp( aces( c ), 0.0, 1.0 ); float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
        c = mix( vec3( l ), c, uDoy ); vec3 g = sqrt( max( c, 0.0 ) ); g = clamp( ( g - 0.42 ) * uKon + 0.42, 0.0, 1.0 );
        g = mix( g, uKarart, uSolma ); oc = vec4( g, 1.0 ); }`,
    { blendFunction: BlendFunction.NORMAL, uniforms: new Map([['uPoz', 1], ['uDoy', 1], ['uKon', 1], ['uSic', 0], ['uKose', 0.35], ['uCakma', 0], ['uSolma', 0], ['uKarart', new THREE.Color(0)]].map(([a, v]) => [a, new THREE.Uniform(v)])) });
  }
}
class SonEffect extends Effect { // keskinlik + çok hafif gren (bantlaşmayı da önler) + isabet sapması
  constructor() {
    super('Son', `uniform float uKeskin, uGren, uSapma;
      void mainImage( const in vec4 ic, const in vec2 uv, out vec4 oc ) { vec3 c = ic.rgb;
        vec3 o = texture2D( inputBuffer, uv + vec2( texelSize.x, 0.0 ) ).rgb + texture2D( inputBuffer, uv - vec2( texelSize.x, 0.0 ) ).rgb + texture2D( inputBuffer, uv + vec2( 0.0, texelSize.y ) ).rgb + texture2D( inputBuffer, uv - vec2( 0.0, texelSize.y ) ).rgb;
        vec3 f = texture2D( inputBuffer, uv ).rgb - o * 0.25; c += clamp( f * uKeskin, -0.06, 0.06 );
        if ( uSapma > 0.001 ) { vec2 s = ( uv - 0.5 ) * uSapma * 0.02; c.r = mix( c.r, texture2D( inputBuffer, uv + s ).r, 0.9 ); c.b = mix( c.b, texture2D( inputBuffer, uv - s ).b, 0.9 ); }
        float n = fract( sin( dot( gl_FragCoord.xy + fract( time ) * 61.7, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - 0.5;
        c = max( c + n * uGren * ( 1.15 - c ), 0.0 ); oc = vec4( c * c, 1.0 ); }`,
    { blendFunction: BlendFunction.NORMAL, uniforms: new Map([['uKeskin', new THREE.Uniform(0.45)], ['uGren', new THREE.Uniform(0.018)], ['uSapma', new THREE.Uniform(0)]]) });
  }
}

const tamEkran = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); return g; };

export function islemeKur(motor) {
  const r = motor.renderer, gl = r.getContext(), ustSinir = () => Math.min(1, Math.max(0.4, +motor.ayar.olcek || 1)); let sonUst = 1;
  let com = null, ao = null, bloom, renk, son, hizme, smaa, K = KALITE.yuksek, olcek = 1, en = 1, boy = 1;
  // Sahnenin iki kopyası: opak (aynı kare: su kırılması, yumuşak parçacık) ve önceki (yarım boy + mip: ekran yansıması)
  const tRenk = { value: null }, tDerin = { value: null }, tOnceki = { value: null };
  let opakRT = null, onRT = null;
  const kSahne = new THREE.Scene(), kKam = new THREE.Camera();
  const kMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tR: { value: null }, tD: tDerin, uY: { value: 0.1 }, uU: { value: 1000 } }, vertexShader: 'varying vec2 vU; void main() { vU = position.xy * 0.5 + 0.5; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: `varying vec2 vU; uniform sampler2D tR, tD; uniform float uY, uU; void main() { float d = texture2D( tD, vU ).r; gl_FragColor = vec4( min( texture2D( tR, vU ).rgb, vec3( 60.0 ) ), d >= 0.999999 ? 5000.0 : uY * uU / ( uU - d * ( uU - uY ) ) ); }` });
  const kMesh = new THREE.Mesh(tamEkran(), kMat); kMesh.frustumCulled = false; kSahne.add(kMesh); kSahne.matrixWorldAutoUpdate = false;

  const kanca = (sira, fn) => { // çizim sırasının ortasında çalışan görünmez nesne
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)); g.userData.ortak = true;
    const m = new THREE.MeshBasicMaterial({ transparent: true, colorWrite: false, depthWrite: false, depthTest: false, fog: false }); m.userData.ortak = true;
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = sira; o.name = 'kanca'; o.onBeforeRender = (rr, s, k) => { if (k === motor.kamera) fn(); }; return o;
  };
  const kancalar = [
    kanca(-100000, () => {
      const rt = r.getRenderTarget(); if (!rt || !opakRT || rt.width !== opakRT.width || rt.height !== opakRT.height) return;
      const p = r.properties, src = p.get(rt).__webglFramebuffer, dst = p.get(opakRT).__webglFramebuffer; if (!src || !dst) return;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, src); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, dst);
      gl.blitFramebuffer(0, 0, rt.width, rt.height, 0, 0, rt.width, rt.height, gl.DEPTH_BUFFER_BIT | (motor._suVar ? gl.COLOR_BUFFER_BIT : 0), gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, src);
    }),
    kanca(9000, () => {
      const rt = r.getRenderTarget(); if (!rt || !onRT || rt === onRT) return;
      kMat.uniforms.tR.value = rt.texture; kMat.uniforms.uY.value = motor.kamera.near; kMat.uniforms.uU.value = motor.kamera.far;
      const g = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(onRT); r.render(kSahne, kKam); r.shadowMap.autoUpdate = g; r.setRenderTarget(rt);
    }),
  ];

  function boyutla() {
    sonUst = ustSinir();
    en = motor.canvas.clientWidth || innerWidth; boy = motor.canvas.clientHeight || innerHeight;
    const pr = Math.min(window.devicePixelRatio || 1, 1.5) * K.oran * olcek * ustSinir(); r.setPixelRatio(pr); com.setSize(en, boy, false);
    motor.kamera.aspect = en / boy; motor.kamera.updateProjectionMatrix();
    const d = r.getDrawingBufferSize(new THREE.Vector2()); opakRT?.dispose(); opakRT?.depthTexture?.dispose(); onRT?.dispose();
    const dt = new THREE.DepthTexture(d.x, d.y, THREE.FloatType); opakRT = new THREE.WebGLRenderTarget(d.x, d.y, { type: THREE.HalfFloatType, depthTexture: dt, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); r.initRenderTarget(opakRT);
    onRT = new THREE.WebGLRenderTarget(d.x >> 1, d.y >> 1, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); r.initRenderTarget(onRT);
    tRenk.value = opakRT.texture; tDerin.value = dt; tOnceki.value = onRT.texture; for (const t of [opakRT.texture, dt, onRT.texture]) t.userData = { ortak: true };
  }
  function kur(k) {
    K = k; com?.dispose(); ao = null; olcek = 1;
    com = new EffectComposer(r, { frameBufferType: THREE.HalfFloatType, multisampling: 0, stencilBuffer: false });
    com.addPass(new SahnePass(motor));
    if (K.ao) {
      ao = new N8AOPostPass(motor.sahne, motor.kamera, 4, 4); ao.configuration.transparencyAware = false; ao.configuration.halfRes = K.ao[1]; ao.setQualityMode(K.ao[0]);
      Object.assign(ao.configuration, { aoRadius: 1.6, distanceFalloff: 0.6, intensity: 2.4, gammaCorrection: false }); com.addPass(ao);
    } else { const p = new SahnePass(motor); p.render = () => {}; p.enabled = false; p.needsDepthTexture = true; com.addPass(p); }
    bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, mipmapBlur: true, luminanceThreshold: 0.95, luminanceSmoothing: 0.35, intensity: 0.8, radius: 0.72, levels: K.parlama });
    renk = new RenkEffect(); const l = [bloom, renk]; hizme = null;
    if (K.hizme) { hizme = new HizmeEffect(tOnceki, K.hizme); l.unshift(hizme); }
    com.addPass(new EffectPass(motor.kamera, ...l));
    smaa = new SMAAEffect({ preset: K.smaa, edgeDetectionMode: EdgeDetectionMode.COLOR }); smaa.edgeDetectionMaterial.edgeDetectionThreshold = 0.06; son = new SonEffect();
    com.addPass(new EffectPass(motor.kamera, smaa, son)); boyutla();
  }

  // ---- süre ölçümü ----
  const zu = gl.getExtension('EXT_disjoint_timer_query_webgl2'); const sorgu = [], son5 = []; let gpu = 0, acik = null, kareler = [], ort = 16, sonDeg = 0, zaman = 0, iyi = 0, kotu = 0, sonKare = 0, hafif = false;
  const olcBas = () => { if (!zu || sorgu.length > 6) return; acik = gl.createQuery(); gl.beginQuery(zu.TIME_ELAPSED_EXT, acik); };
  const olcSon = () => {
    if (acik) { gl.endQuery(zu.TIME_ELAPSED_EXT); sorgu.push(acik); acik = null; }
    while (sorgu.length && gl.getQueryParameter(sorgu[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = sorgu.shift(), bozuk = gl.getParameter(zu.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q);
      if (!bozuk && ns > 0) { son5.push(ns / 1e6); if (son5.length > 9) son5.shift(); const o = [...son5].sort((a, b) => a - b)[son5.length >> 1]; gpu = gpu ? gpu * 0.85 + o * 0.15 : o; } // ortanca: derleme/ısınma sıçramaları sonucu bozmasın
    }
  };
  function uyarla(dt) { // GPU süresi (yoksa kare süresi) hedefin üstündeyse küçült, rahatsa büyüt
    zaman += dt; if (dt > 0.25) return;
    const ms = zu && gpu ? gpu : ort, ust = 14.2, alt = zu && gpu ? 10.2 : 11.5;
    kotu = ms > ust ? kotu + dt : 0; iyi = ms < alt ? iyi + dt : 0;
    // İkinci basamak: çözünürlük tabandayken hâlâ yetişmiyorsa ortam gölgesini bırak (derleme gerektirmez), belirgin rahatlayınca geri al
    if (kotu > 1.5 && olcek <= K.enAz && !hafif && ao) { hafif = true; ao.enabled = false; sonDeg = zaman; kotu = 0; return; }
    if (hafif && iyi > 8 && olcek >= 0.85) { hafif = false; if (ao) ao.enabled = true; sonDeg = zaman; iyi = 0; return; }
    if (kotu > 0.7 && olcek > K.enAz && zaman - sonDeg > 1) { olcek = Math.max(K.enAz, +(olcek - (ms > 22 ? 0.2 : 0.1)).toFixed(2)); sonDeg = zaman; kotu = 0; boyutla(); }
    else if (iyi > 4 && olcek < 1 && zaman - sonDeg > 6) { olcek = Math.min(1, +(olcek + 0.05).toFixed(2)); sonDeg = zaman; iyi = 0; boyutla(); }
  }
  return {
    kur, boyutla, kancalar, tRenk, tDerin, tOnceki, get K() { return K; }, get com() { return com; }, get ao() { return ao; }, get renk() { return renk; }, get bloom() { return bloom; }, get son() { return son; }, get hizme() { return hizme; },
    get olcek() { return olcek; }, get hafif() { return hafif; }, get gpu() { return gpu; }, get ort() { return ort; }, boyutDegisti: () => (motor.canvas.clientWidth || innerWidth) !== en || (motor.canvas.clientHeight || innerHeight) !== boy || ustSinir() !== sonUst,
    sahneDegisti() { if (ao) ao.scene = motor.sahne; },
    ciz(dt, uyar) { const an = performance.now(); if (sonKare) kareler.push(Math.min((an - sonKare) / 1000, 1)); sonKare = an; if (kareler.length > 90) kareler.shift(); if (kareler.length) ort = (kareler.reduce((a, b) => a + b, 0) / kareler.length) * 1000; olcBas(); com.render(dt); olcSon(); if (uyar) uyarla(dt); },
    olcumSifirla() { gpu = 0; son5.length = 0; kareler = []; ort = 16; kotu = iyi = 0; sonDeg = zaman; }, olcekle(x) { olcek = x; boyutla(); },
    kapat() { com.dispose(); opakRT?.dispose(); opakRT?.depthTexture?.dispose(); onRT?.dispose(); kMat.dispose(); kMesh.geometry.dispose(); for (const k of kancalar) { k.geometry.dispose(); k.material.dispose(); } },
  };
}
