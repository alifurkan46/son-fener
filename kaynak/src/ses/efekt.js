// Kısa efektler: plinkfx kütüphanesi + EK sesler. Ses sınırı, perde çeşitliliği, 3B yerleşim, oda yankısı.
import * as SESLER from 'plinkfx/sounds';
import { EK } from './ortamsesi.js';
import { nokta, yanas } from './uzam.js';

const deve = (n) => String(n).replace(/[-_ ](\w)/g, (_, c) => c.toUpperCase());
// Türkçe takma adlar ve sık yapılan ad hataları
const TAKMA = { zipla: 'jumpSoft', yurume: 'stepStone', adim: 'stepStone', adimTas: 'stepStone', adimAhsap: 'stepWood', adimMetal: 'stepMetal', adimKum: 'stepSand', adimSu: 'stepWater', adimCim: 'stepGrass', adimCakil: 'stepGravel', vurus: 'hit', patlama: 'explosion', kapi: 'doorOpen', tik: 'click', tikla: 'click', para: 'coin', hata: 'error', onay: 'confirm', simsek: 'thunderCrack', gokGurultusu: 'thunderFar', silah: 'gunshot', sandik: 'chestOpen', kilit: 'locked', iyiles: 'heal', basari: 'achievement', bildirim: 'notify', dalga: 'oceanWave', su: 'splash', cam: 'glassBreak', cam_: 'glassBreak', bell: 'can', chime: 'canKucuk', foghorn: 'sisDudugu', seagull: 'marti', echo: 'yanki', step: 'stepStone', footstep: 'stepStone', thunder: 'thunderCrack', explode: 'explosion', shoot: 'gunshot', door: 'doorOpen', shieldBlock: 'block', levelup: 'levelUp', gameover: 'gameOver', horn: 'carHorn', kornaya: 'carHorn', korna: 'carHorn', crash: 'carCrash', skid: 'tireScreech', nitro: 'boost', yankiSes: 'yanki' };
export function bul(ad) { const d = deve(ad); if (EK[d]) return { ad: d, ek: true }; if (SESLER[d]) return { ad: d, ses: SESLER[d] }; const t = TAKMA[d]; return t ? bul(t) : null; }
export const adlar = () => [...Object.keys(SESLER).map((k) => k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())), ...Object.keys(EK)];

