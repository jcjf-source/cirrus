// One self-contained light table. Strip the repeating texture data before
// packing and restore the exact GLB byte stream when a model is selected.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { fonts } from '../fonts.mjs';
import { encode } from '../folio/webp.mjs';
import { cards } from '../sheets/cards.mjs';

const [root, out] = process.argv.slice(2);
if (!root || !out?.endsWith('.html')) throw Error('Supply the workshop folder and output.html');
const here = path.dirname(fileURLToPath(import.meta.url));
const read = file => fs.readFileSync(path.resolve(here, file), 'utf8');
const work = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const { stages } = work('manifest.json');
const { assemblies } = work('schedule.json');
const require = createRequire(import.meta.url);
if (
  JSON.parse(read(path.resolve(path.dirname(require.resolve('three')), '../package.json'))).version !==
  '0.170.0'
)
  throw Error('Install three@0.170.0 to match Cirrus');
const addon = name => read(require.resolve('three/addons/' + name + '.js'));
const modules = {
  three:
    '/*\n' +
    read('../../../js/vendor/three.LICENSE.txt') +
    '*/\n' +
    read('../../../js/vendor/three.module.min.js'),
  'studio/utils': addon('utils/BufferGeometryUtils'),
  'studio/model': addon('loaders/GLTFLoader').replace('../utils/BufferGeometryUtils.js', 'studio/utils'),
  'studio/orbit': addon('controls/OrbitControls'),
  'studio/room': addon('environments/RoomEnvironment'),
  'studio/light': read('studio.js'),
};
const textures = [];
const blocks = [];
const captions = {
  '01': 'The crown rises clear of the lintel. Turn the seat round to find the door behind the finials, then lift out the throne to see how the carpet meets the six steps.',
  '02': 'The kneelers share a plinth above two spear lockers. Place three stands 12 m apart and their checker edges meet on the square.',
  '03': 'Two windows turn in towards the reliquary. Look down from above to trace the angle of the reveals, or isolate the travelling altar and its flames.',
  '04': 'Twin foot plates hold splayed poles. The cut in the silk leaves a window through to the path beyond.',
  '05': 'Three cases form a staggered screen. Watch the lattice swing into the aisle through 110° and look along the row for the empty sockets.',
  '06': 'Where the eight-metre rail ends, a judge has a sheltered view along both lanes. The empty lance rest stands at the return.',
  '07': 'The long lance lies below the beam. Follow a bowl through the full swing to see how its chain stays plumb.',
  '08': 'Look down from above and open the doors. A bronze splice identifies the repaired leaf. At full travel, 13.60 m remains clear between the two leaves.',
  '09': 'Only one place in the rank has a torn lining and a loose clasp. Look closely at the stone for the missing guard’s knee marks.',
  10: 'The chair sits above the flanking stalls. Look behind the tiers for the vaulting that supports the bench over the terrace.',
  11: 'Look at the carving on the plinth to identify this witness. Two others in the palace have a lance and a helm in place of the folded standard.',
  12: 'The two racks curve in towards a single bare recess. Look for the pair of clips where a weapon used to hang.',
  A: 'The same two guards can stand on this stone anywhere along the aisle. Turn them round and follow the nick in one shield past the edge of the mantle.',
  B: 'Place two bays on an eight-metre pitch. They share a central pier, leaving six metres clear under each arch.',
  C: 'Follow the bowl on the left as the beam tilts. It drops towards the checker sill while the chain stays vertical.',
};
const items = cards.map(({ id, plate, stage, stem }) => {
  const sheet = assemblies[id];
  const file = id + '_' + stem + '.glb';
  const buffer = fs.readFileSync(path.join(root, 'models', file));
  const size = buffer.readUInt32LE(12);
  const doc = JSON.parse(buffer.subarray(20, 20 + size).toString());
  const origin = doc.nodes[doc.scenes[0].nodes[0]];
  if (origin.extras.plate !== id || origin.children.length !== sheet.parts.length)
    throw Error('Mismatched assembly ' + file);
  const parts = origin.children.map(n => {
    const { sourceObject, piece } = doc.nodes[n].extras;
    const part = sheet.parts.find(p => p.object === sourceObject);
    if (!part) throw Error('Missing object ' + sourceObject);
    return {
      sourceObject,
      label: piece.replace(/^(\d+|[ABC]) · /, '').replace(/^./, c => c.toUpperCase()),
      size: part.size,
      origin: part.origin,
      triangles: part.triangles,
    };
  });
  const pictures = doc.images.map(image => {
    const view = doc.bufferViews[image.bufferView];
    const offset = 28 + size + (view.byteOffset || 0);
    const end = offset + view.byteLength;
    const png = buffer.subarray(offset, end);
    let index = textures.findIndex(t => t.equals(png));
    if (index < 0) index = textures.push(Buffer.from(png)) - 1;
    return { offset, index, end };
  });
  for (const { offset, end } of pictures) buffer.fill(0, offset, end);
  blocks.push(['model-' + id, gzipSync(buffer, { level: 7 })]);
  blocks.push(['poster-' + id, encode(root, 'plates/' + plate + '-assembly.png')]);
  return {
    id,
    name: sheet.label.split(' · ').at(-1),
    stage: stages[stage].name,
    description: captions[id],
    file,
    size: sheet.size,
    parts,
    pictures,
    animated: !!doc.animations?.length,
  };
});
textures.forEach((data, i) => blocks.push(['pigment-' + i, data]));
const payload = JSON.stringify({ modules, items }).replaceAll('<', '\\u003c');
const data = blocks
  .map(
    ([id, b]) =>
      '<script type="application/octet-stream" id="' + id + '">' + b.toString('base64') + '</script>'
  )
  .join('\n');
const html = read('page.html')
  .replace('<!-- style -->', () => '<style>' + fonts + '\n' + read('page.css') + '</style>')
  .replace(
    '<!-- data -->',
    () => '<script id="register" type="application/json">' + payload + '</script>\n' + data
  )
  .replace('<!-- start -->', () => '<script>' + read('start.js') + '</script>');
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out + '.tmp', html);
fs.renameSync(out + '.tmp', out);
console.log(
  items.length +
    ' models · ' +
    textures.length +
    ' shared images · ' +
    items.reduce((n, a) => n + a.parts.length, 0) +
    ' parts · ' +
    (fs.statSync(out).size / 1048576).toFixed(1) +
    ' MiB'
);
