// KIZIL İSTASYON görünüm: ses katmanları. Bir silah sesi = gövde + tiz çıtlama + mekanik + kuyruk.
const rs = (a, b) => a + Math.random() * (b - a);
export function silahSesi(ses, silah, p = null, n = 1, ic = true) {
  const g = p ? 0.8 : 1, c = (ad, o) => ses.cal(ad, { ...(p ? { p } : null), ...o, guc: o.guc * g }); void n;
  switch (silah) {
    case 'tufek': c('gunshot', { guc: 0.62, perde: rs(1.12, 1.2) }); c('hitLight', { guc: 0.5, perde: rs(0.62, 0.7) }); c('metalClang', { guc: 0.07, perde: rs(2.1, 2.5), gecikme: 0.035 }); if (ic) c('explosionSmall', { guc: 0.16, perde: 1.7 }); break;
    case 'sacma': c('shotgun', { guc: 1.0, perde: rs(0.94, 1.02) }); c('explosionSmall', { guc: 0.42, perde: 1.15 }); c('hitHeavy', { guc: 0.7, perde: 0.6 }); break;
    case 'isin': c('plasma', { guc: 0.5, perde: rs(1.15, 1.28) }); c('zap', { guc: 0.24, perde: rs(1.4, 1.7) }); c('hitLight', { guc: 0.3, perde: 0.55 }); break;
    case 'keskin': c('railgun', { guc: 0.55, perde: rs(0.9, 0.96) }); c('gunshot', { guc: 1.0, perde: 0.66 }); c('hitHeavy', { guc: 0.8, perde: 0.5 }); c('explosionDistant', { guc: 0.6, perde: 1.3, gecikme: 0.07 }); break;
    case 'balyoz': c('grenadeLaunch', { guc: 0.95, perde: rs(0.9, 1) }); c('hitHeavy', { guc: 0.8, perde: 0.55 }); c('ratchet', { guc: 0.25, perde: 1.3, gecikme: 0.12 }); break;
  }
}
export const MEK = { // elde tutulan silahın mekanik sesleri
  sarjorCik: ['pieceLock', 0.55, 0.8], sarjorTak: ['pieceLock', 0.85, 1.05], kurma: ['reload', 0.6, 1.25], fisek: ['ammo', 0.55, 1.1], pompa: ['reload', 0.8, 0.85], pompaAtis: ['reload', 0.55, 0.95], surgu: ['reload', 0.6, 0.8],
};
export const DURUM = { // robot durum değişince: [ses, güç, perde]
  surunen: { cik: ['robotChatter', 0.5, 1.5], cok: ['chargeUp', 0.55, 1.9], atla: ['whoosh', 0.7, 1.3], sersem: ['staticBurst', 0.6, 1.2] },
  ucan: { cik: ['robotChatter', 0.5, 1.9], nisan: ['beep', 0.6, 1.5], ates: ['blaster', 0.6, 1.25], sersem: ['staticBurst', 0.6, 1.4] },
  kalkanli: { cik: ['robotChatter', 0.7, 0.8], nisan: ['chargeUp', 0.6, 1.0], ates: ['blaster', 0.7, 0.85], vur: ['forceField', 0.8, 0.9], sersem: ['powerDown', 0.7, 1.1] },
  keskin: { cik: ['robotChatter', 0.6, 1.1], nisan: ['scan', 0.6, 1.2], kilit: ['countdownGo', 0.6, 1.5], sersem: ['staticBurst', 0.6, 1] },
  dev: { cik: ['bossIntro', 0.9, 1.1], vur: ['chargeUp', 0.9, 0.6], roket: ['missile', 0.9, 0.9], sogu: ['staticBurst', 0.8, 0.6], sersem: ['powerDown', 0.9, 0.8] },
  kale: { cik: ['bossIntro', 1.2, 0.8], roket: ['missile', 1, 0.8], tarama: ['ray', 0.9, 0.6], darbe: ['chargeUp', 1, 0.5], salvo: ['machine', 0.9, 1.1], hazirlan: ['engineRev', 1.1, 0.6], hucum: ['boost', 1.1, 0.7], acik: ['shieldOff', 0.9, 0.8], sersem: ['powerDown', 1.1, 0.6], diz: ['shutdown', 1.2, 0.6] },
};
