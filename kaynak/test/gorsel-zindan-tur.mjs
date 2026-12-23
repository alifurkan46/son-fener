// Görüntü turu: KAT, ODA (virgüllü), SN (saniyeler), SINIF
export default async ({ Z, cek }) => {
  const E = process.env, kat = +(E.KAT || 1), sinif = (E.SINIF || 'sovalye,buyucu').split(','), sn = (E.SN || '1,5').split(',').map(Number), on = E.ON || 'z';
  await Z((o) => window.Z.kur(o), { bolum: 'kat' + kat, tohum: +(E.TOHUM || 5) }); console.log('kurulum ms', await Z(() => Math.round(window.Z.kurMs))); await Z(() => window.Z.ilerle(2.2)); if (E.GIRIS) await cek(`${on}-k${kat}-giris`);
  for (const o of (E.ODA || '').split(',').filter(Boolean)) { const y = await Z((q) => window.Z.hazirla(q), { sinif, oda: +o, kartsiz: !E.KART, ic: +(E.IC || 3.4) }); if (E.ODA.startsWith(o)) console.log(y); await Z((q) => window.Z.bot(q), sinif); let t = 0; for (const s of sn) { const r = await Z((d) => window.Z.ilerle(d), s - t); t = s; await cek(`${on}-k${kat}-o${o}-${s}`); console.log(o, s, JSON.stringify(r), JSON.stringify(await Z(() => { const m = window.Z.motor.istatistik(); return { cagri: m.cagri, ucgen: m.ucgen, prog: m.program, gpu: m.gpu, kart: m.kart }; }))); } }
};
