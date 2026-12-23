// Her temayı 48 sn (sakin/orta/doruk 16'şar) işler ve ölçer. TEMA=ad,ad ile süzülür.
const sec = process.env.TEMA?.split(',');
export default async ({ s, yaz, kontrol }) => { for (const ad of await s.evaluate(() => S.adlar())) { if (sec && !sec.some((x) => ad.startsWith(x))) continue; const r = await s.evaluate((a) => S.tema(a, { sn: 48, ger: [[0, 0], [16, 0.5], [32, 1]], resimli: true }), ad); yaz(r); kontrol(`${ad} temiz`, r.tepe < 0 && !r.nan && r.sessiz < 2 && r.kacan === 0 && r.lufs > -32 && r.lufs < -13); } };
