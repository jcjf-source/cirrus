// Keep the drawings, stage names, Explore links and palace plan tied to the same export.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { courts, notes, fittings } from './notes.mjs';
import { studies } from './studies.mjs';
import { palaceMap } from '../../../js/palace/map.js';
import { walkUrl } from '../../../js/explore.js';

const pad = n => String(n).padStart(2, '0');
const labels = ['A', 'B', 'C'];
const elevations = ['Face', 'Right', 'Back', 'Left', 'Top', 'Under'];
const outlooks = [
  'The two carpets split below the open crown of the hall. One turns west to the square, the other east to the armoury.',
  'From above the reviewing stand you can trace the red cross through the square to the high chapel.',
  'The small oratory projects beyond the left wall. Across the room the inner passage returns to the kneelers.',
  'Hooks of gold mark the four corners of the court. Find the herald’s trumpet on the spur by the west arch.',
  'The three walls of swords form a staggered route. A narrower passage runs above it on their upper tier.',
  'A line of brass divides the parallel runs. On the outer side a short walk leads to the judges’ box.',
  'The square frame surrounds the circular inlay. The lane through the side leads back to the doors.',
  'The two gate towers frame a single red carpet. Beyond the arch, the long hall can be seen between both aisles.',
  'A pair of short galleries frames the seal. The gap in the eastern rank opens directly onto the gold inlay.',
  'The pale board projects over open sky. Look for the quieter pattern carried across the main floor.',
  'The three signs form a triangle inside the outer ring. Follow each line outwards to a kneeling witness.',
  'Both banks of spare harness curve round the empty press. The little landing to the side leads to the winding loft.',
];

export function catalogue(root) {
  const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  const { rooms, paths, stages } = read('manifest.json');
  const assemblies = read('plates/assemblies.json');
  const plates = read('plates/turnarounds.json');
  const files = [];
  const index = courts.map(([area, lead], i) => {
    const stage = stages[i];
    const n = pad(i + 1);
    const serial = stage ? n : labels[i - 12];
    const slug = stage?.slug ?? 'shared-' + serial.toLowerCase();
    const model = assemblies[n + '-assembly'];
    const piece = model.title.split(' · ')[1];
    const name = stage?.name ?? piece;
    const views = [];
    function add(group, id, title, text, file, args = {}) {
      assert(text && title && !views.some(v => v.id === id), slug + '/' + id);
      const key = files.length;
      files.push(file);
      views.push({ group, id, title, text, key, ...args });
    }
    const studio = (key, title, text, file, group = 'Model') =>
      add(group, key, title, text, 'plates/' + file + '.png');
    if (stage) {
      function game(group, id, title, text, { step, look, phone } = {}) {
        const job = phone
          ? 'huntsman'
          : step !== undefined || id === 'open' || id === 'half'
            ? 'gladiator'
            : 'penitent';
        const url = walkUrl('ivory', null, step !== undefined ? step + 1 : null, false, look, job, slug);
        add(group, id, title, text, 'walk/' + slug + '/' + id + '.png', { url, step, phone });
      }
      game('Walk', 'arrival', 'Arrival', lead);
      game('Walk', 'overlook', 'Overlook', outlooks[i], { look: 'overlook' });
      for (const step of stage.rooms) {
        if (step === stage.start) continue;
        const { stop, y } = rooms[step];
        const text =
          stop +
          ' · Landing ' +
          pad(step + 1) +
          ' of 27 · ' +
          (y === 0 ? 'Hall level' : y.toFixed(2) + ' m above the hall');
        game('Walk', 'stop-' + (step + 1), stop, text, { step });
      }
      if (slug === 'audience-court') {
        game(
          'Walk',
          'half',
          'At the hinges',
          'The gate opens as you approach the repair. Both leaves are halfway through their travel.'
        );
        game(
          'Walk',
          'open',
          'Through the doors',
          'The open leaves clear the edges of the crossing. Walk between them towards the seal.'
        );
      }
      game(
        'Walk',
        'phone',
        'Phone',
        'The Huntsman at the same arrival, looking across the court in portrait at a 390 × 844 viewport.',
        { phone: true }
      );
      for (const { id, label } of stage.details) {
        game('Details', id, label, notes[id], { look: 'detail-' + id });
      }
      for (const { id, label } of stage.details) {
        if (fs.existsSync(path.join(root, 'walk', slug, 'phone-' + id + '.png'))) {
          game('Details', 'phone-' + id, label + ' · Phone', notes[id], {
            look: 'detail-' + id,
            phone: true,
          });
        }
      }
      studio(
        'cutaway',
        'Cutaway',
        'The roof and near walls lift away to expose the floor and its supports. The foundations continue below the cut.',
        n + '-cutaway'
      );
    }
    const size = model.size.map(d => d.toFixed(2)).join(' × ') + ' m';
    studio(
      'assembly',
      piece,
      stage ? 'The installed assembly · ' + size + ' · Width × height × depth' : lead,
      n + '-assembly'
    );
    if (serial === '08') {
      studio(
        'half-open',
        'Half open',
        'The diagonal repair clears the other leaf as the doors part.',
        '08-assembly-half'
      );
      studio(
        'leaves-open',
        'Fully open',
        'At ninety degrees the leaves sit in the deep reveals of the gatehouse.',
        '08-assembly-open'
      );
    }
    for (const [j, [key, title, text]] of fittings.entries()) {
      if (key === serial) studio('fit-' + (j + 1), title, text, pad(j + 1) + '-fitting');
    }
    for (const face of elevations) {
      const id = face.toLowerCase();
      const key = n + '-' + id;
      const span = plates[key].span;
      studio(
        id,
        face === 'Under' ? 'Underside' : face === 'Face' ? 'Front' : face,
        piece + ' · ' + size + ' · Orthographic field ' + span.toFixed(2) + ' m wide',
        key,
        'Drawings'
      );
    }
    return { slug, name, area, serial, lead, views, size, piece, start: stage?.start, ring: stage?.ring };
  });
  assert.equal(files.length, new Set(files).size);
  assert.equal(rooms.length, 27);
  assert.equal(paths.length, 32);
  const plan = palaceMap(rooms, paths, { book: true });
  const stops = rooms.map(({ stage, i, stop }) => {
    const { start } = index.find(s => s.slug === stage);
    return { stage, stop, i, view: i === start ? 'arrival' : 'stop-' + (i + 1) };
  });
  const key = path => {
    const [serial, id] = path.split('/');
    const view = index.find(c => c.serial === serial)?.views.find(v => v.id === id);
    assert(view, 'No picture for ' + path);
    return view;
  };
  const pairs = studies.map(([name, a, b, text, slide = false]) => {
    const left = key(a),
      right = key(b);
    assert.equal(!!left.phone, !!right.phone, name);
    return { name, keys: [left.key, right.key], text, slide };
  });
  return { files, data: { index, plan, stops, pairs } };
}
