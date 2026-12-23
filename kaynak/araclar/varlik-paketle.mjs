// KayKit (CC0) modellerini küçük paketlere çevirir: node araclar/varlik-paketle.mjs <kaynak-klasör> <çıktı-klasör>
import fs from 'fs'; import path from 'path';
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { mergeDocuments, dedup, prune, unpartition, resample, meshopt, textureCompress } from '@gltf-transform/functions';
import sharp from 'sharp';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
const [, , KAYNAK, CIKTI] = process.argv;
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
fs.mkdirSync(CIKTI, { recursive: true });
const gez = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === '.git' ? [] : e.isDirectory() ? gez(path.join(d, e.name)) : [path.join(d, e.name)]));
const ad = (f) => path.basename(f).replace(/(\.gltf)?\.glb$|\.gltf$/, '');
const doku = textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 92 });
const son = [dedup(), prune(), doku, unpartition(), meshopt({ encoder: MeshoptEncoder, level: 'medium' })];
const liste = {};
async function yaz(isim, doc) { const b = await io.writeBinary(doc); fs.writeFileSync(path.join(CIKTI, isim + '.glb'), b); console.log(isim, (b.length / 1024).toFixed(0) + 'KB'); }

async function paket(isim, klasor, secici = () => true) {
  const hedef = new Document(); hedef.createBuffer(); const sahne = hedef.createScene(isim);
  const gorulen = new Set(); liste[isim] = {};
  for (const f of gez(path.join(KAYNAK, klasor)).filter((f) => /\.(gltf|glb)$/.test(f)).sort()) {
    const a = ad(f); if (gorulen.has(a) || !secici(a)) continue; gorulen.add(a);
    const d = await io.read(f);
    const kok = d.getRoot().getDefaultScene() || d.getRoot().listScenes()[0];
    const cocuk = kok.listChildren(); const harita = mergeDocuments(hedef, d);
    const n = hedef.createNode(a); for (const c of cocuk) n.addChild(harita.get(c));
    harita.get(kok).dispose(); sahne.addChild(n);
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    n.traverse((x) => { const m = x.getMesh(); if (!m) return; const w = x.getWorldMatrix(); for (const p of m.listPrimitives()) { const A = p.getAttribute('POSITION'); const lo = A.getMin([]), hi = A.getMax([]);
      for (let i = 0; i < 8; i++) { const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]; for (let e = 0; e < 3; e++) { const q = w[e] * v[0] + w[4 + e] * v[1] + w[8 + e] * v[2] + w[12 + e]; mn[e] = Math.min(mn[e], q); mx[e] = Math.max(mx[e], q); } } } });
    liste[isim][a] = [mn.map((x) => +x.toFixed(2)), mx.map((x) => +x.toFixed(2))];
  }
  hedef.getRoot().setDefaultScene(sahne);
  await hedef.transform(...son); await yaz(isim, hedef);
}
const ISTENEN = /^(1H_Melee_Attack_(Chop|Jump_Chop|Slice_Diagonal|Slice_Horizontal|Stab)|1H_Ranged_(Aiming|Reload|Shoot)|2H_Melee_(Attack_(Chop|Slice|Spin|Spinning)|Idle)|2H_Ranged_(Aiming|Reload|Shoot|Shooting)|Block|Blocking|Block_Hit|Cheer|Death_[AB]|Death_C_Skeletons|Death_C_Skeletons_Resurrect|Dodge_\w+|Dualwield_Melee_Attack_(Chop|Slice)|Hit_[AB]|Idle|Idle_B|Idle_Combat|Interact|Jump_(Full_Short|Idle|Land|Start)|Lie_(Down|Idle|StandUp)|PickUp|Running_[ABC]|Running_Strafe_\w+|Sit_(Chair|Floor)_(Down|Idle|StandUp)|Skeletons_Awaken_(Floor|Standing)|Skeletons_Inactive_Floor_Pose|Spawn_(Air|Ground_Skeletons)|Spellcast_(Long|Raise|Shoot|Summon)|Spellcasting|Taunt|Throw|Unarmed_(Idle|Melee_Attack_\w+)|Use_Item|Walking_[ABC]|Walking_Backwards|Walking_D_Skeletons)$/;
const animSil = (a) => { for (const c of a.listChannels()) c.dispose(); for (const x of a.listSamplers()) { x.dispose(); } a.dispose(); };
async function karakterler() {
  for (const f of ['Adventures', 'Skeletons'].flatMap((k) => gez(path.join(KAYNAK, `Character-Pack-${k}-1.0`))).filter((f) => /(Barbarian|Knight|Mage|Rogue|Rogue_Hooded|Skeleton_(Mage|Minion|Rogue|Warrior))\.glb$/.test(f))) {
    const d = await io.read(f);
    if (/Skeleton_Minion/.test(f)) {
      const an = await io.read(f); const r = an.getRoot();
      for (const a of r.listAnimations()) if (!ISTENEN.test(a.getName())) animSil(a);
      for (const m of r.listMeshes()) m.dispose(); for (const s of r.listSkins()) s.dispose(); for (const m of r.listMaterials()) m.dispose(); for (const t of r.listTextures()) t.dispose();
      const n = r.listAnimations().length;
      await an.transform(resample(), dedup(), prune({ keepLeaves: true }), unpartition(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
      await yaz('animasyon', an); liste.animasyon = r.listAnimations().map((a) => a.getName()); console.log('klip', n);
    }
    for (const a of d.getRoot().listAnimations()) animSil(a);
    await d.transform(prune({ keepLeaves: true }), dedup(), doku, unpartition(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
    await yaz('k_' + ad(f), d);
  }
}
async function arabalar() {
  const oyuncu = ['bluehour', 'broadside', 'longnote', 'quickstep', 'skipjack', 'windshift'].map((a) => ['o_' + a, `zcars/models/${a}/${a}.glb`]);
  const trafik = ['street_hatchback_cocada', 'street_hatchback_pirulito', 'street_wagon_rapadura', 'rally_sedan_granito', 'rally_minivan_pacoca', 'rally_van_lajedo', 'rally_suv_rescaldo', 'rally_pickup_granizo', 'rally_coupe_temporal', 'rally_wagon_forja'].map((a) => ['t_' + a.replace(/^(street|rally)_/, ''), `rcars/models/${a}.glb`]);
  for (const [isim, yol] of [...oyuncu, ...trafik]) {
    const f = path.join(KAYNAK, yol); if (!fs.existsSync(f)) { console.log('YOK', yol); continue; }
    const d = await io.read(f);
    await d.transform(prune({ keepLeaves: true }), dedup(), textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 88, resize: [512, 512] }), unpartition(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
    await yaz(isim, d);
  }
}
await Promise.all([
  arabalar(),
  karakterler(),
  paket('zindan', 'Dungeon-Remastered-1.0', (a) => !/^banner_(pattern|triple|thin)|_white$|_yellow$|_brown$/.test(a)),
  paket('sehir', 'City-Builder-Bits-1.0', (a) => !/^building_[A-H]$/.test(a)),
  paket('ortacag', 'Medieval-Hexagon-Pack-1.0', (a) => !/_(green|yellow)$|^hex_|bottom/.test(a)),
  paket('mezarlik', 'Halloween-Bits-1.0'),
  paket('uzay', 'Space-Base-Bits-1.0'),
  paket('mobilya', 'Furniture-Bits-1.0'),
]);
fs.writeFileSync(path.join(CIKTI, 'liste.json'), JSON.stringify(liste));