// Aile özellikleri: [desen, { ref: tam ses mesafesi, menzil, oyna: perde oynaklığı, cok: aynı anda en çok, dB, cesit }]
const AILE = [
  [/^step/, { ref: 2.5, menzil: 26, oyna: 0.07, cok: 5, db: 1, cesit: 4 }],
  [/^(explosionBig|thunderCrack|lightning|buyukDalga|sisDudugu)$/, { ref: 25, menzil: 260, oyna: 0.05, cok: 3, db: 3, cesit: 2, bastir: 0.45 }],
  [/^(thunderFar|explosionDistant|oceanWave)$/, { ref: 40, menzil: 400, oyna: 0.05, cok: 3, db: 0, cesit: 2 }],
  [/^(explosion|explosionSmall|firework|shockwave|implosion|carCrash|treeFall|rockCrumble|debris)/, { ref: 10, menzil: 130, oyna: 0.06, cok: 4, db: 2, cesit: 3, bastir: 0.6 }],
  [/^(gunshot|shotgun|machineGun|railgun|laserHeavy|missile|grenadeLaunch|roar|bossIntro|siren|alarm|carHorn|engineRev|boost|can|marti|doorHeavy)$/, { ref: 8, menzil: 100, oyna: 0.035, cok: 6, db: 0, cesit: 3 }],
  [/^(laser|blaster|pew|zap|plasma|ray|laserSoft|shootRetro|bowTwang|magicMissile|fireball|ice|spellCast)/, { ref: 6, menzil: 60, oyna: 0.05, cok: 6, db: 0, cesit: 3 }],
  [/^(hit|punch|slap|enemy|sword|block|crit|stomp|stab|kick|swing|whoosh|dash|land|thud|crate|pot|metalClang|pickaxe|dig|axe|arrow|body|ricochet|shell|jump|creature|bone|chains|growl|zombie)/, { ref: 5, menzil: 48, oyna: 0.06, cok: 5, db: 0, cesit: 4 }],
  [/^(click|hover|tap|toggle|confirm|cancel|error|deny|notify|pop|swipe|type|tick|menu|select|message|question|success|maximize|minimize|levelUp|levelComplete|victory|achievement|puzzleSolved|secretFound|questNew|highscore|extraLife|unlock|gameOver|lose|checkpoint|countdown|raceLight|comboChain|match|merge|lineClear|musicBox|harp|enchant|success|roundStart|jackpot|dingCorrect|buzzerWrong|timerDone|gem|star|coin|kaChing|xpOrb|ring|pickup|heart|heal|kopru|powerup)/, { ref: 6, menzil: 50, oyna: 0, cok: 5, db: -1, cesit: 1 }],
];
const VARSAYILAN = { ref: 5, menzil: 50, oyna: 0.04, cok: 5, db: 0, cesit: 2 };
const _aile = new Map(); const aile = (ad) => { let a = _aile.get(ad); if (!a) { a = { ...VARSAYILAN, ...(AILE.find((x) => x[0].test(ad))?.[1] || {}) }; _aile.set(ad, a); } return a; };
export const HAZIR = 'click clickSoft hover confirm cancel error select notify message stepStone stepWood stepMetal stepSand stepWater stepGravel jumpSoft land hit hitLight hitHeavy punch swing whoosh dash block swordHit enemyHit enemyDie hurt gunshot shotgun laser blaster zap reload dryFire shellCasing ricochet explosion explosionSmall coin coinSoft pickup pickupSoft gem heal levelUp unlock doorOpen doorClose lever button splash waterDrop thud toss crateBreak metalClang ignite sparkle fireball ice yanki fenerAc fenerKapa can tireScreech boost dig pickaxeMine'.split(' ');
const EN_COK = 40;

