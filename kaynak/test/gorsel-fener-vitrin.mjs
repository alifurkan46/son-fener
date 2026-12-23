import { ac } from './motor-tarayici.mjs'; import path from 'path';
const { p, hatalar, kapat, cikti } = await ac('test/gorsel-fener-vitrin.js', { en: 1600, boy: 700, sure: 110 });
try { await p.evaluate(() => window.V.ac());
  const cek = async (ad) => { await p.waitForTimeout(700); await p.screenshot({ path: path.join(cikti, 'fener-' + ad + '.jpg'), type: 'jpeg', quality: 88 }); };
  console.log(await p.evaluate(() => window.V.kisiler([['Rogue', {}], ['Rogue', {}, 0], ['Rogue_Hooded', {}], ['Rogue_Hooded', {}, 0], ['Knight', {}], ['Barbarian', {}], ['Mage', {}], ['Mage', {}, 0]]))); await cek('kisi1');
  console.log(await p.evaluate(() => window.V.kisiler([['Rogue', { gizle: ['Cape'] }], ['Rogue', { gizle: ['Head'] }], ['Knight', { gizle: ['Helmet', 'Cape'] }], ['Barbarian', { gizle: ['Hat', 'Cape'] }], ['Mage', { gizle: ['Hat', 'Cape'] }], ['Skeleton_Minion', {}], ['Skeleton_Rogue', {}], ['Skeleton_Warrior', {}], ['Skeleton_Mage', {}]]))); await cek('kisi2');
} catch (e) { console.error(e); } console.log(hatalar.slice(0, 5)); await kapat(); process.exit(0);
