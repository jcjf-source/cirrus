// Publish the parts of the modelling handover needed at runtime, after tools/props.mjs.
// Keep the floor studies at their original quality. The rest of the contact sheets stay out of the game.
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
const file = path => new URL(path, import.meta.url);
for (const realm of ['lamps', 'stair']) {
  const props = JSON.parse(readFileSync(file(`propsockets_${realm}.json`), 'utf8'));
  const lines = ['// Made by tools/dress_night.mjs. Metres from the base, edge or hanging point.', 'export default {'];
  for (const [name, { size, sockets, moving }] of Object.entries(props)) {
    lines.push(`  ${name}: ${JSON.stringify({ size, sockets, moving })},`);
  }
  lines.push('};', '');
  writeFileSync(file(`../js/mesh/sockets_${realm}.js`), lines.join('\n'));
  copyFileSync(file(`../concept-art/realms/lamps-and-choir/floors/${realm}.jpg`), file(`../art/prop/floor-${realm}.jpg`));
}