export class Efektler {
  constructor(ctx, uretim, { cikis, oda, dinleyici, bastir }) { Object.assign(this, { ctx, u: uretim, cikis, oda, d: dinleyici, bastir }); this.canli = new Set(); this.son = new Map(); this.uyarilan = new Set(); }
  kayit(b, c, onc) { return this.u.iste(`e:${b.ad}:${c}`, b.ek ? { tur: 'ek', ad: b.ad, tohum: c + 1 } : { tur: 'plink', ses: b.ses, tohum: c + 1 }, onc); }
  hazirla(l, onc = 0) { return Promise.all(l.map((a) => bul(a)).filter(Boolean).map((b) => this.kayit(b, 0, onc).soz)); }
  // -> { dur(sn), guc(x), perde(x), p(x), calan } ya da null
  cal(ad, { p = null, guc = 1, perde = 1, gecikme = 0, ref, menzil, yanki = 1, cesit, oynak = true } = {}) {
    const b = bul(ad); if (!b) { if (!this.uyarilan.has(ad)) { this.uyarilan.add(ad); console.warn('ses bulunamadı:', ad); } return null; }
    guc = Number.isFinite(+guc) ? Math.max(0, Math.min(4, +guc)) : 1; perde = Number.isFinite(+perde) ? Math.max(0.1, Math.min(6, +perde)) : 1; gecikme = Math.max(0, +gecikme || 0); if (guc < 0.002) return null;
    const a = aile(b.ad), q = nokta(p), an = this.ctx.currentTime, t0 = an + gecikme; ref ??= a.ref; menzil ??= a.menzil;
    const yer = q && this.d.var ? this.d.hesap(q, ref, menzil) : { g: 1, pan: 0, kes: 20000, uz: 0 }; const duy = yer.g * guc; if (duy < 0.004) return null;
    // Aynı karede üst üste binen kopyalar tek ses olsun
    const s = this.son.get(b.ad); if (s && Math.abs(s.t - t0) < 0.028 && duy <= s.duy * 1.6) return null; this.son.set(b.ad, { t: t0, duy });
    const ayni = [...this.canli].filter((v) => v.ad === b.ad); if (ayni.length >= a.cok) this._cal_kes(ayni[0]);
    if (this.canli.size >= EN_COK) { let z = null; for (const v of this.canli) if (!z || v.duy < z.duy) z = v; if (z.duy > duy) return null; this._cal_kes(z); }
    let c = cesit ?? 0; if (cesit === undefined && a.cesit > 1) { const hz = []; for (let i = 0; i < a.cesit; i++) if (this.u.kutu.get(`e:${b.ad}:${i}`)?.buf) hz.push(i); if (hz.length) { c = hz[Math.floor(Math.random() * hz.length)]; if (c === s?.c && hz.length > 1) c = hz[(hz.indexOf(c) + 1) % hz.length]; if (hz.length < a.cesit) this.kayit(b, hz.length, 0.5); } this.son.get(b.ad).c = c; }
    const k = this.kayit(b, c, 20), v = { ad: b.ad, duy, q, ref, menzil, guc, yanki, a, bitti: false, perde: perde * (oynak ? 1 + (Math.random() * 2 - 1) * a.oyna : 1), t0 };
    this.canli.add(v); if (k.buf) this._baslat(v, k); else k.soz.then((r) => { if (v.bitti) return; if (!r || this.ctx.currentTime - t0 > 0.25) { this.canli.delete(v); v.bitti = true; } else this._baslat(v, k); });
    const self = this; return { get calan() { return !v.bitti; }, dur: (sn = 0.03) => self._cal_kes(v, sn), guc: (x) => { v.guc = Math.max(0, +x || 0); self._yerles(v, 0.03); }, perde: (x) => { v.s?.playbackRate.setTargetAtTime(Math.max(0.1, Math.min(6, +x || 1)), self.ctx.currentTime, 0.03); }, p: (x) => { const y = nokta(x); if (y) { v.q = y; self._yerles(v, 0.03); } } };
  }
  _baslat(v, k) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), pan = c.createStereoPanner(), y = c.createGain(); v.s = s; v.g = g; v.pan = pan; v.y = y; s.buffer = k.buf; s.playbackRate.value = v.perde;
    let u = s; if (v.q) { v.f = c.createBiquadFilter(); v.f.type = 'lowpass'; v.f.Q.value = 0.5; s.connect(v.f); u = v.f; } u.connect(g); g.connect(pan); pan.connect(this.cikis); g.connect(y); y.connect(this.oda);
    this._yerles(v, 0); const t = Math.max(c.currentTime, v.t0); s.start(t); s.onended = () => this._at(v);
    if (v.a.bastir && v.duy > 0.35) this.bastir(1 - (1 - v.a.bastir) * Math.min(1, v.duy), 0.5, t);
  }
  _yerles(v, sn) {
    if (!v.g || v.bitti) return; const y = v.q && this.d.var ? this.d.hesap(v.q, v.ref, v.menzil) : { g: 1, pan: 0, kes: 20000, uz: 0 }, t = this.ctx.currentTime, G = y.g * v.guc * 10 ** (v.a.db / 20) * 0.8, oy = G * v.yanki * (v.q ? 0.55 + Math.min(1.1, (y.uz / v.ref) * 0.3) : 0.3); v.duy = y.g * v.guc;
    yanas(v.g.gain, G, t, sn, 0.02); yanas(v.pan.pan, y.pan, t, sn, 0.02); yanas(v.y.gain, G > 1e-5 ? oy / G : 0, t, sn, 0.05); if (v.f) yanas(v.f.frequency, y.kes, t, sn, 0.04);
  }
  guncelle() { for (const v of this.canli) if (v.q && v.s) this._yerles(v, 0.05); }
  _cal_kes(v, sn = 0.02) { if (v.bitti) return; v.bitti = true; this.canli.delete(v); if (!v.s) return; const t = this.ctx.currentTime; v.g.gain.setTargetAtTime(0, t, Math.max(0.004, sn / 3)); try { v.s.stop(t + sn * 1.7 + 0.01); } catch {} }
  _at(v) { v.bitti = true; this.canli.delete(v); for (const n of [v.s, v.f, v.g, v.pan, v.y]) n?.disconnect(); }
  hepsiniKes() { for (const v of [...this.canli]) this._cal_kes(v, 0.05); }
}
