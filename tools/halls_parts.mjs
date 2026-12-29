// The models of the eleven painted stages, shared out so that a visit fetches only what its stage shows:
// js/mesh/halls/common.js for what the shared code or several stages use, and one file for each stage.
// tools/props.mjs does it after every build. By hand, once a stage uses a model it did not use before: node tools/halls_parts.mjs
// What no stage shows goes to spare.js, which the game never fetches. node tools/halls_parts.mjs tidy throws it away.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const JS = new URL('../js/', import.meta.url), TO = new URL('mesh/halls/', JS), MANY = 3;
const slugs = () => fs.readdirSync(new URL('halls/', JS)).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).sort();

// every model there is, put together again
export async function whole() {
  const all = {};
  if (fs.existsSync(TO)) for (const f of fs.readdirSync(TO)) Object.assign(all, (await import(new URL(f, TO).href)).default);
  return all;
}

// Which models a script names: by their whole name, or by how it begins where the rest is put together ('hallWax' + kind)
function named(text, all) {
  const found = new Set(), starts = new Set();
  for (const [name] of text.matchAll(/\bhall[A-Z]\w*/g)) if (all[name]) found.add(name);
  for (const [, a, b] of text.matchAll(/['"`](hall[A-Z]\w*)['"`]\s*\+|`(hall[A-Z]\w*)\$\{/g)) starts.add(a ?? b);
  for (const s of starts) for (const name of Object.keys(all)) if (name.startsWith(s)) found.add(name);
  return found;
}

export function share(all, tidy = false) {
  const text = (dir) => fs.readdirSync(new URL(dir, JS)).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(new URL(dir + f, JS), 'utf8'));
  const common = named(text('./').join('\n'), all), use = Object.fromEntries(slugs().map((s) => [s, named(fs.readFileSync(new URL(`halls/${s}.js`, JS), 'utf8'), all)]));
  const count = {}; for (const set of Object.values(use)) for (const n of set) count[n] = (count[n] ?? 0) + 1;
  for (const [n, k] of Object.entries(count)) if (k >= MANY) common.add(n);
  const idle = Object.keys(all).filter((n) => !common.has(n) && !count[n]);
  fs.mkdirSync(TO, { recursive: true });
  const write = (file, keep) => {
    const part = Object.fromEntries(Object.keys(all).sort().filter(keep).map((n) => [n, all[n]])), body = `// Made by tools/halls_parts.mjs. Do not edit.\nexport default ${JSON.stringify(part)};\n`;
    fs.writeFileSync(new URL(file + '.js', TO), body); console.log(('halls/' + file).padEnd(22), Object.keys(part).length, 'models', Math.round(body.length / 1024), 'KB');
  };
  write('common', (n) => common.has(n));
  for (const s of slugs()) write(s, (n) => use[s].has(n) && !common.has(n));
  if (idle.length) console.log(tidy ? 'Thrown away:' : 'No stage shows these (spare.js):', idle.join(', '));
  if (idle.length && !tidy) write('spare', (n) => idle.includes(n)); else fs.rmSync(new URL('spare.js', TO), { force: true });
  return idle;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const tidy = process.argv[2] === 'tidy', idle = share(await whole(), tidy), file = new URL('./propsockets_halls.json', import.meta.url);
  if (tidy && idle.length) { // and their sizes and flames. Then: node tools/dress_night.mjs
    const all = JSON.parse(fs.readFileSync(file, 'utf8')); for (const n of idle) delete all[n];
    fs.writeFileSync(file, '{\n' + Object.entries(all).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
  }
}
