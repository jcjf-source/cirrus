// Online Crown Run boards. The game never waits for them: with no connection a
// run is still played, saved and kept as a personal record.
import { recordKey } from './crown.js';
import { cleanName } from './player_name.js';

// The deployed Worker (server/). Empty turns the boards off.
export const SERVER = 'https://cirrus-scores.cirrus-game.workers.dev';
// Local copies of the game talk to a local Worker, never to the public boards.
const LOCAL = 'http://127.0.0.1:8787';
export const KEEP = 'cirrus.leaderboard.v1';
const PENDING = 10;
export const boardOf = run => recordKey(run.key, run.relight);

const address = () => ['localhost', '127.0.0.1'].includes(globalThis.location?.hostname) ? LOCAL : SERVER;
const newKey = () => [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, '0')).join('');

export class Leaderboard {
  constructor({ base = address(), storage, send = (...a) => fetch(...a) } = {}) {
    this.base = base;
    this.send = send;
    try {
      this.storage = storage ?? globalThis.localStorage;
    } catch { /* storage is blocked: this visit only */ }
  }
  get on() {
    return !!this.base;
  }
  // key: this player's secret, which never appears on a board. player: their public id.
  // pending: finished runs the server has not answered for yet.
  read() {
    let q = this.memory;
    try {
      q = JSON.parse(this.storage?.getItem(KEEP) ?? null) ?? q;
    } catch { /* unreadable: start again */ }
    const state = {
      key: /^[\w-]{32,64}$/.test(q?.key) ? q.key : null,
      name: cleanName(q?.name) || '',
      player: typeof q?.player === 'string' ? q.player : null,
      pending: Array.isArray(q?.pending) ? q.pending.filter(r => typeof r?.run === 'string' && Array.isArray(r.splits)) : [],
    };
    return state.key ? state : this.write({ ...state, key: newKey() }, state);
  }
  write(change, state = this.read()) {
    this.memory = { ...state, ...change };
    try {
      this.storage?.setItem(KEEP, JSON.stringify(this.memory));
    } catch {
      this.storage = null; // full or blocked: an old copy must not win over this one
    }
    return this.memory;
  }
  async call(path, body, cache = 'default') {
    const r = await this.send(this.base + path, {
      cache, signal: AbortSignal.timeout(8000), ...(body && { method: 'POST', body: JSON.stringify(body) }),
    });
    const data = await r.json();
    if (!r.ok) throw Object.assign(Error(data?.error || 'Refused.'), { status: r.status });
    return data;
  }

  // The server notes when a run began. Without that ticket the run is not ranked.
  async start(run) {
    if (!this.on) return;
    try {
      const { run: ticket } = await this.call('/runs', { key: this.read().key, board: boardOf(run), tier: run.tier + 1 });
      if (typeof ticket === 'string') run.ticket = ticket;
    } catch { /* offline */ }
  }
  async finish(run) {
    if (!this.on || !run.ticket || run.state !== 'complete') return;
    const { pending } = this.read();
    this.write({ pending: [...pending, { run: run.ticket, splits: run.splits.map(s => ({ ...s })) }].slice(-PENDING) });
    await this.flush();
  }
  waiting(run) {
    return this.read().pending.some(r => r.run === run.ticket);
  }
  // Nothing is posted until the player has chosen a public name.
  flush() {
    return this.sending ??= this.post().finally(() => { this.sending = null; });
  }
  async post() {
    for (;;) {
      const { key, name, pending: [next] } = this.read();
      if (!this.on || !name || !next) return;
      try {
        const version = globalThis.document?.documentElement.dataset.build;
        const { player } = await this.call('/scores', { key, name, version, run: next.run, splits: next.splits });
        this.write({ player });
      } catch (e) {
        if (![400, 409, 413].includes(e.status)) return; // unreachable or busy: keep it for next time
        if (e.status !== 409) this.refused = { run: next.run, why: e.message };
      }
      this.write({ pending: this.read().pending.filter(r => r.run !== next.run) });
    }
  }
  // An empty name stops posting. Scores already on the boards stay there.
  async rename(raw) {
    const name = raw.trim() ? cleanName(raw) : '';
    if (name === null) throw Error('Use up to 20 letters, numbers and spaces.');
    const { key, player } = this.write({ name });
    if (name && player) await this.call('/names', { key, name });
    await this.flush();
  }
  async top(board, fresh) {
    const { scores } = await this.call('/scores?board=' + encodeURIComponent(board), null, fresh ? 'reload' : 'default');
    if (!Array.isArray(scores)) throw Error('Unreadable board.');
    return scores;
  }
}

export const ranks = new Leaderboard();
