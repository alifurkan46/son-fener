// Katmanların tek başına yüksekliği (karışım ayarı için). TEMA=ad,ad
const sec = process.env.TEMA?.split(',');
export default async ({ s }) => { for (const ad of await s.evaluate(() => S.adlar())) { if (sec && !sec.some((x) => ad.startsWith(x))) continue; console.log(ad.padEnd(15), (await s.evaluate((a) => S.katmanlar(a, +(globalThis.SURE || 0) || 60, 1), ad)).join('  ')); } };
