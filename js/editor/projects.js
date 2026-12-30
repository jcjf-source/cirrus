// The realms of the game as projects, each with its twelve levels, and the
// plans/ folder that holds them when the editor runs from npm run editor.
import { REGIONS, objectiveText } from '../atlas.js';
import { BOSSES } from '../bosses.js';
import { REALMS } from '../realms.js';
import { decode, fileStem } from './storage.js';

const every = REALMS.flatMap(r => REGIONS[r.id]);
const shared = name => every.filter(n => n.name === name).length > 1;
// Each realm has a folder in plans/, named like its notes in plans/realms/, and each level a folder in that.
// The level's plans and its concept art live there together: 03-thousand-lamps/waxworks/waxworks
const folderOf = (r, i) => String(i + 1).padStart(2, '0') + '-' + fileStem({ name: r.name.replace(/^The (?=.* )/, '') });
export const projects = REALMS.map((r, i) => ({
  id: r.id,
  folder: folderOf(r, i),
  name: r.name,
  number: i + 1,
  levels: REGIONS[r.id].map((n, k) => ({
    site: n.id,
    realm: r.name,
    realmId: r.id,
    number: k + 1,
    name: n.name,
    kind: n.type,
    boss: n.boss ? BOSSES[n.boss].name : null,
    job: n.boss ? '' : objectiveText(n),
    file: [folderOf(r, i), fileStem(n), fileStem(n)].join('/'),
  })),
}));
export const levels = new Map(projects.flatMap(r => r.levels.map(l => [l.site, l])));
// A plan lying loose in its realm's folder is known too, or in plans/ unless many realms have a level of that name
const files = new Map([...levels.values()].flatMap(l => {
  const [realm, level] = l.file.split('/');
  return [l.file, realm + '/' + level, ...(shared(l.name) ? [] : [level])].map(f => [f, l.site]);
}));
const plain = file => file?.replace(/-\d+$/, '');

// A plan says which level it is for. An older one is known by its file name.
export const levelOf = plan => levels.get(plan?.site) ?? levels.get(files.get(plain(plan?.file)));
// Whether its file is already where that level keeps its plans
export const settled = (file, site) => !levels.has(site) || plain(file) === levels.get(site).file;
export const brief = l =>
  `Realm: ${l.realm}, level ${l.number}, ${l.kind}. ${l.boss ? 'Boss: ' + l.boss : 'No boss'}.` + (l.job ? `\nJob: ${l.job}` : '');
export function freeName(name, taken) {
  let result = name;
  for (let i = 2; taken.includes(result); i++) result = name + '-' + i;
  return result;
}
export const same = (a, b) => JSON.stringify(decode(a)) === JSON.stringify(decode(b));

export function plansFolder(fetcher = (...args) => fetch(...args)) {
  const base = new URL('../../plans-folder/', import.meta.url);
  async function call(name, options) {
    const res = await fetcher(new URL(encodeURIComponent(name), base), { cache: 'no-store', ...options });
    const body = res.headers.get('Content-Type')?.includes('json') ? await res.json() : null;
    if (body && res.status === 409) return { conflict: body };
    if (!res.ok || !body) throw Error(body?.error || 'The plans folder cannot be reached. Start the editor with npm run editor.');
    return body;
  }
  return {
    ready: false,
    async list() {
      this.ready = false;
      const found = await call('');
      this.ready = true;
      return found;
    },
    read: name => call(name),
    // Takes its picture along
    move: (name, to, stamp) => call(name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to, stamp }) }),
    write: (name, doc, stamp, more) =>
      call(name, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ doc, stamp }), ...more }),
  };
}
