import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { cards } from './cards.mjs';
import { stagesFor } from '../../../js/realm_stages.js';

const ci = n => String(n).padStart(2, '0');
const natural = n => (Math.abs(n) < 0.0005 ? '0' : String(+n.toFixed(3)));
const triple = v => v.map(natural).join(' × ');
const csv = rows =>
  rows.map(row => row.map(s => '"' + String(s).replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n';

const frames = {
  A: '1, 25, 49',
  B: '73',
  C: '239, 286',
  '01': '145',
  '05': '97, 115',
  '08': '169, 181, 193',
};

function example(card, stage, room, asset, placed) {
  const name = asset.label.split(' · ')[1];
  const anchor = card.id.length === 1 ? 'Shared · ' + stage.node : stage.node;
  const other = { A: 'Sworn guard', B: 'B · open arch', '09': 'western rail', 11: '11 · lance' };
  const parts = new Map();
  for (const part of asset.parts) parts.set(part.name, (parts.get(part.name) || 0) + 1);
  const counts = [...parts].map(([n, c]) => (c > 1 ? c + ' × ' + n : n));
  const pick = {
    '01': ['01 · canopy'],
    '02': ['02 · muster stand'],
    '03': ['03 · reliquary'],
    '04': ['04 · standard fan'],
    '05': ['05 · blade screen'],
    '06': ['06 · rail and drapes', '06 · judge box'],
    '07': ['C · balance frame'],
    '08': ['08 · portal'],
    '09': ['eastern rail', 'western rail'],
    10: ['10 · vaulted stalls'],
    11: ['11 · lance', '11 · helm', '11 · standard'],
    12: ['12 · the empty press'],
    A: ['A · guard plinth'],
    B: ['B · open arch'],
    C: ['C · balance frame'],
  };
  const targets = placed.filter(p => p.zone === 'r' + room.i && pick[card.id].includes(p.piece));
  assert(targets.length, card.id);
  if (other[card.id]) assert(placed.some(p => p.piece === other[card.id] && p.zone === 'r' + room.i));
  const spots = targets.map(p => {
    const x = natural(p.xyz[0] - room.x),
      z = natural(p.xyz[2] - room.z);
    return '| ' + p.piece + ' | ' + x + ' | ' + z + ' | ' + natural(p.yaw) + '° |';
  });
  const header = '### ' + card.id + ' · ' + name;
  const ref =
    '[' +
    card.file +
    '](' +
    card.file +
    ') · ' +
    anchor +
    ' · ' +
    room.stop +
    ' · ' +
    room.width +
    ' × ' +
    room.depth +
    ' m';
  const origin = asset.origin.map(natural).join(', ');
  const installed =
    'Installed asset origin (' +
    origin +
    ') m with yaw ' +
    asset.bearing +
    '°. The source room origin is (' +
    [room.x, room.y, room.z].map(natural).join(', ') +
    ') m.';
  const lenses =
    'Assemblies, frame ' +
    (1 + 24 * (+card.plate - 1)) +
    '. Turnarounds, first marker ' +
    (1 + 24 * (+card.plate - 1)) +
    '.' +
    (frames[card.id] ? ' Fittings, ' + frames[card.id] + '.' : '');
  const lines = [
    header,
    ref,
    card.description,
    '**At rest** · ' + triple(asset.size) + ' m  \n**Including travel** · ' + triple(asset.sweep) + ' m',
    installed,
    lenses,
    '**Fitted pieces** · ' + counts.join(' · '),
    ['| Anchor on this plan | X | Z | Yaw |', '|---|---:|---:|---:|', ...spots].join('\n'),
  ];
  return lines.join('\n\n');
}

export function records(dest, manifest, survey) {
  const map = stagesFor('ivory');
  const ordered = [...cards.slice(12), ...cards.slice(0, 12)];
  const head = `# Cirrus · The Ivory Throne

## Drawing register

The first three sheets cover the shared construction. The next twelve follow the chart. All sheets are 3200 × 2000 pixels. The four orthographic views on a single sheet share a scale. Each has its own bar and a 1.8 m figure. The larger assembled view, floor plan and detail photographs use independent scales.

Use [parts.csv](parts.csv) for pivots, materials, bounds and mesh object names. [placements.csv](placements.csv) records the fitted components throughout the rooms, including repeats. [landings.csv](landings.csv) gives the floor centres, stage addresses and landing names.

| Plate | Assembly | Example | At rest in metres | Full travel in metres |
|---|---|---|---:|---:|`;
  const rows = ordered.map(k => {
    const r = survey.assemblies[k.id];
    const room = manifest.rooms.find(q => q.role === k.role);
    return (
      '| [' +
      k.id +
      '](' +
      k.file +
      ') | ' +
      r.label.split(' · ')[1] +
      ' | ' +
      room.stop +
      ' | ' +
      triple(r.size) +
      ' | ' +
      triple(r.sweep) +
      ' |'
    );
  });
  const key = `## Reading the figures

- Dimensions use width × height × depth. Groups are measured from their vertices in a straight-on view. The three-quarter and top cameras do not determine those figures. The full-travel box encloses every intermediate angle of the gate leaves, grille, rocking beams and suspended pans.
- Cirrus uses positive Y up, positive X right and positive Z towards the viewer. In Blender the same point is (X, −Z, Y). Yaw is positive from +Z towards +X. The asset browser drops each group on its base centre with its installed orientation. To face the group forward, rotate the instance about Blender Z by the negative of its installed yaw.
- Each floor plan places the indicated approach at the lower edge. Follow the brass arrow in and blue arrows out. The north arrow always points towards decreasing world Z. A pale dashed circle marks the 33 m level floor. Gold shapes show the installed fittings. The blue arcs on 05 and 08 follow the grille and door pivots. A crossed ring marks the empty mount on 09. On 11 the dotted lines lead to the three flush signs. The small blue circles on 03 and 12 show the removable altar and weapon in the Survey scene. These are placement guides, independent of collision shapes.
- The tables use offsets from the unrotated room centre in the game. An arch is positioned by its opening, a gate by its portal and a working screen by its frame. A whole asset has a separate base origin that includes protruding trim, hanging fabric and fittings. Preserve the original pivot when replacing one piece.
- Part coordinates in parts.csv are relative to the asset base with the installed yaw removed. A pivot may lie outside the mesh, for instance when several sets of candles share the room origin. The bounding dimensions include the actual geometry. Room coordinates in placements.csv are global and retain the installed yaw and scale.
- At rest means frame 1 in The palace. The smaller balance starts inclined. Angular signs in parts.csv follow the local positive axis. The pans translate without rotating. The full scene includes playable paths and distant architecture beyond the areas shown.

## Fit checks

1. The same two sockets on A take the detailed kneeler at 0.78× and the sworn guard at 1.056×. The hands, shield chip and embroidered back keep their handedness on the return walk. The eastern gallery on the seal has the only missing guard.
2. Two B arches fit three piers on eight-metre centres. The centre pier is shared. Confirm the spring at 9 m before repeating the bay.
3. Both sizes of C keep the bowls upright at ±0.157 rad. The outer edges clear the sill and piers at both ends of the swing.
4. Both leaves of 08 clear each other through 90°. The opening at full travel is 13.60 m. The crossing is 11.80 m across.

Check the in-game views at 1366 × 768 and 390 × 844. At the Causeway compare the carpet side of the sworn pair with the return side, then inspect the nick. At the royal seal look for the gap and the broken clasp. Frame the paving as well as the silhouette.

## Installation notes`;
  const chapters = ordered.map(k =>
    example(
      k,
      map[k.stage],
      manifest.rooms.find(r => r.role === k.role),
      survey.assemblies[k.id],
      survey.placements
    )
  );
  const write = (file, content) => fs.writeFileSync(path.join(dest, file), content);
  write('INDEX.md', [head + '\n' + rows.join('\n'), key, ...chapters].join('\n\n') + '\n');
  const motion = p =>
    p.travel ? 'Y hinge' : p.name === 'beam' ? 'Z beam' : p.name.endsWith(' pan') ? 'Upright pan' : 'Fixed';
  const axis = (s, axes = 'XYZ') => [...axes].map(k => s + ' ' + k + ' m');
  write(
    'parts.csv',
    csv([
      [
        'Plate',
        'Part',
        'Blender object',
        'Material',
        'Triangles',
        ...axis('Pivot'),
        'Yaw deg',
        ...axis('Rest size', 'WHD'),
        ...axis('Travel size', 'WHD'),
        ...axis('Travel min'),
        ...axis('Travel max'),
        'Motion',
        'Hinge travel deg',
      ],
      ...ordered.flatMap(k =>
        survey.assemblies[k.id].parts.map(p => [
          k.id,
          p.name,
          p.object,
          p.paint,
          p.triangles,
          ...p.origin,
          p.yaw,
          ...p.size,
          ...p.sweep,
          ...p.low,
          ...p.high,
          motion(p),
          p.travel,
        ])
      ),
    ])
  );
  write(
    'placements.csv',
    csv([
      [
        'Landing',
        'Name',
        'Part',
        'Blender object',
        ...axis('World'),
        'Yaw deg',
        'Scale X',
        'Scale Y',
        'Scale Z',
      ],
      ...survey.placements.map(p => {
        const room = manifest.rooms[+p.zone.slice(1)];
        return [ci(room.i + 1), room.stop, p.piece, p.object, ...p.xyz, p.yaw, ...p.scale];
      }),
    ])
  );
  write(
    'landings.csv',
    csv([
      ['Landing', 'Name', 'Address', 'Objective', ...axis('Room centre'), 'Width m', 'Depth m'],
      ...manifest.rooms.map(r => [
        ci(r.i + 1),
        r.stop,
        '?explore=ivory&stage=' + r.stage + '&at=' + (r.i + 1),
        r.main ? 'Yes' : '',
        r.x,
        r.y,
        r.z,
        r.width,
        r.depth,
      ]),
    ])
  );
}
