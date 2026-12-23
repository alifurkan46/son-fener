// SON FENER ek sınamalar: veri denetimi, düşme, su baskını, bayılma/kaldırma, ipucu, bozuk istek, kopuş anları.
//   node test/botlar/fener-ek.mjs [sınama adı]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOLUMLER, SIRA } from '../../src/oyunlar/fener/sim.js';
import * as H from '../../src/oyunlar/fener/hikaye.js';
import { BOS_GIR } from '../../src/oyunlar/fener/oyuncu.js';
import { HIZ, ZIPLA_V, YERCEKIMI, BOY, YARICAP } from '../../src/cekirdek/sabitler.js';
import { cakisir } from '../../src/cekirdek/geo.js';
import { Cift, Bot, oynat, esitMi, DT } from './fener-ortak.mjs';
import { B1, B2, B3, b5Betik, kayikBetik, dovus, ayar } from './fener-betik.mjs';

const oku = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const T = {};
T.veri = () => {
  const liste = JSON.parse(oku('../../varlik/liste.json')); let cam = 0; const hat = new Set(), hata = [];
  const kaynak = ['sim', 'dunya', 'golge', 'kayik', 'dalga', 'oyuncu', 'bolumler/b1', 'bolumler/b2', 'bolumler/b3', 'bolumler/b4', 'bolumler/b5'].map((q) => oku(`../../src/oyunlar/fener/${q}.js`)).join('\n');
  for (const id of SIRA) {
    const b = BOLUMLER[id]; const kimlik = new Set();
    for (const v of b.varliklar) { if (kimlik.has(v.id)) hata.push('çift kimlik ' + v.id); kimlik.add(v.id); if (v.t === 'cam') cam++; if (v.t === 'hatira') hat.add(v.no); if (v.k && !(v.k[0] < v.k[3] && v.k[1] < v.k[4] && v.k[2] < v.k[5])) hata.push('ters kutu ' + v.id); }
    for (const q of b.kutular) if (!(q.k[0] < q.k[3] && q.k[1] < q.k[4] && q.k[2] < q.k[5]) || !q.k.every(Number.isFinite)) hata.push(id + ' bozuk kutu ' + q.k);
    for (const d of b.dekor) { if (d.paket && !liste[d.paket]?.[d.ad]) hata.push(`${id} model yok ${d.paket}/${d.ad}`); if (!d.paket && !d.cizim) hata.push(id + ' dekor?'); if (!d.p.every(Number.isFinite)) hata.push('dekor p'); }
    const bay = new Set([...b.bolgeler.map((z) => z.id), ...(b.arenalar || []).map((a) => 'arena_' + a.id), ...b.varliklar.map((v) => v.bayrak).filter(Boolean)]);
    const var_ = (k) => kimlik.has(k) || bay.has(k) || kaynak.includes(`bayrakKoy('${k}')`);
    for (const v of [...b.varliklar, ...b.bolgeler]) for (const k of v.kosul || []) if (!var_(k)) hata.push(`${id} koşul yok ${k}`);
    const soz = [...b.bolgeler.map((z) => z.diyalog), ...(b.arenalar || []).flatMap((a) => [a.diyalog, a.sonraDiyalog]), ...b.varliklar.flatMap((v) => [v.diyalog, v.ela, v.kerem, ...Object.values(v.soz || {})])].filter(Boolean); for (const q of soz) if (!H.DIYALOG[q]) hata.push('diyalog yok ' + q);
    const hed = [b.ilkHedef, ...b.bolgeler.map((z) => z.hedef), ...(b.arenalar || []).flatMap((a) => [a.hedef, a.sonraHedef]), ...b.varliklar.map((v) => v.hedef).filter((q) => typeof q === 'string')].filter(Boolean); for (const q of hed) if (!H.HEDEFLER[q]) hata.push('hedef yok ' + q);
    if (id !== 'b4') for (const e of [b.baslangic, ...b.bolgeler.map((z) => z.kayit), ...(b.arenalar || []).map((a) => a.kayit)].filter(Boolean)) for (const r of ['ela', 'kerem']) {
      const p = e[r], kk = b.kutular.filter((q) => !q.gecilir).map((q) => q.k); if (cakisir([p[0], p[1] + 0.01, p[2]], kk)) hata.push(`${id} kayıt noktası duvarda ${p}`); if (!kk.some((k) => Math.abs(k[4] - p[1]) < 0.02 && p[0] > k[0] && p[0] < k[3] && p[2] > k[2] && p[2] < k[5])) hata.push(`${id} kayıt noktası havada ${p}`);
    }
    for (const [a, c] of b.atlamalar) { const dy = c[1] - a[1], g = Math.hypot(c[0] - a[0], c[2] - a[2]); const dis = ZIPLA_V ** 2 - 2 * YERCEKIMI * dy; const er = dis > 0 ? (HIZ * (ZIPLA_V + Math.sqrt(dis))) / YERCEKIMI : 0; if (g > er * 0.7 || dy > 1.3) hata.push(`${id} uzun atlama ${g.toFixed(2)}/${er.toFixed(2)} dy ${dy}`); }
  }
  assert.equal(cam, 30); assert.equal(hat.size, 10); for (const h of hat) assert(H.HATIRALAR[h]); 
  for (const q of Object.keys(H.DIYALOG)) if (!kaynak.includes(`'${q}'`) && !/_(suya|dustu)$|^b3_t[12]$/.test(q)) hata.push('kullanılmayan diyalog ' + q);
  for (const m of kaynak.matchAll(/konus\('([^']+)'\)/g)) if (!H.DIYALOG[m[1]] && !m[1].endsWith('_')) hata.push('sözü yok ' + m[1]);
  for (const m of kaynak.matchAll(/hedef\('([^']+)'\)/g)) if (!H.HEDEFLER[m[1]]) hata.push('hedefi yok ' + m[1]);
  for (const m of kaynak.matchAll(/basarim\('([^']+)'/g)) if (!H.BASARIMLAR.some((q) => q.id.startsWith(m[1]))) hata.push('başarım yok ' + m[1]);
  for (const [k, l] of Object.entries(H.DIYALOG)) for (const s of l) if (!H.KISILER[s[0]] || typeof s[1] !== 'string') hata.push('satır ' + k);
  for (const h of Object.values(H.HATIRALAR)) if ((h.metin.replace(/"[^"]*"/g, (q) => q.replace(/[.?!]/g, '')).match(/[.!?]/g) || []).length > 2) hata.push('hatıra uzun ' + h.ad);
  assert.deepEqual(hata, []); return `30 cam, 10 hatıra, ${Object.keys(H.DIYALOG).length} diyalog, ${Object.keys(H.HEDEFLER).length} hedef`;
};
const cift = (bolum, elaKim = 0, sec = {}) => { const c = new Cift({ bolum, roller: elaKim ? ['kerem', 'ela'] : ['ela', 'kerem'], ...sec }); const b = [0, 1].map((i) => new Bot(c, i, (i === 0) === (elaKim === 0) ? 'ela' : 'kerem')); return [c, b]; };
const kosu = (c, b, sn, f = [null, null], dur) => { for (let n = 0; n < sn * 60; n++) { for (const i of [0, 1]) { b[i].temiz(); f[i]?.(b[i], n / 60); } c.adim(b[0].gir, b[1].gir); if (dur?.()) return n / 60; } return sn; };
const olay = (c, ad, i = 0) => c.olaylar[i].filter((q) => q[0] === ad);

T.ipucu = () => { const [c, b] = cift('b1'); kosu(c, b, 45); assert.equal(c.sim[1].ortak.ipucu?.no, 1); assert(H.ipucuAl(c.sim[1].ortak.ipucu, 'kerem')); kosu(c, b, 40); assert.equal(c.sim[1].ortak.ipucu.no, 2); kosu(c, b, 6, [(q) => q.yuru([0, 0, -30]), null]); assert.equal(c.sim[0].ortak.ipucu, null); return '40 ve 80 sn ipuçları geldi, ilerleyince kalktı'; };
T.dusme = () => {
  for (const kim of [0, 1]) { const [c, b] = cift('b1', kim); kosu(c, b, 4, [null, null].map((_, i) => (q) => q.yuru([i ? 30 : -30, 0, q.o.p[2]]))); assert(olay(c, 'dustu').length >= 2); kosu(c, b, 2); for (const i of [0, 1]) assert(c.sim[0].oy[i].p[1] > 1.15, 'geri dönmedi'); }
  return 'denize düşen son sağlam yere döndü';
};
T.agirlik = () => { // Kerem levhayı basamaz; Ela sisten geçemez; Kerem geçer
  const [c, b] = cift('b1'); const g = [function* (q) { yield* q.git(0, -22.8); while (q.es.p[2] > -34) { q.tut([0, 1.1, -27]); yield; } yield* q.git(-1, -36, { isik: [0, 1.1, -30] }); yield* q.git(0, -45); for (let k = 0; k < 120; k++) { q.yuru([0, 0, -60]); yield; } }(b[0]), function* (q) { yield* q.git(-2, -8); yield* q.git(0.4, -22.8); yield* q.bekle(() => q.s.v.get('b1.k1').kati); yield* q.git(0.5, -52); }(b[1])];
  const bit = [false, false]; kosu(c, b, 60, [0, 1].map((i) => () => { if (!bit[i]) bit[i] = g[i].next().done; }), () => bit[0] && bit[1]); assert(bit[0] && bit[1]); assert(c.sim[0].oy[0].p[2] > -46.4 && c.sim[0].oy[1].p[2] < -51); return 'sis Ela\'yı durdurdu, Kerem geçti';
};
const adimBot = (adimlar, bolum, ops) => oynat({ bolum, adimlar, bitti: (c) => c.sim[0].ortak.asama === (bolum === 'b5' ? 'bitti' : 'gecis'), ...ops });
T.su = () => { // mutfakta bir kez boğulur, sonra çözer
  let n = 0; const A = B2.map((a) => (a.ad !== 'mutfak' ? a : { ...a, *ela(b) { if (!n++) yield* b.dur(130); yield* a.ela(b); }, *kerem(b) { if (n < 2 && !olay(b.c, 'kayitDondu', b.i).length) yield* b.dur(130); yield* a.kerem(b); } }));
  const r = adimBot(A, 'b2', { elaKim: 1 }); assert(olay(r.c, 'kayitDondu').some((q) => q[1].neden === 'su')); assert.deepEqual(esitMi(r.c), []); return 'su bastı, kayıt noktasından yeniden çözüldü';
};
T.bayilma = () => { // önce kimse dövüşmez, ikisi de düşer; sonra biri düşer ve kaldırılır; sonra kazanırlar
  const [c, b] = cift('b3', 1); const gez = (z) => (q) => { if (Math.abs(q.o.p[2] - z) > 1) q.yuru([q.i ? 1 : -1, 0, z]); }; kosu(c, b, 6, [gez(-22), gez(-22)]); assert.equal(c.sim[0].ortak.arena?.id, 'pazar1');
  const t = kosu(c, b, 200, [null, null], () => olay(c, 'kayitDondu').length); assert(t < 199, 'ikisi düşünce dönmedi'); kosu(c, b, 3); assert.deepEqual(c.sim[1].ortak.dusuk, [false, false]); assert(!c.sim[0].ortak.arena); assert(!c.sim[0].v.get('b3.e1a').aktif);
  kosu(c, b, 9, [gez(-22), gez(-22)]); let t2 = kosu(c, b, 120, [null, (q) => { if (!q.ort.dusuk[0]) { const h = [9, 0, -16]; q.yuru(h); } }], () => c.sim[0].ortak.dusuk[0] || c.sim[0].ortak.dusuk[1]); assert(t2 < 119);
  const g = b.map((q) => dovus(q, () => q.bayrak('arena_pazar1'), [0, -28], 8)); const bit = [false, false]; kosu(c, b, 200, [0, 1].map((i) => () => { if (!bit[i]) bit[i] = g[i].next().done; }), () => bit[0] && bit[1]);
  assert(c.sim[0].bayrak('arena_pazar1')); assert(olay(c, 'kalkti').length >= 1, 'kaldırma yok'); return 'iki kişi düşünce kayıt, tek kişi düşünce kaldırma';
};
T.yakalanma = () => { // kovalamacada durup yakalanır, sonra devam eder
  let durdu = 0; const [ad] = kayikBetik(0.05); const sar = (f) => function* (b) { const g = f(b); while (true) { const z = b.s.v.get('b4.kayik')?.p[2] ?? 0; if (z < -385 && z > -440 && !olay(b.c, 'yakalandi', 0).length && b.s.t) { durdu++; b.temiz(); yield; continue; } const r = g.next(); if (r.done) return; yield; } };
  const r = oynat({ bolum: 'b4', adimlar: [{ ad: 'kürek', ela: sar(ad.ela), kerem: sar(ad.kerem) }], bitti: (c) => c.sim[0].ortak.asama === 'gecis' }); assert(durdu > 60 && olay(r.c, 'yakalandi').length === 1); assert.deepEqual(esitMi(r.c), []); return `yakalandı, şamandıradan devam etti (${r.rapor.oyunSn} sn)`;
};
T.bozuk = () => { // güvenilmez istekler: çökme ve haksız ilerleme yok
  const uyar = console.warn; console.warn = () => {}; const kotu = [null, 5, 'x', [], {}, { p: [1e9, 0, 0] }, { p: 'a' }, { p: [NaN, 1, 1] }, { id: '__proto__' }, { id: 'b1.kapi2' }, { id: 'b1.h2' }, { yon: 9, t: 1e9 }, { tus: -1 }, { s: 'birak' }, { rol: 'dalga' }];
  for (const bolum of ['b1', 'b2', 'b3', 'b4', 'b5']) { const [c, b] = cift(bolum); kosu(c, b, 1); for (const ad of ['yanki', 'bag', 'kurek', 'nota', 'etkiles', 'dustum', 'secim', 'rolSec', 'atla', 'kalk', 'constructor', 'yok', '']) for (const v of kotu) c.sim[0].al({ k: 'i', ad, v }); for (const m of [null, 3, { k: 'p' }, { k: 'p', o: 'x', t: 'y' }, { k: 'p', o: [1, 2], t: NaN }, { k: 'p', o: [NaN, 0, 0, 0, 0, 0, 0, 0], t: 1 }]) c.sim[0].al(m); kosu(c, b, 2); assert.equal(c.sim[0].ortak.bolum, bolum); assert.equal(c.sim[0].ortak.asama, 'oyun'); assert.equal(c.sim[0].ortak.toplanan.length, 0); }
  console.warn = uyar; return 'bozuk istekler yok sayıldı';
};
T.kayit = () => { const [c, b] = cift('9', 0, { kayit: { camlar: 'x', hatiralar: [4], enIleri: 'Infinity', madalyalar: 3 } }); kosu(c, b, 1); assert.equal(c.sim[1].ortak.bolum, 'b1'); assert.equal(c.sim[1].ortak.kayit.enIleri, 5); const l = H.bolumListesi({ enIleri: 2 }); assert.deepEqual(l.map((q) => q.acik), [true, true, false, false, false]); return 'bozuk kayıt düzeltildi'; };
// Kopuş anları: arena içinde, asansörde, devirden sonra tırmanırken, seçim ekranında
const kop = (bolum, adimlar, ne, elaKim, yeniSayfa = true) => { const r = adimBot(adimlar, bolum, { elaKim, kopus: { ne, yeniSayfa }, tohum: 40 + elaKim }); assert.equal(r.koptu, 'tamam'); assert.deepEqual(esitMi(r.c), []); return r.rapor.oyunSn + ' sn'; };
T.kopArena = () => kop('b3', B3, (c) => c.sim[0].ortak.arena?.id === 'pazar2' && c.sim[0].ortak.arena.dalga === 2, 1);
T.kopTirman = () => kop('b5', b5Betik(['birak', 'tut']), (c) => c.sim[0].bayrak('devredildi') && c.sim[0].oy[c.sim[0].kimdir('ela')].p[1] > 20.5, 1);
T.kopDevir = () => kop('b5', b5Betik(['tut', 'tut']), (c) => c.sim[0].bayrak('devredildi') && c.sim[0].oy[0].p[1] > 20.5, 0);
T.kopSu = () => kop('b2', B2, (c) => c.sim[0].bayrak('b2_cocuk') && c.sim[0].oy[1].p[1] > 7.5, 0);
T.kopSal = () => kop('b1', B1, (c) => c.sim[0].bayrak('b1_kayalar') && c.sim[0].oy[1].yerId === 'b1.sal', 0, false);
// Sakar oyuncular (saldırıların üçte ikisinden kaçmaz, geç tepki verir) yine de bitirebilmeli
const sakar = (bolum, A, kim) => { ayar.sakar = true; try { const r = adimBot(A, bolum, { elaKim: kim, sureSn: 1500, tohum: 60 + kim }); const s = olay(r.c, 'bolumSonu')[0][1].istatistik, o = r.c.sim[0].ortak; return `${kim ? 'Ela misafir' : 'Ela host'}: ${s.sure} sn, ${olay(r.c, 'hasar').length} darbe, ${olay(r.c, 'bayildi').length} bayılma, ${s.kaldirma} kaldırma, ${olay(r.c, 'kayitDondu').length} kayıttan dönüş${o.son ? '' : ''}`; } finally { ayar.sakar = false; } };
T.sakar3 = () => sakar('b3', B3, 0) + ' | ' + sakar('b3', B3, 1);
T.sakar5 = () => sakar('b5', b5Betik(['birak', 'birak']), 0) + ' | ' + sakar('b5', b5Betik(['tut', 'birak']), 1);
T.tohumlar = () => { const l = []; for (let t = 1; t <= 6; t++) { l.push(adimBot(B2, 'b2', { tohum: t * 971, elaKim: t % 2 }).rapor.oyunSn); } return 'b2 altı tohum: ' + l.join(', ') + ' sn'; };
T.tohumlar5 = () => { const l = []; for (let t = 1; t <= 4; t++) { l.push(adimBot(b5Betik(['birak', 'birak']), 'b5', { tohum: t * 577, elaKim: t % 2 }).rapor.oyunSn); } return 'b5 dört tohum: ' + l.join(', ') + ' sn'; };
T.zincir = () => { // bölüm geçişi sim içinde: b1 biter, ikisi de "devam" der, b2 başlar
  const r = adimBot(B1, 'b1', {}); const c = r.c; for (const q of r.botlar) q.temiz(); kosu(c, r.botlar, 3); const z = kosu(c, r.botlar, 6, [(q, t) => { q.gir.atla = t % 1 < 0.5; }, (q, t) => { q.gir.atla = t % 1 < 0.5; }], () => c.sim[1].ortak.bolum === 'b2' && c.sim[1].v.has('b2.piyano')); assert(z < 5.9, 'geçiş olmadı'); kosu(c, r.botlar, 2); assert(!c.sim[1].v.has('b1.k1')); assert.deepEqual(esitMi(c), []); assert(Math.abs(c.sim[1].oy[1].p[2]) < 1); assert.equal(c.sim[0].ortak.kayit.enIleri, 2); return 'b1 -> b2 geçişi'; };
void DT; void BOS_GIR; void BOY; void YARICAP;
if (!process.argv[2]) { // hepsi: her sınama kendi sürecinde, paralel
  const { spawn } = await import('node:child_process'); const { fileURLToPath } = await import('node:url'); const isler = Object.keys(T); let k = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (isler.length) { const a = isler.shift(); await new Promise((c) => { const p = spawn(process.execPath, [fileURLToPath(import.meta.url), a]); let m = ''; p.stdout.on('data', (d) => (m += d)); p.stderr.on('data', (d) => (m += d)); p.on('close', (e) => { if (e) k++; console.log(m.trim()); c(); }); }); } }));
  console.log(k ? k + ' sınama başarısız' : 'fener ek sınamalar: hepsi tamam'); process.exit(k ? 1 : 0);
}
const secilen = process.argv[2] ? [process.argv[2]] : Object.keys(T); let kotu = 0;
for (const ad of secilen) try { console.log(`${ad}: tamam (${T[ad]()})`); } catch (e) { kotu++; console.log(`${ad}: HATA ${e.stack?.split('\n').slice(0, 6).join('\n')}`); }
process.exit(kotu ? 1 : 0);
