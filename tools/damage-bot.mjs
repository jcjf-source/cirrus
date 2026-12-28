// Plays real fights without the browser and prints where the damage came from.
//   node tools/damage-bot.mjs                  uses tools/damage-bot.settings.mjs
//   node tools/damage-bot.mjs my-settings.mjs  uses another settings file
//   node tools/damage-bot.mjs --list           prints every name the settings accept
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

async function play(list) {
  const jobs = list.flatMap(([, s], variant) => s.targets.flatMap(target =>
    Array.from({ length: s.runs }, (_, i) => ({ variant, target, seed: s.seed + i }))));
  const total = jobs.length, rows = list.map(() => ({})), started = performance.now();
  const threads = Math.min(4, availableParallelism(), total);
  const progress = n => process.stdout.isTTY && process.stdout.write(`\r${n} of ${total} fights `);
  progress(0);
  let done = 0;
  await Promise.all(Array.from({ length: threads }, () => new Promise((resolve, reject) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { file } });
    w.on('error', reject);
    w.on('message', ({ job, row, error }) => {
      if (error) return reject(Error(error));
      if (row) {
        (rows[job.variant][job.target] ??= []).push(row);
        progress(++done);
      }
      const next = jobs.shift();
      if (next) return w.postMessage(next);
      w.terminate().then(resolve);
    });
  })));
  if (process.stdout.isTTY) process.stdout.write('\r' + ' '.repeat(30) + '\r');
  const { sourceName } = await import('../js/combat_report.js');
  report(list, rows, sourceName);
  console.log(`\n${total} fights in ${((performance.now() - started) / 1000).toFixed(0)} seconds.`);
}

/* ---------- the report ---------- */
const mean = a => a.reduce((n, v) => n + v, 0) / a.length;
const num = v => Math.round(v).toLocaleString('en-GB');
const pct = v => (v * 100).toFixed(v < 0.1 ? 1 : 0) + '%';
function table(head, body) {
  const wide = head.map((h, i) => Math.max(h.length, ...body.map(r => String(r[i]).length)));
  const line = r => '  ' + r.map((v, i) => i ? String(v).padStart(wide[i]) : String(v).padEnd(wide[i])).join('  ').trimEnd();
  console.log([line(head), '  ' + '-'.repeat(wide.reduce((a, b) => a + b + 2, -2)), ...body.map(line)].join('\n'));
}
// The ± is the part luck could explain (two standard errors). A change smaller
// than that needs more runs before it means anything.
const wobble = a => a.length > 1 ? a.reduce((n, v) => n + (v - mean(a)) ** 2, 0) / (a.length - 1) / a.length : 0;
function change(from, to) {
  const v = (mean(to) / mean(from) - 1) * 100, luck = 200 * Math.sqrt(wobble(from) + wobble(to)) / mean(from);
  return (v >= 0 ? '+' : '') + v.toFixed(1) + '%' + (from.length > 1 ? ' ± ' + luck.toFixed(1) : '');
}
function outcome(rows) {
  const won = rows.filter(r => r.result === 'won'), died = rows.filter(r => r.result === 'died').length;
  return won.length + '/' + rows.length + (won.length ? ` in ${mean(won.map(r => r.seconds)).toFixed(0)}s` : '') + (died ? `, died ${died}` : '');
}

function report(list, results, sourceName) {
  const [, base] = list[0];
  const [first] = Object.values(results[0])[0], h = first.sheet;
  console.log(`\nLevel ${base.level} hero, ${base.kit} kit, tier ${base.tier}`);
  console.log(`Item level ${h.il}, sword ${num(h.min)} to ${num(h.max)}, damage +${pct(h.inc)}, critical ${pct(h.crit)} for +${pct(h.critd)}, attack speed +${pct(h.aspd)}, life ${num(h.life)} (against ${first.target})`);
  for (const target of new Set(list.flatMap(([, s]) => s.targets))) {
    const seen = list.map(([name], i) => ({ name, rows: results[i][target] })).filter(q => q.rows);
    const fight = !['dummy', 'crowd'].includes(target);
    const basis = seen[0].rows.map(r => r.dps), was = mean(basis);
    console.log(`\n${target.toUpperCase()}`);
    table(['', 'DPS', 'change', 'lowest', 'highest', 'crits', 'biggest hit', ...(fight ? ['won', 'life lost'] : [])], seen.map(({ name, rows }, i) => {
      const dps = rows.map(r => r.dps), now = mean(dps), hits = rows.reduce((n, r) => n + r.hits, 0);
      return [name, num(now), i && was ? change(basis, dps) : '',
        num(Math.min(...dps)), num(Math.max(...dps)), pct(rows.reduce((n, r) => n + r.crits, 0) / (hits || 1)), num(Math.max(...rows.map(r => r.biggest))),
        ...(fight ? [outcome(rows), num(mean(rows.map(r => r.taken)))] : [])];
    }));
    console.log();
    // Averages per fight for each source, with one share column per idea.
    const parts = seen.map(({ rows }) => {
      const sum = {}, all = rows.reduce((n, r) => n + r.damage, 0) || 1, time = rows.reduce((n, r) => n + r.seconds, 0) || 1;
      for (const r of rows) for (const [id, q] of Object.entries(r.sources)) {
        const s = sum[id] ??= { damage: 0, hits: 0 };
        s.damage += q.damage;
        s.hits += q.hits;
      }
      for (const s of Object.values(sum)) Object.assign(s, { dps: s.damage / time, share: s.damage / all, each: s.damage / s.hits });
      return sum;
    });
    const ids = [...new Set(parts.flatMap(p => Object.keys(p)))].sort((a, b) => (parts[0][b]?.damage || 0) - (parts[0][a]?.damage || 0));
    table([seen[0].name + ', by source', 'setting', 'DPS', 'share', 'hits a minute', 'average hit', ...seen.slice(1).map(q => q.name)], ids.map(id => {
      const q = parts[0][id], minutes = seen[0].rows.reduce((n, r) => n + r.seconds, 0) / 60 || 1;
      return [sourceName(id), id, ...(q ? [num(q.dps), pct(q.share), num(q.hits / minutes), num(q.each)] : ['', '', '', '']),
        ...parts.slice(1).map(p => p[id] ? num(p[id].dps) : '')];
    }));
  }
}

