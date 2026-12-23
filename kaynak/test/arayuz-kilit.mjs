// Fare kilidi yarışı: istek geç verilirse (oyun kapandı / menü açıldı) kilit bırakılmalı.  node test/arayuz-kilit.mjs
import assert from 'node:assert/strict';
const din = {}; let birakSay = 0; const hedef = { addEventListener: (a, f) => ((din[a] ||= []).push(f)), removeEventListener() {} };
globalThis.window = globalThis; globalThis.addEventListener = hedef.addEventListener; globalThis.innerWidth = 1280; globalThis.innerHeight = 720; Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [] }, configurable: true });
globalThis.document = { ...hedef, pointerLockElement: null, activeElement: null, body: {}, hidden: false, exitPointerLock() { birakSay++; this.pointerLockElement = null; din.pointerlockchange.forEach((f) => f()); } };
const { girdi } = await import('../src/arayuz/girdi.js'); const tuval = { addEventListener: hedef.addEventListener, requestPointerLock: () => Promise.resolve(), style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }) }; girdi.kur(tuval);
const ver = () => { document.pointerLockElement = tuval; din.pointerlockchange.forEach((f) => f()); };
girdi.kilitle(true); ver(); assert.equal(girdi.kilitli, true); assert.equal(birakSay, 0, 'istenen kilit kalır');
girdi.kilitle(false); assert.equal(girdi.kilitli, false); girdi.kilitle(true); girdi.kilitle(false); birakSay = 0; ver(); assert.equal(birakSay, 1, 'geç gelen kilit bırakıldı'); assert.equal(document.pointerLockElement, null); assert.equal(girdi.kilitli, false);
girdi.kilitle(true); girdi.dur(true); birakSay = 0; ver(); assert.equal(birakSay, 1, 'menü açıkken gelen kilit bırakıldı'); assert.equal(girdi.kilitli, false);
console.log('kilit: 3 durum tamam'); process.exit(0);
