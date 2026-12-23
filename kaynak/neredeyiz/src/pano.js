// 360° görüntü gezgini: tek üçgenlik WebGL2 çizimi. Görüntü önce küçük, sonra keskin hâliyle gelir.
const KOSE = `#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
const RENK = `#version 300 es
precision highp float;
uniform sampler2D A, B; uniform vec2 ekran; uniform float yaw, pitch, tanY, karis, yonA, yonB, koyu; out vec4 c;
const float PI = 3.14159265358979;
vec4 oku(sampler2D t, float boylam, float enlem, float yon){
  float u = 0.5 + (boylam - yon) / (2.0 * PI), v = 0.5 - enlem / PI, w = fract(u + 0.5) - 0.5;
  // Dikiş yerinde türev sıçramasın: iki açılımdan yumuşak olanı kullan.
  vec2 dx = vec2(dFdx(u), dFdx(v)), dy = vec2(dFdy(u), dFdy(v)), wx = vec2(dFdx(w), 0.0), wy = vec2(dFdy(w), 0.0);
  if (abs(wx.x) < abs(dx.x)) dx.x = wx.x; if (abs(wy.x) < abs(dy.x)) dy.x = wy.x;
  return textureGrad(t, vec2(fract(u), v), dx, dy);
}
void main(){
  vec2 p = (gl_FragCoord.xy * 2.0 - ekran) / ekran.y * tanY; vec3 d = normalize(vec3(p.x, p.y, 1.0));
  float cp = cos(pitch), sp = sin(pitch); d = vec3(d.x, d.y * cp + d.z * sp, d.z * cp - d.y * sp);
  float boylam = yaw + atan(d.x, d.z), enlem = asin(clamp(d.y, -1.0, 1.0));
  vec4 a = oku(A, boylam, enlem, yonA); if (karis > 0.0) a = mix(a, oku(B, boylam, enlem, yonB), karis);
  c = vec4(a.rgb * koyu, 1.0);
}`;
const R = Math.PI / 180, sar = (a) => ((a + 180) % 360 + 360) % 360 - 180;

export class Pano {
  constructor(tuval, { ok = () => {}, donus = () => {} } = {}) {
    this.t = tuval; this.donus = donus; this.ok = ok; this.yaw = 0; this.pitch = 0; this.fov = 80; this.kilit = false; this.acik = false; this.hizY = this.hizP = 0; this.oto = 0; this.no = 0; this.tus = new Set(); this.koyu = 1;
    this._gl(); this._girdi(); this.once = performance.now();
    this.t.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.kayip = true; }); this.t.addEventListener('webglcontextrestored', () => { this.kayip = false; this._gl(); const y = this.yer; if (y) this._koy(y).catch(() => {}); });
    this._kare = (an) => { if (this.bitti) return; requestAnimationFrame(this._kare); this._ciz(an); }; requestAnimationFrame(this._kare);
  }
  _gl() {
    const g = (this.g = this.t.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })); if (!g) throw new Error('webgl2 yok');
    const s = (tur, m) => { const x = g.createShader(tur); g.shaderSource(x, m); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(x)); return x; };
    const p = (this.p = g.createProgram()); g.attachShader(p, s(g.VERTEX_SHADER, KOSE)); g.attachShader(p, s(g.FRAGMENT_SHADER, RENK)); g.linkProgram(p); g.useProgram(p); g.bindVertexArray(g.createVertexArray());
    this.u = Object.fromEntries(['A', 'B', 'ekran', 'yaw', 'pitch', 'tanY', 'karis', 'yonA', 'yonB', 'koyu'].map((a) => [a, g.getUniformLocation(p, a)])); this.enBoy = g.getParameter(g.MAX_TEXTURE_SIZE); this.aniz = g.getExtension('EXT_texture_filter_anisotropic'); this.simdi = null; this.yeni = null;
  }
  // ---- görüntü ----
  static onbellek = new Map(); // url -> Promise<Blob>
  static indir(url, ms = 25000) {
    const o = Pano.onbellek; if (o.has(url)) return o.get(url);
    const p = (async () => { let h; for (let i = 0; i < 3; i++) { const k = new AbortController(), z = setTimeout(() => k.abort(), ms); try { const r = await fetch(url, { signal: k.signal, referrerPolicy: 'no-referrer', credentials: 'omit' }); if (r.status === 429 || r.status >= 500) throw new Error('sunucu ' + r.status); if (!r.ok) { h = new Error('sunucu ' + r.status); break; } const b = await r.blob(); if (b.size < 2000) throw new Error('boş görüntü'); return b; } catch (e) { h = e; if (i < 2) await new Promise((s) => setTimeout(s, 700 * (i + 1))); } finally { clearTimeout(z); } } throw h; })();
    o.set(url, p); p.catch(() => o.delete(url)); while (o.size > 14) o.delete(o.keys().next().value); return p;
  }
  async _doku(url, enCok) {
    const b = await Pano.indir(url); let r = await createImageBitmap(b); const en = Math.min(enCok, this.enBoy); if (r.width > en) { const k = await createImageBitmap(r, { resizeWidth: en, resizeHeight: Math.round((r.height * en) / r.width), resizeQuality: 'high' }); r.close(); r = k; }
    const g = this.g; if (g.isContextLost()) { r.close(); throw new Error('ekran kartı bağlamı kayıp'); } const t = g.createTexture(); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texStorage2D(g.TEXTURE_2D, Math.floor(Math.log2(Math.max(r.width, r.height))) + 1, g.RGBA8, r.width, r.height); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, r); g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); if (this.aniz) g.texParameterf(g.TEXTURE_2D, this.aniz.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    const en2 = r.width; r.close(); return { t, en: en2 };
  }
  // yer: { sd, hd, yon (görüntünün ortasının baktığı yön, derece) }. Küçük hâli ekrana gelince çözülür; keskini arkadan yetişir.
  async goster(yer, { bakis } = {}) { this.yer = yer; if (bakis !== undefined) { this.yaw = bakis; this.pitch = 0; this.fov = 80; this.hizY = this.hizP = 0; } return this._koy(yer); }
  async _koy(yer) {
    const no = ++this.no; let kucuk = null; const gecerli = () => no === this.no && !this.bitti; const at = (d) => d && this.g.deleteTexture(d.t);
    try { kucuk = await this._doku(yer.sd, 4096); } catch (e) { if (!gecerli()) return false; if (!yer.hd || yer.hd === yer.sd) throw e; }
    if (!gecerli()) { at(kucuk); return false; } if (kucuk) this._gec(kucuk, yer.yon, 0.28);
    const keskin = (async () => { if (!yer.hd || yer.hd === yer.sd) return; const mobil = matchMedia('(pointer:coarse)').matches, d = await this._doku(yer.hd, mobil ? 4096 : 8192); if (!gecerli()) { at(d); return; } this._gec(d, yer.yon, 0.35); })();
    if (!kucuk) { await keskin; return gecerli(); } keskin.catch((e) => console.warn('keskin görüntü gelmedi', e.message)); return true;
  }
  _gec(d, yon = 0, sn) { d.yon = yon; const g = this.g; if (this.yeni) { if (this.simdi) g.deleteTexture(this.simdi.t); this.simdi = this.yeni; } this.yeni = d; this.karis = this.simdi ? 0 : 1; this.gecis = sn; }
  bos() { this.no++; this.yer = null; const g = this.g; for (const d of [this.simdi, this.yeni]) if (d) g.deleteTexture(d.t); this.simdi = this.yeni = null; }
  // ---- girdi ----
  _girdi() {
    const t = this.t, el = new Map(); let eski = null; t.style.touchAction = 'none';
    t.addEventListener('pointerdown', (e) => { if (e.button > 0) return; t.focus({ preventScroll: true }); t.setPointerCapture(e.pointerId); el.set(e.pointerId, [e.clientX, e.clientY]); eski = null; this.hizY = this.hizP = 0; this.surukle = true; t.classList.add('tutuldu'); });
    t.addEventListener('pointermove', (e) => { const o = el.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY]; el.set(e.pointerId, n); const an = performance.now();
      if (el.size === 2) { const [a, b] = [...el.values()], m = Math.hypot(a[0] - b[0], a[1] - b[1]); if (eski) this._yakin(eski / Math.max(20, m)); eski = m; return; } if (el.size > 2 || this.kilit) return;
      const k = this.fov / t.clientHeight, dy = -(n[0] - o[0]) * k, dp = (n[1] - o[1]) * k; this._don(dy, dp); const g = Math.max(8, an - (this._sonHar || 0)); this._sonHar = an; this.hizY = this.hizY * 0.5 + (dy / g) * 500; this.hizP = this.hizP * 0.5 + (dp / g) * 500; });
    const birak = (e) => { el.delete(e.pointerId); eski = null; if (!el.size) { this.surukle = false; t.classList.remove('tutuldu'); if (performance.now() - (this._sonHar || 0) > 80) this.hizY = this.hizP = 0; } }; t.addEventListener('pointerup', birak); t.addEventListener('pointercancel', birak);
    t.addEventListener('wheel', (e) => { e.preventDefault(); this._yakin(Math.exp(Math.sign(e.deltaY) * Math.min(0.25, Math.abs(e.deltaY) * 0.0012))); }, { passive: false });
    t.addEventListener('dblclick', () => { if (!this.yakinKilit) this.hedefFov = this.fov > 45 ? 35 : 80; });
  }
  _don(y, p) { this.yaw = sar(this.yaw + y); this.pitch = Math.max(-88, Math.min(88, this.pitch + p)); }
  _yakin(k) { if (this.yakinKilit) return; this.hedefFov = undefined; this.fov = Math.max(18, Math.min(100, this.fov * k)); }
  // Yön (derece) ve eğim -> ekran noktası; arkadaysa null
  ekrana(yon, egim) { const w = this.t.clientWidth, h = this.t.clientHeight, a = (yon - this.yaw) * R, e = egim * R, x = Math.sin(a) * Math.cos(e), y0 = Math.sin(e), z0 = Math.cos(a) * Math.cos(e), cp = Math.cos(this.pitch * R), sp = Math.sin(this.pitch * R), z = z0 * cp + y0 * sp, y = y0 * cp - z0 * sp; if (z < 0.05) return null; const f = h / 2 / Math.tan((this.fov * R) / 2); return [w / 2 + (x / z) * f, h / 2 - (y / z) * f]; }
  _ciz(an) {
    const dt = Math.min(0.1, (an - this.once) / 1000); this.once = an; if (this.kayip || this.t.offsetParent === null && !this.t.classList.contains('hep')) return; const g = this.g, w = this.t.clientWidth, h = this.t.clientHeight; if (!w || !h) return;
    const T = this.tus; if (!this.kilit) { const v = this.fov * 0.9 * dt; if (T.has('sol')) this._don(-v, 0); if (T.has('sag')) this._don(v, 0); if (T.has('yukari')) this._don(0, v); if (T.has('asagi')) this._don(0, -v); if (!this.surukle) { this._don(this.hizY * dt, this.hizP * dt); const s = Math.exp(-dt * 5); this.hizY *= s; this.hizP *= s; } }
    if (this.oto) this.yaw = sar(this.yaw + this.oto * dt); if (this.hedefFov) { this.fov += (this.hedefFov - this.fov) * Math.min(1, dt * 9); if (Math.abs(this.fov - this.hedefFov) < 0.3) this.hedefFov = undefined; }
    if (this.yeni && this.simdi) { this.karis = Math.min(1, this.karis + dt / this.gecis); if (this.karis >= 1) { g.deleteTexture(this.simdi.t); this.simdi = null; } }
    const o = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * o), H = Math.round(h * o); if (this.t.width !== W || this.t.height !== H) { this.t.width = W; this.t.height = H; } g.viewport(0, 0, W, H); this.donus(this); const y = this.yeni; if (!y) { g.clearColor(0.03, 0.12, 0.12, 1); g.clear(g.COLOR_BUFFER_BIT); return; }
    const a = this.simdi || y, u = this.u; g.useProgram(this.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, a.t); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, y.t); g.uniform1i(u.A, 0); g.uniform1i(u.B, 1); g.uniform2f(u.ekran, W, H); g.uniform1f(u.yaw, this.yaw * R); g.uniform1f(u.pitch, this.pitch * R); g.uniform1f(u.tanY, Math.tan((this.fov * R) / 2)); g.uniform1f(u.karis, this.simdi ? this.karis : 0); g.uniform1f(u.yonA, a.yon * R); g.uniform1f(u.yonB, y.yon * R); g.uniform1f(u.koyu, this.koyu); g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