async function names({ TARGETS, SOURCES }) {
  const D = await import('../js/data.js'), { BOSSES } = await import('../js/bosses.js');
  const { SIGNATURES } = await import('../js/spoils.js'), { FRAGMENTS } = await import('../js/fragments.js');
  const { TRIAL_BUILDS } = await import('../js/trials.js'), { sourceName } = await import('../js/combat_report.js');
  const out = (title, lines) => console.log('\n' + title + '\n' + lines.map(l => '  ' + l).join('\n'));
  out('TARGETS', [TARGETS.dummies.join(', '), 'Packs: ' + TARGETS.packs.join(', '), ...TARGETS.bosses.map(id => id.padEnd(14) + BOSSES[id].name)]);
  out('KITS', ['plain'.padEnd(14) + 'Rares only', ...Object.entries(TRIAL_BUILDS).map(([id, t]) => id.padEnd(14) + t.name)]);
  out('SKILLS and their mods', D.ORDER.map(id => id.padEnd(14) + D.SKILLS[id].name + ', from level ' + D.SKILLS[id].lvl + '. Mods: ' + D.SKILLS[id].mods.map(m => m.id + ' (' + m.name + ')').join(', ')));
  out('GEAR', Object.keys(D.SLOTS).flatMap(slot => [slot, '  base   ' + D.BASES[slot].map(b => b.name).join(', '), '  lines  ' + D.affixPool(slot).join(' '),
    '  power  ' + D.MYTHICS.filter(m => m.slot === slot).map(m => m.id + ' (' + m.name + ')').join(', '),
    '  boss   ' + Object.keys(SIGNATURES).filter(id => SIGNATURES[id].slot === slot).map(id => id + ' (' + SIGNATURES[id].name + ')').join(', '),
    '  set    ' + D.SETS.filter(s => s.pieces.some(p => p.slot === slot)).map(s => s.id).join(', ')]));
  out('STATS, for bonus and gear lines', Object.entries(D.STAT).map(([id, [text]]) => id.padEnd(14) + text));
  out('STARS', Object.entries(D.TALENTS).filter(([id]) => id !== 'root').map(([id, t]) => id.padEnd(14) + t.name + '. ' + t.text));
  out('FRAGMENTS', Object.keys(FRAGMENTS));
  out('DAMAGE SOURCES', SOURCES.map(id => id.padEnd(14) + sourceName(id)));
  const numbers = (o, at) => Object.entries(o).flatMap(([k, v]) => typeof v === 'number' ? [at + '.' + k + ' = ' + v] : v && typeof v === 'object' ? numbers(v, at + '.' + k) : []);
  out('TUNE, for example', [...numbers(D.SKILLS, 'skills'), ...numbers({ votary: D.FOES.votary }, 'foes'), ...numbers({ boss: D.FOES.boss }, 'foes'), ...numbers({ stag: { hp: BOSSES.stag.hp, dmg: BOSSES.stag.dmg } }, 'bosses')]);
}

/* ---------- start ---------- */
const args = process.argv.slice(2);
const file = path.resolve(workerData?.file ?? args.find(a => !a.startsWith('--')) ??
  path.join(path.dirname(fileURLToPath(import.meta.url)), 'damage-bot.settings.mjs'));

try {
  const sim = await import('./damage-sim.mjs');
  // Each thread reads the file itself, because functions such as when() cannot be sent to it.
  const load = async () => sim.variants((await import(pathToFileURL(file))).default);
  if (!isMainThread) {
    const list = await load();
    parentPort.on('message', async job => {
      try {
        parentPort.postMessage({ job, row: await sim.simulate(list[job.variant][1], job.target, job.seed) });
      } catch (e) {
        parentPort.postMessage({ job, error: `${list[job.variant][0]} · ${job.target} · ${e.message}` });
      }
    });
    parentPort.postMessage({});
  } else if (args.includes('--list')) await names(sim);
  else await play(await load());
  if (isMainThread) process.exit(0);
} catch (e) {
  if (!isMainThread) throw e;
  console.error(e.code === 'ERR_MODULE_NOT_FOUND' ? 'Could not load ' + file + '\n' + e.message : e instanceof SyntaxError ? e.stack : e.message);
  process.exit(1);
}
