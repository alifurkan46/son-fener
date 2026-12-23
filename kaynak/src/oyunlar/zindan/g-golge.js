// KARA ZİNDAN görünümü: ortak gölgelendirici eki. Pişmiş ışık haritası + keşif karanlığı + kamerayla oyuncu arasını açma + kat renk düzeni.
// Çevre, eşya ve karakter malzemelerinin hepsi aynı uniformları okur; ek ışık maliyeti tek doku örneğidir.
import { yamala, ekle, gurultuDokusu } from '../../motor/genel.js';

export function uniformlar(T) {
  const bos = (r, g, b, a) => { const t = new T.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t; };
  return {
    tIsikH: { value: bos(0, 0, 0, 255) }, tIsikY: { value: bos(128, 128, 0, 255) }, tKesif: { value: bos(255, 255, 255, 255) }, tGz: { value: gurultuDokusu() },
    uHar: { value: new T.Vector4(0, 0, 0.01, 0.01) }, uOyA: { value: new T.Vector4(0, 0, 0, 0) }, uOyB: { value: new T.Vector4(0, 0, 0, 0) },
    uBoya: { value: new T.Color(1, 1, 1) }, uBoyaU: { value: new T.Color(1, 1, 1) }, uDoygun: { value: 1 }, uKaranlik: { value: new T.Color(0.004, 0.006, 0.012) }, uTitre: { value: 1 }, uZz: { value: 0 }, uPis: { value: 1 }, uTepe: { value: new T.Color(0, 0, 0) },
  };
}
const ORT = `uniform sampler2D tIsikH, tIsikY, tKesif, tGz; uniform vec4 uHar, uOyA, uOyB; uniform vec3 uBoya, uBoyaU, uKaranlik, uTepe; uniform float uDoygun, uTitre, uZz, uPis; varying vec3 vZW, vZN; float zKes; vec3 zLm;
  float zAra( vec4 o, vec3 p ) { if ( o.w < 0.5 ) return 0.0; vec3 c = o.xyz + vec3( 0.0, 0.9, 0.0 ) - cameraPosition; float l = length( c ); c /= l; vec3 q = p - cameraPosition; float t = dot( q, c ); return smoothstep( 2.5, 1.5, length( q - c * t ) ) * step( t, l - 0.8 ); }`;
// tur: 'c' çevre (delinir), 'e' eşya, 'k' karakter
export function zindanYama(m, U, tur = 'c') {
  return yamala(m, 'zdn' + tur, (s) => {
    for (const a in U) s.uniforms[a] = U[a];
    s.vertexShader = ekle(s.vertexShader, '#include <common>', 'varying vec3 vZW, vZN;');
    s.vertexShader = ekle(s.vertexShader, '#include <project_vertex>', `{ vec4 w = vec4( transformed, 1.0 ); vec3 n = objectNormal;
      #ifdef USE_INSTANCING
        w = instanceMatrix * w; n = mat3( instanceMatrix ) * n;
      #endif
      vZW = ( modelMatrix * w ).xyz; vZN = mat3( modelMatrix ) * n; }`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <common>', ORT);
    s.fragmentShader = ekle(s.fragmentShader, '#include <color_fragment>', `{ vec3 n = normalize( vZN ); vec2 hu = ( vZW.xz + n.xz * ${tur === 'k' ? '0.1' : '0.6'} - uHar.xy ) * uHar.zw; zKes = texture2D( tKesif, hu ).r;
      ${tur === 'c' ? `if ( vZW.y > 0.75 ) { float a = max( zAra( uOyA, vZW ), zAra( uOyB, vZW ) ) * smoothstep( 0.75, 1.3, vZW.y ); if ( a > 0.01 && fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ) < a * 0.93 ) discard; }` : ''}
      vec3 lm = texture2D( tIsikH, hu ).rgb; vec4 ly = texture2D( tIsikY, hu ); vec3 l = normalize( vec3( ( ly.r - 0.5 ) * 2.0, 0.75, ( ly.g - 0.5 ) * 2.0 ) );
      float nl = 0.42 + 0.72 * max( dot( n, l ), 0.0 ); zLm = lm * nl * mix( 1.0, 1.35, smoothstep( 0.3, 2.6, vZW.y ) ) * smoothstep( 6.5, 3.0, vZW.y ) * uTitre; ${tur === 'c' ? 'zLm += uTepe * max( n.y, 0.0 ) * smoothstep( 2.5, 3.6, vZW.y );' : ''}
      ${tur === 'k' ? '' : `float lu = dot( diffuseColor.rgb, vec3( 0.3, 0.55, 0.15 ) ); vec3 c = mix( vec3( lu ), diffuseColor.rgb, uDoygun ); float kz = max( c.r - max( c.g, c.b ) * 1.45, 0.0 ); c += kz * vec3( -0.2, 0.24, 0.07 ); c *= mix( uBoya, uBoyaU, smoothstep( 0.2, 3.8, vZW.y ) );
      float lk = texture2D( tGz, vZW.xz * 0.037 + vZW.y * 0.05 ).r, lk2 = texture2D( tGz, vZW.zx * 0.19 ).a; c *= mix( 1.0, ( 0.62 + 0.62 * lk ) * ( 0.8 + 0.35 * lk2 ), uPis ); diffuseColor.rgb = c;`} }`);
    s.fragmentShader = ekle(s.fragmentShader, '#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * zLm;', false);
    s.fragmentShader = ekle(s.fragmentShader, '#include <fog_fragment>', `{ float gz = texture2D( tGz, vZW.xz * 0.06 + uZz * 0.004 ).r; float k = smoothstep( 0.04, 0.86, zKes + ( gz - 0.5 ) * 1.6 * zKes * ( 1.0 - zKes ) ); gl_FragColor.rgb = mix( uKaranlik * ( 0.4 + 1.2 * gz ), gl_FragColor.rgb, k ); }`);
  });
}
