// Publish the parts of the modelling handover needed at runtime, after tools/props.mjs.
// Keep the floor studies at their original quality. The rest of the contact sheets stay out of the game.
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
const file = path => new URL(path, import.meta.url);
for (const realm of ['lamps', 'halls', 'stair']) {
  const props = JSON.parse(readFileSync(file(`propsockets_${realm}.json`), 'utf8'));
  const lines = ['// Made by tools/dress_night.mjs. Metres from the base, edge or hanging point.', 'export default {'];
  for (const [name, { size, sockets, moving }] of Object.entries(props)) {
    lines.push(`  ${name}: ${JSON.stringify({ size, sockets, moving })},`);
  }
  lines.push('};', '');
  writeFileSync(file(`../js/mesh/sockets_${realm}.js`), lines.join('\n'));
  if (realm === 'halls') continue; // the stages of the lamps, on the paint and the floor of the lamps
  const study = file(`../concept-art/realms/lamps-and-choir/floors/${realm}.jpg`);
  const published = file(`../art/prop/floor-${realm}.jpg`);
  if (existsSync(study)) copyFileSync(study, published);
  else if (!existsSync(published)) throw new Error('Missing published floor and source study for ' + realm);
}
